// ADR-0048 addendum (owner decision, 3 Dec 2026): illustrated empty states — the world's mascot in its "thinking" pose
// on a small drawn island (CSS only, own work), with the message in a speech bubble. Calm wording, no nagging (rule 11).
import type { ReactNode } from 'react';
import { MascotSlot } from './Mascot';

export function EmptyState({ children, testId }: { children: ReactNode; testId?: string }) {
  return (
    <div className="empty-state">
      <div className="empty-art" aria-hidden="true">
        <span className="empty-spark s1" />
        <span className="empty-spark s2" />
        <span className="empty-spark s3" />
        <MascotSlot expression="thinking" size={120} />
        <span className="empty-island" />
      </div>
      <p className="empty-msg" {...(testId ? { 'data-testid': testId } : {})}>
        {children}
      </p>
    </div>
  );
}
