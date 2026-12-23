// ADR-0056 Journal home (UI_SPEC §3.2), design A "Night train, polished" (ADR-0083, owner 17 Dec 2026): the first
// screen holds today's ticket (the next stop in large type, "3 of 12", the daily ring on its stub, the time and the
// place/sound chips), the trip drawn as a rail with stops (the train token where the stamps put it, the current
// chapter's visits as pips, a waiting surprise chest) and ONE start, "Board". Everything else — the chapter card,
// the corner kiosk, the weekly goal, the guide, the journal pages (each behind a tap) — sits below. The place is the
// session's scene — the engine still builds the normal mixed session (ALGORITHMS §9). No points, no streaks, nothing
// "missed" (golden rule 11). A pack without journey data gets the same screen without a place or a rail.
import { UpdateBanner, WhatsNew } from '../home/UpdateBanner';
import { ScriptOffer } from '../script/ScriptOffer';
import { Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { EPISODE_MINUTES, OPENING_AT_START, deepBudgetOf, helpLangs, nextStopOf, parseExplain, plotProgress, railView, rewardSoundAllowed } from '@lw/core';
import type { ChestEarn, JournalPage, JourneyText, PassportPlace, PickerContext, StampRow } from '@lw/core';
import { RESUME_KEY, resumeFor, type ResumePoint } from '../session/resume';
import { planSession, ticketOf } from '../session/planSession';
import { GOAL_CHOICES, useDailyGoal } from '../../state/goal';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useToast } from '../../state/toast';
import { GoalRing } from '../../ui/components/GoalRing';
import { Icon } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { LangSwitch, OfflineBadge } from '../../ui/components/LangSwitch';
import { ModeToggle } from '../../ui/components/ModeToggle';
import { Pills, Sheet, Skeleton } from '../../ui/components/Screen';
import { Stamp } from '../../ui/components/journey/Parts';
import { glossOf } from '../../ui/components/journey/vars';
import { dateLabel, useJourney } from './context';
import { ChapterCard } from './ChapterCard';
import { AUDIO_CONTEXTS, CONTEXTS, HOME_PREFS, MINUTES, SOUND, boardHref, longestWordEms, pageGroups, placeHref, railLabel, railStops, stopOf, type HomePrefs } from './board';
import { RailPicture } from './RailPicture';
import '../../ui/worlds/poster.css';
import { TowardLine } from './TowardLine';
import { GuideCard } from './GuideCard';
import { lineLabelKey } from './lineLabel';
import { nextReady } from './restLine';
import { usePlaceLevel } from './usePlaceLevel';
import { useTour } from './useTour';
import { chestCatalog, useChest } from '../rewards/Chest';
import { chestSignalsOf } from '../rewards/chestSync';
import { useWeeklyGoal } from '../rewards/useRewards';
import { useTRewards } from '../rewards/useTRewards';

// below the first screen: loaded after the first paint
const HomeFun = lazy(() => import('../home/HomeFun').then((m) => ({ default: m.HomeFun })));
// ADR-0058: the station kiosk (one tip a day from the Library corner); its own chunk, below the ticket
const CornerKiosk = lazy(() => import('../library/corner/CornerKiosk').then((m) => ({ default: m.CornerKiosk })));
const RecapCard = lazy(() => import('../commute/RecapCard').then((m) => ({ default: m.RecapCard })));
// ADR-0081: milestone / weekly-goal celebration and the weekly goal card, one small chunk
const RewardsCelebration = lazy(() => import('../rewards/HomeRewards').then((m) => ({ default: m.RewardsCelebration })));
const WeeklyGoalCard = lazy(() => import('../rewards/HomeRewards').then((m) => ({ default: m.WeeklyGoalCard })));
const WeekMini = lazy(() => import('../rewards/HomeRewards').then((m) => ({ default: m.WeekMini })));
// ADR-0083: the opened chest's reveal sheet
const ChestReveal = lazy(() => import('../rewards/Chest').then((m) => ({ default: m.ChestReveal })));
const CultureStrip = lazy(() => import('../culture/CultureStrip').then((m) => ({ default: m.CultureStrip })));
// ADR-0062: the story sheet and the first-day tour, each its own chunk
const PlotSheet = lazy(() => import('./PlotSheet'));
const TourCard = lazy(() => import('./TourCard'));
const LevelCoverageNote = lazy(() => import('../onboarding/LevelNote').then((m) => ({ default: m.LevelCoverageNote })));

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
  const tt = useTRewards();
  const { tj, journey, plot } = useJourney();
  const nav = useNav();
  const toast = useToast();
  const { profile, langs, currentLang: lang } = useProfile();
  const goal = useDailyGoal();
  const [prefs, setPrefs] = useState<HomePrefs>(HOME_PREFS);
  const [plan, setPlan] = useState<{ steps: number; min: number; why: string[] } | undefined>();
  /** the preview could not be made (offline before the first lesson was prepared, ADR-0097): the ticket says nothing instead of "…"; Board explains */
  const [noPlan, setNoPlan] = useState(false);
  /** learner check round 6 (N6): with no steps today, when the next review is ready */
  const [next, setNext] = useState<ReturnType<typeof nextReady>>();
  const [resume, setResume] = useState<ResumePoint | undefined>();
  const [book, setBook] = useState<{ stamps: StampRow[]; places: PassportPlace[]; pages: JournalPage[] } | undefined>();
  const [sheet, setSheet] = useState<'time' | 'place' | 'goal' | 'story' | undefined>();
  const [showWhy, setShowWhy] = useState(false);
  /** ADR-0083: the chest just opened (its reveal sheet) */
  const [found, setFound] = useState<{ earn: ChestEarn; count: number } | undefined>();
  const week = useWeeklyGoal();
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

  // Fable check (ADR-0076): the ticket plans with the next stop like the lesson does (its food card is the culture touch);
  // ADR-0083: the next stop is the story chapter's place while it has visits to make, else today's place
  const todayId = journey ? nextStopOf(journey, plot, book?.stamps ?? [], s.clock.localDayKey(s.clock.now()), lvl.ready ? lvl.opening : OPENING_AT_START) : undefined;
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
      setNoPlan(false);
      setPlan({ ...tk, why: p.explanation ?? [] });
    }).catch(() => {
      if (!live) return;
      setPlan(undefined);
      setNoPlan(true);
    });
    return () => {
      live = false;
    };
  }, [s, profile, langs, lang, entry, prefs.minutes, prefs.context, prefs.sound, todayId]);

  const dayKey = s.clock.localDayKey(s.clock.now());
  // ADR-0083 surprise chest: the full daily ring (once a day) and the reached weekly goal (once a week)
  const catalog = useMemo(() => chestCatalog(entry, journey), [entry, journey]);
  const chest = useChest(lang, catalog, chestSignalsOf(goal, week, dayKey));

  // ADR-0094: the next city opens after a fixed count — the words and patterns met move the train (nothing here reads a
  // level estimate, so the token cannot slide back when the estimate dips)
  const railMemo = useMemo(
    () => (journey && book && lvl.ready ? railView(journey, plot, book.stamps, dayKey, lvl.opening) : undefined),
    [journey, plot, book, dayKey, lvl.ready, lvl.opening],
  );

  if (!profile || !lang || !entry) return null;
  const manifest = entry.pack.manifest;
  const readerLangs = helpLangs(profile);
  const g = (x: JourneyText) => glossOf(x, readerLangs);
  // ADR-0083: the rail and the next stop from the stamps and the story (always an open place; while a gated level
  // loads: only the places open at the start)
  const rail = railMemo;
  // ADR-0062: the story so far, from the stamps and the level (shown once both are read, so a returning learner never sees chapter 1 flash)
  const story = journey && plot && book && lvl.ready ? plotProgress(plot, journey.places, book.stamps, dayKey, lvl.opening) : undefined;
  const place = journey?.places.find((p) => p.id === todayId);
  const guide = journey?.guide;
  const greeting = guide && place ? (guide.greetings.find((x) => x.placeId === place.id) ?? guide.greetings.find((x) => !x.placeId) ?? guide.greetings[0]) : undefined;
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
  // ADR-0089: the place screen (story, food stop) opens from the ticket's city and the story card; Board goes straight in
  const visitPlace = (placeId: string) => nav.go(placeHref(lang, placeId, prefs));
  const board = () => {
    if (tour.tip === 1) tour.to(3);
    boardNow();
  };
  const boardNow = () => (resume ? nav.go(`/session/new?lang=${l}&minutes=${resume.minutes}&context=${resume.context}${resume.sound === 'off' ? '&sound=off' : ''}&resume=1${at}`) : nav.go(boardHref(lang, place?.id, prefs)));
  const openChest = async () => {
    // the sound starts inside the tap (iOS unlocks audio only there); quiet for audio contexts and sound off
    if (rewardSoundAllowed(prefs.context as PickerContext, prefs.sound === 'off')) s.sfx.play('chest');
    const out = await chest.open();
    if (out) setFound(out);
  };
  const ride = resume ? t('home.resumeLine', { done: resume.done, n: resume.total }) : audio ? tj('journey.ticket.episode', { n: episode }) : !plan ? (noPlan ? '' : '…') : plan.steps === 0 ? tj('journey.ticket.rest') : tj(plan.steps === 1 ? 'journey.ticket.step' : 'journey.ticket.steps', { n: plan.steps, min: plan.min });
  const rest = !resume && !audio && plan?.steps === 0;
  // ADR-0089 (Fable item 11): one estimate on the ticket — the time chip is the chosen length; "7 steps · about 2 min"
  // stays in the time sheet. The ticket's line only speaks when it says something else (resume, nothing to do).
  // an audio context's line only repeats the two chips (its length, its "audio") and Board's own hint says the rest: it is
  // kept for screen readers, so the start stays on a small phone's first screen
  const rideOnTicket = resume || rest;
  // ADR-0089 (Fable item 10): the ticket shows progress at the next stop — "visit 2 of 3" while the story counts visits
  // there, else the visit this lesson will be (the stamps there + 1); honest counts, never a lock
  const visitsHere = place && book ? book.stamps.filter((x) => x.placeId === place.id).length : 0;
  const visitLine = rail?.visit && rail.visit.need > 1 ? tj('journey.ticket.visit', { n: rail.visit.n, need: rail.visit.need }) : visitsHere > 0 ? tj('journey.ticket.visitN', { n: visitsHere + 1 }) : undefined;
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
  /** the start's visible hint for the audio contexts; also part of the start's accessible name */
  const audioHint = t(prefs.context === 'car' ? 'home.audioCar' : 'home.audioHint');

  const stops = rail && journey ? railStops(rail, journey, g) : [];
  const stop = rail ? stopOf(rail) : undefined;
  const glossStop = (id: string) => {
    const p = journey?.places.find((x) => x.id === id);
    return p ? g(p.city) : id === stops[0]?.id && journey ? g(journey.rail.origin.city) : '';
  };

  return (
    <main className="screen j-screen" data-testid="journal">
      <div className="appbar topbar hubbar">
        <LangSwitch />
        <div className="appbar-actions">
          <Suspense fallback={null}>
            <WeekMini />
          </Suspense>
          <OfflineBadge />
          {/* ADR-0085: one tap switches day <-> night (Auto lives in Settings) */}
          <ModeToggle />
          <button type="button" className="iconbtn" aria-label={t('home.settings')} onClick={() => nav.go('/settings/profile')}>
            <Icon name="settings" />
          </button>
        </div>
      </div>
      <div className="j-journal j-home">
        <UpdateBanner />
        <section className="j-board" data-testid="plan-card">
          {/* design A (ADR-0083): the ticket names the next stop big, its place on the line, and carries the daily ring.
              Only the ticket is a live region (its ride line says what changed): the rail and the chest stay out, so a
              screen reader does not read the whole trip on every load. */}
          <section className="j-ticket j-ticket-a" aria-label={tj('journey.ticket')} data-testid="ticket" aria-live="polite">
            <div className="j-ticket-main">
              <div className="info-row info-row-end">
                {place ? (
                  <h1 className="j-mega">
                    {tj('journey.nextStop')}
                    {/* the target-language name big, the reader's language small (owner 11 Dec 2026); ADR-0089: a tap on the
                        city opens the place screen (its story and food stop) — Board itself goes straight into the lesson */}
                    <button type="button" className="j-city-link" data-testid="ticket-city" aria-label={`${place.city.text}${g(place.city) !== place.city.text ? ` ${g(place.city)}` : ''} · ${place.name.text} · ${tj('journey.place.open')}`} onClick={() => visitPlace(place.id)}>
                      <b lang={tl} style={{ '--ems': longestWordEms(place.city.text).toFixed(2) } as CSSProperties}>
                        {place.city.text}
                      </b>
                      {/* the reading for a beginner (京都 Kyoto), small under the name (ADR-0091) */}
                      {g(place.city) !== place.city.text && <small className="j-city-gloss">{g(place.city)}</small>}
                    </button>
                  </h1>
                ) : (
                  <h1 className="j-mega">
                    {tj('journey.today')}
                    <b lang={tl}>{manifest.displayName.native}</b>
                  </h1>
                )}
                {placeNote && place && (
                  <InfoButton about={g(place.name)} testId="journey-unreviewed">
                    <p>{placeNote}</p>
                  </InfoButton>
                )}
              </div>
              {/* ADR-0091 (Fable item 20): one plain line, "Stop 1 of 6 · Visit 4"; the place's own name is on the place screen */}
              {place && (stop || visitLine) && (
                <p className="j-quiet j-where" data-testid="ticket-where">
                  {stop && <span>{tj('journey.stopOf', stop)}</span>}
                  {stop && visitLine && <span aria-hidden="true">·</span>}
                  {visitLine && (
                    <span className="j-visit" data-testid="ticket-visit">
                      {visitLine}
                    </span>
                  )}
                </p>
              )}
              {/* ADR-0094: on the way to the next city — "Tarragona · 12 of 30 words & patterns" with a small bar */}
              {rail?.toward && journey && <TowardLine toward={rail.toward} unit={lvl.opening?.unit ?? 'mixed'} city={journey.places.find((p) => p.id === rail.toward!.placeId)?.city} tlLang={tl} gloss={g} />}
            </div>
            <div className="j-ticket-ring">
              {goal ? (
                <button type="button" className="ringbtn" aria-label={`${t('goal.change')}: ${goal.done} / ${goal.goal} ${t('goal.unit')}`} onClick={() => setSheet('goal')}>
                  <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} />
                </button>
              ) : (
                <span className="goal-ring" aria-hidden="true" />
              )}
            </div>
            <div className="j-ticket-stub">
              {!resume && (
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
              )}
              {/* the steps line stays for screen readers (the chip's minutes are what the eye reads) */}
              <p className={rideOnTicket ? 'j-ride' : 'sr-only'}>
                <span data-testid="ticket-ride">{ride}</span>
                {rest && nextLine && <span className="j-punch" data-testid="ticket-next"> · {nextLine}</span>}
              </p>
            </div>
          </section>
          {rail && journey && (
            <RailPicture
              data={journey}
              stops={stops}
              at={rail.at}
              {...(rail.visit ? { visit: rail.visit } : {})}
              lang={lang}
              tl={tl}
              alt={tj('journey.stage.drag')}
              label={railLabel(rail, stops, tj, glossStop)}
              onVisit={visitPlace}
              {...(chest.waiting ? { chest: { label: tt('chest.open'), onOpen: () => void openChest() } } : {})}
            />
          )}
          {rest ? (
            // learner check round 6 (N6): nothing to board right now — the calm next step is the bookshop (reading
            // only, nothing graded), never a disabled button
            <button type="button" className="j-cta" data-testid="rest-bookshop" onClick={() => nav.go(`/library/${l}`)}>
              {tj('journey.rest.cta')}
              <small>{tj('journey.rest.sub')}</small>
            </button>
          ) : (
            <button type="button" className="j-cta j-go" data-testid={resume ? 'resume' : 'start'} {...(!resume && place ? { 'aria-label': `${tj('journey.board', { city: place.city.text })}${audio ? ` · ${audioHint}` : ''}` } : {})} onClick={board}>
              <span className="j-go-label">
                <Icon name="play" size={22} />
                {/* ADR-0089: one name for every start — "Board" (a resume says where it picks up on the ticket) */}
                {tj('journey.boardGo')}
              </span>
              {audio && <small>{audioHint}</small>}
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
        {/* ADR-0089: "What's new" (after an update only) sits below the ticket, the rail and Board */}
        <WhatsNew />
        {(tour.tip === 1 || tour.tip === 4) && (
          // ADR-0062 §4 + design A (ADR-0083): the guide's tip sits right under the start, so Board stays on the first screen
          <Suspense fallback={null}>
            {tour.tip === 1 ? (
              <TourCard tip={1} text={tj('journey.tour.1', { city: place ? g(place.city) : (manifest.displayName.native ?? '') })} next={{ label: tj('journey.tour.next'), onClick: () => tour.to(3) }} skip={{ label: tj('journey.tour.skip'), onClick: () => tour.to(5) }} />
            ) : (
              <TourCard
                tip={4}
                text={tj('journey.tour.4')}
                next={{ label: tj('journey.tour.openTrip'), testId: 'tour-trip', onClick: () => nav.go(`/learn/${l}`) }}
                skip={{ label: tj('journey.tour.done'), onClick: () => tour.to(5) }}
              />
            )}
          </Suspense>
        )}
        {/* ADR-0081: a milestone or weekly goal reached since the last visit (once each; inline under the start, so Board
            stays on the first screen and nothing blocks it) */}
        <Suspense fallback={null}>
          <RewardsCelebration />
        </Suspense>
        {/* ADR-0077: below the start, so Board stays on the first screen */}
        {entry?.pack.scriptCourse && <ScriptOffer entry={entry} />}
        {story && settled && <ChapterCard progress={story} todayPlaceId={place?.id} leftLabel={lvl.leftLabel} {...(rail?.toward ? { toward: { ...rail.toward, unit: lvl.opening?.unit ?? 'mixed' } } : {})} onRead={() => setSheet('story')} onGo={visitPlace} />}
        {settled && (
          <Suspense fallback={null}>
            <CornerKiosk lang={lang} className="j-kiosk" />
          </Suspense>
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
            {/* design A (ADR-0083): each page is its stamp; the line, the facts and the voice note open with a tap */}
            <ul className="j-pages" data-testid="journal-pages">
              {pageGroups(book.pages).map(({ head: e, pages }) => {
                const p = placeOf(e.placeId);
                const date = dateLabel(e.ts, uiLang);
                return (
                  <li key={e.id} className="j-page" data-testid="journal-page" data-count={pages.length}>
                    <details>
                      <summary className="j-page-head">
                        {p && <Stamp city={g(p.city)} cityTl={p.city.text} placeTl={p.name.text} date={date} tlLang={tl} label={tj('journey.stamp.label', { city: g(p.city), date })} size={56} />}
                        <b lang={tl}>{p ? p.city.text : ''}</b>
                        {/* ADR-0091 (Fable item 20): three visits on one day are one stamp "×3" */}
                        {pages.length > 1 && (
                          <span className="j-times" data-testid="journal-page-times" aria-label={tj('journey.page.times', { n: pages.length })}>
                            ×{pages.length}
                          </span>
                        )}
                        <span className="j-label">{date}</span>
                        {pages.some((x) => x.hasVoice) && <Icon name="mic" size={18} />}
                      </summary>
                      {pages.map((x) => (
                        <div key={x.id} className="j-page-one">
                          {x.line ? (
                            <>
                              <p className="j-line" lang={tl}>
                                {entry.pack.text.typography.display(x.line)}
                              </p>
                              <p className="j-quiet">{tj(lineLabelKey(x.lineFormat))}</p>
                            </>
                          ) : (
                            <p className="j-quiet">{tj('journey.page.noLine')}</p>
                          )}
                          <p className="j-quiet">{tj('journey.page.facts', { min: Math.max(1, Math.round(x.minutes)), r: x.recalled, n: x.fresh })}</p>
                          {x.hasVoice && (
                            <div className="j-page-acts">
                              {s.clips.playBytes && (
                                <button type="button" className="linkbtn" data-testid="voice-play" onClick={() => void playVoice(x.id)}>
                                  {tj('journey.voice.play')}
                                </button>
                              )}
                              <button type="button" className="linkbtn" data-testid="voice-remove" onClick={() => void removeVoice(x.id)}>
                                {tj('journey.voice.remove')}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </details>
                  </li>
                );
              })}
            </ul>
            {book.places.length > 0 && (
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
      {found && (
        <Suspense fallback={null}>
          <ChestReveal earn={found.earn} count={found.count} entry={entry} journey={journey} onClose={() => setFound(undefined)} />
        </Suspense>
      )}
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
          {/* ADR-0089 (Fable item 24): written like the chip ("Home"); the listen-only places under a headphones label */}
          <div className="j-ctx">
            <Pills<(typeof CONTEXTS)[number]> label={t('home.where')} options={CONTEXTS.filter((c) => !AUDIO_CONTEXTS.includes(c))} value={prefs.context} onChange={(context) => save({ context })} render={(c) => t(`home.ctx.${c}`)} />
            <p className="j-label j-ctx-audio">
              <Icon name="headphones" size={16} />
              {t('home.audioOnly')}
            </p>
            <Pills<(typeof CONTEXTS)[number]> label={`${t('home.where')} · ${t('home.audioOnly')}`} options={CONTEXTS.filter((c) => AUDIO_CONTEXTS.includes(c))} value={prefs.context} onChange={(context) => save({ context })} render={(c) => t(`home.ctx.${c}`)} />
          </div>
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
          <PlotSheet lang={lang} progress={story} leftLabel={lvl.leftLabel} onClose={() => setSheet(undefined)} />
        </Suspense>
      )}
      {sheet === 'goal' && goal && (
        <Sheet label={t('goal.title')} onClose={() => setSheet(undefined)} testId="goal-sheet">
          <h2>{t('goal.title')}</h2>
          <p className="muted">{t('goal.help')}</p>
          <Pills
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
