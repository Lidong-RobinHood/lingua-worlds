// Root: contexts, content loading for enabled packs, hash routes (UI_SPEC §2, M1 subset).
import { Suspense, lazy, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { isContentUnavailable } from '@lw/core';
import type { ContentContextRow, ContentUnitRow } from '@lw/core';
import { FALLBACK_UI_LANG, loadAllCatalogParts, pickUiLang } from '../i18n';
import { I18nContext, makeT } from '../state/i18n';
import { ProfileContext, useProfileLoader } from '../state/profile';
import { NavContext, parsePath } from '../state/router';
import { ServicesContext, type Nav, type Services } from '../state/services';
import { WorldProvider } from '../state/world';
import { ToastHost } from '../state/toast';
import { tabOf } from '../ui/components/TabBar';
import { Skeleton } from '../ui/components/Screen';
const NeedsInternet = lazy(() => import('../ui/components/NeedsInternet').then((m) => ({ default: m.NeedsInternet })));
import { ModeToggle } from '../ui/components/ModeToggle';
import { FREE_TALK } from '../state/releaseFlags';
import { ScreenBoundary } from '../ui/components/ScreenBoundary';
import { warmTalks } from './warmTalks';

// UI_SPEC §10: every screen is its own chunk, loaded when first opened.
const Onboarding = lazy(() => import('../features/onboarding/Onboarding').then((m) => ({ default: m.Onboarding })));
const About = lazy(() => import('../features/about/About').then((m) => ({ default: m.About })));
const Challenge = lazy(() => import('../features/challenge/Challenge').then((m) => ({ default: m.Challenge })));
const CommutePlayer = lazy(() => import('../features/commute/CommutePlayer').then((m) => ({ default: m.CommutePlayer })));
const SessionRunner = lazy(() => import('../features/session/SessionRunner').then((m) => ({ default: m.SessionRunner })));
const Placement = lazy(() => import('../features/placement/Placement').then((m) => ({ default: m.Placement })));
const IslandSheet = lazy(() => import('../features/journey/IslandSheet').then((m) => ({ default: m.IslandSheet })));
const Progress = lazy(() => import('../features/progress/Progress').then((m) => ({ default: m.Progress })));
const QuestBoard = lazy(() => import('../features/quests/QuestBoard').then((m) => ({ default: m.QuestBoard })));
const CalendarView = lazy(() => import('../features/culture/Calendar').then((m) => ({ default: m.CalendarView })));
const CultureShelf = lazy(() => import('../features/culture/CultureShelf').then((m) => ({ default: m.CultureShelf })));
const Story = lazy(() => import('../features/story/Story').then((m) => ({ default: m.Story })));
const GrammarQuiz = lazy(() => import('../features/quiz/GrammarQuiz').then((m) => ({ default: m.GrammarQuiz })));
const MockExam = lazy(() => import('../features/exam/MockExam').then((m) => ({ default: m.MockExam })));
const Settings = lazy(() => import('../features/settings/Settings').then((m) => ({ default: m.Settings })));
const AiSettings = lazy(() => import('../features/settings/AiSettings').then((m) => ({ default: m.AiSettings })));
const KnownLanguages = lazy(() => import('../features/settings/KnownLanguages').then((m) => ({ default: m.KnownLanguages })));
const NetworkLog = lazy(() => import('../features/settings/NetworkLog').then((m) => ({ default: m.NetworkLog })));
const PracticeList = lazy(() => import('../features/write/WriteList').then((m) => ({ default: m.PracticeList })));
const WritingCoach = lazy(() => import('../features/write/WritingCoach').then((m) => ({ default: m.WritingCoach })));
const Conversation = lazy(() => import('../features/talk/Conversation').then((m) => ({ default: m.Conversation })));
const Partner = lazy(() => import('../features/partner/Partner').then((m) => ({ default: m.Partner })));
const PartnerList = lazy(() => import('../features/partner/PartnerList').then((m) => ({ default: m.PartnerList })));
const Call = lazy(() => import('../features/call/Call').then((m) => ({ default: m.Call })));
const HowDoISay = lazy(() => import('../features/partner/HowDoISay').then((m) => ({ default: m.HowDoISay })));
const SttCheck = lazy(() => import('../features/speech/SttCheck').then((m) => ({ default: m.SttCheck })));
const ReaderList = lazy(() => import('../features/reader/ReaderList').then((m) => ({ default: m.ReaderList })));
const Reader = lazy(() => import('../features/reader/Reader').then((m) => ({ default: m.Reader })));
const CaptureInbox = lazy(() => import('../features/capture/CaptureInbox').then((m) => ({ default: m.CaptureInbox })));
const Listening = lazy(() => import('../features/listen/Listening').then((m) => ({ default: m.Listening })));
const Dictation = lazy(() => import('../features/listen/Dictation').then((m) => ({ default: m.Dictation })));
// ADR-0056 phase 4: the Trip tab is the trip map of places (the Path map is gone)
const Trip = lazy(() => import('../features/journey/Trip'));
// ADR-0064: the mistakes list, focused rounds and the levels page share one chunk
const Mistakes = lazy(() => import('../features/drill/Drill').then((m) => ({ default: m.Mistakes })));
const Drill = lazy(() => import('../features/drill/Drill').then((m) => ({ default: m.Drill })));
const Revise = lazy(() => import('../features/revise/Revise').then((m) => ({ default: m.Revise })));
const Levels = lazy(() => import('../features/drill/Drill').then((m) => ({ default: m.Levels })));
const PracticeHub = lazy(() => import('../features/practice/PracticeHub').then((m) => ({ default: m.PracticeHub })));
const MyLanguages = lazy(() => import('../features/settings/MyLanguages').then((m) => ({ default: m.MyLanguages })));
const Library = lazy(() => import('../features/library/Library').then((m) => ({ default: m.Library })));
const ScriptCourse = lazy(() => import('../features/script/ScriptCourse').then((m) => ({ default: m.ScriptCourse })));
// ADR-0056: the Journey shell is the app. It and the Journal home are their own chunks (the first download stays
// inside its budget, UI_SPEC §10); both are fetched right away, next to the profile and the content, not after them.
const loadShell = () => import('../features/journey/JourneyShell');
const loadJournal = () => import('../features/journey/Journal');
void loadShell();
void loadJournal();
const JourneyShell = lazy(loadShell);
const Journal = lazy(loadJournal);
const Place = lazy(() => import('../features/journey/Place'));
const Shadowing = lazy(() => import('../features/listen/Shadowing').then((m) => ({ default: m.Shadowing })));

export function App({ services, nav, initialUiLang }: { services: Services; nav: Nav; initialUiLang: string | null }) {
  return (
    <ServicesContext.Provider value={services}>
      <NavContext.Provider value={nav}>
        <Root initialUiLang={initialUiLang} />
      </NavContext.Provider>
    </ServicesContext.Provider>
  );
}

function Root({ initialUiLang }: { initialUiLang: string | null }) {
  const s = useMemoServices();
  const profile = useProfileLoader();
  // learner check S2-2: `wanted` is the language asked for; `uiLang` (what every screen reads) switches only once all
  // of its catalog parts are loaded, so the whole app changes language at the same moment, without a reload
  const [uiLang, setUiLangNow] = useState(initialUiLang ?? pickUiLang(s.services.deviceUiLangs));
  const [wanted, setWanted] = useState(uiLang);
  const [contentReady, setContentReady] = useState(false);
  /** ADR-0097: a pack's units could not be installed (first start without a connection) */
  const [contentNeedsNet, setContentNeedsNet] = useState(false);
  const [contentTry, setContentTry] = useState(0);
  const [catalogTick, setCatalogTick] = useState(0);
  useEffect(() => {
    if (wanted === uiLang && s.services.catalogs[uiLang]) return;
    let live = true;
    void Promise.all([s.services.loadCatalog(wanted), loadAllCatalogParts(wanted)])
      .catch(() => undefined) // offline chunk: switch anyway; missing strings fall back to English
      .then(() => {
        if (!live) return;
        setUiLangNow(wanted);
        setCatalogTick((n) => n + 1);
      });
    return () => {
      live = false;
    };
  }, [wanted, uiLang, s.services]);
  useEffect(() => {
    // follow the stored profile when it loads or changes
    // ADR-0059: the profile's app language is the one source; the device preference (read before the database
    // opens, to avoid a flash of the wrong language) follows it, e.g. after the v2 migration changed it
    const stored = profile.profile?.uiLang;
    if (!stored) return;
    setWanted(stored);
    s.services.savePref('uiLang', stored);
  }, [profile.profile?.uiLang, s.services]);
  const i18n = useMemo(
    () => ({
      lang: uiLang,
      t: makeT(s.services.catalogs[uiLang] ?? s.services.catalogs[FALLBACK_UI_LANG]!, s.services.catalogs[FALLBACK_UI_LANG]!, uiLang),
      setLang: (l: string) => {
        setWanted(l);
        s.services.savePref('uiLang', l);
      },
    }),
    // catalogTick: a catalog that arrived later re-makes `t` (it used to stay on the English fallback until a reload)
    [uiLang, s.services, catalogTick],
  );
  const langKey = profile.loading ? '' : profile.langs.filter((x) => x.enabled).map((x) => x.lang).sort().join(',');
  useEffect(() => {
    if (profile.loading) return;
    let live = true;
    setContentReady(false);
    setContentNeedsNet(false);
    void (async () => {
      for (const lang of langKey.split(',').filter(Boolean)) {
        const e = s.services.packs.find((p) => p.pack.manifest.lang === lang);
        await s.services.clips.prepare?.(lang).catch(() => undefined); // clip list with the content: `has` is ready on every screen
        if (e) await s.services.runner.ensureContent(lang, e.contentVersion, async () => (await e.loadContent()) as { units: ContentUnitRow[]; contexts: ContentContextRow[] }, e.hosted);
      }
      if (live) setContentReady(true);
    })().catch((err) => {
      // ADR-0097: a first start without a connection says so calmly (an installed pack always opens from the device)
      if (!isContentUnavailable(err)) throw err;
      if (live) setContentNeedsNet(true);
    });
    return () => {
      live = false;
    };
  }, [profile.loading, langKey, s.services, contentTry]);

  // ADR-0097: once the app is up, quietly drop the sentences nobody needs soon and prepare the next lesson (while online)
  const profileId = profile.profile?.id;
  const pathNow = useRef(s.path);
  pathNow.current = s.path;
  const uiLangNow = useRef(uiLang);
  uiLangNow.current = uiLang;
  useEffect(() => {
    if (!contentReady || !profileId) return;
    let live = true;
    const t = setTimeout(() => {
      void (async () => {
        for (const lang of langKey.split(',').filter(Boolean)) {
          if (!live) return;
          const manifest = s.services.packs.find((p) => p.pack.manifest.lang === lang)?.pack.manifest;
          // an open exercise keeps its sentences (Practice holds the revision cards): only a screen without one tidies up
          const onTab = ['', 'learn', 'progress', 'settings'].includes(parsePath(pathNow.current).segments[0] ?? '');
          await s.services.runner.prepareNext({ profileId, lang, drop: onTab, ...(manifest ? { manifest } : {}), fetch: s.services.online ? s.services.online.get() : true }).catch(() => undefined);
        }
        if (live && (s.services.online?.get() ?? true)) void warmTalks(s.services.packs.filter((p) => langKey.split(',').includes(p.pack.manifest.lang)), uiLangNow.current);
      })();
    }, 3000);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [contentReady, profileId, langKey, s.services]);

  const { segments, query } = parsePath(s.path);
  const [head, arg] = segments;
  // ADR-0048 addendum 2 — ONE current language. The route's language (a `?lang=` or a language argument) wins when it
  // is one of the learner's study languages: opening such an address switches the whole app to it. A trial lesson
  // only borrows the world (ADR-0029: trial packs stay out of the plan). Every tab, list and link follows `current`.
  const routeArg = LANG_ARG_HEADS.has(head ?? '') && arg ? decodeURIComponent(arg) : undefined;
  const routeLang = query.lang ?? routeArg;
  const routeStudy = profile.study.find((l) => l.lang === routeLang)?.lang;
  const current = routeStudy ?? profile.currentLang;
  const tab = profile.profile && contentReady ? tabOf(head, arg) : undefined;
  const { setCurrentLang, rememberPlace, placeOf, currentLang: storedLang } = profile;
  useEffect(() => {
    // keyed on the address: a switch made in the top bar is never undone by the address it was made on
    if (routeStudy && routeStudy !== storedLang) setCurrentLang(routeStudy);
  }, [s.path]);
  useEffect(() => {
    // each language remembers its last place among the tabs (not Settings and the like)
    if (current && tab && !PLACELESS_HEADS.has(head ?? '')) rememberPlace(current, s.path);
  }, [s.path, current, tab]);
  const nav = useContext(NavContext)!;
  // ADR-0056: the review flag is gone. An old `#/?shell=journey` or `#/?shell=classic` address just opens the Journal.
  const staleFlag = !head && query.shell !== undefined;
  useEffect(() => {
    if (staleFlag) nav.go('/', { replace: true });
  }, [staleFlag]);
  const switchLang = useCallback(
    (lang: string) => {
      if (lang === current) return;
      setCurrentLang(lang);
      const l = encodeURIComponent(lang);
      // Me stays Me (learner check S3: the passport and progress follow the new language in place); elsewhere back to
      // where this language was left, else the same tab in the new language (ADR-0048 addendum 2)
      if (head === 'progress') return;
      nav.go(placeOf(lang) ?? (head === 'learn' ? `/learn/${l}` : head === 'library' ? `/library/${l}` : !head || head === 'practice' ? s.path : '/'));
    },
    [current, setCurrentLang, placeOf, nav, head, s.path],
  );
  const profileValue = useMemo(() => ({ ...profile, ...(current ? { currentLang: current } : {}), switchLang }), [profile, current, switchLang]);
  let screen;
  if (profile.loading) screen = null;
  else if (!profile.profile) screen = <Onboarding step={head === 'onboarding' ? arg : undefined} modeToggle={<ModeToggle testId="welcome-mode-toggle" />} />;
  else if (head === 'welcome' || head === 'onboarding') screen = <Onboarding step={arg} modeToggle={<ModeToggle testId="welcome-mode-toggle" />} />;
  else if (contentNeedsNet) screen = <NeedsInternet onRetry={() => setContentTry((n) => n + 1)} />;
  else if (!contentReady) screen = <Skeleton label={i18n.t('common.loading')} />;
  else if (head === 'session' && arg) screen = <SessionRunner key={arg === 'new' ? `new-${query.lang}` : arg} id={arg} query={query} />;
  // ADR-0056 phase 3: arriving at a place
  else if (head === 'place' && arg && segments[2]) screen = <Place key={`${arg}/${segments[2]}`} lang={arg} placeId={decodeURIComponent(segments[2])} query={query} />;
  else if (head === 'script' && arg) screen = <ScriptCourse key={`${arg}/${segments[2] ?? ''}`} lang={arg} {...(segments[2] ? { groupId: decodeURIComponent(segments[2]) } : {})} />;
  else if (head === 'placement' && arg) screen = <Placement key={arg} lang={arg} query={query} />;
  else if (head === 'challenge' && arg && segments[2]) screen = <Challenge key={`${arg}/${segments[2]}`} lang={arg} scope={segments[2]} {...(query.from ? { cameFrom: query.from } : {})} />;
  else if (head === 'commute') screen = <CommutePlayer key={`${query.lang}-${query.minutes}-${query.context}`} query={query} />;
  else if (head === 'islands') screen = <IslandSheet key={`${query.town ?? ''}-${query.set ?? ''}`} {...(query.town ? { town: Number(query.town) } : {})} {...(query.set ? { set: query.set } : {})} />;
  else if (head === 'progress') screen = <Progress {...(query.show ? { show: query.show } : {})} />;
  else if (head === 'learn' && current && routeArg !== current) screen = <Redirect to={`/learn/${encodeURIComponent(current)}`} />;
  else if (head === 'learn') screen = <Trip key={current ?? ''} />;
  else if (head === 'practice') screen = <PracticeHub />;
  else if (head === 'languages') screen = <MyLanguages key={query.added ?? ''} add={query.add === '1'} {...(query.added ? { added: query.added } : {})} />;
  else if (head === 'write' && arg) screen = <WritingCoach key={arg} taskId={arg} lang={query.lang ?? ''} />;
  else if (head === 'write') screen = <PracticeList key="write" kind="write" />;
  // ADR-0104: with free talk on, the call is the partner's front door and the prepared situations are one row away (`/partner/situations`);
  // `/partner/chat` is the old address. With it off (a release before the safety check) `/partner` is the situations list as before.
  else if (head === 'partner' && FREE_TALK && (arg === 'chat' || !arg)) screen = <Call key={`call-${query.lang}`} {...(query.lang ? { lang: query.lang } : {})} />;
  else if (head === 'partner' && !FREE_TALK && arg === 'chat') screen = <Redirect to="/partner" />;
  else if (head === 'partner' && (arg === 'situations' || !arg)) screen = <PartnerList key="partner" />;
  else if (head === 'partner' && arg) screen = <Partner key={`${arg}-${query.lang}`} dialogueId={decodeURIComponent(arg)} lang={query.lang ?? ''} />;
  else if (head === 'phrase') screen = <HowDoISay key="phrase" />;
  else if (head === 'talk' && arg) screen = <Conversation key={arg} scenarioId={arg} lang={query.lang ?? ''} />;
  else if (head === 'speech-check' && arg) screen = <SttCheck key={arg} lang={arg} />;
  else if (head === 'talk') screen = <PracticeList key="talk" kind="talk" />;
  else if (head === 'settings' && arg === 'ai') screen = <AiSettings />;
  else if (head === 'settings' && arg === 'netlog') screen = <NetworkLog />;
  else if (head === 'settings' && arg === 'known') screen = <KnownLanguages />;
  else if (head === 'quests') screen = <QuestBoard />;
  else if (head === 'calendar' && arg) screen = <CalendarView key={arg} lang={arg} />;
  else if (head === 'culture' && arg) screen = <CultureShelf key={arg} lang={arg} />;
  else if (head === 'exam' && arg) screen = <MockExam key={arg} lang={arg} />;
  else if (head === 'quiz' && arg) screen = <GrammarQuiz key={`${arg}/${query.level ?? ''}`} lang={arg} {...(query.level ? { level: query.level } : {})} {...(query.from ? { from: query.from } : {})} />;
  else if (head === 'mistakes' && arg) screen = <Mistakes key={arg} lang={arg} />;
  else if (head === 'revise' && arg) screen = <Revise key={`${arg}/${query.level ?? ''}`} lang={arg} {...(query.from ? { from: query.from } : {})} {...(query.level ? { level: query.level } : {})} onLevel={(l) => nav.go(`/revise/${encodeURIComponent(arg)}${l ? `?level=${encodeURIComponent(l)}` : ''}${query.from ? `${l ? '&' : '?'}from=${encodeURIComponent(query.from)}` : ''}`, { replace: true })} />;
  else if (head === 'levels' && arg) screen = <Levels key={arg} lang={arg} />;
  else if (head === 'drill' && arg && segments[2]) screen = <Drill key={`${arg}/${segments[2]}/${query.level ?? ''}/${query.part ?? ''}`} lang={arg} mode={segments[2]} query={query} />;
  else if (head === 'story' && arg) screen = <Story key={`${arg}/${segments[2] ?? ''}/${segments[3] ?? ''}`} lang={arg} {...(segments[2] ? { seasonId: decodeURIComponent(segments[2]) } : {})} {...(segments[3] ? { chapter: segments[3] } : {})} />;
  else if (head === 'settings') screen = <Settings />;
  else if (head === 'about') screen = <About />;
  // M3 (UI_SPEC §3.5, §3.6, §3.10): reader, capture inbox, listening, dictation, shadowing
  else if (head === 'read' && arg) screen = <Reader key={`${arg}-${query.lang}`} textId={decodeURIComponent(arg)} query={query} />;
  else if (head === 'read') screen = <ReaderList key={query.lang ?? ''} query={query} />;
  else if (head === 'capture') screen = <CaptureInbox />;
  // UI_SPEC §3.17a Library: index and detail pages share one instance per language (data stays loaded)
  else if (head === 'library' && current && routeArg !== current) screen = <Redirect to={`/library/${encodeURIComponent(current)}`} />;
  else if (head === 'library' && arg) screen = <Library key={arg} lang={arg} rest={segments.slice(2)} query={query} />;
  else if ((head === 'listen' || head === 'dictation' || head === 'shadow') && arg) {
    const P = head === 'listen' ? Listening : head === 'dictation' ? Dictation : Shadowing;
    screen = <P key={`${head}-${arg}`} textId={decodeURIComponent(arg)} query={query} />;
  }
  else if (!head) screen = <Journal />;
  // an unknown address goes to the Journal (with its tab bar), and Back does not return to the broken address
  else screen = <Redirect to="/" />;

  // UI_SPEC §4: the world follows the language in use; only before a profile exists is it neutral.
  const neutralRoute = !profile.profile;
  const announce = (w: { id: string } | undefined) => {
    const m = w && s.services.packs.find((p) => p.pack.world?.id === w.id)?.pack.manifest;
    return i18n.t('worlds.loaded', { name: m?.displayName.native ?? i18n.t('appearance.world.neutral') });
  };

  return (
    <I18nContext.Provider value={i18n}>
      <ProfileContext.Provider value={profileValue}>
        <WorldProvider {...((routeLang ?? current) ? { lang: routeLang ?? current } : {})} uiLang={uiLang} neutralRoute={neutralRoute} announce={announce}>
          <ToastHost>
            <Suspense fallback={null}>
              <JourneyShell tab={tab} uiLang={uiLang} lang={current}>
                <ScreenBoundary at={s.path} online={() => s.services.online?.get() ?? true} onRetry={s.services.reload}>
                  <Suspense fallback={<Skeleton label={i18n.t('common.loading')} />}>{screen}</Suspense>
                </ScreenBoundary>
              </JourneyShell>
            </Suspense>
          </ToastHost>
        </WorldProvider>
      </ProfileContext.Provider>
    </I18nContext.Provider>
  );
}

/** Routes whose first argument is a language. */
const LANG_ARG_HEADS = new Set(['place', 'placement', 'challenge', 'speech-check', 'learn', 'library', 'calendar', 'culture', 'exam', 'quiz', 'story', 'mistakes', 'levels', 'drill', 'revise']);
/** Tab-bar screens that are not a place inside a language (they are the same for every language). */
const PLACELESS_HEADS = new Set(['settings', 'about', 'languages']);

function Redirect({ to }: { to: string }) {
  const { go } = useContext(NavContext)!;
  useEffect(() => go(to, { replace: true }), [go, to]);
  return null;
}

function useMemoServices() {
  const services = useContext(ServicesContext)!;
  const nav = useContext(NavContext)!;
  return { services, path: nav.path };
}
