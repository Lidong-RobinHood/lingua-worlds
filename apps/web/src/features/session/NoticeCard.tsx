// ALGORITHMS §26.1 step 3 (F-14): tap the words that carry the given meaning, then hear the sentence.
// Not multiple choice: no options are offered, any word can be tapped. ADR-0059: the tap targets are whole words or
// tokens (spaces, the pack's word splitter or its build-time tokens — never single characters of a longer word), and
// the instruction names the meaning in plain words in the app language. ADR-0082 (design A): a tap icon and the meaning
// as a chip stand for the instruction line (its words stay for screen readers).
import { useEffect, useMemo, useRef, useState } from 'react';
import { findPattern, noticeHit, noticeSegments, readerSegmentsOf } from '@lw/core';
import type { ClipPlayer, LanguagePack, NoticeTask, PreToken, TaskCue, WordSegment } from '@lw/core';
import type { PackEntry } from '../../state/services';
import { useWordLookup } from '../reader/useWordLookup';
import { RubyWord } from '../reader/TapWords';
import { useI18n } from '../../state/i18n';
import { useServices } from '../../state/services';
import { CardHead } from './CardBits';
import './tasks.css';

export function NoticeCard({ task, pack, clips, now, cue, onTapped, onDone, aidsFrom }: { /** ADR-0088 addendum (item 7): reading aids (furigana) over the words, under the learner's mode */ aidsFrom?: PackEntry | undefined; task: NoticeTask; pack: LanguagePack; clips: ClipPlayer; now: () => number; /** plain meaning (pack task cue) — else the task's own meaning */ cue?: TaskCue | undefined; onTapped(hit: boolean, rtMs: number): void; onDone(): void }) {
  const { t } = useI18n();
  const s = useServices();
  // a pack with build-time tokens taps whole tokens: wait for them (plain sentence meanwhile)
  const [tokens, setTokens] = useState<Record<string, PreToken[]> | undefined | null>(pack.tokens ? null : undefined);
  useEffect(() => {
    if (!pack.tokens) return;
    let live = true;
    void s.reader.tokens(pack).then((x) => live && setTokens(x));
    return () => {
      live = false;
    };
  }, [s, pack]);
  const segs = useMemo(() => (tokens === null ? [] : noticeSegments(task.text, task.span, readerSegmentsOf(pack, { id: task.contextId, text: task.text }, tokens))), [tokens, task.text, task.span, task.contextId, pack]);
  const [tapped, setTapped] = useState<number | undefined>();
  const shownAt = useRef(now());
  const show = (x: string) => pack.text.typography.display(x);
  // only packs with reading aids load the lookup data
  const lookup = useWordLookup(aidsFrom?.pack.readingAids ? aidsFrom : undefined);
  const word = (sg: WordSegment) => <RubyWord text={sg.text} spans={lookup.ready ? lookup.aid(sg) : undefined} show={show} />;
  const lang = pack.manifest.lang;
  const tap = (k: number) => {
    if (tapped !== undefined) return;
    setTapped(k);
    onTapped(noticeHit(task.span, segs[k]!), now() - shownAt.current);
    if (task.clipHash && clips.has(lang, task.clipHash)) void clips.play(lang, task.clipHash);
  };
  const done = tapped !== undefined;
  const hit = done && noticeHit(task.span, segs[tapped]!);
  const parts: JSX.Element[] = [];
  let pos = 0;
  segs.forEach((sg, k) => {
    if (sg.start > pos) parts.push(<span key={`g${k}`}>{show(task.text.slice(pos, sg.start))}</span>);
    const inSpan = noticeHit(task.span, sg);
    parts.push(
      done ? (
        <span key={k} className={inSpan ? 'mark' : undefined}>
          {word(sg)}
        </span>
      ) : (
        <button key={k} type="button" className="seg seg-tap" data-start={sg.start} data-end={sg.end} aria-pressed={tapped === k} onClick={() => tap(k)}>
          {word(sg)}
        </button>
      ),
    );
    pos = sg.end;
  });
  if (pos < task.text.length) parts.push(<span key="tail">{show(task.text.slice(pos))}</span>);
  const meaning = cue ?? { meaning: task.meaning, meaningLang: task.meaningLang, kind: 'means' as const };
  const find = meaning.kind === 'find' ? cue?.pattern : undefined;
  return (
    <div className="stack" data-testid="notice" data-span={`${task.span[0]},${task.span[1]}`}>
      <CardHead icon="tap" label={t('notice.title')} testId="task-title" />
      {/* ADR-0092 (Fable pass 2, item 18): a meaning that describes the grammar ("i-adjective, describes a noun") is not
          quoted as if the words meant it — the pack marks it `find` and the card asks to find the pattern instead */}
      <p className="notice-ask" data-testid="notice-prompt" data-kind={find ? 'find' : meaning.kind}>
        <span className={find ? 'notice-find' : 'sr-only'}>{find ? t('notice.promptFind') : meaning.kind === 'means' ? t('notice.promptMeans') : t('notice.promptShows')} </span>
        {find ? (
          <strong className="notice-chip" lang={pack.manifest.bcp47}>{show(findPattern(find))}</strong>
        ) : (
          <strong className="notice-chip" lang={meaning.meaningLang}>{meaning.kind === 'means' ? t('session.quoted', { m: meaning.meaning }) : meaning.meaning}</strong>
        )}
      </p>
      <p className="tl tl-hero" lang={pack.manifest.bcp47} data-testid="notice-sentence">
        {parts}
      </p>
      {done && (
        <p aria-live="polite" className="verdict-line" data-tone={hit ? 'ok' : 'retry'} data-testid="notice-verdict" data-hit={hit ? 'true' : 'false'}>
          {/* learner check 9 Dec 2026: a miss says so plainly, then points at the right words */}
          {hit ? `✓ ${t('session.correct')}` : t('notice.miss')}
        </p>
      )}
      {done && (
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={onDone}>
          {t('session.next')}
        </button>
      )}
    </div>
  );
}
