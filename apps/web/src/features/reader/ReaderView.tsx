// UI_SPEC §3.5 (M3): the reader view, one text with tap-lookup, coverage badge, toolbar (text size, the pack's reading-aid modes
// when it declares them, audio, translation), inline culture note and the "AI-drafted, unreviewed" footer.
// Lookup order (ADR-0042, ADR-0051): the pack's unit glosses, then the pack glossary, then a licensed pack dictionary,
// else "not in the list yet". Tap words come from the pack's build-time tokens where it has them (§3.1).
// ADR-0052: reading aids (ruby) over the words from the pack's `readingAids`, with a one-tap mode switch (show all /
// smart / none) remembered per language; a tap opens the word detail sheet.
// ADR-0074 (owner, 10 Dec 2026): a text with sentences is shown sentence by sentence, each with its translation right
// under it, hidden until the sentence's translate button (or "Show translation" for all) is tapped; a tapped word opens
// a small card under its sentence (Word / Grammar tabs), with the full sheet one tap away.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ReaderText } from '@lw/core';
import { Pills, Screen } from '../../ui/components/Screen';
import { useTReader } from './useTReader';
import { useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { RomanLine, WordButton } from './TapWords';
import { useWordLookup } from './useWordLookup';
import { WordSheet } from './WordSheetLazy';
import { WordCard } from './WordCard';
import { Icon } from '../../ui/components/Icon';
import { SpeakSheet } from '../speech/lazy';
import { useMicrophone } from '../speech/useMicrophone';
import { CoverageBadge, textHref, useCoverage, useGlossLang } from './shared';

const SIZES = ['S', 'M', 'L', 'XL'] as const;
const SCALE: Record<(typeof SIZES)[number], number> = { S: 0.9, M: 1, L: 1.2, XL: 1.45 };

export interface ReaderViewProps {
  entry: PackEntry;
  text: ReaderText;
  /** Screen title and Back target. */
  title: string;
  back: { label: string; onClick(): void };
  /** Listening, dictation and shadowing links (texts of the reader list only). Default true. */
  practice?: boolean;
  /** Paragraph breaks in the text (blank lines) are kept on screen. */
  paragraphs?: boolean;
  /** Shown under the title (labels, credits). */
  before?: ReactNode;
  /** Shown under the text and its translation (notes, questions). */
  after?: ReactNode;
}

/** One reader text on its own screen (UI_SPEC §3.5); shared by the reader route and the Library corner (ADR-0058). */
export function ReaderView({ entry, text, title, back, practice = true, paragraphs = false, before, after }: ReaderViewProps) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const t = useTReader();
  const one = useMemo(() => [text], [text]);
  const cov = useCoverage(entry, one);
  const lookup = useWordLookup(entry, true);
  const [size, setSize] = useState<(typeof SIZES)[number]>('M');
  const [showGloss, setShowGloss] = useState(false);
  const [openGl, setOpenGl] = useState<ReadonlySet<string>>(new Set());
  const [more, setMore] = useState(false);
  const [note, setNote] = useState(false);
  const glossLang = useGlossLang(text?.gloss);
  const lastTap = useRef<HTMLButtonElement | null>(null);
  const [playAt, setPlayAt] = useState<number | undefined>();
  const run = useRef(0);
  const noteLang = useGlossLang(text?.noteByLang);
  // ADR-0055 addendum: "repeat this sentence" with the one speaking control, for every pack; nothing is graded or stored
  const mic = useMicrophone(entry?.pack.manifest.bcp47);
  const [say, setSay] = useState<{ text: string; clipHash?: string } | undefined>();
  const sayFrom = useRef<HTMLButtonElement | null>(null);

  useEffect(() => () => (run.current++, s.clips.stop()), [s]);

  const pack = entry.pack;
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  const segs = lookup.segments(text);
  const playable = !!text.audio && s.clips.has(pack.manifest.lang, text.audio.clipHash);
  const hit = lookup.current;
  const closeWord = () => {
    lookup.close();
    setMore(false);
    lastTap.current?.focus();
  };

  const tap = (k: number, el: HTMLButtonElement) => {
    lastTap.current = el;
    // a capture from a retelling keeps its own sentence as the example, not the whole story (UI_SPEC §3.10)
    const at = segs[k]!.start;
    const se = text.sentences?.find((x) => at >= x.start && at < x.end);
    const scope = se ?? text;
    setMore(false);
    lookup.open(text.text, segs, k, { id: scope.id, text: scope.text, gloss: scope.gloss, ...(scope.audio ? { audio: scope.audio } : {}), origin: 'reader' });
  };
  const segButton = (sg: (typeof segs)[number], k: number) => (
    <WordButton key={k} seg={sg} k={k} spans={lookup.aid(sg)} show={show} pressed={hit?.k === k} marked={!!hit && sg.start >= hit.start && sg.end <= hit.end} onTap={tap} />
  );
  /** Tap segments and the plain text between them inside [from, to). */
  const partsIn = (from: number, to: number, key: string): JSX.Element[] => {
    const out: JSX.Element[] = [];
    let pos = from;
    segs.forEach((sg, k) => {
      if (sg.start < from || sg.end > to) return;
      if (sg.start > pos) out.push(<span key={`${key}g${k}`}>{show(text.text.slice(pos, sg.start))}</span>);
      out.push(segButton(sg, k));
      pos = sg.end;
    });
    if (pos < to) out.push(<span key={`${key}tail`}>{show(text.text.slice(pos, to))}</span>);
    return out;
  };
  // ADR-0050: a retelling is one running text (tap-lookup, coverage) shown sentence by sentence, each with its own clip
  const sentences = text.sentences;
  const voiced = (sentences ?? []).filter((se) => se.audio && s.clips.has(pack.manifest.lang, se.audio.clipHash));
  const playingId = playAt === undefined ? undefined : voiced[playAt]?.id;
  const stopAll = () => {
    run.current++;
    s.clips.stop();
    setPlayAt(undefined);
  };
  const playSentence = (h: string) => {
    stopAll();
    void s.clips.play(pack.manifest.lang, h);
  };
  // sentence by sentence on the one shared audio element; a clip the device cannot decode moves on to the next
  const playAll = () => {
    const id = ++run.current;
    const step = (i: number) => {
      if (id !== run.current) return;
      const se = voiced[i];
      if (!se) return setPlayAt(undefined);
      setPlayAt(i);
      void s.clips.play(pack.manifest.lang, se.audio!.clipHash, { onEnded: () => step(i + 1) }).then((ok) => {
        if (!ok && id === run.current) step(i + 1);
      });
    };
    step(0);
  };
  const card = hit && !more ? <WordCard word={hit} entry={entry} grammarIds={text.unitIds} onMore={() => setMore(true)} onClose={closeWord} /> : null;
  const glossOf = (se: { gloss: Record<string, string> }) => (glossLang ? se.gloss[glossLang] : undefined);
  const toggleGl = (id: string) =>
    setOpenGl((v) => {
      const n = new Set(v);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const parts: JSX.Element[] = sentences
    ? sentences.flatMap((se, i) => {
        const gl = glossOf(se);
        // openGl holds the sentences toggled away from the global choice (Fable check: the globe works with "Show translation" on)
        const open = !!gl && showGloss !== openGl.has(se.id);
        const mine = !!hit && hit.start >= se.start && hit.start < se.end;
        return [
          ...(paragraphs && i > 0 && text.text.slice(sentences[i - 1]!.end, se.start).includes('\n') ? [<div key={`sep${i}`} className="reader-para-gap" aria-hidden="true" />] : []),
          <div key={se.id} className="reader-sent">
            <span data-testid="reader-sentence" data-id={se.id} aria-current={playingId === se.id ? 'true' : undefined} className={playingId === se.id ? 'mark' : undefined}>
              {se.audio && s.clips.has(pack.manifest.lang, se.audio.clipHash) && (
                <button type="button" lang={uiLang} className="linkbtn" aria-label={`${t('reader.listenSentence')}: ${show(se.text)}`} onClick={() => playSentence(se.audio!.clipHash)}>
                  ▶
                </button>
              )}
              {mic && (
                <button
                  type="button"
                  lang={uiLang} className="linkbtn speak-mic"
                  data-testid="reader-speak"
                  aria-label={`${t('reader.speakSentence')}: ${show(se.text)}`}
                  onClick={(e) => {
                    stopAll();
                    sayFrom.current = e.currentTarget;
                    setSay({ text: se.text, ...(se.audio && s.clips.has(pack.manifest.lang, se.audio.clipHash) ? { clipHash: se.audio.clipHash } : {}) });
                  }}
                >
                  <Icon name="mic" size={18} />
                </button>
              )}
              {partsIn(se.start, se.end, se.id)}
              {gl && (
                <button type="button" lang={uiLang} className="linkbtn reader-tr" data-testid="reader-translate" aria-expanded={open} aria-label={`${t(open ? 'reader.hideSentenceTranslation' : 'reader.sentenceTranslation')}: ${show(se.text)}`} onClick={() => toggleGl(se.id)}>
                  <Icon name="globe" size={18} />
                </button>
              )}
              <RomanLine lookup={lookup} segs={segs.filter((sg) => sg.start >= se.start && sg.end <= se.end)} />
            </span>
            {open && (
              <p className="reader-sent-gloss" lang={glossLang} data-testid="reader-gloss">
                {gl}
              </p>
            )}
            {mine && card}
          </div>,
        ];
      })
    : [...partsIn(0, text.text.length, 'p'), <RomanLine key="roman" lookup={lookup} segs={segs} />];
  const noteText = text.note ?? (text.noteByLang && noteLang ? text.noteByLang[noteLang] : undefined);

  return (
    <Screen title={title} back={back}>
      {text.title && (
        <h2 className="tl" lang={tl} data-testid="reader-title">
          {show(text.title.text)}
        </h2>
      )}
      {text.work && (
        <p className="small muted" data-testid="reader-credit">
          {text.work.author ? t('reader.retellingOfBy', { work: text.work.title, author: text.work.author }) : t('reader.retellingOf', { work: text.work.title })}
          {' · '}
          {t('reader.pdNote')}
          {text.level && ` · ${t('reader.level', { level: text.level })}`}
        </p>
      )}
      {before}
      <div className="row">
        <CoverageBadge c={cov[text.id]} />
      </div>
      <Pills<(typeof SIZES)[number]> label={t('reader.textSize')} options={SIZES} value={size} onChange={setSize} render={(x) => x} />
      {lookup.modes.length > 0 && (
        <div data-testid="reader-aids">
          <Pills<string> label={t('reader.aids')} options={lookup.modes} value={lookup.mode} onChange={lookup.setMode} render={(m) => t(`reader.aidMode.${m}` as 'reader.aidMode.always')} />
          {lookup.mode === 'auto-known' && <p className="muted small">{t('reader.aidSmartHelp')}</p>}
        </div>
      )}
      <div className="row">
        {playable && (
          <button type="button" className="btn" onClick={() => void s.clips.play(pack.manifest.lang, text.audio!.clipHash)}>
            ▶ {t('reader.listen')}
          </button>
        )}
        {voiced.length > 0 &&
          (playAt === undefined ? (
            <button type="button" className="btn" data-testid="reader-play-all" onClick={playAll}>
              ▶ {t('reader.listenAll')}
            </button>
          ) : (
            <button type="button" className="btn" data-testid="reader-stop" onClick={stopAll}>
              ■ {t('reader.stopAll')}
            </button>
          ))}
        {mic && !sentences && (
          <button
            type="button"
            className="btn"
            data-testid="reader-speak-text"
            onClick={(e) => {
              s.clips.stop();
              sayFrom.current = e.currentTarget;
              setSay({ text: text.text, ...(playable ? { clipHash: text.audio!.clipHash } : {}) });
            }}
          >
            <Icon name="mic" size={20} /> {t('reader.speak')}
          </button>
        )}
        {glossLang && (
          <button
            type="button"
            className="btn"
            aria-expanded={showGloss}
            onClick={() => {
              setShowGloss((v) => !v);
              setOpenGl(new Set());
            }}
          >
            {t(showGloss ? 'reader.hideTranslation' : 'reader.showTranslation')}
          </button>
        )}
      </div>
      <p className="muted small">{t('reader.tapHint')}</p>
      <div className={`tl reader-text${sentences ? ' reader-text--sentences' : ''}${paragraphs ? ' reader-text--paras' : ''}`} lang={tl} data-testid="reader-body" style={{ fontSize: `calc(var(--fs-reading) * ${SCALE[size]})` }}>
        {parts}
        {noteText && (
          <>
            {' '}
            <button type="button" className="note-marker" aria-expanded={note} aria-controls="culture-note" onClick={() => setNote((v) => !v)}>
              <span aria-hidden="true">✦</span>
              <span className="sr-only">{t('reader.cultureNote')}</span>
            </button>
          </>
        )}
      </div>
      {!sentences && showGloss && glossLang && (
        <p lang={glossLang} className="reader-sent-gloss" data-testid="reader-gloss">
          {text.gloss[glossLang]}
        </p>
      )}
      {!sentences && card}
      {noteText && note && (
        <div id="culture-note" className="card" data-testid="culture-note" role="note">
          <strong>{t('reader.cultureNote')}</strong>
          <p lang={text.note ? undefined : noteLang}>{noteText}</p>
        </div>
      )}
      {after}
      {text.review === 'unreviewed' && <p className="muted small">{t('common.unreviewed')}</p>}
      {practice && playable && <PracticeLinks text={text} lang={pack.manifest.lang} />}
      {say && (
        <SpeakSheet
          lang={tl}
          line={{ text: say.text, ...(say.clipHash ? { playModel: () => void s.clips.play(pack.manifest.lang, say.clipHash!) } : {}) }}
          {...(() => {
            // ADR-0052 addendum 4: the line to repeat in romaji too, when the setting is on
            const at = text.text.indexOf(say.text);
            const r = at < 0 ? undefined : lookup.roman(segs.filter((sg) => sg.start >= at && sg.end <= at + say.text.length));
            return r ? { roman: { text: r, ...(lookup.romanLang ? { lang: lookup.romanLang } : {}) } } : {};
          })()}
          display={show}
          normalise={(x) => pack.text.normalise(x).folded}
          onClose={() => {
            s.clips.stop();
            setSay(undefined);
            sayFrom.current?.focus();
          }}
        />
      )}
      {hit && more && <WordSheet word={hit} entry={entry} onClose={closeWord} />}
    </Screen>
  );
}

function PracticeLinks({ text, lang }: { text: ReaderText; lang: string }) {
  const t = useTReader();
  const nav = useNav();
  return (
    <nav aria-label={t('reader.practice')} className="row">
      <button type="button" className="btn" onClick={() => nav.go(textHref('listen', text.id, lang))}>
        {t('reader.openListening')}
      </button>
      <button type="button" className="btn" onClick={() => nav.go(textHref('dictation', text.id, lang))}>
        {t('reader.openDictation')}
      </button>
      <button type="button" className="btn" onClick={() => nav.go(textHref('shadow', text.id, lang))}>
        {t('reader.openShadowing')}
      </button>
    </nav>
  );
}
