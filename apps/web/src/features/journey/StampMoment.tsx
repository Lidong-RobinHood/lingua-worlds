// ADR-0056 stamp moment, design A (ADR-0083, owner 17 Dec 2026): finish → stamp → hop → "Next stop". The passport
// gets its stamp ("I was there" — a visit, never a score, never taken away), shown big; three big numbers (recalled,
// new, most in a row) count up; then the night train drives along the rail to where the stamps now put it (ADR-0083
// addendum: a soft clack-clack when reward sounds are allowed; reduced motion shows the new place at once, silently),
// and ONE gold button, "Board" (ADR-0089: one name for every start),
// starts the next lesson straight away, the way the Journal's Board does. ADR-0089 (Fable item 3): the rail sits right
// under the title and the numbers, is scrolled into view before the train drives, the stamp shrinks on short screens
// and the first-day tip comes below the rail, so the drive is never under the dock; the very first lesson ends here too. The journal line, the voice note, the real-life tips and
// the honest note that mastery is checked elsewhere are one tap away ("More"). Mastery is not touched. When the next
// lesson would have nothing to do, the main action is the Journal's calm alternative (the bookshop), never a dead end.
import { chaptersClosed, helpLangs, plotProgress, railHop, railView } from '@lw/core';
import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { JourneyText, OutputAttempt, PlotChapter, StampRow, VisitResult } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import type { SessionRewards } from '../session/Rewards';
import { Confetti } from '../../ui/components/Confetti';
import { Icon } from '../../ui/components/Icon';
import { focusOnMount } from '../../ui/components/focusOnMount';
import { Skeleton } from '../../ui/components/Screen';
import { Stamp } from '../../ui/components/journey/Parts';
import { Poster } from '../../ui/components/journey/Scene';
import { Rail } from '../../ui/components/journey/Rail';
import { railDriveSeconds } from '../../ui/components/journey/railGeom';
import { glossOf } from '../../ui/components/journey/vars';
import { HOME_PREFS, boardHref, hopSound, railLabel, railStops, stampAction, type HomePrefs } from './board';
import { planSession, ticketOf } from '../session/planSession';
import { dateLabel, useJourney } from './context';
import { FinishFacts } from './FinishFacts';
import { VoiceNote } from './VoiceNote';
import { lineLabelKey } from './lineLabel';
import { RealLifeCard } from './RealLifeCard';
import { NextTeaserFor } from './NextTeaser';
import { plotLineId } from './plotText';
import { posterUrl } from './posterUrl';
import { usePlaceLevel } from './usePlaceLevel';
import { useTour } from './useTour';

/** ms before the train drives off: the stamp lands first (matches --hop-delay on the stamp moment, journey.css). */
const HOP_AT = 1300;

// ADR-0062: the chapter's closing scene and the first-day tour, each its own chunk
const PlotScene = lazy(() => import('./PlotScene'));
const TourCard = lazy(() => import('./TourCard'));

export default function StampMoment({ lang, placeId, sessionId, startedAt, attempts, retrievals, fresh, freshWords = [], pieces = 0, rewards, chime, onDone, onMore, walk, fallback }: { lang: string; placeId: string; sessionId: string; startedAt: number; attempts: readonly OutputAttempt[]; retrievals: number; fresh: number; /** ADR-0091 (Fable item 12): the new words met, for "1 new word — forma" */ freshWords?: readonly { text: string; lang?: string }[]; /** answers built from word pieces (ADR-0047: never counted as recalled) */ pieces?: number; /** ADR-0080: what the session collected (long-term memory, most in a row) */ rewards?: SessionRewards; /** ADR-0080: play the "complete" chime (rewardSoundAllowed: screen context, sound on) */ chime: boolean; onDone(): void; /** absent: the short walk would be empty (or is not known yet) */ onMore?(): void; walk: 'pending' | 'yes' | 'no'; /** the classic finish screen: shown when the pack has no such place */ fallback: ReactNode }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { tj, journey, plot, ready } = useJourney();
  const { profile, langs } = useProfile();
  const nav = useNav();
  const lvl = usePlaceLevel(lang);
  // ADR-0094: what opened places as it stood before this lesson — the drive toward the next city starts there
  const lvlBefore = usePlaceLevel(lang, sessionId);
  // the same rounding as the stored session (SessionRunner.finish: tenths of a minute)
  const [actual] = useState(() => Math.round((s.clock.now().getTime() - startedAt) / 6000) / 10);
  const minutes = Math.round(actual);
  const [visit, setVisit] = useState<VisitResult | undefined>();
  /** the stamps after this visit (the rail before = without this visit's stamp) */
  const [stamps, setStamps] = useState<StampRow[] | undefined>();
  const [prefs, setPrefs] = useState<HomePrefs>(HOME_PREFS);
  const [prefsRead, setPrefsRead] = useState(false);
  /** the next lesson's planned steps (the Journal's rule: none → the bookshop instead of "Next stop") */
  const [nextSteps, setNextSteps] = useState<number | undefined>();
  /** ADR-0062: the chapter this visit closed (its end scene and clue play here), with its number */
  const [closed, setClosed] = useState<{ chapter: PlotChapter; n: number } | undefined>();
  const tour = useTour('stamp');
  /** ADR-0106: the place's poster has arrived; the stamp then lands on it */
  const [postcard, setPostcard] = useState(false);
  /** the rail's box: scrolled into view before the train drives off (ADR-0089) */
  const railRef = useRef<HTMLDivElement>(null);
  const place = journey?.places.find((p) => p.id === placeId);
  const profileId = profile?.id;

  useEffect(() => {
    if (!place || !profileId) return;
    let live = true;
    if (chime) s.sfx.play('complete');
    void s.repos.core.getSetting<HomePrefs>(profileId, 'home').then((p) => {
      if (!live) return;
      if (p) setPrefs(p);
      setPrefsRead(true);
    });
    void s.journey.finishVisit({ profileId, lang, placeId, sessionId, attempts, minutes: actual, recalled: retrievals, fresh }).then(async (v) => {
      if (!live) return;
      setVisit(v);
      // the stamps before this visit and after it: the rail's hop, and did this visit close a chapter? (also when the
      // moment is shown again)
      const { stamps } = await s.journey.stamps(profileId, lang);
      if (!live) return;
      setStamps(stamps);
      if (!plot || !journey) return;
      const before = stamps.filter((x) => x.id !== v.stamp.id);
      const done = chaptersClosed(plot, journey.places, before, stamps)[0];
      const n = done ? (plotProgress(plot, journey.places, stamps, '')?.chapters.find((c) => c.chapter.id === done.id)?.n ?? 0) : 0;
      if (live && done) setClosed({ chapter: done, n });
    });
    return () => {
      live = false;
    };
  }, [s, place?.id, profileId, sessionId]);

  const dayKey = s.clock.localDayKey(s.clock.now());
  // ADR-0094: before and after this lesson, each with its own opening (the start level and the words and patterns met
  // then and now) — the train drives a little toward the next city after every lesson
  const stampsBefore = useMemo(() => (stamps && visit ? stamps.filter((x) => x.id !== visit.stamp.id) : undefined), [stamps, visit]);
  const [after, before] = useMemo(
    () =>
      journey && stamps && stampsBefore && lvl.ready && lvlBefore.ready ? [railView(journey, plot, stamps, dayKey, lvl.opening), railView(journey, plot, stampsBefore, dayKey, lvlBefore.opening)] : [undefined, undefined],
    [journey, plot, stamps, stampsBefore, dayKey, lvl.ready, lvl.opening, lvlBefore.ready, lvlBefore.opening],
  );
  // never backwards on screen (nothing a level estimate does can move it; an older view shows the token staying put)
  const hop = before && after ? railHop(before, after) : undefined;
  const nextPlaceId = after?.nextPlaceId ?? placeId;

  // ADR-0083 addendum: the train drives off once the stamp has landed; the clack-clack with it only when it really
  // moves, reward sounds are allowed and motion is full (reduced motion shows the new place at once, silently; focus
  // mode keeps it quiet in the adapter). Leaving the screen stops it.
  const sound = hopSound(hop, chime, s.appearance.resolve(s.appearance.readPrefs()).motion === 'reduced');
  const driveStops = after && journey ? railStops(after, journey) : [];
  const readerGloss = (x: JourneyText) => (profile ? glossOf(x, helpLangs(profile)) : x.text);
  const driveS = sound && hop ? railDriveSeconds(driveStops.length, hop.from, hop.at, driveStops.findIndex((x) => x.kind === 'next')) : 0;
  // ADR-0089: the drive is seen — the rail comes into view (above the dock) as soon as it is drawn, before the train leaves
  const railShown = !!(after && hop);
  useEffect(() => {
    if (railShown) railRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [railShown]);
  useEffect(() => {
    if (!sound || !driveS) return;
    let started = false;
    const id = setTimeout(() => {
      started = true;
      s.sfx.drive(driveS);
    }, HOP_AT);
    return () => {
      clearTimeout(id);
      if (started) s.sfx.cancel();
    };
  }, [s, sound, driveS]);

  // the next lesson planned the way the Journal plans it (after this lesson's answers are stored)
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  useEffect(() => {
    if (!visit || !prefsRead || !profile || !entry || stampAction(prefs, 0) === 'next') return;
    let live = true;
    void planSession({ s, entry, profile, langs, lang, minutes: prefs.minutes, context: prefs.context, soundOff: prefs.sound === 'off', place: nextPlaceId }).then(
      ({ plan }) => live && setNextSteps(ticketOf(plan).steps),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [s, visit?.stamp.id, prefsRead, prefs.minutes, prefs.context, prefs.sound, nextPlaceId]);

  if (!ready) return <Skeleton label={t('common.loading')} />;
  if (!place || !profile) return <>{fallback}</>;
  const tl = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack;
  const bcp = tl?.manifest.bcp47 ?? '';
  const g = (x: JourneyText) => glossOf(x, helpLangs(profile));
  const city = g(place.city);
  const poster = posterUrl(s, lang, place);
  const date = dateLabel(visit?.stamp.ts ?? s.clock.now().getTime(), uiLang);
  const line = visit?.entry.line;
  const stops = after && journey ? railStops(after, journey, readerGloss) : [];
  const newWord = fresh === 1 && freshWords.length === 1 ? { text: freshWords[0]!.lang ? freshWords[0]!.text : tl ? tl.text.typography.display(freshWords[0]!.text) : freshWords[0]!.text, lang: freshWords[0]!.lang ?? bcp } : undefined;
  const glossStop = (id: string) => {
    const p = journey?.places.find((x) => x.id === id);
    return p ? g(p.city) : journey && id === stops[0]?.id ? g(journey.rail.origin.city) : '';
  };
  const leaveTour = () => {
    if (tour.tip === 3) tour.to(4);
  };
  const next = () => {
    leaveTour();
    nav.go(boardHref(lang, nextPlaceId, prefs), { replace: true });
  };
  const rest = stampAction(prefs, nextSteps) === 'rest';

  return (
    <main className="screen j-moment j-moment-a" data-testid="stamp-moment" data-place={placeId} data-walk={walk}>
      <span className="j-burst" aria-hidden="true" />
      <Confetti />
      {/* ADR-0091 (Fable item 15): the first screen is one block as tall as the space above the dock, so the optional
          walk below it starts under the dock (never half cut above it) and comes up whole when scrolled to */}
      <div className="j-moment-top">
      <div className="j-hero" data-postcard={(visit && postcard) || undefined}>
        {/* ADR-0106: the place as a painted postcard, the stamp lands on it; without the picture the stamp stands alone */}
        {visit && poster && <Poster src={poster} onReady={() => setPostcard(true)} />}
        {visit ? <Stamp fresh city={city} cityTl={place.city.text} placeTl={place.name.text} date={date} tlLang={bcp} label={tj('journey.stamp.label', { city, date })} size={168} /> : <span className="j-hero-wait" aria-hidden="true" />}
      </div>
      <h1>
        {tj(visit && !visit.firstVisit ? 'journey.stamp.again' : 'journey.stamp.title', { city: place.city.text })}
        {/* the reading for a beginner (京都 → Kyoto): the reader's name of the city, small (ADR-0089) */}
        {city !== place.city.text && <small className="j-h1-gloss">{city}</small>}
      </h1>
      <FinishFacts
        sessionId={sessionId}
        minutes={actual}
        recalled={retrievals}
        fresh={fresh}
        {...(newWord ? { newWord } : {})}
        {...(rewards ? { rewards } : {})}
        rail={
          <div ref={railRef} className="j-moment-rail">
            {after && hop && journey && <Rail stops={stops} at={hop.at} from={hop.from} {...(after.visit ? { visit: after.visit } : {})} tlLang={bcp} label={railLabel(after, stops, tj, glossStop)} testId="stamp-rail" />}
          </div>
        }
      />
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
      {/* design A: the details are one tap away */}
      <details className="j-more" data-testid="stamp-more">
        <summary>
          <Icon name="down" size={18} />
          {tj('journey.more')}
        </summary>
        <div className="j-more-body">
          {visit &&
            (line ? (
              <div data-testid="journal-line">
                <p className="j-label">{tj('journey.stamp.yourLine')}</p>
                <p className="j-line" lang={bcp}>
                  {tl ? tl.text.typography.display(line) : line}
                </p>
                <p className="j-quiet" data-testid="journal-line-source" data-source={visit.entry.lineFormat ?? 'typed'}>
                  {tj(lineLabelKey(visit.entry.lineFormat))}
                </p>
              </div>
            ) : (
              <p className="j-quiet" data-testid="journal-noline">
                {tj('journey.page.noLine')}
              </p>
            ))}
          {visit && line && s.recorder && <VoiceNote lang={lang} entryId={visit.entry.id} profileId={profile.id} />}
          <p className="j-quiet">
            {/* ADR-0089 (Fable item 25): a lesson counts as at least one minute */}
            {Math.max(1, minutes)} {t(minutes <= 1 ? 'finish.minute' : 'finish.minutes')}
          </p>
          {pieces > 0 && (
            <p className="j-quiet" data-testid="end-pieces">
              {t('session.endPieces', { p: pieces })}
            </p>
          )}
          {visit && place.realLife && <RealLifeCard realLife={place.realLife} tlLang={bcp} display={(x) => (tl ? tl.text.typography.display(x) : x)} gloss={g} uiLang={uiLang} />}
          {visit && <NextTeaserFor lang={lang} refresh={visit.stamp.id} />}
          <p className="j-quiet" data-testid="stamp-note">
            {tj('journey.stamp.note')}
          </p>
        </div>
      </details>
      </div>
      {/* learner check S2-6: the main action is docked at the bottom edge, so it is on the first screen at any height */}
      <div className="j-dock j-dock-two">
        <button
          type="button"
          className="iconbtn j-round"
          data-testid="stamp-close"
          aria-label={tj('journey.stamp.close')}
          onClick={() => {
            leaveTour();
            onDone();
          }}
        >
          <Icon name="close" />
        </button>
        {rest ? (
          // nothing to do right now: the Journal's calm next step (reading only, nothing graded), never a dead end
          <button
            type="button"
            className="j-cta"
            data-testid="stamp-bookshop"
            ref={focusOnMount}
            onClick={() => {
              leaveTour();
              nav.go(`/library/${encodeURIComponent(lang)}`, { replace: true });
            }}
          >
            {tj('journey.rest.cta')}
            <small>{tj('journey.rest.sub')}</small>
          </button>
        ) : (
          <button type="button" className="j-cta j-go" data-testid="stamp-next" ref={focusOnMount} onClick={next}>
            <span className="j-go-label">
              <Icon name="play" size={22} />
              {tj('journey.boardGo')}
            </span>
          </button>
        )}
      </div>
      {/* it starts below the dock, so arriving a moment later moves nothing */}
      {onMore && (
        <button type="button" className="j-cta quiet" data-testid="stamp-walk" onClick={onMore}>
          {tj('journey.walk')}
          <small>{tj('journey.walkSub')}</small>
        </button>
      )}
    </main>
  );
}
