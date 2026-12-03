// UI_SPEC §3.3 session end, ADR-0048: calm and rewarding — mascot (large), three honest facts (minutes, reviews, new
// items), the daily ring filling up, [One more mini-round?] [Done]. No "come back tomorrow" pressure, no score.
import { useEffect, useState } from 'react';
import { useI18n } from '../../state/i18n';
import { useDailyGoal } from '../../state/goal';
import { useProfile } from '../../state/profile';
import { Confetti } from './Lesson';
import { useServices } from '../../state/services';
import { MascotLine } from '../../ui/components/Mascot';
import { GoalRing } from '../../ui/components/GoalRing';

export function SessionFinish({ sessionId, minutes, retrievals, fresh, pieces = 0, onMore, onDone, firstFor }: { sessionId: string; minutes: number; retrievals: number; fresh: number; pieces?: number; onMore(): void; onDone(): void; firstFor?: string }) {
  const s = useServices();
  const { t } = useI18n();
  const { profile } = useProfile();
  const goal = useDailyGoal({ id: sessionId, minutes });
  const [calm, setCalm] = useState(true);
  useEffect(() => {
    s.sfx.play('complete');
    if (profile) void s.repos.core.getSetting<boolean>(profile.id, 'calm').then((c) => setCalm(c ?? false));
  }, [s, profile]);
  return (
    <main className="screen finish" data-testid="session-finish">
      {!calm && <Confetti />}
      <h1>{t('session.endTitle')}</h1>
      <MascotLine event="sessionEnd" reaction="celebrate" size={120} />
      {firstFor && (
        <p className="card" data-testid="first-win">
          {t('finish.first', { lang: firstFor })}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {t('session.endSummary', { r: retrievals, n: fresh })}
      </p>
      {pieces > 0 && (
        <p className="muted small" data-testid="end-pieces">
          {t('session.endPieces', { p: pieces })}
        </p>
      )}
      <div className="finish-stats" aria-hidden="true">
        <div className="stat">
          <strong>{minutes}</strong>
          {t('finish.minutes')}
        </div>
        <div className="stat" style={{ animationDelay: '80ms' }}>
          <strong>{retrievals}</strong>
          {t('finish.reviews')}
        </div>
        <div className="stat" style={{ animationDelay: '160ms' }}>
          <strong>{fresh}</strong>
          {t('finish.new')}
        </div>
      </div>
      {goal && (
        <div className="goal finish-goal">
          <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} unit={t('goal.unit')} />
          <p className="muted">{goal.goal > 0 && goal.done >= goal.goal ? t('goal.reached') : t('goal.today')}</p>
        </div>
      )}
      <div className="stack">
        <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={onDone}>
          {t('common.done')}
        </button>
        {!firstFor && (
          <button type="button" className="btn btn-wide" onClick={onMore}>
            {t('session.oneMore')}
          </button>
        )}
      </div>
    </main>
  );
}
