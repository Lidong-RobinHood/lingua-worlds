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

export function LessonShell({ i, n, label, closeLabel, onClose, children, overlay, frame }: { i: number; n: number; label: string; closeLabel: string; onClose(): void; children: ReactNode; overlay?: ReactNode; frame?: LessonFrame }) {
  const pct = n > 0 ? Math.round((Math.min(i, n) / n) * 100) : 0;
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
        <div className="pbar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={n} aria-valuenow={Math.min(i, n)} data-testid="lesson-progress">
          <span className="pbar-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="pbar-text" aria-hidden="true">
          {label}
        </span>
      </div>
      <h1 className="sr-only">{label}</h1>
      {frame && <div className="lesson-window">{frame.window}</div>}
      <div className="lesson-body stack">{children}</div>
      {overlay}
    </main>
  );
}

/** Slide-up feedback (correct / not quite) with the right answer and one big Continue button. */
export function FeedbackPanel({ tone, title, children, action, mascot }: { tone: 'ok' | 'retry'; title: string; children: ReactNode; action: ReactNode; mascot?: ReactNode }) {
  return (
    <>
      <div className="lesson-spacer" aria-hidden="true" />
      <section className="fb-panel" data-tone={tone} data-testid="feedback" aria-live="polite" aria-label={title}>
        <p className="fb-head">
          <span className="fb-ico" aria-hidden="true">
            <Icon name={tone === 'ok' ? 'check' : 'sparkle'} size={28} />
          </span>
          <strong className={tone === 'ok' ? 'ok' : 'retry'}>{title}</strong>
          {mascot && <span className="fb-mascot">{mascot}</span>}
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

const COLOURS = ['var(--c-primary)', 'var(--c-accent)', 'var(--c-ornament-2)', 'var(--c-ok)', 'var(--c-ornament)'];
/** Gentle CSS confetti (decorative; hidden for reduced motion, calm and focus mode in base.css). Deterministic layout. */
export function Confetti({ pieces = 28 }: { pieces?: number }) {
  return (
    <div className="confetti" aria-hidden="true" data-testid="confetti">
      {Array.from({ length: pieces }, (_, k) => {
        const x = (k * 37) % 100;
        const style = { left: `${x}%`, animationDelay: `${(k % 7) * 90}ms`, ['--c' as string]: COLOURS[k % COLOURS.length], ['--dx' as string]: `${((k * 53) % 120) - 60}px`, ['--rot' as string]: `${360 + ((k * 97) % 360)}deg` };
        return <i key={k} style={style} />;
      })}
    </div>
  );
}
