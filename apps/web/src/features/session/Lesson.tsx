// ADR-0048 full-screen lesson shell (UI_SPEC §3.3): thin progress bar with "7 / 20" (no score), close button, the
// card, and the feedback panel that slides up from the bottom. "Not quite" is amber, never red (golden rule 11).
// The main button of every lesson screen stays on screen: sticky above the keyboard while asking (`.answer-dock`,
// `.bottom`), pinned under the scrolling content in the feedback panel.
// ADR-0056 phase 3: a session at a place wears the journey frame — the place's name in the top bar (target language
// first), the progress as a thin rail under it, and the place seen from the train window as a strip above the card.
// The strip steps aside while the keyboard is open and on a short screen, so the question and the main button keep
// their room.
import type { ReactNode } from 'react';
import { Icon } from '../../ui/components/Icon';

/** Where the session happens (journey frame): the place's own name, a quiet second line and the window strip. */
export interface LessonFrame {
  title: string;
  titleLang: string;
  sub: string;
  window: ReactNode;
}

export function LessonShell({ i, n, label, closeLabel, onClose, children, overlay, frame, pct: shown, filled, combo, answered }: { i: number; n: number; label: string; closeLabel: string; onClose(): void; children: ReactNode; overlay?: ReactNode; frame?: LessonFrame; /** ADR-0080: the bar's visible fill (endowed start) */ pct?: number; /** ADR-0080: items answered, incl. the one on screen once checked (the honest aria value); default `i` */ filled?: number; /** ADR-0080: a run of right answers is going (soft ring on the bar; it fades after a miss, no message) */ combo?: boolean; /** ADR-0080: an answer just filled its share (a gleam runs over the bar) */ answered?: boolean }) {
  const pct = shown ?? (n > 0 ? Math.round((Math.min(i, n) / n) * 100) : 0);
  return (
    <main className={`lesson${frame ? ' in-frame' : ''}`} data-testid="lesson">
      <div className="lesson-top">
        <button type="button" className="iconbtn" aria-label={closeLabel} onClick={onClose}>
          <Icon name="close" />
        </button>
        {frame && (
          <p className="lesson-where" data-testid="lesson-place">
            <b lang={frame.titleLang}>{frame.title}</b>
            <span>{frame.sub}</span>
          </p>
        )}
        <div className="pbar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={n} aria-valuenow={Math.min(filled ?? i, n)} data-testid="lesson-progress" data-combo={combo ? 'on' : undefined} data-answered={answered ? 'on' : undefined}>
          <span className="pbar-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="pbar-text" aria-hidden="true">
          {label}
        </span>
      </div>
      <h1 className="sr-only">{label}</h1>
      {frame && <div className="lesson-window">{frame.window}</div>}
      {/* ADR-0071: keyed by the step, so each card plays its short entry */}
      <div key={i} className="lesson-body stack">{children}</div>
      {overlay}
    </main>
  );
}

/** Slide-up feedback (correct / not quite) with the right answer and one big Continue button. `title` names the panel;
 * `headline` (ADR-0082) is what it shows big instead, e.g. the praise word on a right answer. */
export function FeedbackPanel({ tone, title, headline, children, action }: { tone: 'ok' | 'retry'; title: string; headline?: ReactNode; children: ReactNode; action: ReactNode }) {
  return (
    <>
      <div className="lesson-spacer" aria-hidden="true" />
      <section className="fb-panel" data-tone={tone} data-testid="feedback" aria-live="polite" aria-label={title}>
        <p className="fb-head">
          <span className="fb-ico" aria-hidden="true">
            <Icon name={tone === 'ok' ? 'check' : 'sparkle'} size={28} />
          </span>
          <strong className={tone === 'ok' ? 'ok' : 'retry'}>{headline ?? title}</strong>
        </p>
        {/* the content scrolls inside the panel; the main button stays pinned under it (always on screen) */}
        <div className="fb-body stack" tabIndex={0} data-testid="feedback-body">
          {children}
        </div>
        <div className="fb-action" data-testid="feedback-action">
          {action}
        </div>
      </section>
    </>
  );
}

