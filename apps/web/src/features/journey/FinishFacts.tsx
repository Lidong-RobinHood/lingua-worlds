// ADR-0083 (design A): the end of a lesson in three big numbers — recalled, new, most in a row — counted up, then a
// row of small badges: the daily ring (minutes today), what reached long-term memory, a new personal best. Honest
// numbers only (UI_SPEC §1.7): the same counts the session stored; word-pieces answers are never "recalled". The
// numbers are decorative for screen readers; each one is also said once in words.
import type { ReactNode } from 'react';
import type { SessionRewards } from '../session/Rewards';
import { usePersonalBest } from '../session/Rewards';
import { useDailyGoal } from '../../state/goal';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { CountUp } from '../../ui/components/CountUp';
import { GoalCaption, GoalRing } from '../../ui/components/GoalRing';
import { Icon } from '../../ui/components/Icon';

export function FinishFacts({ sessionId, minutes, recalled, fresh, newWord, rewards, rail }: { sessionId: string; /** this lesson's minutes, as stored (tenths) */ minutes: number; recalled: number; fresh: number; /** ADR-0091 (Fable item 12): the one new word, shown with its number ("1 new word — forma") */ newWord?: { text: string; lang: string }; rewards?: SessionRewards; /** ADR-0089: the stamp moment's rail, right under the numbers (above the badges) so the drive is on the first screen */ rail?: ReactNode }) {
  const { t } = useI18n();
  const { profile } = useProfile();
  const goal = useDailyGoal({ id: sessionId, minutes });
  const best = rewards?.bestCombo ?? 0;
  const pb = usePersonalBest(rewards ? profile?.id : undefined, sessionId, best);
  return (
    <>
      {/* ADR-0091 (Fable item 12): only numbers that say something — a zero (or a "row" of one) is left out, so the first
          lesson reads as a win: "1 new word — forma" */}
      {(recalled > 0 || fresh > 0 || best > 1) && (
        <ul className="j-facts j-big" aria-hidden="true" data-count={[recalled > 0, fresh > 0, best > 1].filter(Boolean).length}>
          {recalled > 0 && (
            <li data-testid="tile-recalled">
              <CountUp value={recalled} />
              {t('finish.reviews')}
            </li>
          )}
          {fresh > 0 && (
            <li data-testid="tile-new">
              <CountUp value={fresh} />
              {newWord ? (
                <span className="j-new-word">
                  {t('finish.newWord')}<span aria-hidden="true"> — </span><b lang={newWord.lang}>{newWord.text}</b>
                </span>
              ) : (
                t('finish.new')
              )}
            </li>
          )}
          {best > 1 && (
            <li data-testid="tile-combo">
              <CountUp value={best} />
              {t('finish.bestCombo')}
            </li>
          )}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">
        {t('session.endSummary', { r: recalled, n: fresh })}
      </p>
      <p className="sr-only" data-testid="tile-combo-sr">
        {t('finish.bestComboInfo', { n: best })}
      </p>
      {rail}
      <div className="j-badges">
        {goal && (
          <span className="j-badge-ring">
            <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} />
            <GoalCaption done={goal.done} goal={goal.goal} unit={t('goal.unit')} note={goal.goal > 0 && goal.done >= goal.goal ? t('goal.reached') : undefined} />
          </span>
        )}
        {!!rewards?.longTerm && (
          <span className="j-badge" data-testid="tile-longterm">
            <Icon name="sparkle" size={20} />
            <b aria-hidden="true">{rewards.longTerm}</b>
            <span className="sr-only">{t('finish.longTermInfo', { n: rewards.longTerm })}</span>
          </span>
        )}
        {pb?.beaten && (
          <span className="j-badge rw-best" role="status" data-testid="personal-best">
            <Icon name="sparkle" size={20} /> {t('finish.personalBest', { n: best })}
          </span>
        )}
      </div>
    </>
  );
}
