// UI_SPEC §3.17a Library building blocks: status badge, level bar, skeleton, "How we track this", listen button.
import { useState } from 'react';
import type { LevelCount, LibraryStatus } from '@lw/core';
import { useServices } from '../../state/services';
import { useTLib } from './useLibrary';

/** Shape + text, never colour alone (UI_SPEC §7); no red (§1). */
const ICON: Record<LibraryStatus, string> = { 'not-in-course': '○', new: '✦', learning: '◐', mastered: '★', 'needs-refresh': '↻' };

export function StatusBadge({ status }: { status: LibraryStatus }) {
  const tLib = useTLib();
  return (
    <span className={`lib-status lib-status--${status}`} data-testid="lib-status" data-status={status}>
      <span aria-hidden="true" className="lib-status-icon">
        {ICON[status]}
      </span>
      {tLib(`library.status.${status}`)}
    </span>
  );
}

const pct = (n: number, total: number) => (total > 0 ? `${(100 * n) / total}%` : '0%');

/** Real counts only: mastered, needs refresh and learning as filled segments of the level's items. */
export function LevelBar({ label, count, kind, onSelect, selected }: { label: string; count: LevelCount; kind: 'grammar' | 'words'; onSelect?(): void; selected?: boolean }) {
  const tLib = useTLib();
  const text = tLib('library.levelProgress', { learning: count.learning, total: count.total, mastered: count.mastered });
  const body = (
    <>
      <span className="lib-levelbar-head">
        <strong>{label}</strong>
        <span className="muted small">{tLib(kind === 'grammar' ? 'library.countGrammar' : 'library.countWords', { n: count.total })}</span>
      </span>
      <span className="lib-bar" role="img" aria-label={`${label}: ${text}`}>
        <span className="lib-bar-seg lib-bar-seg--mastered" style={{ width: pct(count.mastered, count.total) }} />
        <span className="lib-bar-seg lib-bar-seg--refresh" style={{ width: pct(count.needsRefresh, count.total) }} />
        <span className="lib-bar-seg lib-bar-seg--learning" style={{ width: pct(count.learning, count.total) }} />
      </span>
      {/* ADR-0087: the bar shows it; the counts in words are for screen readers */}
      <span className="sr-only">
        {text}
        {count.needsRefresh > 0 && <span className="muted"> · {tLib('library.levelRefresh', { n: count.needsRefresh })}</span>}
        {count.inCourse > 0 && <span className="muted"> · {tLib('library.levelInCourse', { n: count.inCourse })}</span>}
      </span>
    </>
  );
  return onSelect ? (
    <button type="button" className="lib-levelbar" aria-pressed={!!selected} onClick={onSelect} data-testid="lib-levelbar">
      {body}
    </button>
  ) : (
    <div className="lib-levelbar" data-testid="lib-levelbar">
      {body}
    </div>
  );
}

export function Skeleton({ label }: { label: string }) {
  return (
    <div className="stack" aria-busy="true" aria-label={label} data-testid="lib-skeleton">
      <div className="lib-skel lib-skel--chips" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="lib-skel lib-skel--card" style={{ animationDelay: `${i * 90}ms` }} />
      ))}
    </div>
  );
}

/** The plain-words explanation of FSRS and the honest-mastery rule (no numbers beyond the rule itself). */
export function HowWeTrack() {
  const tLib = useTLib();
  return (
    <details className="card lib-how" data-testid="lib-how">
      <summary>
        <span aria-hidden="true">ⓘ </span>
        {tLib('library.howTitle')}
      </summary>
      <div className="lib-how-body stack">
        <p>{tLib('library.how1')}</p>
        <p>{tLib('library.how2')}</p>
        <p>{tLib('library.how3')}</p>
        <p>{tLib('library.how4')}</p>
        <p className="muted small">{tLib('library.how5')}</p>
      </div>
    </details>
  );
}

/** Plays a bundled clip through ClipPlayer; shown only when this build has the clip. */
export function ListenButton({ lang, clipHash, label }: { lang: string; clipHash: string | undefined; label: string }) {
  const s = useServices();
  const [playing, setPlaying] = useState(false);
  if (!clipHash || !s.clips.has(lang, clipHash)) return null;
  const play = async () => {
    setPlaying(true);
    try {
      await s.clips.play(lang, clipHash);
    } finally {
      setPlaying(false);
    }
  };
  return (
    <button type="button" className={`btn lib-listen${playing ? ' is-playing' : ''}`} aria-label={label} disabled={playing} onClick={() => void play()}>
      <span aria-hidden="true">{playing ? '♪' : '▶'}</span>
    </button>
  );
}
