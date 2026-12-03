// Root: contexts, content loading for enabled packs, hash routes (UI_SPEC §2, M1 subset).
import { Suspense, lazy, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ContentContextRow, ContentUnitRow } from '@lw/core';
import { Home } from '../features/home/Home';
import { FALLBACK_UI_LANG, pickUiLang } from '../i18n';
import { I18nContext, makeT } from '../state/i18n';
import { ProfileContext, useProfileLoader } from '../state/profile';
import { NavContext, parsePath } from '../state/router';
import { ServicesContext, type Nav, type Services } from '../state/services';
import { WorldProvider, useWorld } from '../state/world';
import { TabBar, tabOf } from '../ui/components/TabBar';
import { Skeleton } from '../ui/components/Screen';

// UI_SPEC §10: every screen but Home is its own chunk, loaded when first opened.
const Onboarding = lazy(() => import('../features/onboarding/Onboarding').then((m) => ({ default: m.Onboarding })));
const About = lazy(() => import('../features/about/About').then((m) => ({ default: m.About })));
const Challenge = lazy(() => import('../features/challenge/Challenge').then((m) => ({ default: m.Challenge })));
const CommutePlayer = lazy(() => import('../features/commute/CommutePlayer').then((m) => ({ default: m.CommutePlayer })));
const SessionRunner = lazy(() => import('../features/session/SessionRunner').then((m) => ({ default: m.SessionRunner })));
const Placement = lazy(() => import('../features/placement/Placement').then((m) => ({ default: m.Placement })));
const Progress = lazy(() => import('../features/progress/Progress').then((m) => ({ default: m.Progress })));
const QuestBoard = lazy(() => import('../features/quests/QuestBoard').then((m) => ({ default: m.QuestBoard })));
const CalendarView = lazy(() => import('../features/culture/Calendar').then((m) => ({ default: m.CalendarView })));
const CultureShelf = lazy(() => import('../features/culture/CultureShelf').then((m) => ({ default: m.CultureShelf })));
const Story = lazy(() => import('../features/story/Story').then((m) => ({ default: m.Story })));
const MockExam = lazy(() => import('../features/exam/MockExam').then((m) => ({ default: m.MockExam })));
const Settings = lazy(() => import('../features/settings/Settings').then((m) => ({ default: m.Settings })));
const AiSettings = lazy(() => import('../features/settings/AiSettings').then((m) => ({ default: m.AiSettings })));
const NetworkLog = lazy(() => import('../features/settings/NetworkLog').then((m) => ({ default: m.NetworkLog })));
const PracticeList = lazy(() => import('../features/write/WriteList').then((m) => ({ default: m.PracticeList })));
const WritingCoach = lazy(() => import('../features/write/WritingCoach').then((m) => ({ default: m.WritingCoach })));
const Conversation = lazy(() => import('../features/talk/Conversation').then((m) => ({ default: m.Conversation })));
const SttCheck = lazy(() => import('../features/speech/SttCheck').then((m) => ({ default: m.SttCheck })));
const ReaderList = lazy(() => import('../features/reader/ReaderList').then((m) => ({ default: m.ReaderList })));
const Reader = lazy(() => import('../features/reader/Reader').then((m) => ({ default: m.Reader })));
const CaptureInbox = lazy(() => import('../features/capture/CaptureInbox').then((m) => ({ default: m.CaptureInbox })));
const Listening = lazy(() => import('../features/listen/Listening').then((m) => ({ default: m.Listening })));
const Dictation = lazy(() => import('../features/listen/Dictation').then((m) => ({ default: m.Dictation })));
const PathMap = lazy(() => import('../features/learn/PathMap').then((m) => ({ default: m.PathMap })));
const PracticeHub = lazy(() => import('../features/practice/PracticeHub').then((m) => ({ default: m.PracticeHub })));
const MyLanguages = lazy(() => import('../features/settings/MyLanguages').then((m) => ({ default: m.MyLanguages })));
const Library = lazy(() => import('../features/library/Library').then((m) => ({ default: m.Library })));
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
  const [uiLang, setUiLang] = useState(initialUiLang ?? pickUiLang(s.services.deviceUiLangs));
  const [contentReady, setContentReady] = useState(false);
  useEffect(() => {
    // follow the stored profile when it loads or changes
    const stored = profile.profile?.uiLang;
    if (stored) setUiLang(stored);
  }, [profile.profile?.uiLang]);
  // a UI language other than the preloaded one (e.g. the stored profile's) loads its catalog, then re-renders
  const [, setCatalogTick] = useState(0);
  useEffect(() => {
    if (s.services.catalogs[uiLang]) return;
    let live = true;
    void s.services.loadCatalog(uiLang).then(() => live && setCatalogTick((n) => n + 1));
    return () => {
      live = false;
    };
  }, [uiLang, s.services]);
  const i18n = useMemo(
    () => ({
      lang: uiLang,
      t: makeT(s.services.catalogs[uiLang] ?? s.services.catalogs[FALLBACK_UI_LANG]!, s.services.catalogs[FALLBACK_UI_LANG]!),
      setLang: (l: string) => {
        setUiLang(l);
        s.services.savePref('uiLang', l);
      },
    }),
    [uiLang, s.services],
  );
  const langKey = profile.loading ? '' : profile.langs.filter((x) => x.enabled).map((x) => x.lang).sort().join(',');
  useEffect(() => {
    if (profile.loading) return;
    let live = true;
    setContentReady(false);
    void (async () => {
      for (const lang of langKey.split(',').filter(Boolean)) {
        const e = s.services.packs.find((p) => p.pack.manifest.lang === lang);
        await s.services.clips.prepare?.(lang); // clip list with the content: `has` is ready on every screen
        if (e) await s.services.runner.ensureContent(lang, e.contentVersion, async () => (await e.loadContent()) as { units: ContentUnitRow[]; contexts: ContentContextRow[] });
      }
      if (live) setContentReady(true);
    })();
    return () => {
      live = false;
    };
  }, [profile.loading, langKey, s.services]);

  const { segments, query } = parsePath(s.path);
  const [head, arg] = segments;
  let screen;
  if (profile.loading) screen = null;
  else if (!profile.profile) screen = <Onboarding step={head === 'onboarding' ? arg : undefined} />;
  else if (head === 'welcome' || head === 'onboarding') screen = <Onboarding step={arg} />;
  else if (!contentReady) screen = <Skeleton label={i18n.t('common.loading')} />;
  else if (head === 'session' && arg) screen = <SessionRunner key={arg === 'new' ? `new-${query.lang}` : arg} id={arg} query={query} />;
  else if (head === 'placement' && arg) screen = <Placement key={arg} lang={arg} query={query} />;
  else if (head === 'challenge' && arg && segments[2]) screen = <Challenge key={`${arg}/${segments[2]}`} lang={arg} scope={segments[2]} />;
  else if (head === 'commute') screen = <CommutePlayer key={`${query.lang}-${query.minutes}-${query.context}`} query={query} />;
  else if (head === 'progress') screen = <Progress />;
  else if (head === 'learn') screen = <PathMap key={arg ?? ''} {...(arg ? { lang: decodeURIComponent(arg) } : {})} />;
  else if (head === 'practice') screen = <PracticeHub />;
  else if (head === 'languages') screen = <MyLanguages key={query.added ?? ''} add={query.add === '1'} {...(query.added ? { added: query.added } : {})} />;
  else if (head === 'write' && arg) screen = <WritingCoach key={arg} taskId={arg} lang={query.lang ?? ''} />;
  else if (head === 'write') screen = <PracticeList key="write" kind="write" />;
  else if (head === 'talk' && arg) screen = <Conversation key={arg} scenarioId={arg} lang={query.lang ?? ''} />;
  else if (head === 'speech-check' && arg) screen = <SttCheck key={arg} lang={arg} />;
  else if (head === 'talk') screen = <PracticeList key="talk" kind="talk" />;
  else if (head === 'settings' && arg === 'ai') screen = <AiSettings />;
  else if (head === 'settings' && arg === 'netlog') screen = <NetworkLog />;
  else if (head === 'quests') screen = <QuestBoard />;
  else if (head === 'calendar' && arg) screen = <CalendarView key={arg} lang={arg} />;
  else if (head === 'culture' && arg) screen = <CultureShelf key={arg} lang={arg} />;
  else if (head === 'exam' && arg) screen = <MockExam key={arg} lang={arg} />;
  else if (head === 'story' && arg) screen = <Story key={`${arg}/${segments[2] ?? ''}/${segments[3] ?? ''}`} lang={arg} {...(segments[2] ? { seasonId: decodeURIComponent(segments[2]) } : {})} {...(segments[3] ? { chapter: segments[3] } : {})} />;
  else if (head === 'settings') screen = <Settings />;
  else if (head === 'about') screen = <About />;
  // M3 (UI_SPEC §3.5, §3.6, §3.10): reader, capture inbox, listening, dictation, shadowing
  else if (head === 'read' && arg) screen = <Reader key={`${arg}-${query.lang}`} textId={decodeURIComponent(arg)} query={query} />;
  else if (head === 'read') screen = <ReaderList key={query.lang ?? ''} query={query} />;
  else if (head === 'capture') screen = <CaptureInbox />;
  // UI_SPEC §3.17a Library: index and detail pages share one instance per language (data stays loaded)
  else if (head === 'library' && arg) screen = <Library key={arg} lang={arg} rest={segments.slice(2)} query={query} />;
  else if ((head === 'listen' || head === 'dictation' || head === 'shadow') && arg) {
    const P = head === 'listen' ? Listening : head === 'dictation' ? Dictation : Shadowing;
    screen = <P key={`${head}-${arg}`} textId={decodeURIComponent(arg)} query={query} />;
  }
  else screen = <Home />;

  // UI_SPEC §4: the world follows the language in use (route ?lang= or a language argument, else Home's choice);
  // Settings, About and onboarding stay neutral unless a world is pinned.
  const routeLang = query.lang ?? (head === 'placement' || head === 'challenge' || head === 'speech-check' || head === 'learn' || head === 'library' ? arg && decodeURIComponent(arg) : undefined);
  const neutralRoute = !profile.profile || head === 'settings' || head === 'about' || head === 'languages' || head === 'welcome' || head === 'onboarding';
  const announce = (w: { id: string; name: Record<string, string> } | undefined) => {
    const m = w && s.services.packs.find((p) => p.pack.world?.id === w.id)?.pack.manifest;
    return i18n.t('worlds.loaded', { name: m?.displayName.native ?? w?.name[uiLang] ?? i18n.t('appearance.world.neutral') });
  };

  return (
    <I18nContext.Provider value={i18n}>
      <ProfileContext.Provider value={profile}>
        <WorldProvider {...(routeLang ? { routeLang } : {})} neutralRoute={neutralRoute} announce={announce}>
          <Shell tab={profile.profile && contentReady ? tabOf(head, arg) : undefined} uiLang={uiLang}>
            <Suspense fallback={<Skeleton label={i18n.t('common.loading')} />}>{screen}</Suspense>
          </Shell>
        </WorldProvider>
      </ProfileContext.Provider>
    </I18nContext.Provider>
  );
}

/** ADR-0048 app shell: the tab bar on hub screens only (never in lessons, commute/car, placement, challenges). */
function Shell({ tab, uiLang, children }: { tab: ReturnType<typeof tabOf>; uiLang: string; children: ReactNode }) {
  const w = useWorld();
  return (
    <div lang={uiLang} className="app-shell" data-tabs={tab ? 'on' : 'off'}>
      {children}
      {tab && <TabBar active={tab} lang={w.activeLang} />}
    </div>
  );
}

function useMemoServices() {
  const services = useContext(ServicesContext)!;
  const nav = useContext(NavContext)!;
  return { services, path: nav.path };
}
