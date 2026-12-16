// UI_SPEC §3.3 session end, ADR-0048/0056: calm — three honest facts (minutes, reviews, new items), the daily ring,
// [Done] docked at the bottom edge, [One more mini-round?]. No "come back tomorrow" pressure, no score.
// Learner check S3: the very first lesson's finish (and the fallback for a pack without places) wears the journey look of
// the stamp moment — the place's picture, display heading, facts, ring — with no confetti and no mascot. It writes no
// stamp: the first stamp comes with the first visit from the Journal (ADR-0056 P1, amended).
import { useEffect, useState } from 'react';
import type { PackScene } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useDailyGoal } from '../../state/goal';
import { useServices } from '../../state/services';
import { GoalCaption, GoalRing } from '../../ui/components/GoalRing';
import { CountUp } from '../../ui/components/CountUp';
import { FinishRewards, type SessionRewards } from './Rewards';
import { Confetti } from '../../ui/components/Confetti';
import { focusOnMount } from '../../ui/components/focusOnMount';
import { SceneArt } from '../../ui/components/journey/Scene';
import { useJourney } from '../journey/context';
import { NextTeaserFor } from '../journey/NextTeaser';

export interface FinishPlace {
  scene: PackScene;
  /** the place's name in the target language, and its language tag */
  nameTl: string;
  tlLang: string;
  /** the city in the reader's language */
  city: string;
}

export function SessionFinish({ lang, sessionId, startedAt, recalled, fresh, pieces = 0, rewards, chime, onMore, onDone, firstFor, place }: { /** the lesson's language (the next-time teaser) */ lang?: string; sessionId: string; /** ms; the minutes shown here are the ones stored with the session, so this ring and the Journal's agree */ startedAt: number; /** checked-correct typed recalls only (misses never count) */ recalled: number; fresh: number; pieces?: number; /** ADR-0080: what the session collected (long-term memory, most in a row) */ rewards?: SessionRewards; /** ADR-0080: play the "complete" chime (rewardSoundAllowed: screen context, sound on) */ chime: boolean; onMore(): void; onDone(): void; firstFor?: string; /** where the lesson happened (the first lesson: today's place) */ place?: FinishPlace }) {
  const s = useServices();
  const { t } = useI18n();
  const { tj } = useJourney();
  // the same rounding as the stored session (SessionRunner.finish: tenths of a minute)
  const [actual] = useState(() => Math.round((s.clock.now().getTime() - startedAt) / 6000) / 10);
  const minutes = Math.round(actual);
  const goal = useDailyGoal({ id: sessionId, minutes: actual });
  useEffect(() => {
    if (chime) s.sfx.play('complete');
  }, [s, chime]);
  const title = firstFor && place ? tj('journey.first.title', { city: place.city }) : t('session.endTitle');
  return (
    <main className="screen j-moment" data-testid="session-finish">
      <span className="j-burst" aria-hidden="true" />
      {!firstFor && <Confetti />}
      <h1>{title || t('session.endTitle')}</h1>
      <section className="j-card">
        {place && (
          <figure className="j-photo j-photo-wide">
            <SceneArt scene={place.scene} />
            <figcaption lang={place.tlLang}>{place.nameTl}</figcaption>
          </figure>
        )}
        {firstFor && (
          <p className="keep-words j-first" data-testid="first-win">
            {t('finish.first', { lang: firstFor })}
          </p>
        )}
        {firstFor && place && (
          <p className="j-quiet" data-testid="first-stamp-note">
            {tj('journey.first.note')}
          </p>
        )}
      </section>
      <p className="sr-only" aria-live="polite">
        {t('session.endSummary', { r: recalled, n: fresh })}
      </p>
      {pieces > 0 && (
        <p className="j-quiet" data-testid="end-pieces">
          {t('session.endPieces', { p: pieces })}
        </p>
      )}
      <ul className="j-facts" aria-hidden="true">
        <li>
          {minutes < 1 ? <b>&lt;1</b> : <CountUp value={minutes} />}
          {t(minutes <= 1 ? 'finish.minute' : 'finish.minutes')}
        </li>
        <li>
          <CountUp value={recalled} />
          {t('finish.reviews')}
        </li>
        <li>
          <CountUp value={fresh} />
          {t('finish.new')}
        </li>
      </ul>
      <FinishRewards sessionId={sessionId} {...(rewards ? { rewards } : {})} />
      {goal && (
        <div className="j-ringrow">
          <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} />
          <GoalCaption done={goal.done} goal={goal.goal} unit={t('goal.unit')} note={goal.goal > 0 && goal.done >= goal.goal ? t('goal.reached') : t('goal.today')} />
        </div>
      )}
      {lang && <NextTeaserFor lang={lang} />}
      <div className="j-dock">
        <button type="button" className="j-cta" data-testid="finish-done" ref={focusOnMount} onClick={onDone}>
          {t('common.done')}
        </button>
      </div>
      {!firstFor && (
        <button type="button" className="j-cta quiet" onClick={onMore}>
          {t('session.oneMore')}
        </button>
      )}
    </main>
  );
}
