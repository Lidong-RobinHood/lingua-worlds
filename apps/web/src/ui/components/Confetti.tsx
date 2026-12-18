// Shared celebration confetti (ADR-0080 finish screen, ADR-0081 milestone / weekly-goal card): a fixed set of CSS
// pieces (no randomness, no library), decorative only. Hidden under reduced motion (OS or data-motion) and in focus
// mode (data-focus), see confetti.css.
import type { CSSProperties } from 'react';
import './confetti.css';

const PIECES = 18;

export function Confetti({ testId = 'confetti' }: { testId?: string }) {
  return (
    <span className="rw-confetti" aria-hidden="true" data-testid={testId}>
      {Array.from({ length: PIECES }, (_, k) => (
        <i key={k} style={{ '--k': k, '--x': `${((k * 37) % 100) - 50}vw`, '--r': `${(k * 71) % 360}deg`, '--d': `${(k % 6) * 70}ms` } as CSSProperties} />
      ))}
    </span>
  );
}
