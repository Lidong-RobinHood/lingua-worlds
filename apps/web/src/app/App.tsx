// Root: contexts, content loading for enabled packs, hash routes (UI_SPEC §2, M1 subset).
import { useContext, useEffect, useMemo, useState } from 'react';
import type { ContentContextRow, ContentUnitRow } from '@lw/core';
import { About } from '../features/about/About';
import { Challenge } from '../features/challenge/Challenge';
import { CommutePlayer } from '../features/commute/CommutePlayer';
import { Home } from '../features/home/Home';
import { Onboarding } from '../features/onboarding/Onboarding';
import { SessionRunner } from '../features/session/SessionRunner';
import { Placement } from '../features/placement/Placement';
import { Progress } from '../features/progress/Progress';
import { QuestBoard } from '../features/quests/QuestBoard';
import { CalendarView } from '../features/culture/Calendar';
import { CultureShelf } from '../features/culture/CultureShelf';
import { MockExam } from '../features/exam/MockExam';
import { Settings } from '../features/settings/Settings';
import { AiSettings } from '../features/settings/AiSettings';
import { NetworkLog } from '../features/settings/NetworkLog';
import { PracticeList } from '../features/write/WriteList';
import { WritingCoach } from '../features/write/WritingCoach';
import { Conversation } from '../features/talk/Conversation';
import { SttCheck } from '../features/speech/SttCheck';
import { ReaderList } from '../features/reader/ReaderList';
import { Reader } from '../features/reader/Reader';
import { CaptureInbox } from '../features/capture/CaptureInbox';
import { Listening } from '../features/listen/Listening';
import { Dictation } from '../features/listen/Dictation';
import { Shadowing } from '../features/listen/Shadowing';
import { FALLBACK_UI_LANG, pickUiLang } from '../i18n';
import { I18nContext, makeT } from '../state/i18n';
import { ProfileContext, useProfileLoader } from '../state/profile';
import { NavContext, parsePath } from '../state/router';
import { ServicesContext, type Nav, type Services } from '../state/services';
import { WorldProvider } from '../state/world';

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
  else if (!contentReady) screen = <p>{i18n.t('common.loading')}</p>;
  else if (head === 'session' && arg) screen = <SessionRunner key={arg === 'new' ? `new-${query.lang}` : arg} id={arg} query={query} />;
  else if (head === 'placement' && arg) screen = <Placement key={arg} lang={arg} query={query} />;
  else if (head === 'challenge' && arg && segments[2]) screen = <Challenge key={`${arg}/${segments[2]}`} lang={arg} scope={segments[2]} />;
  else if (head === 'commute') screen = <CommutePlayer key={`${query.lang}-${query.minutes}-${query.context}`} query={query} />;
  else if (head === 'progress') screen = <Progress />;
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
  else if (head === 'settings') screen = <Settings />;
  else if (head === 'about') screen = <About />;
  // M3 (UI_SPEC §3.5, §3.6, §3.10): reader, capture inbox, listening, dictation, shadowing
  else if (head === 'read' && arg) screen = <Reader key={`${arg}-${query.lang}`} textId={decodeURIComponent(arg)} query={query} />;
  else if (head === 'read') screen = <ReaderList key={query.lang ?? ''} query={query} />;
  else if (head === 'capture') screen = <CaptureInbox />;
  else if ((head === 'listen' || head === 'dictation' || head === 'shadow') && arg) {
    const P = head === 'listen' ? Listening : head === 'dictation' ? Dictation : Shadowing;
    screen = <P key={`${head}-${arg}`} textId={decodeURIComponent(arg)} query={query} />;
  }
  else screen = <Home />;

  // UI_SPEC §4: the world follows the language in use (route ?lang= or a language argument, else Home's choice);
  // Settings, About and onboarding stay neutral unless a world is pinned.
  const routeLang = query.lang ?? (head === 'placement' || head === 'challenge' || head === 'speech-check' ? arg : undefined);
  const neutralRoute = !profile.profile || head === 'settings' || head === 'about' || head === 'welcome' || head === 'onboarding';
  const announce = (w: { id: string; name: Record<string, string> } | undefined) => {
    const m = w && s.services.packs.find((p) => p.pack.world?.id === w.id)?.pack.manifest;
    return i18n.t('worlds.loaded', { name: m?.displayName.native ?? w?.name[uiLang] ?? i18n.t('appearance.world.neutral') });
  };

  return (
    <I18nContext.Provider value={i18n}>
      <ProfileContext.Provider value={profile}>
        <WorldProvider {...(routeLang ? { routeLang } : {})} neutralRoute={neutralRoute} announce={announce}>
          <div lang={uiLang}>{screen}</div>
        </WorldProvider>
      </ProfileContext.Provider>
    </I18nContext.Provider>
  );
}

function useMemoServices() {
  const services = useContext(ServicesContext)!;
  const nav = useContext(NavContext)!;
  return { services, path: nav.path };
}
