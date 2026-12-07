// UI_SPEC §3.3 session end, ADR-0048: calm and rewarding — mascot (large), three honest facts (minutes, reviews, new
// items), the daily ring filling up, [One more mini-round?] [Done]. No "come back tomorrow" pressure, no score.
import { useEffect, useState } from 'react';
import { useI18n } from '../../state/i18n';
import { useDailyGoal } from '../../state/goal';
import { Confetti } from './Lesson';
import { useServices } from '../../state/services';
import { MascotLine } from '../../ui/components/Mascot';
import { GoalCaption, GoalRing } from '../../ui/components/GoalRing';

export function SessionFinish({ sessionId, startedAt, recalled, fresh, pieces = 0, onMore, onDone, firstFor }: { sessionId: string; /** ms; the minutes shown here are the ones stored with the session, so this ring and Today's agree */ startedAt: number; /** checked-correct typed recalls only (misses never count) */ recalled: number; fresh: number; pieces?: number; onMore(): void; onDone(): void; firstFor?: string }) {
  const s = useServices();
  const { t } = useI18n();
  // the same rounding as the stored session (SessionRunner.finish: tenths of a minute)
  const [actual] = useState(() => Math.round((s.clock.now().getTime() - startedAt) / 6000) / 10);
  const minutes = Math.round(actual);
  const goal = useDailyGoal({ id: sessionId, minutes: actual });
  useEffect(() => {
    s.sfx.play('complete');
  }, [s]);
  return (
    <main className="screen finish" data-testid="session-finish">
      <Confetti />
      <h1>{t('session.endTitle')}</h1>
      <MascotLine event="sessionEnd" reaction="celebrate" size={120} />
      {firstFor && (
        <p className="card keep-words" data-testid="first-win">
          {t('finish.first', { lang: firstFor })}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {t('session.endSummary', { r: recalled, n: fresh })}
      </p>
      {pieces > 0 && (
        <p className="muted small" data-testid="end-pieces">
          {t('session.endPieces', { p: pieces })}
        </p>
      )}
      <div className="finish-stats" aria-hidden="true">
        <div className="stat">
          <strong>{minutes < 1 ? '<1' : minutes}</strong>
          {t(minutes <= 1 ? 'finish.minute' : 'finish.minutes')}
        </div>
        <div className="stat" style={{ animationDelay: '80ms' }}>
          <strong>{recalled}</strong>
          {t('finish.reviews')}
        </div>
        <div className="stat" style={{ animationDelay: '160ms' }}>
          <strong>{fresh}</strong>
          {t('finish.new')}
        </div>
      </div>
      {goal && (
        <div className="goal finish-goal">
          <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} />
          <GoalCaption done={goal.done} goal={goal.goal} unit={t('goal.unit')} note={goal.goal > 0 && goal.done >= goal.goal ? t('goal.reached') : t('goal.today')} />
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
