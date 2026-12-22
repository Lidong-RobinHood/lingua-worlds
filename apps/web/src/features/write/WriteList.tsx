// UI_SPEC §2 `#/write` and `#/talk`: the writing tasks and scenario cards of the learner's study packs.
// Generic: everything listed comes from each pack's AI profile (LANGUAGE_PACK_SPEC §3.14).
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { supportLangFor } from '../ai/context';

export function PracticeList({ kind }: { kind: 'write' | 'talk' }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  // ADR-0048 addendum 2: the tasks of THE current language only
  const { currentLang } = useProfile();
  const packs = s.packs.filter((p) => p.pack.manifest.lang === currentLang);
  return (
    <Screen title={t(kind === 'write' ? 'write.title' : 'talk.title')} back={{ label: t('common.back'), onClick: () => nav.go('/practice') }} info={<p>{t(kind === 'write' ? 'write.intro' : 'talk.intro')}</p>}>
      <button type="button" className="linkbtn" onClick={() => nav.go(kind === 'write' ? '/talk' : '/write')}>
        {t(kind === 'write' ? 'talk.open' : 'write.open')}
      </button>
      {packs.map(({ pack }) => {
        const m = pack.manifest;
        const tl = pack.input?.inputAttrs.lang ?? m.bcp47;
        const sl = supportLangFor(pack, uiLang);
        const items = kind === 'write' ? (pack.ai?.writingTasks ?? []).map((w) => ({ id: w.id, title: w.prompt, help: w.help?.[sl] })) : (pack.ai?.scenarios ?? []).map((c) => ({ id: c.id, title: c.title, help: c.help?.[sl] }));
        return (
          <section key={m.lang} className="stack" aria-labelledby={`pl-${m.lang}`}>
            <h2 id={`pl-${m.lang}`} lang={tl}>
              {m.displayName.native}
            </h2>
            {items.length === 0 && <p className="muted small">{t('practice.none')}</p>}
            {items.map((it) => (
              <button key={it.id} type="button" className="card stack" style={{ display: 'grid', gap: 'var(--s-2)', textAlign: 'left', width: '100%', font: 'inherit', color: 'inherit', cursor: 'pointer' }} onClick={() => nav.go(`/${kind}/${encodeURIComponent(it.id)}?lang=${encodeURIComponent(m.lang)}`)}>
                <span className="tl" lang={tl}>
                  {it.title}
                </span>
                {it.help && <span className="small muted">{it.help}</span>}
              </button>
            ))}
          </section>
        );
      })}
    </Screen>
  );
}
