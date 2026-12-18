// ADR-0056 Journey shell "Night train": the app's shell. Loads the current pack's journey data and the shell's
// strings, puts the pack's day/night colours on the root through the appearance adapter (which also keeps them for
// the next start, so the first paint wears them), and shows the tab bar: Journal · Trip · Practice · Library · Me.
// A pack without journey data wears the neutral train palette (ui/tokens/train.css). Nothing here knows a language.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { PackJourney, PackJourneyPlot } from '@lw/core';
import { loadJourneyCatalog } from '../../i18n';
import { useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { Icon, type IconName } from '../../ui/components/Icon';
import { tabHref, type TabId } from '../../ui/components/TabBar';
import { journeyVars } from '../../ui/components/journey/vars';
import '../../ui/components/journey/journey.css';
import { JourneyContext, makeTJ, type TJ } from './context';

const SHELL_ID = 'journey';

export default function JourneyShell({ tab, uiLang, lang, children }: { tab: TabId | undefined; uiLang: string; lang: string | undefined; children: ReactNode }) {
  const s = useServices();
  const [data, setData] = useState<{ lang: string; journey?: PackJourney; plot?: PackJourneyPlot } | undefined>();
  const [strings, setStrings] = useState<{ lang: string; catalog: Record<string, string> } | undefined>();

  useEffect(() => {
    let live = true;
    void loadJourneyCatalog(uiLang).then((catalog) => live && setStrings({ lang: uiLang, catalog }));
    return () => {
      live = false;
    };
  }, [uiLang]);

  useEffect(() => {
    if (!lang) return;
    let live = true;
    const pack = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack;
    // ADR-0062: the story comes with the journey (a missing or broken story never hides the journey)
    void Promise.all([pack?.journey ? pack.journey.load() : undefined, pack?.journey && pack.plot ? pack.plot.load().catch(() => undefined) : undefined]).then(
      ([journey, plot]) => live && setData({ lang, ...(journey ? { journey } : {}), ...(journey && plot ? { plot } : {}) }),
      () => live && setData({ lang }),
    );
    return () => {
      live = false;
    };
  }, [s, lang]);

  const journey = data && data.lang === lang ? data.journey : undefined;
  const plot = data && data.lang === lang ? data.plot : undefined;
  const settled = !lang || data?.lang === lang;
  useEffect(() => {
    // while a language's data is on its way the colours stay as they are (no flash through the neutral palette)
    if (settled) s.appearance.setShell?.({ id: SHELL_ID, vars: journey ? journeyVars(journey) : {} });
  }, [s, journey, settled]);

  const ctx = useMemo(() => {
    const tj: TJ = makeTJ(strings?.catalog);
    return { ...(lang ? { lang } : {}), ...(journey ? { journey } : {}), ...(plot ? { plot } : {}), ready: !!strings && (!lang || data?.lang === lang), tj };
  }, [lang, journey, plot, strings, data?.lang]);

  return (
    <JourneyContext.Provider value={ctx}>
      <div lang={uiLang} className="app-shell" data-tabs={tab ? 'on' : 'off'}>
        {children}
        {tab && strings && <JourneyTabBar active={tab} lang={lang} tj={ctx.tj} />}
      </div>
    </JourneyContext.Provider>
  );
}

const TABS: { id: TabId; name: string; icon: IconName }[] = [
  { id: 'today', name: 'journal', icon: 'home' },
  { id: 'path', name: 'trip', icon: 'learn' },
  { id: 'practice', name: 'practice', icon: 'practice' },
  { id: 'library', name: 'library', icon: 'library' },
  { id: 'me', name: 'me', icon: 'progress' },
];

/** The five places of the app; the first two carry the journey's names. Buttons, not links: hash routes. */
function JourneyTabBar({ active, lang, tj }: { active: TabId; lang: string | undefined; tj: TJ }) {
  const { t } = useI18n();
  const nav = useNav();
  const label = (id: TabId) => (id === 'today' ? tj('journey.tab.journal') : id === 'path' ? tj('journey.tab.trip') : t(`tab.${id as 'practice' | 'library' | 'me'}`));
  return (
    <nav className="tabbar" aria-label={t('tab.nav')} data-testid="tabbar">
      <div className="tabbar-inner">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" className="tab" data-tab={tab.name} data-href={`#${tabHref(tab.id, lang)}`} {...(active === tab.id ? { 'aria-current': 'page' as const } : {})} onClick={() => nav.go(tabHref(tab.id, lang))}>
            <span className="tab-ico">
              <Icon name={tab.icon} />
            </span>
            {label(tab.id)}
          </button>
        ))}
      </div>
    </nav>
  );
}
