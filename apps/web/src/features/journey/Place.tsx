// ADR-0056 §6 phase 3 — the place screen (UI_SPEC §3.2): arriving at today's place. The scene fills the train
// window, the guide says one line in the target language, the ticket's plan is repeated (steps and minutes) and ONE
// button starts the visit: the normal mixed session (ALGORITHMS §9) with this place as its scene. The session ends on
// the stamp moment. Nothing is locked, nothing is counted here; an address the pack does not know goes back home.
// Level + visits (owner decision 9 Dec 2026): a place whose level the learner has not reached yet says calmly when it
// opens and offers no start (only open places are visited).
import { Suspense, lazy, useEffect, useState } from 'react';
import { helpLangs, openPlaceIds, opensAtOf, plotProgress } from '@lw/core';
import type { JourneyText, StampRow } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { focusOnMount } from '../../ui/components/focusOnMount';
import { Skeleton } from '../../ui/components/Screen';
import { WindowView } from '../../ui/components/journey/Scene';
import { glossOf } from '../../ui/components/journey/vars';
import { useJourney } from './context';
import { GuideCard } from './GuideCard';
import { planSession, ticketOf } from '../session/planSession';
import { plotLineId } from './plotText';
import { usePlaceLevel } from './usePlaceLevel';
import { useTour } from './useTour';
import { HeadInfo } from '../../ui/components/InfoButton';

// ADR-0062: the chapter's opening scene and the first-day tour, each its own chunk
const PlotScene = lazy(() => import('./PlotScene'));
const TourCard = lazy(() => import('./TourCard'));
const FoodStop = lazy(() => import('./FoodStop'));

const SKILLS = ['listen', 'speak', 'read', 'write'] as const;

export default function Place({ lang, placeId, query }: { lang: string; placeId: string; query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const { tj, journey, plot, ready, lang: journeyLang } = useJourney();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const minutes = Number(query.minutes ?? 5) || 5;
  const context = query.context ?? 'home';
  const [plan, setPlan] = useState<{ steps: number; min: number } | undefined>();
  const [stamps, setStamps] = useState<StampRow[] | undefined>();
  const place = journeyLang === lang ? journey?.places.find((p) => p.id === placeId) : undefined;
  const pl = langs.find((l) => l.lang === lang);
  const settled = ready && journeyLang === lang;
  const tour = useTour('place');
  const lvl = usePlaceLevel(lang);

  useEffect(() => {
    // an unknown place (or a pack without places): nothing to arrive at
    if (settled && (!place || !pl || !entry)) nav.go('/', { replace: true });
  }, [settled, place, pl, entry, nav]);

  useEffect(() => {
    if (!profile || !pl || !entry) return;
    let live = true;
    // learner check S3: planned the way the lesson plans it — the same step count as the lesson's "1 / n"
    void planSession({ s, entry, profile, langs, lang, minutes, context, soundOff: query.sound === 'off', ...(query.first !== '1' ? { place: placeId } : {}) }).then(({ plan: p }) => live && setPlan(ticketOf(p)));
    void s.journey.stamps(profile.id, lang).then((x) => live && setStamps(x.stamps));
    return () => {
      live = false;
    };
  }, [s, profile, pl, entry, langs, lang, minutes, context, query.sound, placeId]);

  if (!settled || !place || !journey || !profile || !entry || !stamps || !lvl.ready) return <Skeleton label={t('common.loading')} />;
  const tl = entry.pack.manifest.bcp47;
  const g = (x: JourneyText) => glossOf(x, helpLangs(profile));
  const guide = journey.guide;
  // at the place she says the short "shall we?" line; the invitation that names the place was on the Journal
  const line = guide.greetings.find((x) => !x.placeId) ?? guide.greetings[0];
  const visits = stamps.filter((x) => x.placeId === place.id).length;
  // ADR-0062 §2: the first visit of a chapter at this place opens with the guide's scene (in place of her short line)
  const story = plot ? plotProgress(plot, journey.places, stamps, s.clock.localDayKey(s.clock.now()), lvl.level) : undefined;
  const isOpen = openPlaceIds(journey.places, lvl.level, stamps).has(place.id);
  const opening = story && story.step.kind === 'start' && story.step.placeId === place.id ? story.chapters[story.step.chapter] : undefined;
  const start = () => {
    if (tour.tip === 2) tour.to(3);
    go();
  };
  const go = () => nav.go(`/session/new?lang=${encodeURIComponent(lang)}&minutes=${minutes}&context=${context}${query.sound === 'off' ? '&sound=off' : ''}&place=${encodeURIComponent(place.id)}`, { replace: true });
  const ride = !plan ? '…' : plan.steps === 0 ? tj('journey.ticket.rest') : tj(plan.steps === 1 ? 'journey.ticket.step' : 'journey.ticket.steps', { n: plan.steps, min: plan.min });

  return (
    <main className="screen j-place" data-testid="place" data-place={place.id}>
      <div className="appbar topbar j-place-top">
        <button type="button" className="iconbtn j-round" aria-label={tj('journey.place.back')} onClick={() => nav.go('/', { replace: true })}>
          <Icon name="close" />
        </button>
        <p className="j-label">{tj('journey.place.arrived', { city: place.city.text })}</p>
      </div>
      <header className="j-place-head">
        <h1 className="j-place-name" lang={tl}>
          {place.name.text}
        </h1>
        <p className="j-quiet">
          <span lang={tl}>{place.city.text}</span> · {g(place.name)}
        </p>
      </header>
      <WindowView scene={place.scene} label={tj('journey.window', { place: g(place.name) })} people />
      {tour.tip === 2 && (
        <Suspense fallback={null}>
          <TourCard tip={2} text={tj('journey.tour.2')} next={{ label: tj('journey.tour.next'), onClick: () => tour.to(3) }} skip={{ label: tj('journey.tour.skip'), onClick: () => tour.to(5) }} />
        </Suspense>
      )}
      {opening?.chapter.start ? (
        <Suspense fallback={null}>
          <PlotScene lang={lang} heading={tj('journey.plot.chapter', { n: opening.n, city: g(place.city) })} lines={opening.chapter.start.map((x, i) => ({ id: plotLineId(opening.chapter.id, 'start', i), line: x }))} stop={opening.chapter.stop} testId="plot-start" />
        </Suspense>
      ) : (
        line && <GuideCard entry={entry} guide={guide} line={line} variety={place.variety} />
      )}
      <section className="j-here" aria-labelledby="j-here">
        <HeadInfo title={tj('journey.place.today')} className="j-label" id="j-here" info={<p>{tj('journey.place.mixed')}</p>} />
        <ul className="j-skills">
          {SKILLS.map((k) => (
            <li key={k}>{tj(`journey.skill.${k}`)}</li>
          ))}
        </ul>
        {visits > 0 && (
          <p className="j-quiet" data-testid="place-visits">
            {tj('journey.passport.visits', { n: visits })}
          </p>
        )}
      </section>
      {isOpen && entry.pack.food && (
        <Suspense fallback={null}>
          <FoodStop entry={entry} placeId={place.id} variety={place.variety} gloss={(x) => g({ text: '', gloss: x.gloss })} />
        </Suspense>
      )}
      <div className="j-dock">
        {isOpen ? (
          <button type="button" className="j-cta" data-testid="place-go" ref={focusOnMount} onClick={start} disabled={plan?.steps === 0}>
            {tj('journey.place.start')}
            <small data-testid="place-ride">{ride}</small>
          </button>
        ) : (
          <p className="j-quiet" data-testid="place-opens">
            {tj('journey.place.opens', { city: g(place.city), level: lvl.label(opensAtOf(place)) })}
          </p>
        )}
      </div>
    </main>
  );
}
