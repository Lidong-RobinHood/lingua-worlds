// ADR-0056 stamp moment: the end of a session at a place in the Journey shell. The passport gets its stamp ("I was
// there" — a visit, never a score, never taken away), the journal gets the session's verified line in the learner's
// own words, with the same three honest facts and daily ring as the classic finish screen. Mastery is not touched and
// the copy says so. Optional: a short voice note of the line (opt-in per entry, on the device only).
import { chaptersClosed, helpLangs, plotProgress } from '@lw/core';
import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import type { JourneyText, OutputAttempt, PlotChapter, VisitResult } from '@lw/core';
import { useDailyGoal } from '../../state/goal';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { GoalCaption, GoalRing } from '../../ui/components/GoalRing';
import { CountUp } from '../../ui/components/CountUp';
import { FinishRewards, type SessionRewards } from '../session/Rewards';
import { Confetti } from '../../ui/components/Confetti';
import { focusOnMount } from '../../ui/components/focusOnMount';
import { Skeleton } from '../../ui/components/Screen';
import { Stamp } from '../../ui/components/journey/Parts';
import { SceneArt } from '../../ui/components/journey/Scene';
import { glossOf } from '../../ui/components/journey/vars';
import { dateLabel, useJourney } from './context';
import { VoiceNote } from './VoiceNote';
import { lineLabelKey } from './lineLabel';
import { RealLifeCard } from './RealLifeCard';
import { NextTeaserFor } from './NextTeaser';
import { plotLineId } from './plotText';
import { useTour } from './useTour';

// ADR-0062: the chapter's closing scene and the first-day tour, each its own chunk
const PlotScene = lazy(() => import('./PlotScene'));
const TourCard = lazy(() => import('./TourCard'));

export default function StampMoment({ lang, placeId, sessionId, startedAt, attempts, retrievals, fresh, pieces = 0, rewards, chime, onDone, onMore, fallback }: { lang: string; placeId: string; sessionId: string; startedAt: number; attempts: readonly OutputAttempt[]; retrievals: number; fresh: number; /** answers built from word pieces (ADR-0047: never counted as recalled) */ pieces?: number; /** ADR-0080: what the session collected (long-term memory, most in a row) */ rewards?: SessionRewards; /** ADR-0080: play the "complete" chime (rewardSoundAllowed: screen context, sound on) */ chime: boolean; onDone(): void; onMore(): void; /** the classic finish screen: shown when the pack has no such place */ fallback: ReactNode }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { tj, journey, plot, ready } = useJourney();
  const { profile } = useProfile();
  // the same rounding as the stored session (SessionRunner.finish: tenths of a minute)
  const [actual] = useState(() => Math.round((s.clock.now().getTime() - startedAt) / 6000) / 10);
  const minutes = Math.round(actual);
  const goal = useDailyGoal({ id: sessionId, minutes: actual });
  const [visit, setVisit] = useState<VisitResult | undefined>();
  /** ADR-0062: the chapter this visit closed (its end scene and clue play here), with its number */
  const [closed, setClosed] = useState<{ chapter: PlotChapter; n: number } | undefined>();
  const tour = useTour('stamp');
  const place = journey?.places.find((p) => p.id === placeId);
  const profileId = profile?.id;

  useEffect(() => {
    if (!place || !profileId) return;
    let live = true;
    if (chime) s.sfx.play('complete');
    void s.journey.finishVisit({ profileId, lang, placeId, sessionId, attempts, minutes: actual, recalled: retrievals, fresh }).then(async (v) => {
      if (!live) return;
      setVisit(v);
      if (!plot || !journey) return;
      // the stamps before this visit and after it: did this visit close a chapter? (also when the moment is shown again)
      const { stamps } = await s.journey.stamps(profileId, lang);
      const before = stamps.filter((x) => x.id !== v.stamp.id);
      const done = chaptersClosed(plot, journey.places, before, stamps)[0];
      const n = done ? (plotProgress(plot, journey.places, stamps, '')?.chapters.find((c) => c.chapter.id === done.id)?.n ?? 0) : 0;
      if (live && done) setClosed({ chapter: done, n });
    });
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
      <span className="j-burst" aria-hidden="true" />
      <Confetti />
      <h1>{tj(visit && !visit.firstVisit ? 'journey.stamp.again' : 'journey.stamp.title', { city: place.city.text })}</h1>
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
      {tour.tip === 3 && visit && (
        <Suspense fallback={null}>
          <TourCard tip={3} text={tj('journey.tour.3')} next={{ label: tj('journey.tour.next'), onClick: () => tour.to(4) }} skip={{ label: tj('journey.tour.skip'), onClick: () => tour.to(5) }} />
        </Suspense>
      )}
      {closed?.chapter.end && (
        <Suspense fallback={null}>
          <PlotScene
            lang={lang}
            heading={tj('journey.plot.closed', { n: closed.n })}
            stop={closed.chapter.stop}
            lines={closed.chapter.end.map((x, i) => ({ id: plotLineId(closed.chapter.id, 'end', i), line: x }))}
            clue={{ label: tj('journey.plot.clue'), id: plotLineId(closed.chapter.id, 'clue'), line: closed.chapter.clue }}
            testId="plot-end"
          />
        </Suspense>
      )}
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
          {minutes < 1 ? <b>&lt;1</b> : <CountUp value={minutes} />}
          {t(minutes <= 1 ? 'finish.minute' : 'finish.minutes')}
        </li>
        <li>
          <CountUp value={retrievals} />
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
      {visit && <NextTeaserFor lang={lang} refresh={visit.stamp.id} />}
      <p className="j-quiet" data-testid="stamp-note">
        {tj('journey.stamp.note')}
      </p>
      {/* learner check S2-6: the main action is docked at the bottom edge, so it is on the first screen at any height */}
      <div className="j-dock">
        <button
          type="button"
          className="j-cta"
          data-testid="stamp-close"
          ref={focusOnMount}
          onClick={() => {
            if (tour.tip === 3) tour.to(4);
            onDone();
          }}
        >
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
