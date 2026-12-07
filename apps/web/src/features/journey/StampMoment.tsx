// ADR-0056 stamp moment: the end of a session at a place in the Journey shell. The passport gets its stamp ("I was
// there" — a visit, never a score, never taken away), the journal gets the session's verified line in the learner's
// own words, with the same three honest facts and daily ring as the classic finish screen. Mastery is not touched and
// the copy says so. Optional: a short voice note of the line (opt-in per entry, on the device only).
import { helpLangs } from '@lw/core';
import { useEffect, useState, type ReactNode } from 'react';
import type { JourneyText, OutputAttempt, VisitResult } from '@lw/core';
import { useDailyGoal } from '../../state/goal';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { GoalCaption, GoalRing } from '../../ui/components/GoalRing';
import { focusOnMount } from '../../ui/components/focusOnMount';
import { Skeleton } from '../../ui/components/Screen';
import { Stamp } from '../../ui/components/journey/Parts';
import { SceneArt } from '../../ui/components/journey/Scene';
import { glossOf } from '../../ui/components/journey/vars';
import { dateLabel, useJourney } from './context';
import { VoiceNote } from './VoiceNote';
import { lineLabelKey } from './lineLabel';
import { RealLifeCard } from './RealLifeCard';

export default function StampMoment({ lang, placeId, sessionId, startedAt, attempts, retrievals, fresh, pieces = 0, onDone, onMore, fallback }: { lang: string; placeId: string; sessionId: string; startedAt: number; attempts: readonly OutputAttempt[]; retrievals: number; fresh: number; /** answers built from word pieces (ADR-0047: never counted as recalled) */ pieces?: number; onDone(): void; onMore(): void; /** the classic finish screen: shown when the pack has no such place */ fallback: ReactNode }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { tj, journey, ready } = useJourney();
  const { profile } = useProfile();
  // the same rounding as the stored session (SessionRunner.finish: tenths of a minute)
  const [actual] = useState(() => Math.round((s.clock.now().getTime() - startedAt) / 6000) / 10);
  const minutes = Math.round(actual);
  const goal = useDailyGoal({ id: sessionId, minutes: actual });
  const [visit, setVisit] = useState<VisitResult | undefined>();
  const place = journey?.places.find((p) => p.id === placeId);
  const profileId = profile?.id;

  useEffect(() => {
    if (!place || !profileId) return;
    let live = true;
    s.sfx.play('complete');
    void s.journey.finishVisit({ profileId, lang, placeId, sessionId, attempts, minutes: actual, recalled: retrievals, fresh }).then((v) => live && setVisit(v));
    return () => {
      live = false;
    };
  }, [s, place?.id, profileId, sessionId]);

  if (!ready) return <Skeleton label={t('common.loading')} />;
  if (!place || !profile) return <>{fallback}</>;
  const tl = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack;
  const bcp = tl?.manifest.bcp47 ?? '';
  const g = (x: JourneyText) => glossOf(x, helpLangs(profile));
  const city = g(place.city);
  const date = dateLabel(visit?.stamp.ts ?? s.clock.now().getTime(), uiLang);
  const line = visit?.entry.line;

  return (
    <main className="screen j-moment" data-testid="stamp-moment" data-place={placeId}>
      <h1>{tj(visit && !visit.firstVisit ? 'journey.stamp.again' : 'journey.stamp.title', { city })}</h1>
      <section className="j-card">
        <div className="j-card-top">
          <figure className="j-photo">
            <SceneArt scene={place.scene} />
            <figcaption lang={bcp}>{place.name.text}</figcaption>
          </figure>
          {visit && <Stamp fresh city={city} cityTl={place.city.text} placeTl={place.name.text} date={date} tlLang={bcp} label={tj('journey.stamp.label', { city, date })} size={112} />}
        </div>
        {visit &&
          (line ? (
            <div data-testid="journal-line">
              <p className="j-label">{tj('journey.stamp.yourLine')}</p>
              <p className="j-line" lang={bcp}>
                {tl ? tl.text.typography.display(line) : line}
              </p>
              <p className="j-quiet" data-testid="journal-line-source" data-source={visit.entry.lineFormat ?? 'typed'}>{tj(lineLabelKey(visit.entry.lineFormat))}</p>
            </div>
          ) : (
            <p className="j-quiet" data-testid="journal-noline">
              {tj('journey.page.noLine')}
            </p>
          ))}
        {visit && line && s.recorder && <VoiceNote lang={lang} entryId={visit.entry.id} profileId={profile.id} />}
      </section>
      {visit && place.realLife && <RealLifeCard realLife={place.realLife} tlLang={bcp} display={(x) => (tl ? tl.text.typography.display(x) : x)} gloss={g} uiLang={uiLang} />}
      <p className="sr-only" aria-live="polite">
        {t('session.endSummary', { r: retrievals, n: fresh })}
      </p>
      {pieces > 0 && (
        <p className="j-quiet" data-testid="end-pieces">
          {t('session.endPieces', { p: pieces })}
        </p>
      )}
      <ul className="j-facts" aria-hidden="true">
        <li>
          <b>{minutes < 1 ? '<1' : minutes}</b>
          {t(minutes <= 1 ? 'finish.minute' : 'finish.minutes')}
        </li>
        <li>
          <b>{retrievals}</b>
          {t('finish.reviews')}
        </li>
        <li>
          <b>{fresh}</b>
          {t('finish.new')}
        </li>
      </ul>
      {goal && (
        <div className="j-ringrow">
          <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} />
          <GoalCaption done={goal.done} goal={goal.goal} unit={t('goal.unit')} note={goal.goal > 0 && goal.done >= goal.goal ? t('goal.reached') : t('goal.today')} />
        </div>
      )}
      <p className="j-quiet" data-testid="stamp-note">
        {tj('journey.stamp.note')}
      </p>
      {/* learner check S2-6: the main action is docked at the bottom edge, so it is on the first screen at any height */}
      <div className="j-dock">
        <button type="button" className="j-cta" data-testid="stamp-close" ref={focusOnMount} onClick={onDone}>
          {tj('journey.stamp.close')}
        </button>
      </div>
      <button type="button" className="j-cta quiet" data-testid="stamp-walk" onClick={onMore}>
        {tj('journey.walk')}
        <small>{tj('journey.walkSub')}</small>
      </button>
    </main>
  );
}
