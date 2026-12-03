// UI_SPEC §3.2, M1 subset: screen contexts, 2 / 5 min, one study language, plan line, Start; trial packs apart.
import { useEffect, useRef, useState } from 'react';
import { Pills, Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';

const CONTEXTS = ['transit-screen', 'home', 'desk'] as const;
const MINUTES = [2, 5, 15] as const;
const SOUND = ['on', 'off'] as const;

interface HomePrefs {
  context: (typeof CONTEXTS)[number];
  minutes: number;
  lang?: string;
  /** UI_SPEC §3.2: off → text-first session (floor fallback). */
  sound?: (typeof SOUND)[number];
}

export function Home() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const study = langs.filter((l) => l.enabled && l.role === 'study');
  const trial = langs.filter((l) => l.enabled && l.role === 'trial');
  const [prefs, setPrefs] = useState<HomePrefs>({ context: 'home', minutes: 5 });
  const [estMin, setEstMin] = useState<number | undefined>();
  const touched = useRef(false);
  const lang = study.find((l) => l.lang === prefs.lang)?.lang ?? study[0]?.lang;

  useEffect(() => {
    if (!profile) return;
    void s.repos.core.getSetting<HomePrefs>(profile.id, 'home').then((p) => p && !touched.current && setPrefs(p));
  }, [s, profile]);

  useEffect(() => {
    if (!profile || !lang) return;
    const pl = langs.find((l) => l.lang === lang)!;
    let live = true;
    void s.runner.plan({ profileId: profile.id, lang, minutes: prefs.minutes, profile: pl.profile, supportLangs: profile.supportLangs }).then((p) => {
      if (live) setEstMin(p.steps.length ? Math.max(1, Math.round(p.estSec / 60)) : 0);
    });
    return () => {
      live = false;
    };
  }, [s, profile, langs, lang, prefs.minutes]);

  if (!profile) return null;
  // functional update: quick taps in a row each build on the latest choice (a stale copy lost the language on WebKit)
  const save = (patch: Partial<HomePrefs>) => {
    touched.current = true;
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      void s.repos.core.putSetting({ profileId: profile.id, key: 'home', value: next, updatedAt: s.clock.now().getTime() });
      return next;
    });
  };
  const start = (l: string) => nav.go(`/session/new?lang=${encodeURIComponent(l)}&minutes=${prefs.minutes}&context=${prefs.context}${prefs.sound === 'off' ? '&sound=off' : ''}`);
  const packName = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest;

  return (
    <Screen
      title={t('home.greeting')}
      actions={
        <div className="row">
          <button type="button" className="linkbtn" onClick={() => nav.go('/progress')}>
            {t('home.progress')}
          </button>
          <button type="button" className="linkbtn" onClick={() => nav.go('/about')}>
            {t('home.about')}
          </button>
          <button type="button" className="linkbtn" onClick={() => nav.go('/settings/profile')}>
            {t('home.settings')}
          </button>
        </div>
      }
    >
      <h2>{t('home.where')}</h2>
      <Pills<(typeof CONTEXTS)[number]> label={t('home.where')} options={CONTEXTS} value={prefs.context} onChange={(context) => save({ context })} render={(c) => t(`home.ctx.${c}`)} />
      <h2>{t('home.time')}</h2>
      <Pills label={t('home.time')} options={MINUTES} value={prefs.minutes} onChange={(minutes) => save({ minutes })} render={(n) => t('home.min', { n })} />
      <Pills<(typeof SOUND)[number]> label={t('home.sound')} options={SOUND} value={prefs.sound ?? 'on'} onChange={(sound) => save({ sound })} render={(v) => t(`home.sound.${v}`)} />
      {study.length > 1 && (
        <>
          <h2>{t('home.lang')}</h2>
          <Pills
            label={t('home.lang')}
            options={study.map((l) => l.lang)}
            value={lang}
            onChange={(l) => save({ lang: l })}
            render={(l) => packName(l)?.displayName.native ?? l}
          />
        </>
      )}
      {lang && (
        <div className="card" aria-live="polite">
          <strong lang={packName(lang)?.bcp47}>{packName(lang)?.displayName.native}</strong>
          {packName(lang)?.tier === 'pilot' && <span className="badge"> {t('common.pilot')}</span>}
          <p className="muted">{estMin === undefined ? t('common.loading') : estMin > 0 ? t('home.plan', { n: estMin }) : t('home.planNothing')}</p>
        </div>
      )}
      {lang && (
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => start(lang)} disabled={estMin === 0}>
          ▶ {t('home.start')}
        </button>
      )}
      {trial.length > 0 && (
        <>
          <h2>{t('home.trial')}</h2>
          {trial.map((l) => (
            <div key={l.lang} className="row">
              <span lang={packName(l.lang)?.bcp47}>{packName(l.lang)?.displayName.native}</span>
              <button type="button" className="btn" onClick={() => start(l.lang)}>
                {t('home.trialOpen')}
              </button>
            </div>
          ))}
        </>
      )}
    </Screen>
  );
}
