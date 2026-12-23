// UI_SPEC §3.3 session end, ADR-0048/0056, design A (ADR-0083): three big honest numbers (recalled, new, most in a
// row), the daily ring as a badge, the details one tap away, [Done] docked at the bottom edge, [One more mini-round?].
// No "come back tomorrow" pressure, no score.
// Learner check S3: the fallback for a pack without places wears the journey look of the stamp moment — display
// heading, facts, ring — with no mascot. ADR-0089 (Fable item 4): the very first lesson of a pack WITH places ends on the
// stamp moment (its first stamp); this screen is its fallback only.
import { useEffect, useState } from 'react';
import type { PackScene } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useServices } from '../../state/services';
import type { SessionRewards } from './Rewards';
import { Icon } from '../../ui/components/Icon';
import { FinishFacts } from '../journey/FinishFacts';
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

export function SessionFinish({ lang, sessionId, startedAt, recalled, fresh, pieces = 0, rewards, chime, onMore, onDone, firstFor, place }: { /** the lesson's language (the next-time teaser) */ lang?: string; sessionId: string; /** ms; the minutes shown here are the ones stored with the session, so this ring and the Journal's agree */ startedAt: number; /** checked-correct typed recalls only (misses never count) */ recalled: number; fresh: number; pieces?: number; /** ADR-0080: what the session collected (long-term memory, most in a row) */ rewards?: SessionRewards; /** ADR-0080: play the "complete" chime (rewardSoundAllowed: screen context, sound on) */ chime: boolean; /** absent: that round would be empty */ onMore?(): void; onDone(): void; firstFor?: string; /** where the lesson happened (the first lesson: today's place) */ place?: FinishPlace }) {
  const s = useServices();
  const { t } = useI18n();
  const { tj } = useJourney();
  // the same rounding as the stored session (SessionRunner.finish: tenths of a minute)
  const [actual] = useState(() => Math.round((s.clock.now().getTime() - startedAt) / 6000) / 10);
  const minutes = Math.round(actual);
  useEffect(() => {
    if (chime) s.sfx.play('complete');
  }, [s, chime]);
  const title = firstFor && place ? tj('journey.first.title', { city: place.city }) : t('session.endTitle');
  return (
    <main className="screen j-moment j-moment-a" data-testid="session-finish">
      <span className="j-burst" aria-hidden="true" />
      {!firstFor && <Confetti />}
      {place && (
        <figure className="j-photo j-photo-wide">
          <SceneArt scene={place.scene} />
          <figcaption lang={place.tlLang}>{place.nameTl}</figcaption>
        </figure>
      )}
      <h1>{title || t('session.endTitle')}</h1>
      {firstFor && (
        <p className="keep-words j-first" data-testid="first-win">
          {t('finish.first', { lang: firstFor })}
        </p>
      )}
      <FinishFacts sessionId={sessionId} minutes={actual} recalled={recalled} fresh={fresh} {...(rewards ? { rewards } : {})} />
      <details className="j-more" data-testid="finish-more">
        <summary>
          <Icon name="down" size={18} />
          {tj('journey.more')}
        </summary>
        <div className="j-more-body">
          <p className="j-quiet">
            {Math.max(1, minutes)} {t(minutes <= 1 ? 'finish.minute' : 'finish.minutes')}
          </p>
          {pieces > 0 && (
            <p className="j-quiet" data-testid="end-pieces">
              {t('session.endPieces', { p: pieces })}
            </p>
          )}
          {firstFor && place && (
            <p className="j-quiet" data-testid="first-stamp-note">
              {tj('journey.first.note')}
            </p>
          )}
          {lang && <NextTeaserFor lang={lang} />}
        </div>
      </details>
      <div className="j-dock">
        <button type="button" className="j-cta" data-testid="finish-done" ref={focusOnMount} onClick={onDone}>
          {t('common.done')}
        </button>
      </div>
      {!firstFor && onMore && (
        <button type="button" className="j-cta quiet" onClick={onMore}>
          {t('session.oneMore')}
        </button>
      )}
    </main>
  );
}
