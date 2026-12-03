// ALGORITHMS §26.1 step 3 (F-14): tap the span that carries the given meaning, then hear the sentence.
// Not multiple choice: no options are offered, any word (or character) can be tapped.
import { useMemo, useRef, useState } from 'react';
import { noticeHit, tapSegments } from '@lw/core';
import type { ClipPlayer, LanguagePack, NoticeTask } from '@lw/core';
import { useI18n } from '../../state/i18n';

export function NoticeCard({ task, pack, clips, now, onTapped, onDone }: { task: NoticeTask; pack: LanguagePack; clips: ClipPlayer; now: () => number; onTapped(hit: boolean, rtMs: number): void; onDone(): void }) {
  const { t } = useI18n();
  const segs = useMemo(() => tapSegments(task.text), [task.text]);
  const [tapped, setTapped] = useState<number | undefined>();
  const shownAt = useRef(now());
  const show = (s: string) => pack.text.typography.display(s);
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
          {show(sg.text)}
        </span>
      ) : (
        <button key={k} type="button" className="seg seg-tap" data-start={sg.start} aria-pressed={tapped === k} onClick={() => tap(k)}>
          {show(sg.text)}
        </button>
      ),
    );
    pos = sg.end;
  });
  if (pos < task.text.length) parts.push(<span key="tail">{show(task.text.slice(pos))}</span>);
  return (
    <div className="stack" data-testid="notice" data-span={`${task.span[0]},${task.span[1]}`}>
      <p>
        {t('notice.prompt')} <strong lang={task.meaningLang}>{task.meaning}</strong>
      </p>
      <p className="tl" lang={pack.manifest.bcp47}>
        {parts}
      </p>
      {done && (
        <p aria-live="polite" className={hit ? 'ok' : 'muted'}>
          {hit ? `✓ ${t('session.correct')}` : t('notice.here')}
        </p>
      )}
      {done && (
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={onDone}>
          {t('common.continue')}
        </button>
      )}
    </div>
  );
}
