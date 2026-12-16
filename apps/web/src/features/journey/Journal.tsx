// ADR-0056 Journal home (UI_SPEC §3.2): the first screen holds the next stop, the view from the train window as a
// header strip, today's ticket (= today's session plan, with the time choice and the place/sound choice as two ticket
// chips) and ONE start. Below: the daily-minutes ring, the guide's invitation and the earlier journal pages in the
// learner's own words, each with the stamp of its visit. The passport itself is in Me (owner decision 9 Dec 2026: one
// passport). The place is the session's scene — the engine still builds the normal
// mixed session (ALGORITHMS §9); a short day simply has fewer steps. No points, no streaks, nothing "missed" (golden
// rule 11). A pack without journey data gets the same screen without a place (plain ticket, no window, no pages).
import { UpdateBanner, WhatsNew } from '../home/UpdateBanner';
import { ScriptOffer } from '../script/ScriptOffer';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { EPISODE_MINUTES, deepBudgetOf, helpLangs, openPlaces, parseExplain, plotProgress, todayPlace } from '@lw/core';
import type { JournalPage, JourneyText, PassportPlace, StampRow } from '@lw/core';
import { RESUME_KEY, resumeFor, type ResumePoint } from '../session/resume';
import { planSession, ticketOf } from '../session/planSession';
import { GOAL_CHOICES, useDailyGoal } from '../../state/goal';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useToast } from '../../state/toast';
import { GoalCaption, GoalRing } from '../../ui/components/GoalRing';
import { Icon } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { LangSwitch, OfflineBadge } from '../../ui/components/LangSwitch';
import { Pills, Sheet, Skeleton } from '../../ui/components/Screen';
import { Stamp, Ticket } from '../../ui/components/journey/Parts';
import { TrainStrip, WindowView } from '../../ui/components/journey/Scene';
import { glossOf } from '../../ui/components/journey/vars';
import { dateLabel, useJourney } from './context';
import { ChapterCard } from './ChapterCard';
import { GuideCard } from './GuideCard';
import { lineLabelKey } from './lineLabel';
import { nextReady } from './restLine';
import { usePlaceLevel } from './usePlaceLevel';
import { useTour } from './useTour';

// below the first screen: loaded after the first paint
const HomeFun = lazy(() => import('../home/HomeFun').then((m) => ({ default: m.HomeFun })));
// ADR-0058: the station kiosk (one tip a day from the Library corner); its own chunk, below the ticket
const CornerKiosk = lazy(() => import('../library/corner/CornerKiosk').then((m) => ({ default: m.CornerKiosk })));
const RecapCard = lazy(() => import('../commute/RecapCard').then((m) => ({ default: m.RecapCard })));
// ADR-0081: milestone / weekly-goal celebration and the weekly goal card, one small chunk
const RewardsCelebration = lazy(() => import('../rewards/HomeRewards').then((m) => ({ default: m.RewardsCelebration })));
const WeeklyGoalCard = lazy(() => import('../rewards/HomeRewards').then((m) => ({ default: m.WeeklyGoalCard })));
const CultureStrip = lazy(() => import('../culture/CultureStrip').then((m) => ({ default: m.CultureStrip })));
// ADR-0062: the story sheet and the first-day tour, each its own chunk
const PlotSheet = lazy(() => import('./PlotSheet'));
const TourCard = lazy(() => import('./TourCard'));
const LevelCoverageNote = lazy(() => import('../onboarding/LevelNote').then((m) => ({ default: m.LevelCoverageNote })));

const CONTEXTS = ['transit-screen', 'home', 'desk', 'transit-audio', 'walk', 'gym', 'car'] as const;
/** §12: audio contexts open the commute player (episodes of 10–45 min). */
const AUDIO_CONTEXTS: readonly string[] = ['transit-audio', 'walk', 'gym', 'car'];
const MINUTES = [2, 5, 15, 30, 60] as const;
const SOUND = ['on', 'off'] as const;
/** The remembered choices of the start (setting `home`): where, how long, sound. */
interface HomePrefs {
  context: (typeof CONTEXTS)[number];
  minutes: number;
  /** §12 episode length for the audio contexts. */
  episode?: number;
  /** UI_SPEC §3.2: off → text-first session (floor fallback). */
  sound?: (typeof SOUND)[number];
}

export default function Journal() {
  const { ready, lang: journeyLang, journey } = useJourney();
  const { currentLang } = useProfile();
  const { t } = useI18n();
  if (!ready || (journey && journeyLang !== currentLang)) return <Skeleton label={t('common.loading')} />;
  return <JournalHome key={currentLang} />;
}

function JournalHome() {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { tj, journey, plot } = useJourney();
  const nav = useNav();
  const toast = useToast();
  const { profile, langs, currentLang: lang } = useProfile();
  const goal = useDailyGoal();
  const [prefs, setPrefs] = useState<HomePrefs>({ context: 'home', minutes: 5 });
  const [plan, setPlan] = useState<{ steps: number; min: number; why: string[] } | undefined>();
  /** learner check round 6 (N6): with no steps today, when the next review is ready */
  const [next, setNext] = useState<ReturnType<typeof nextReady>>();
  const [resume, setResume] = useState<ResumePoint | undefined>();
  const [book, setBook] = useState<{ stamps: StampRow[]; places: PassportPlace[]; pages: JournalPage[] } | undefined>();
  const [sheet, setSheet] = useState<'time' | 'place' | 'goal' | 'story' | undefined>();
  const [showWhy, setShowWhy] = useState(false);
  const [tick, setTick] = useState(0);
  const touched = useRef(false);
  // ADR-0062 §4: the first-day tour begins here (first day only, nothing stamped yet)
  const tour = useTour('journal', journey ? { stamps: book?.stamps.length } : undefined);
  // owner decision 9 Dec 2026 (level + visits): which places are open comes from the learner's level estimate
  const lvl = usePlaceLevel(lang);
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const tl = entry?.pack.manifest.bcp47 ?? '';
  const audio = AUDIO_CONTEXTS.includes(prefs.context);
  const episode = prefs.episode ?? 15;

  useEffect(() => {
    if (!profile || !lang) return;
    let live = true;
    void s.repos.core.getSetting<HomePrefs>(profile.id, 'home').then((p) => live && p && !touched.current && setPrefs(p));
    void s.repos.core.getSetting<ResumePoint | null>(profile.id, RESUME_KEY).then((r) => live && setResume(resumeFor(r, lang, s.clock.localDayKey(s.clock.now()))));
    return () => {
      live = false;
    };
  }, [s, profile, lang]);

  useEffect(() => {
    if (!profile || !lang || !journey) return;
    let live = true;
    void Promise.all([s.journey.stamps(profile.id, lang), s.journey.journal(profile.id, lang, 20)]).then(([st, pages]) => live && setBook({ ...st, pages }));
    return () => {
      live = false;
    };
  }, [s, profile, lang, journey, tick]);

  // Fable check (ADR-0076): the ticket plans with today's place like the lesson does (its food card is the culture touch)
  const todayId = journey ? todayPlace(openPlaces(journey.places, lvl.ready ? lvl.level : 0, book?.stamps ?? []), book?.stamps ?? [], s.clock.localDayKey(s.clock.now()))?.place.id : undefined;
  useEffect(() => {
    if (!profile || !lang || !entry || !langs.some((l) => l.lang === lang)) return;
    let live = true;
    // learner check S3: the ticket plans the lesson the way the lesson does, so its step count is the lesson's counter
    void planSession({ s, entry, profile, langs, lang, minutes: prefs.minutes, context: prefs.context, soundOff: prefs.sound === 'off', ...(todayId ? { place: todayId } : {}) }).then(async ({ plan: p }) => {
      const tk = ticketOf(p);
      // learner check round 6 (N6): no steps usually means today's new items are met and the reviews come later
      const cards = tk.steps ? [] : await (await s.repos.lang(lang)).listCards(profile.id);
      if (!live) return;
      setNext(tk.steps ? undefined : nextReady(cards, s.clock.now().getTime(), (ts) => s.clock.localDayKey(new Date(ts))));
      setPlan({ ...tk, why: p.explanation ?? [] });
    });
    return () => {
      live = false;
    };
  }, [s, profile, langs, lang, entry, prefs.minutes, prefs.context, prefs.sound, todayId]);

  if (!profile || !lang || !entry) return null;
  const manifest = entry.pack.manifest;
  const readerLangs = helpLangs(profile);
  const g = (x: JourneyText) => glossOf(x, readerLangs);
  const dayKey = s.clock.localDayKey(s.clock.now());
  // today's trip is always an open place (while a gated level loads: only the places open at the start)
  const today = journey ? todayPlace(openPlaces(journey.places, lvl.ready ? lvl.level : 0, book?.stamps ?? []), book?.stamps ?? [], dayKey) : undefined;
  // ADR-0062: the story so far, from the stamps and the level (shown once both are read, so a returning learner never sees chapter 1 flash)
  const story = journey && plot && book && lvl.ready ? plotProgress(plot, journey.places, book.stamps, dayKey, lvl.level) : undefined;
  const place = today?.place;
  const fromPlace = journey?.places.find((p) => p.id === today?.fromPlaceId && p.id !== place?.id);
  const from = fromPlace ? { city: fromPlace.city, station: fromPlace.station } : journey?.rail.origin;
  const guide = journey?.guide;
  const greeting = guide && place ? (guide.greetings.find((x) => x.placeId === place.id) ?? guide.greetings.find((x) => !x.placeId) ?? guide.greetings[0]) : undefined;
  const guideName = guide ? g(guide.name) : '';
  // owner decision 11 Dec 2026 (declutter, show less at first): until the first visit is stamped, the home holds only the
  // place, the ticket and the start — story chapter, corner tip, "this week" and journal pages appear after it
  const settled = !journey || (!!book && book.stamps.length > 0);
  const placeNote = place ? (place.factCheck === 'not-rechecked' ? tj('journey.unreviewed') : place.review === 'unreviewed' ? tj('journey.unreviewedChecked') : undefined) : undefined;
  const packName = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest.displayName.native ?? l;

  // functional update: quick taps in a row each build on the latest choice
  const save = (patch: Partial<HomePrefs>) => {
    touched.current = true;
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      void s.repos.core.putSetting({ profileId: profile.id, key: 'home', value: next, updatedAt: s.clock.now().getTime() });
      return next;
    });
  };
  const l = encodeURIComponent(lang);
  const at = place ? `&place=${encodeURIComponent(place.id)}` : '';
  const visitPlace = (placeId: string) => nav.go(`/place/${l}/${encodeURIComponent(placeId)}?minutes=${prefs.minutes}&context=${AUDIO_CONTEXTS.includes(prefs.context) ? 'home' : prefs.context}${prefs.sound === 'off' ? '&sound=off' : ''}`);
  const board = () => {
    if (tour.tip === 1) tour.to(2);
    boardNow();
  };
  const boardNow = () =>
    resume
      ? nav.go(`/session/new?lang=${l}&minutes=${resume.minutes}&context=${resume.context}${resume.sound === 'off' ? '&sound=off' : ''}&resume=1${at}`)
      : audio
        ? nav.go(`/commute?lang=${l}&minutes=${episode}&context=${prefs.context}`)
        : place
          ? nav.go(`/place/${l}/${encodeURIComponent(place.id)}?minutes=${prefs.minutes}&context=${prefs.context}${prefs.sound === 'off' ? '&sound=off' : ''}`)
          : nav.go(`/session/new?lang=${l}&minutes=${prefs.minutes}&context=${prefs.context}${prefs.sound === 'off' ? '&sound=off' : ''}`);
  const ride = resume ? t('home.resumeLine', { done: resume.done, n: resume.total }) : audio ? tj('journey.ticket.episode', { n: episode }) : !plan ? '…' : plan.steps === 0 ? tj('journey.ticket.rest') : tj(plan.steps === 1 ? 'journey.ticket.step' : 'journey.ticket.steps', { n: plan.steps, min: plan.min });
  const rest = !resume && !audio && plan?.steps === 0;
  const nextLine = !next ? undefined : next.when === 'today' ? tj('journey.ticket.nextAt', { time: new Intl.DateTimeFormat(uiLang, { hour: 'numeric', minute: '2-digit' }).format(next.at) }) : next.when === 'tomorrow' ? tj('journey.ticket.nextTomorrow') : tj('journey.ticket.nextOn', { date: dateLabel(next.at, uiLang, { weekday: 'long', day: 'numeric', month: 'short' }) });
  const deep = !audio && !resume && deepBudgetOf(prefs.minutes) !== undefined && !!plan && plan.steps > 0;
  /** §10 "why?" lines of a 30/60-minute plan; the explicit-language line is left out (the learner just picked it). */
  const whyLines = (plan?.why ?? [])
    .map(parseExplain)
    .flatMap((x) => {
      if (!x || x.key === 'explicit') return [];
      const name = 'lang' in x ? packName(x.lang) : '';
      if (x.key === 'reviewsFirst') return [t('explain.reviewsFirst', { lang: name, n: Math.max(1, Math.round(x.dueMinutes)) })];
      if (x.key === 'strandBehind') return [t('explain.strandBehind', { strand: t(`explain.strand.${x.strand}`) })];
      if (x.key === 'deadline') return [t('explain.deadline', { lang: name, n: x.weeks })];
      if (x.key === 'cooldown') return [t('explain.cooldown', { lang: name, other: packName(x.other) })];
      if (x.key === 'backlog') return [t('explain.backlog', { lang: name })];
      if (x.key === 'reviewsOnly') return [t('explain.reviewsOnly', { lang: name })];
      return [t('explain.nothingToPlan')];
    })
    .slice(0, 2);
  const placeOf = (id: string) => journey?.places.find((p) => p.id === id);
  const playVoice = async (id: string) => {
    const row = await s.journey.voice(lang, id);
    if (row?.data) void s.clips.playBytes?.(row.data, row.mime);
  };
  const removeVoice = async (id: string) => {
    await s.journey.removeVoice({ profileId: profile.id, lang, entryId: id });
    toast.show(tj('journey.voice.removed'));
    setTick((n) => n + 1);
  };
  const minutesNow = audio ? episode : prefs.minutes;
  const soundLabel = t(`home.sound.${prefs.sound ?? 'on'}`);

  return (
    <main className="screen j-screen" data-testid="journal">
      <div className="appbar topbar hubbar">
        <LangSwitch />
        <div className="appbar-actions">
          <OfflineBadge />
          <button type="button" className="iconbtn" aria-label={t('home.settings')} onClick={() => nav.go('/settings/profile')}>
            <Icon name="settings" />
          </button>
        </div>
      </div>
      <div className="j-journal" {...(story ? { 'data-story': '' } : {})}>
        <UpdateBanner />
        <WhatsNew />
        {story && settled && <ChapterCard progress={story} todayPlaceId={place?.id} levelLabel={lvl.label} onRead={() => setSheet('story')} onGo={visitPlace} />}
        <header className="j-head">
          <div className="j-kicker">
            <p className="j-label">
              {dateLabel(s.clock.now().getTime(), uiLang, { weekday: 'short', day: 'numeric', month: 'short' })}
              {journey && (
                <>
                  {' · '}
                  <span className="j-tl">{g(journey.rail.line)}</span>
                </>
              )}
            </p>
            {journey && <TrainStrip label={tj('journey.train', { line: g(journey.rail.line) })} />}
          </div>
          {place ? (
            <div className="info-row info-row-end">
              <h1 className="j-mega">
                {tj(today?.arrived ? 'journey.arrived' : 'journey.nextStop')}
                {/* the target-language name big, the reader's language small (owner 11 Dec 2026) */}
                <b lang={tl}>{place.city.text}</b>
                <span className="j-tl">
                  <span lang={tl}>{place.name.text}</span>
                  {g(place.city) !== place.city.text && <> · {g(place.city)}</>}
                </span>
              </h1>
              {placeNote && (
                <InfoButton about={g(place.name)} testId="journey-unreviewed">
                  <p>{placeNote}</p>
                </InfoButton>
              )}
            </div>
          ) : (
            <h1 className="j-mega">
              {tj('journey.today')}
              <b lang={tl}>{manifest.displayName.native}</b>
            </h1>
          )}
        </header>
        {tour.tip === 1 || tour.tip === 4 ? (
          // ADR-0062 §4: on the first day the guide's tip takes the window strip's place, so the start stays on the first screen
          <Suspense fallback={null}>
            {tour.tip === 1 ? (
              <TourCard tip={1} text={tj('journey.tour.1', { city: place ? g(place.city) : (manifest.displayName.native ?? '') })} next={{ label: tj('journey.tour.next'), onClick: () => tour.to(2) }} skip={{ label: tj('journey.tour.skip'), onClick: () => tour.to(5) }} />
            ) : (
              <TourCard
                tip={4}
                text={tj('journey.tour.4')}
                next={{ label: tj('journey.tour.openTrip'), testId: 'tour-trip', onClick: () => nav.go(`/learn/${l}`) }}
                skip={{ label: tj('journey.tour.done'), onClick: () => tour.to(5) }}
              />
            )}
          </Suspense>
        ) : (
          place && <WindowView strip scene={place.scene} label={tj('journey.window', { place: g(place.name) })} people />
        )}
        <section className="j-board" data-testid="plan-card" aria-live="polite">
          <Ticket
            title={tj('journey.ticket')}
            tlLang={tl}
            labels={{ from: tj('journey.ticket.from'), to: tj('journey.ticket.to') }}
            {...(place && from ? { from: { label: g(from.city), tl: from.city.text }, to: { label: g(place.city), tl: place.city.text } } : {})}
            facts={[
              ...(place ? [{ label: tj('journey.ticket.place'), icon: 'pin' as const, value: <><span lang={tl}>{place.name.text}</span>{g(place.name) !== place.name.text && <small className="j-quiet"> · {g(place.name)}</small>}</> }, { label: tj('journey.ticket.with'), icon: 'person' as const, value: <>{guideName}</> }] : []),
              {
                label: tj('journey.ticket.ride'),
                icon: 'clock' as const,
                value: (
                  <>
                    <span data-testid="ticket-ride">{ride}</span>
                    {rest && nextLine && <span className="j-punch" data-testid="ticket-next"> · {nextLine}</span>}
                  </>
                ),
                wide: true,
              },
            ]}
            stub={
              !resume && (
                <div className="j-chips">
                  <button type="button" className="j-chip" data-testid="time-chip" aria-haspopup="dialog" aria-label={`${t('home.time')} ${t('home.min', { n: minutesNow })}`} onClick={() => setSheet('time')}>
                    <Icon name="clock" size={18} />
                    {t('home.min', { n: minutesNow })}
                    <Icon name="down" size={16} />
                  </button>
                  <button type="button" className="j-chip" data-testid="place-chip" aria-haspopup="dialog" aria-label={`${t('home.placeChip', { place: t(`home.ctx.${prefs.context}`) })}${audio ? '' : ` · ${soundLabel}`}`} onClick={() => setSheet('place')}>
                    <Icon name={audio || prefs.sound !== 'off' ? 'speaker' : 'offline'} size={18} />
                    {/* the speaker icon says sound on/off; the button's name says it in words */}
                    <span className="j-chip-text">{t(`home.ctx.${prefs.context}`)}</span>
                    <Icon name="down" size={16} />
                  </button>
                </div>
              )
            }
          />
          {rest ? (
            // learner check round 6 (N6): nothing to board right now — the calm next step is the bookshop (reading
            // only, nothing graded), never a disabled button
            <button type="button" className="j-cta" data-testid="rest-bookshop" onClick={() => nav.go(`/library/${l}`)}>
              {tj('journey.rest.cta')}
              <small>{tj('journey.rest.sub')}</small>
            </button>
          ) : (
            <button type="button" className="j-cta" data-testid={resume ? 'resume' : 'start'} onClick={board}>
              {resume ? tj('journey.resume') : place ? tj('journey.board', { city: place.city.text }) : tj('journey.boardPlain')}
              {audio && <small>{t(prefs.context === 'car' ? 'home.audioCar' : 'home.audioHint')}</small>}
            </button>
          )}
          {resume && (
            <button
              type="button"
              className="linkbtn"
              data-testid="resume-dismiss"
              onClick={() => {
                setResume(undefined);
                void s.repos.core.putSetting({ profileId: profile.id, key: RESUME_KEY, value: null, updatedAt: s.clock.now().getTime() });
              }}
            >
              {t('home.resumeFresh')}
            </button>
          )}
          {/* beginner honesty beyond onboarding — content range from the pack's own data, calm, no count */}
          <Suspense fallback={null}>
            <LevelCoverageNote entry={entry} chosen={langs.find((x) => x.lang === lang)?.selfRatedLevel} />
          </Suspense>
        </section>
        {/* ADR-0081: a milestone or weekly goal reached since the last visit (once each; inline right under the ticket,
            so Board stays on the first screen and nothing blocks it) */}
        <Suspense fallback={null}>
          <RewardsCelebration />
        </Suspense>
        {/* ADR-0077: below the ticket, so Board stays on the first screen */}
        {entry?.pack.scriptCourse && <ScriptOffer entry={entry} />}
        {settled && (
          <Suspense fallback={null}>
            <CornerKiosk lang={lang} className="j-kiosk" />
          </Suspense>
        )}
        {goal && (
          <div className="j-ringrow">
            <button type="button" className="ringbtn" aria-label={`${t('goal.change')}: ${goal.done} / ${goal.goal} ${t('goal.unit')}`} onClick={() => setSheet('goal')}>
              <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} />
            </button>
            <GoalCaption done={goal.done} goal={goal.goal} unit={t('goal.unit')} note={goal.goal > 0 && goal.done >= goal.goal ? t('goal.reached') : t('goal.today')} />
          </div>
        )}
        <Suspense fallback={null}>
          <WeeklyGoalCard />
        </Suspense>
        {guide && greeting && <GuideCard entry={entry} guide={guide} line={greeting} variety={place?.variety} />}
        {settled && (
          <Suspense fallback={null}>
            <CultureStrip />
          </Suspense>
        )}

        {journey && settled && book && book.pages.length > 0 && (
          <section aria-labelledby="j-pages">
            <h2 className="j-h2" id="j-pages">
              {tj('journey.pages')}
            </h2>
            {(
              <ul className="j-pages" data-testid="journal-pages">
                {(book?.pages ?? []).map((e) => {
                  const p = placeOf(e.placeId);
                  return (
                    <li key={e.id} className="j-page" data-testid="journal-page">
                      <div className="j-page-head">
                        {p && <Stamp city={g(p.city)} cityTl={p.city.text} placeTl={p.name.text} date={dateLabel(e.ts, uiLang)} tlLang={tl} label={tj('journey.stamp.label', { city: g(p.city), date: dateLabel(e.ts, uiLang) })} size={56} />}
                        <b lang={tl}>{p ? p.city.text : ''}</b>
                        <span className="j-label">{dateLabel(e.ts, uiLang)}</span>
                      </div>
                      {e.line ? (
                        <>
                          <p className="j-line" lang={tl}>
                            {entry.pack.text.typography.display(e.line)}
                          </p>
                          <p className="j-quiet">{tj(lineLabelKey(e.lineFormat))}</p>
                        </>
                      ) : (
                        <p className="j-quiet">{tj('journey.page.noLine')}</p>
                      )}
                      <p className="j-quiet">{tj('journey.page.facts', { min: e.minutes < 1 ? '<1' : Math.round(e.minutes), r: e.recalled, n: e.fresh })}</p>
                      {e.hasVoice && (
                        <div className="j-page-acts">
                          {s.clips.playBytes && (
                            <button type="button" className="linkbtn" data-testid="voice-play" onClick={() => void playVoice(e.id)}>
                              {tj('journey.voice.play')}
                            </button>
                          )}
                          <button type="button" className="linkbtn" data-testid="voice-remove" onClick={() => void removeVoice(e.id)}>
                            {tj('journey.voice.remove')}
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {book && book.places.length > 0 && (
              <button type="button" className="linkbtn" data-testid="open-passport" onClick={() => nav.go('/progress?show=passport')}>
                {tj('journey.passport.open')}
              </button>
            )}
          </section>
        )}
        <Suspense fallback={null}>
          <RecapCard profileId={profile.id} profileFor={(x) => langs.find((y) => y.lang === x)?.profile} />
        </Suspense>
        <Suspense fallback={null}>
          <HomeFun />
        </Suspense>
      </div>
      {sheet === 'time' && (
        <Sheet label={t('home.time')} onClose={() => setSheet(undefined)} testId="time-sheet">
          <h2>{t('home.time')}</h2>
          {audio ? (
            <Pills variant="seg" label={t('home.time')} options={EPISODE_MINUTES} value={episode} onChange={(n) => save({ episode: n })} render={(n) => t('home.min', { n })} />
          ) : (
            <Pills variant="seg" label={t('home.time')} options={MINUTES} value={prefs.minutes} onChange={(minutes) => save({ minutes })} render={(n) => t('home.min', { n })} />
          )}
          <p className="muted" data-testid="time-ride">
            {ride}
          </p>
          {deep && (
            <div data-testid="home-deep">
              <p>{t('home.deep')}</p>
              {whyLines.length > 0 &&
                (showWhy ? (
                  <p className="muted small">
                    {t('home.why')} {whyLines.join(' ')}
                  </p>
                ) : (
                  <button type="button" className="linkbtn small" onClick={() => setShowWhy(true)}>
                    {t('home.why')}
                  </button>
                ))}
            </div>
          )}
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
      {sheet === 'place' && (
        <Sheet label={t('home.where')} onClose={() => setSheet(undefined)} testId="place-sheet">
          <h2>{t('home.where')}</h2>
          <Pills<(typeof CONTEXTS)[number]> label={t('home.where')} options={CONTEXTS} value={prefs.context} onChange={(context) => save({ context })} render={(c) => t(`home.ctx.${c}`)} />
          {audio ? (
            <p className="muted small">{t(prefs.context === 'car' ? 'home.audioCar' : 'home.audioHint')}</p>
          ) : (
            <>
              <h2>{t('home.sound')}</h2>
              <Pills<(typeof SOUND)[number]> variant="seg" label={t('home.sound')} options={SOUND} value={prefs.sound ?? 'on'} onChange={(sound) => save({ sound })} render={(v) => t(`home.sound.${v}`)} />
            </>
          )}
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
      {sheet === 'story' && story && (
        <Suspense fallback={null}>
          <PlotSheet lang={lang} progress={story} levelLabel={lvl.label} onClose={() => setSheet(undefined)} />
        </Suspense>
      )}
      {sheet === 'goal' && goal && (
        <Sheet label={t('goal.title')} onClose={() => setSheet(undefined)} testId="goal-sheet">
          <h2>{t('goal.title')}</h2>
          <p className="muted">{t('goal.help')}</p>
          <Pills
            variant="seg"
            label={t('goal.title')}
            options={GOAL_CHOICES}
            value={goal.chosen ?? goal.goal}
            onChange={(n) => {
              goal.choose(n);
              toast.show(t('toast.goal', { n }));
            }}
            render={(n) => t('home.min', { n })}
          />
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
    </main>
  );
}
