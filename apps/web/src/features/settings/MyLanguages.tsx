// UI_SPEC §3.16 Profile & languages → "My languages" (ADR-0048): add a language (same big cards as onboarding; the
// content is installed by the app's existing ensureContent path when the row is enabled), switch Learn ↔ Just try
// (ADR-0029: trial packs stay out of the plan, ring and path), "Stop studying" (enabled = false: every card, event and
// setting is kept; "Study again" brings it back). No data is deleted here.
import { useState } from 'react';
import { newProfile } from '@lw/core';
import type { PackRole, ProfileLangRow } from '@lw/core';
import { Pills, Screen, Sheet } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useToast } from '../../state/toast';
import { MascotAvatar } from '../../ui/components/MascotAvatar';

const BEGINNER = '__beginner';
const NOT_SURE = '__not_sure';

export function MyLanguages({ add, added }: { add?: boolean; added?: string }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  const toast = useToast();
  const { profile, langs, reload } = useProfile();
  const [adding, setAdding] = useState<boolean>(!!add);
  const [pick, setPick] = useState<{ lang: string; role: PackRole; level: string } | undefined>();
  const [stop, setStop] = useState<ProfileLangRow | undefined>();
  if (!profile) return null;
  const manifest = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest;
  const active = langs.filter((l) => l.enabled);
  const stopped = langs.filter((l) => !l.enabled);
  const addable = s.packs.filter((p) => !active.some((l) => l.lang === p.pack.manifest.lang));
  const now = () => s.clock.now().getTime();

  const put = async (row: ProfileLangRow) => {
    await s.repos.core.putProfileLang({ ...row, updatedAt: now() });
    await reload();
  };
  async function addLang() {
    if (!pick || !profile) return;
    const old = langs.find((l) => l.lang === pick.lang);
    const level = pick.level && pick.level !== BEGINNER && pick.level !== NOT_SURE ? pick.level : undefined;
    if (old) await put({ ...old, enabled: true, role: pick.role, ...(level ? { selfRatedLevel: level } : {}) });
    else {
      const m = manifest(pick.lang)!;
      const row = newProfile({ id: profile.id, now: now(), uiLang, repertoire: [], supportLangs: profile.supportLangs, packs: [{ manifest: m, role: pick.role, ...(level ? { selfRatedLevel: level } : {}) }] }).langs[0]!;
      await put(row);
    }
    // the app installs the content for the new language (ensureContent) and remounts this screen: keep the note in the route
    setPick(undefined);
    setAdding(false);
    nav.go(`/languages?added=${encodeURIComponent(pick.lang)}`, { replace: true });
  }

  return (
    <Screen title={t('langs.title')} back={{ label: t('common.back'), onClick: () => nav.go('/settings/profile') }}>
      {added && (
        <div className="card stack step-done" role="status" data-testid="lang-added">
          <p>{t('langs.added', { lang: manifest(added)?.displayName.native ?? added })}</p>
          {langs.find((l) => l.lang === added)?.role === 'study' && (
            <button type="button" className="btn btn-primary btn-wide" onClick={() => nav.go(`/session/new?lang=${encodeURIComponent(added)}&minutes=5&context=home`)}>
              ▶ {t('langs.startNow')}
            </button>
          )}
        </div>
      )}
      <div className="stack">
        {active.map((l) => {
          const m = manifest(l.lang);
          const canStop = active.length > 1;
          return (
            <section key={l.lang} className="card stack" data-testid={`mylang-${l.lang}`}>
              <div className="lang-head">
                <MascotAvatar lang={l.lang} />
                <div className="row-main">
                  <h2 className="row-title" lang={m?.bcp47}>
                    {m?.displayName.native ?? l.lang}
                  </h2>
                  <span className="row-sub">{languageName(l.lang, uiLang)}</span>
                </div>
              </div>
              <Pills<PackRole> variant="seg" label={t('langs.role', { lang: m?.displayName.native ?? l.lang })} options={['study', 'trial']} value={l.role} onChange={(role) => void put({ ...l, role })} render={(r) => t(r === 'study' ? 'onb.packs.study' : 'onb.packs.trial')} />
              <div className="lang-actions">
                {l.role === 'study' && (
                  <button type="button" className="linkbtn" onClick={() => nav.go(`/placement/${l.lang}`)}>
                    {t('placement.check')}
                  </button>
                )}
                <button type="button" className="linkbtn quiet" disabled={!canStop} onClick={() => setStop(l)}>
                  {t('langs.stop')}
                </button>
              </div>
              {!canStop && <p className="muted small">{t('langs.lastOne')}</p>}
            </section>
          );
        })}
      </div>
      <button type="button" className="btn btn-primary btn-wide" aria-haspopup="dialog" onClick={() => setAdding(true)} disabled={addable.length === 0}>
        <Icon name="plus" /> {t('home.addLang')}
      </button>
      {stopped.length > 0 && (
        <>
          <h2 className="section-title">{t('langs.stopped')}</h2>
          <div className="card flush">
            {stopped.map((l) => (
              <div key={l.lang} className="list-row" data-testid={`stopped-${l.lang}`}>
                <span className="grow" lang={manifest(l.lang)?.bcp47}>
                  {manifest(l.lang)?.displayName.native ?? l.lang}
                </span>
                <button type="button" className="linkbtn" onClick={() => void put({ ...l, enabled: true })}>
                  {t('langs.again')}
                </button>
              </div>
            ))}
          </div>
          <p className="muted small">{t('langs.keptNote')}</p>
        </>
      )}
      {adding && (
        <Sheet label={t('home.addLang')} onClose={() => (setAdding(false), setPick(undefined))} testId="add-lang">
          <h2 style={{ marginTop: 0 }}>{t('home.addLang')}</h2>
          <div className="choice-list">
            {addable.map(({ pack }) => {
              const m = pack.manifest;
              const on = pick?.lang === m.lang;
              return (
                <div key={m.lang}>
                  <button type="button" className="choice" aria-pressed={on} onClick={() => setPick(on ? undefined : { lang: m.lang, role: 'study', level: '' })} data-testid={`add-${m.id}`}>
                    <span className="choice-main">
                      <span className="choice-title" lang={m.bcp47}>
                        {m.displayName.native}
                      </span>
                      <span className="choice-sub">
                        {languageName(m.lang, uiLang)} {m.tier === 'pilot' && <span className="badge">{t('common.pilot')}</span>}
                      </span>
                    </span>
                    <span className="choice-check" aria-hidden="true">
                      {on && <Icon name="check" size={18} />}
                    </span>
                  </button>
                  {on && pick && (
                    <div className="choice-detail stack">
                      <Pills<PackRole> variant="seg" label={m.displayName.native ?? m.id} options={['study', 'trial']} value={pick.role} onChange={(role) => setPick({ ...pick, role })} render={(r) => t(r === 'study' ? 'onb.packs.study' : 'onb.packs.trial')} />
                      {pick.role === 'study' && (
                        <Pills label={t('onb.packs.level')} options={[BEGINNER, NOT_SURE, ...m.levels.map((l) => l.label)]} value={pick.level || undefined} onChange={(level) => setPick({ ...pick, level })} render={(v) => (v === BEGINNER ? t('onb.level.starting') : v === NOT_SURE ? t('onb.level.notSure') : (() => { const l = m.levels.find((x) => x.label === v)!; return l.label === l.cefrApprox ? l.label : `${l.label} (≈ ${l.cefrApprox})`; })())} />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <button type="button" className="btn btn-primary btn-wide bottom" disabled={!pick} onClick={() => void addLang()}>
            {t('langs.add')}
          </button>
        </Sheet>
      )}
      {stop && (
        <Sheet label={t('langs.stopTitle', { lang: manifest(stop.lang)?.displayName.native ?? stop.lang })} onClose={() => setStop(undefined)} testId="stop-lang">
          <h2 style={{ marginTop: 0 }}>{t('langs.stopTitle', { lang: manifest(stop.lang)?.displayName.native ?? stop.lang })}</h2>
          <p>{t('langs.stopBody')}</p>
          <button
            type="button"
            className="btn btn-primary btn-wide"
            onClick={() => {
              const row = stop;
              void put({ ...row, enabled: false });
              setStop(undefined);
              // nothing is deleted, so Undo simply brings the language back
              toast.show(t('toast.langStopped', { lang: manifest(row.lang)?.displayName.native ?? row.lang }), { label: t('toast.undo'), run: () => void put({ ...row, enabled: true }) });
            }}
          >
            {t('langs.stopConfirm')}
          </button>
          <button type="button" className="btn btn-wide bottom" onClick={() => setStop(undefined)}>
            {t('common.cancel')}
          </button>
        </Sheet>
      )}
    </Screen>
  );
}
