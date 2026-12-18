// UI_SPEC §3.1 step 3 "Your languages" (repertoire), moved from the first run to Settings by ADR-0086 (owner decision
// 18 Dec 2026): every language you know with a level; it helps explanations and comparisons (transfer, §23). Each
// change is saved at once. The first run keeps the safe default (the app language, native).
import { useState } from 'react';
import type { KnownLanguage, KnownLevel } from '@lw/core';
import { knownLanguages } from '@lw/language-data';
import { Pills, Screen, Sheet } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';

const LEVELS: KnownLevel[] = ['native', 'C2', 'C1', 'B2', 'B1', 'A2', 'A1'];

export function KnownLanguages() {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  const { profile, reload } = useProfile();
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  if (!profile) return null;
  const rep = profile.repertoire.languages;
  const save = async (languages: KnownLanguage[]) => {
    await s.repos.core.putProfile({ ...profile, repertoire: { ...profile.repertoire, languages }, updatedAt: s.clock.now().getTime() });
    await reload();
  };
  const available = knownLanguages().filter((l) => !rep.some((r) => r.lang === l));
  const q = query.trim().toLowerCase();
  const matches = available.filter((l) => !q || languageName(l, uiLang).toLowerCase().includes(q) || l.includes(q));

  return (
    <Screen title={t('settings.known')} back={{ label: t('common.back'), onClick: () => nav.go('/settings') }}>
      <p className="muted">{t('onb.rep.body')}</p>
      {rep.map((r, i) => (
        <section key={r.lang} className="card stack" data-testid={`rep-${r.lang}`}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h2 lang={r.lang} style={{ margin: 0 }}>
              {languageName(r.lang, uiLang)}
            </h2>
            {rep.length > 1 && (
              <button type="button" className="linkbtn" aria-label={`${t('onb.rep.remove')}: ${languageName(r.lang, uiLang)}`} onClick={() => void save(rep.filter((_, j) => j !== i))}>
                {t('onb.rep.remove')}
              </button>
            )}
          </div>
          <Pills label={`${t('onb.rep.level')}: ${languageName(r.lang, uiLang)}`} options={LEVELS} value={r.level} onChange={(level) => void save(rep.map((x, j) => (j === i ? { ...x, level, acquisition: level === 'native' ? 'native' : 'learned' } : x)))} render={(l) => (l === 'native' ? t('onb.rep.native') : l)} />
        </section>
      ))}
      <button type="button" className="btn btn-wide" aria-haspopup="dialog" onClick={() => setAdding(true)}>
        <Icon name="plus" /> {t('onb.rep.add')}
      </button>
      {adding && (
        <Sheet label={t('onb.rep.add')} onClose={() => setAdding(false)} testId="add-known">
          <h2>{t('onb.rep.add')}</h2>
          <label className="sr-only" htmlFor="lang-search">
            {t('onb.rep.search')}
          </label>
          <input id="lang-search" type="search" placeholder={t('onb.rep.search')} value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
          <div className="card flush" style={{ marginTop: 'var(--s-3)' }}>
            {matches.map((l) => (
              <button
                key={l}
                type="button"
                className="list-row"
                onClick={() => {
                  void save([...rep, { lang: l, level: 'B1', source: 'self', acquisition: 'learned' }]);
                  setAdding(false);
                  setQuery('');
                }}
              >
                <span className="grow" lang={l}>
                  {languageName(l, uiLang)}
                </span>
                <Icon name="plus" />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </Screen>
  );
}
