// The language sheet behind the top-bar switcher (lazy: loads on the first tap). Study languages are the choices; a
// trial language stays apart (ADR-0029: out of the plan) and only opens a taster lesson; adding and managing languages
// are one tap away. Names are the languages' own names, never flags.
import { Icon } from './Icon';
import { MascotAvatar } from './MascotAvatar';
import { Sheet } from './Sheet';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';

export function LangSheet({ onClose }: { onClose(): void }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  const { study, langs, currentLang, switchLang } = useProfile();
  const trial = langs.filter((l) => l.enabled && l.role === 'trial');
  const manifest = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest;
  const go = (path: string) => {
    onClose();
    nav.go(path);
  };
  return (
    <Sheet label={t('lang.sheetTitle')} onClose={onClose} testId="lang-sheet">
      <h2>{t('lang.sheetTitle')}</h2>
      <div className="choice-list" role="group" aria-label={t('home.lang')}>
        {study.map((l) => {
          const m = manifest(l.lang);
          const on = l.lang === currentLang;
          return (
            <button
              key={l.lang}
              type="button"
              className="choice"
              aria-pressed={on}
              data-testid={`lang-${l.lang}`}
              onClick={() => {
                onClose();
                switchLang?.(l.lang);
              }}
            >
              <MascotAvatar lang={l.lang} />
              <span className="choice-main">
                <span className="choice-title" lang={m?.bcp47}>
                  {m?.displayName.native ?? l.lang}
                </span>
                <span className="choice-sub">
                  {languageName(l.lang, uiLang)}
                  {m?.tier === 'pilot' && <span className="badge"> {t('common.pilot')}</span>}
                </span>
              </span>
              <span className="choice-check" aria-hidden="true">
                {on && <Icon name="check" size={18} />}
              </span>
            </button>
          );
        })}
      </div>
      {trial.length > 0 && (
        <>
          <h3 className="section-title">{t('home.trial')}</h3>
          <div className="card flush rows" data-testid="trial-langs">
            {trial.map((l) => {
              const m = manifest(l.lang);
              return (
                <div key={l.lang} className="list-row">
                  <MascotAvatar lang={l.lang} />
                  <span className="row-main">
                    <span className="row-title" lang={m?.bcp47}>
                      {m?.displayName.native ?? l.lang}
                    </span>
                    <span className="row-sub">{languageName(l.lang, uiLang)}</span>
                  </span>
                  <button type="button" className="btn btn-small" onClick={() => go(`/session/new?lang=${encodeURIComponent(l.lang)}&minutes=5&context=home`)}>
                    {t('home.trialOpen')}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
      <div className="card flush rows bottom">
        <button type="button" className="list-row" onClick={() => go('/languages?add=1')}>
          <span className="row-ico" aria-hidden="true">
            <Icon name="plus" />
          </span>
          <span className="row-main">
            <span className="row-title">{t('home.addLang')}</span>
          </span>
          <span className="row-chev" aria-hidden="true">
            <Icon name="chevron" size={20} />
          </span>
        </button>
        <button type="button" className="list-row" onClick={() => go('/languages')}>
          <span className="row-ico" aria-hidden="true">
            <Icon name="globe" />
          </span>
          <span className="row-main">
            <span className="row-title">{t('lang.manage')}</span>
          </span>
          <span className="row-chev" aria-hidden="true">
            <Icon name="chevron" size={20} />
          </span>
        </button>
      </div>
    </Sheet>
  );
}
