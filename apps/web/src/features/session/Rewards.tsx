// ADR-0080 moment-to-moment rewards (owner 16 Dec 2026): the praise word and the "N in a row" pill in the right-answer
// panel, the finish screen's confetti, extra count-up tiles and the personal-best line. Presentation only: nothing here
// reads or writes ratings, review events, FSRS or mastery (golden rule 6). No streak-loss copy, no red (golden rule 11).
// CSS only (rewards.css); reduced motion keeps colour and text, focus mode hides the confetti and the combo flourish.
import { useEffect, useState, type CSSProperties } from 'react';
import { BEST_COMBO_KEY, REWARDS, personalBest } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { CountUp } from '../../ui/components/CountUp';
import { Icon } from '../../ui/components/Icon';
import './rewards.css';

/** The praise words (i18n keys); REWARDS.praiseWords of them, picked by index in core. */
const PRAISE = ['reward.praise.0', 'reward.praise.1', 'reward.praise.2', 'reward.praise.3', 'reward.praise.4', 'reward.praise.5', 'reward.praise.6', 'reward.praise.7'] as const;

/** What a right answer shows: a praise word (or "Got it this time!" on a re-ask), and the combo at a milestone. */
export interface AnswerReward {
  praise?: number;
  again?: boolean;
  combo?: number;
}

export function RewardLine({ reward }: { reward: AnswerReward }) {
  const { t } = useI18n();
  if (reward.praise === undefined && !reward.again && !reward.combo) return null;
  return (
    <p className="rw-line" data-testid="reward">
      {(reward.praise !== undefined || reward.again) && (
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

/** Finish-screen confetti: a fixed set of CSS pieces (no randomness, no library), off with reduced motion / focus. */
const PIECES = 18;
export function Confetti() {
  return (
    <span className="rw-confetti" aria-hidden="true" data-testid="confetti">
      {Array.from({ length: PIECES }, (_, k) => (
        <i key={k} style={{ '--k': k, '--x': `${((k * 37) % 100) - 50}vw`, '--r': `${(k * 71) % 360}deg`, '--d': `${(k % 6) * 70}ms` } as CSSProperties} />
      ))}
    </span>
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
      {rewards.longTerm > 0 && <p className="sr-only">{t('finish.longTermInfo', { n: rewards.longTerm })}</p>}
      {pb?.beaten && (
        <p className="rw-best" role="status" data-testid="personal-best">
          <Icon name="sparkle" size={20} /> {t('finish.personalBest', { n: rewards.bestCombo })}
        </p>
      )}
    </>
  );
}
