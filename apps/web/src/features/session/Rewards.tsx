// ADR-0080 moment-to-moment rewards (owner 16 Dec 2026): the praise word and the "N in a row" pill in the right-answer
// panel, the finish screen's extra count-up tiles and the personal-best line. Presentation only: nothing here
// reads or writes ratings, review events, FSRS or mastery (golden rule 6). No streak-loss copy, no red (golden rule 11).
// CSS only (rewards.css); reduced motion keeps colour and text, focus mode hides the combo flourish (the
// finish confetti is the shared ui/components/Confetti).
import { useEffect, useState } from 'react';
import { BEST_COMBO_KEY, REWARDS, personalBest } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { CountUp } from '../../ui/components/CountUp';
import { Icon } from '../../ui/components/Icon';
import { PRAISE } from './praise';
import './rewards.css';


/** What a right answer shows: a praise word (or "Got it this time!" on a re-ask), and the combo at a milestone. */
export interface AnswerReward {
  praise?: number;
  again?: boolean;
  combo?: number;
}

/** ADR-0082 (design A): the praise word as the right-answer panel's headline (the ✓ stamp beside it). */
export function PraiseWord({ reward, fallback }: { reward: AnswerReward; fallback: string }) {
  const { t } = useI18n();
  if (reward.praise === undefined && !reward.again) return <span>{fallback}</span>;
  return (
    <span className="rw-praise" data-testid="praise">
      {reward.again ? t('reward.gotItNow') : t(PRAISE[reward.praise ?? 0] ?? PRAISE[0])}
    </span>
  );
}

/** The praise line in the panel body (`praise: false` when the praise word is the headline) and the combo pill. */
export function RewardLine({ reward, praise = true }: { reward: AnswerReward; praise?: boolean }) {
  const { t } = useI18n();
  const word = praise && (reward.praise !== undefined || reward.again);
  if (!word && !reward.combo) return null;
  return (
    <p className="rw-line" data-testid="reward">
      {word && (
        <span className="rw-praise" data-testid="praise">
          {reward.again ? t('reward.gotItNow') : t(PRAISE[reward.praise ?? 0] ?? PRAISE[0])}
        </span>
      )}
      {reward.combo ? (
        <span className="rw-combo" data-testid="combo" data-n={reward.combo}>
          <Icon name="sparkle" size={18} />
          {t('reward.combo', { n: reward.combo })}
        </span>
      ) : null}
    </p>
  );
}

/** What the session collected for the finish screen. */
export interface SessionRewards {
  /** items whose FSRS stability crossed REWARDS.longTermStabilityDays in this session */
  longTerm: number;
  /** the longest run of right answers in this session */
  bestCombo: number;
}

/**
 * The stored best combo (core settings, per profile) and whether this session beat it. Idempotent per session: the
 * record keeps the value before this session, so the finish screen shown again (or remounted) says the same thing.
 */
export function usePersonalBest(profileId: string | undefined, sessionId: string, sessionBest: number): { best: number; beaten: boolean } | undefined {
  const s = useServices();
  const [out, setOut] = useState<{ best: number; beaten: boolean } | undefined>();
  useEffect(() => {
    if (!profileId) return;
    let live = true;
    void (async () => {
      const rec = await s.repos.core.getSetting<{ best: number; sessionId?: string; before?: number | null } | null>(profileId, BEST_COMBO_KEY);
      const prev = rec && rec.sessionId === sessionId ? (rec.before ?? undefined) : rec?.best;
      const pb = personalBest(prev, sessionBest);
      if (!rec || rec.sessionId !== sessionId || rec.best !== pb.best)
        await s.repos.core.putSetting({ profileId, key: BEST_COMBO_KEY, value: { best: pb.best, sessionId, before: prev ?? null }, updatedAt: s.clock.now().getTime() });
      if (live) setOut(pb);
    })().catch(() => undefined);
    return () => {
      live = false;
    };
  }, [s, profileId, sessionId, sessionBest]);
  return out;
}

/** The extra count-up tiles (only when there is something to celebrate) and the personal-best line. */
export function FinishRewards({ rewards, sessionId }: { rewards?: SessionRewards; sessionId: string }) {
  const { t } = useI18n();
  const { profile } = useProfile();
  const pb = usePersonalBest(rewards ? profile?.id : undefined, sessionId, rewards?.bestCombo ?? 0);
  if (!rewards) return null;
  const showCombo = rewards.bestCombo >= REWARDS.comboFirst;
  return (
    <>
      {(rewards.longTerm > 0 || showCombo) && (
        <ul className="j-facts rw-tiles" data-testid="finish-rewards" aria-hidden="true">
          {rewards.longTerm > 0 && (
            <li data-testid="tile-longterm">
              <CountUp value={rewards.longTerm} />
              {t('finish.longTerm')}
            </li>
          )}
          {showCombo && (
            <li data-testid="tile-combo">
              <CountUp value={rewards.bestCombo} />
              {t('finish.bestCombo')}
            </li>
          )}
        </ul>
      )}
      {/* the tiles are a visual count-up (aria-hidden): screen readers get the same facts as plain text */}
      {rewards.longTerm > 0 && <p className="sr-only">{t('finish.longTermInfo', { n: rewards.longTerm })}</p>}
      {showCombo && (
        <p className="sr-only" data-testid="tile-combo-sr">
          {t('finish.bestComboInfo', { n: rewards.bestCombo })}
        </p>
      )}
      {pb?.beaten && (
        <p className="rw-best" role="status" data-testid="personal-best">
          <Icon name="sparkle" size={20} /> {t('finish.personalBest', { n: rewards.bestCombo })}
        </p>
      )}
    </>
  );
}
