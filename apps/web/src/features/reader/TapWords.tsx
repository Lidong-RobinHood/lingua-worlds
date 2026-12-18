// ADR-0052 (Proposed): tap words with optional reading aids (ruby), shared by the reader, story lines and lesson
// sentences (UI_SPEC §3.5, §6 `TlText` / `RubyText`). Native <ruby>; the button keeps the plain word as its
// accessible name so a screen reader says the word once (the reading is in the sheet).
import type { CSSProperties } from 'react';
import type { LanguagePack, ReadingAnnotation, WordSegment } from '@lw/core';
import type { TapSource, WordLookup } from './useWordLookup';
import './words.css';

/** A word (or headword) with ruby over the annotated spans; plain text without spans. */
export function RubyWord({ text, spans, show }: { text: string; spans: readonly ReadingAnnotation[] | undefined; show(x: string): string }) {
  if (!spans?.length) return <>{show(text)}</>;
  const out: JSX.Element[] = [];
  let pos = 0;
  spans.forEach((a, i) => {
    if (a.start > pos) out.push(<span key={`t${i}`}>{show(text.slice(pos, a.start))}</span>);
    out.push(
      <ruby key={`r${i}`}>
        {show(text.slice(a.start, a.end))}
        <rt aria-hidden="true">{a.ruby}</rt>
      </ruby>,
    );
    pos = a.end;
  });
  if (pos < text.length) out.push(<span key="tail">{show(text.slice(pos))}</span>);
  return <>{out}</>;
}

export function WordButton({ seg, k, spans, show, pressed, marked, hit, onTap }: { /** part of the looked-up range (lesson style, ui/tokens/system.css) */ hit?: boolean; seg: WordSegment; k: number; spans: readonly ReadingAnnotation[] | undefined; show(x: string): string; pressed: boolean; marked: boolean; onTap(k: number, el: HTMLButtonElement): void }) {
  return (
    <button type="button" className={`seg seg-word${marked ? ' mark' : ''}${hit ? ' is-hit' : ''}${spans?.length ? ' seg-ruby' : ''}`} data-start={seg.start} data-word={seg.text} style={{ '--i': k } as CSSProperties} aria-pressed={pressed} onClick={(e) => onTap(k, e.currentTarget)}>
      <RubyWord text={seg.text} spans={spans} show={show} />
    </button>
  );
}

/**
 * ADR-0052 addendum 4 ("Show romaji" on): the line in Latin letters under the text, small and muted. Hidden from
 * screen readers: the TL line above is real text with its own accessible words, so the romaji would only repeat it
 * (and a TL voice would misread it). Nothing when the setting is off or a word of the line cannot be romanised.
 */
export function RomanLine({ lookup, segs, blocked }: { lookup: WordLookup; segs: readonly WordSegment[]; blocked?: readonly [number, number] }) {
  const text = lookup.roman(segs, blocked);
  if (!text) return null;
  return (
    <span className="roman-line" lang={lookup.romanLang} aria-hidden="true" data-testid="roman-line">
      {text}
    </span>
  );
}

/**
 * One TL sentence with tappable words and reading aids. `blocked` is a span that must stay closed (the target of an
 * open recall): its words are plain text without aids, and a lookup whose hit would cover it is refused (ALGORITHMS
 * §3: the answer is never shown before the attempt). `hidden` replaces the blocked span (a cloze gap).
 */
export function TapLine({ pack, lookup, source, blocked, hidden, highlight, guarded, onLookup }: { pack: LanguagePack; lookup: WordLookup; source: TapSource; blocked?: readonly [number, number]; hidden?: JSX.Element; highlight?: readonly [number, number]; guarded?: boolean; onLookup?(): void }) {
  const show = (x: string) => pack.text.typography.display(x);
  const text = source.text;
  const segs = lookup.segments({ id: source.id, text });
  const cur = lookup.current?.source.id === source.id ? lookup.current : undefined;
  const out: JSX.Element[] = [];
  let pos = 0;
  let gapDone = false;
  const plain = (from: number, to: number, key: string) => {
    if (to <= from) return;
    // the highlighted part of a plain stretch keeps its mark (a recall target that is not tappable yet)
    const h0 = highlight ? Math.min(Math.max(highlight[0], from), to) : to;
    const h1 = highlight ? Math.min(Math.max(highlight[1], from), to) : to;
    if (h0 > from) out.push(<span key={`${key}x`}>{show(text.slice(from, h0))}</span>);
    if (h1 > h0) out.push(<mark key={`${key}m`} className="mark">{show(text.slice(h0, h1))}</mark>);
    if (to > h1) out.push(<span key={`${key}y`}>{show(text.slice(h1, to))}</span>);
  };
  const upTo = (to: number, key: string) => {
    // plain text between words; the blocked span shows the gap once (cloze) or stays plain
    if (blocked && hidden && pos < blocked[1] && to > blocked[0]) {
      plain(pos, Math.max(pos, blocked[0]), `${key}a`);
      if (!gapDone) out.push(<span key="gap">{hidden}</span>);
      gapDone = true;
      plain(Math.max(pos, blocked[1]), to, `${key}b`);
    } else plain(pos, to, key);
    pos = Math.max(pos, to);
  };
  segs.forEach((sg, k) => {
    const inBlocked = !!blocked && sg.start < blocked[1] && sg.end > blocked[0];
    if (inBlocked) return; // rendered by upTo as plain text or as the gap
    upTo(sg.start, `g${k}`);
    const hit = !!cur && sg.start >= cur.start && sg.end <= cur.end;
    const marked = (!!highlight && sg.start >= highlight[0] && sg.end <= highlight[1]) || hit;
    out.push(
      <WordButton
        key={k}
        seg={sg}
        k={k}
        spans={lookup.aid(sg)}
        show={show}
        pressed={cur?.k === k}
        marked={marked}
        hit={hit}
        onTap={() => {
          if (lookup.open(text, segs, k, source, { ...(blocked ? { blocked } : {}), ...(guarded ? { guarded } : {}) })) onLookup?.();
        }}
      />,
    );
    pos = sg.end;
  });
  upTo(text.length, 'tail');
  return (
    <>
      <span className="tap-line">{out}</span>
      <RomanLine lookup={lookup} segs={segs} {...(blocked ? { blocked } : {})} />
    </>
  );
}
