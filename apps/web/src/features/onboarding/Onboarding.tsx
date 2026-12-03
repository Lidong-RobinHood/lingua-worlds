// UI_SPEC §3.1, M1 subset: welcome + persistence, UI language, repertoire, packs (study/trial + level), support languages.
import { useMemo, useState } from 'react';
import { defaultSupportLangs, newProfile, uuidv7 } from '@lw/core';
import type { KnownLanguage, KnownLevel, PackRole } from '@lw/core';
import { knownLanguages } from '@lw/language-data';
import { Pills, Screen } from '../../ui/components/Screen';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { RestoreBackup } from '../settings/RestoreBackup';

const STEPS = ['welcome', 'ui', 'languages', 'packs', 'support', 'done'] as const;
type Step = (typeof STEPS)[number];
const LEVELS: KnownLevel[] = ['native', 'C2', 'C1', 'B2', 'B1', 'A2', 'A1'];
const BEGINNER = '__beginner';
const NOT_SURE = '__not_sure';

interface PackChoice {
  role: PackRole | 'none';
  level: string;
}

export function Onboarding({ step }: { step: string | undefined }) {
  const s = useServices();
  const { t, lang: uiLang, setLang } = useI18n();
  const nav = useNav();
  const profile = useProfile();
  const cur: Step = (STEPS as readonly string[]).includes(step ?? '') ? (step as Step) : 'welcome';
  const go = (st: Step) => nav.go(st === 'welcome' ? '/welcome' : `/onboarding/${st}`);
  const next = () => go(STEPS[STEPS.indexOf(cur) + 1] ?? 'done');
  const back = cur === 'welcome' ? undefined : { label: t('common.back'), onClick: () => go(STEPS[STEPS.indexOf(cur) - 1] ?? 'welcome') };

  const [persist, setPersist] = useState<boolean | undefined>();
  const [rep, setRep] = useState<KnownLanguage[]>([{ lang: uiLang, level: 'native', source: 'self', acquisition: 'native' }]);
  const [choices, setChoices] = useState<Record<string, PackChoice>>({});
  const [support, setSupport] = useState<string[] | undefined>();
  const [error, setError] = useState('');

  const chosen = s.packs.filter((p) => (choices[p.pack.manifest.lang]?.role ?? 'none') !== 'none');
  const suggested = useMemo(() => defaultSupportLangs(rep, chosen.map((p) => p.pack.manifest.supportLanguages), uiLang), [rep, chosen, uiLang]);
  const supportList = support ?? suggested;
  const allSupport = useMemo(() => {
    const sets = chosen.map((p) => p.pack.manifest.supportLanguages);
    return sets.length ? sets.reduce((a, b) => a.filter((x) => b.includes(x))) : [];
  }, [chosen]);

  async function finish(placement = false) {
    const now = s.clock.now().getTime();
    const id = uuidv7(s.clock, s.rng);
    const { profile: row, langs } = newProfile({
      id,
      now,
      uiLang,
      repertoire: rep,
      supportLangs: supportList.length ? supportList : allSupport.slice(0, 1),
      packs: chosen.map((p) => {
        const c = choices[p.pack.manifest.lang]!;
        const level = c.level && c.level !== BEGINNER && c.level !== NOT_SURE ? c.level : undefined;
        return { manifest: p.pack.manifest, role: c.role as PackRole, ...(level ? { selfRatedLevel: level } : {}) };
      }),
    });
    await s.repos.core.putProfile(row);
    for (const l of langs) await s.repos.core.putProfileLang(l);
    await s.repos.core.setMeta('activeProfileId', id);
    if (!(await s.repos.core.getMeta('firstRunAt'))) await s.repos.core.setMeta('firstRunAt', now);
    await profile.reload();
    const study = langs.filter((l) => l.role === 'study').map((l) => l.lang);
    if (placement && study.length) nav.go(`/placement/${study[0]}?then=${study.slice(1).join(',')}`, { replace: true });
    else nav.go('/', { replace: true });
  }

  if (cur === 'welcome')
    return (
      <Screen title={t('welcome.title')}>
        <p>{t('welcome.body')}</p>
        <p className="muted small">{t('welcome.install')}</p>
        <div className="card stack">
          <p>{t('welcome.persist')}</p>
          {persist === undefined ? (
            <button type="button" className="btn" onClick={() => void s.persistence.persist().then(setPersist)}>
              {t('welcome.persistButton')}
            </button>
          ) : (
            <p role="status">{persist ? t('welcome.persistOk') : t('welcome.persistNo')}</p>
          )}
        </div>
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={next}>
          {t('common.continue')}
        </button>
        <RestoreBackup
          asLink
          onDone={async () => {
            await profile.reload();
            nav.go('/', { replace: true });
          }}
        />
      </Screen>
    );

  if (cur === 'ui')
    return (
      <Screen title={t('onb.uiLang.title')} back={back}>
        <p>{t('onb.uiLang.body')}</p>
        <Pills
          label={t('onb.uiLang.title')}
          options={s.uiLangs}
          value={uiLang}
          onChange={(l) => {
            setLang(l);
            setRep((r) => (r.length === 1 && r[0]!.level === 'native' ? [{ ...r[0]!, lang: l }] : r));
          }}
          render={(l) => languageName(l, l)}
        />
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={next}>
          {t('common.continue')}
        </button>
      </Screen>
    );

  if (cur === 'languages') {
    const available = knownLanguages().filter((l) => !rep.some((r) => r.lang === l));
    return (
      <Screen title={t('onb.rep.title')} back={back}>
        <p>{t('onb.rep.body')}</p>
        {rep.map((r, i) => (
          <div key={r.lang} className="card stack">
            <strong lang={r.lang}>{languageName(r.lang, uiLang)}</strong>
            <label>
              {t('onb.rep.level')}
              <select value={r.level} onChange={(e) => setRep(rep.map((x, j) => (j === i ? { ...x, level: e.target.value as KnownLevel, acquisition: e.target.value === 'native' ? 'native' : x.acquisition } : x)))}>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l === 'native' ? t('onb.rep.native') : l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('onb.rep.howLearned')}
              <select value={r.acquisition} onChange={(e) => setRep(rep.map((x, j) => (j === i ? { ...x, acquisition: e.target.value as KnownLanguage['acquisition'] } : x)))}>
                <option value="native">{t('onb.rep.acqNative')}</option>
                <option value="learned">{t('onb.rep.acqLearned')}</option>
              </select>
            </label>
            {rep.length > 1 && (
              <button type="button" className="linkbtn" onClick={() => setRep(rep.filter((_, j) => j !== i))}>
                {t('onb.rep.remove')}
              </button>
            )}
          </div>
        ))}
        {available.length > 0 && (
          <label>
            {t('onb.rep.add')}
            <select value="" onChange={(e) => e.target.value && setRep([...rep, { lang: e.target.value, level: 'B1', source: 'self', acquisition: 'learned' }])}>
              <option value="">—</option>
              {available.map((l) => (
                <option key={l} value={l}>
                  {languageName(l, uiLang)}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={next}>
          {t('common.continue')}
        </button>
      </Screen>
    );
  }

  if (cur === 'packs')
    return (
      <Screen title={t('onb.packs.title')} back={back}>
        <p>{t('onb.packs.body')}</p>
        {s.packs.map(({ pack }) => {
          const m = pack.manifest;
          const c = choices[m.lang] ?? { role: 'none', level: '' };
          const set = (patch: Partial<PackChoice>) => {
            setError('');
            setSupport(undefined);
            setChoices({ ...choices, [m.lang]: { ...c, ...patch } });
          };
          return (
            <div key={m.id} className="card stack" data-testid={`pack-${m.id}`}>
              <div className="row">
                <strong lang={m.bcp47}>{m.displayName.native}</strong>
                <span className="muted">{languageName(m.lang, uiLang)}</span>
                {m.tier === 'pilot' && <span className="badge">{t('common.pilot')}</span>}
              </div>
              <Pills
                label={m.displayName.native ?? m.id}
                options={['study', 'trial', 'none'] as const}
                value={c.role}
                onChange={(role) => set({ role })}
                render={(r) => t(r === 'study' ? 'onb.packs.study' : r === 'trial' ? 'onb.packs.trial' : 'onb.packs.none')}
              />
              {c.role === 'study' && (
                <label>
                  {t('onb.packs.level')}
                  <select value={c.level} onChange={(e) => set({ level: e.target.value })}>
                    <option value={NOT_SURE}>{t('onb.packs.notSure')}</option>
                    <option value={BEGINNER}>{t('onb.packs.beginner')}</option>
                    {m.levels.map((l) => (
                      <option key={l.label} value={l.label}>
                        {l.label === l.cefrApprox ? l.label : `${l.label} (≈ ${l.cefrApprox})`}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          );
        })}
        {error && <p role="alert">{error}</p>}
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => (chosen.length ? next() : setError(t('onb.packs.needOne')))}>
          {t('common.continue')}
        </button>
      </Screen>
    );

  if (cur === 'support') {
    const list = supportList.length ? supportList : allSupport;
    const rest = allSupport.filter((l) => !list.includes(l));
    return (
      <Screen title={t('onb.support.title')} back={back}>
        <p>{t('onb.support.body')}</p>
        <ol>
          {list.map((l, i) => (
            <li key={l} className="row">
              <span>{languageName(l, uiLang)}</span>
              {i > 0 && (
                <button type="button" className="linkbtn" onClick={() => setSupport([...list.slice(0, i - 1), l, list[i - 1]!, ...list.slice(i + 1)])}>
                  {t('onb.support.up')}
                </button>
              )}
              <button type="button" className="linkbtn" onClick={() => setSupport(list.filter((x) => x !== l))}>
                {t('onb.rep.remove')}
              </button>
            </li>
          ))}
        </ol>
        {rest.length > 0 && (
          <div className="row">
            {rest.map((l) => (
              <button key={l} type="button" className="pill" onClick={() => setSupport([...list, l])}>
                + {languageName(l, uiLang)}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={next}>
          {t('common.continue')}
        </button>
      </Screen>
    );
  }

  return (
    <Screen title={t('onb.done.title')} back={back}>
      <p>{t('onb.done.body')}</p>
      {chosen.some((p) => choices[p.pack.manifest.lang]?.role === 'study') && (
        <button type="button" className="btn btn-wide bottom" onClick={() => void finish(true)}>
          {t('placement.offer')}
        </button>
      )}
      <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => void finish()}>
        {t('onb.done.start')}
      </button>
    </Screen>
  );
}
