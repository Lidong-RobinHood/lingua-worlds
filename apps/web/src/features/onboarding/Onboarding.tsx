// UI_SPEC §3.1 onboarding, reordered "first win first" (ADR-0048, owner's choice 3 Dec 2026): welcome → what to learn
// (big cards, study / trial) → level (big pills) → a normal 2-minute first session (immersion floor intact) → its finish
// → the remaining questions as short steps with a progress bar: daily goal, languages you know, explanation languages,
// keep-my-data, app language, then "Check my level" or Home. Nothing of §3.1 is dropped; defaults are safe when the
// learner stops halfway (repertoire = app language native, support languages from it, persistence asked later).
import { useEffect, useMemo, useState } from 'react';
import { DAILY_GOAL_DEFAULT_MIN, defaultSupportLangs, newProfile, uuidv7 } from '@lw/core';
import type { KnownLanguage, KnownLevel, PackRole } from '@lw/core';
import { knownLanguages } from '@lw/language-data';
import { Pills, Sheet } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { MascotSlot } from '../../ui/components/Mascot';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { GOAL_CHOICES } from '../../state/goal';
import { RestoreBackup } from '../settings/RestoreBackup';
import { LevelCoverageNote } from './LevelNote';

const PRE = ['welcome', 'learn', 'level'] as const;
const POST = ['goal', 'languages', 'support', 'storage', 'ui', 'done'] as const;
type Step = (typeof PRE)[number] | (typeof POST)[number];
const LEVELS: KnownLevel[] = ['native', 'C2', 'C1', 'B2', 'B1', 'A2', 'A1'];
const BEGINNER = '__beginner';
const NOT_SURE = '__not_sure';
const ALL: readonly string[] = [...PRE, ...POST];

/** One onboarding page: top bar with back + progress, a body, and one sticky primary action. */
function Page({ step, back, title, children, cta }: { step: Step; back?: () => void; title: string; children: React.ReactNode; cta: React.ReactNode }) {
  const { t } = useI18n();
  const i = ALL.indexOf(step);
  const pct = Math.round(((i + 1) / ALL.length) * 100);
  return (
    <main className="onb screen" key={step}>
      <div className="onb-top">
        {back ? (
          <button type="button" className="backbtn" onClick={back}>
            <Icon name="back" /> {t('common.back')}
          </button>
        ) : (
          <span style={{ width: 44 }} />
        )}
        <div className="pbar" role="progressbar" aria-label={t('onb.progress', { i: i + 1, n: ALL.length })} aria-valuemin={1} aria-valuemax={ALL.length} aria-valuenow={i + 1}>
          <span className="pbar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="onb-body stack">
        <h1>{title}</h1>
        {children}
      </div>
      <div className="footer-cta stack">{cta}</div>
    </main>
  );
}

const levelLabel = (l: { label: string; cefrApprox: string }) => (l.label === l.cefrApprox ? l.label : `${l.label} (≈ ${l.cefrApprox})`);

export function Onboarding({ step }: { step: string | undefined }) {
  const s = useServices();
  const { t, lang: uiLang, setLang } = useI18n();
  const nav = useNav();
  const profile = useProfile();
  const has = !!profile.profile;
  const cur: Step = ALL.includes(step ?? '') ? (step as Step) : has ? 'goal' : 'welcome';
  const go = (st: Step) => nav.go(st === 'welcome' ? '/welcome' : `/onboarding/${st}`);
  const seq: readonly Step[] = has ? POST : PRE;
  const idx = seq.indexOf(cur);
  const next = () => go(seq[idx + 1] ?? 'done');
  const back = idx > 0 ? () => go(seq[idx - 1]!) : undefined;

  const [choices, setChoices] = useState<Record<string, { role: PackRole; level: string }>>({});
  const [busy, setBusy] = useState(false);
  const chosen = s.packs.filter((p) => choices[p.pack.manifest.lang]);
  const studyChosen = chosen.filter((p) => choices[p.pack.manifest.lang]!.role === 'study');

  /** Creates the profile with safe defaults, then the first lesson (or the next questions when skipped). */
  async function create(firstLesson: boolean) {
    setBusy(true);
    const now = s.clock.now().getTime();
    const id = uuidv7(s.clock, s.rng);
    const rep: KnownLanguage[] = [{ lang: uiLang, level: 'native', source: 'self', acquisition: 'native' }];
    const supportSets = chosen.map((p) => p.pack.manifest.supportLanguages);
    const support = defaultSupportLangs(rep, supportSets, uiLang);
    const common = supportSets.length ? supportSets.reduce((a, b) => a.filter((x) => b.includes(x))) : [];
    const { profile: row, langs } = newProfile({
      id,
      now,
      uiLang,
      repertoire: rep,
      supportLangs: support.length ? support : common.slice(0, 1),
      packs: chosen.map((p) => {
        const c = choices[p.pack.manifest.lang]!;
        const level = c.level && c.level !== BEGINNER && c.level !== NOT_SURE ? c.level : undefined;
        return { manifest: p.pack.manifest, role: c.role, ...(level ? { selfRatedLevel: level } : {}) };
      }),
    });
    await s.repos.core.putProfile(row);
    for (const l of langs) await s.repos.core.putProfileLang(l);
    await s.repos.core.setMeta('activeProfileId', id);
    if (!(await s.repos.core.getMeta('firstRunAt'))) await s.repos.core.setMeta('firstRunAt', now);
    await profile.reload();
    const first = langs.find((l) => l.role === 'study');
    if (firstLesson && first) nav.go(`/session/new?lang=${encodeURIComponent(first.lang)}&minutes=2&context=home&first=1`, { replace: true });
    else nav.go('/onboarding/goal', { replace: true });
  }

  if (!has && cur === 'welcome')
    return (
      <main className="onb screen onb-hero">
        <div className="onb-body stack">
          <MascotSlot expression="happy" size={120} reaction="idle" />
          <h1>{t('welcome.title')}</h1>
          <p>{t('welcome.body')}</p>
        </div>
        <div className="footer-cta stack">
          <button type="button" className="btn btn-primary btn-wide" onClick={next}>
            {t('onb.start')}
          </button>
          <RestoreBackup
            asLink
            onDone={async () => {
              await profile.reload();
              nav.go('/', { replace: true });
            }}
          />
        </div>
      </main>
    );

  if (!has && cur === 'learn')
    return (
      <Page
        step="learn"
        back={back}
        title={t('onb.packs.title')}
        cta={
          <>
            {chosen.length === 0 && (
              <p className="hint" id="learn-hint" data-testid="learn-hint">
                <Icon name="info" /> {t('onb.packs.needOne')}
              </p>
            )}
            <button type="button" className="btn btn-primary btn-wide" disabled={chosen.length === 0} aria-describedby={chosen.length === 0 ? 'learn-hint' : undefined} onClick={next}>
              {t('common.continue')}
            </button>
          </>
        }
      >
        <p className="muted">{t('onb.packs.body')}</p>
        <div className="choice-list">
          {s.packs.map(({ pack }) => {
            const m = pack.manifest;
            const c = choices[m.lang];
            const toggle = () =>
              setChoices((prev) => {
                const n = { ...prev };
                if (n[m.lang]) delete n[m.lang];
                else n[m.lang] = { role: 'study', level: '' };
                return n;
              });
            return (
              <div key={m.id} data-testid={`pack-${m.id}`}>
                <button type="button" className="choice" aria-pressed={!!c} onClick={toggle}>
                  <span className="choice-main">
                    <span className="choice-title" lang={m.bcp47}>
                      {m.displayName.native}
                    </span>
                    <span className="choice-sub">
                      {languageName(m.lang, uiLang)} {m.tier === 'pilot' && <span className="badge">{t('common.pilot')}</span>}
                    </span>
                  </span>
                  <span className="choice-check" aria-hidden="true">
                    {c && <Icon name="check" size={18} />}
                  </span>
                </button>
                {c && (
                  <div className="choice-detail">
                    <Pills label={m.displayName.native ?? m.id} options={['study', 'trial'] as const} value={c.role} onChange={(role) => setChoices((p) => ({ ...p, [m.lang]: { ...c, role } }))} render={(r) => t(r === 'study' ? 'onb.packs.study' : 'onb.packs.trial')} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Page>
    );

  if (!has && cur === 'level')
    return (
      <Page
        step="level"
        back={back}
        title={t('onb.level.title')}
        cta={
          studyChosen.length ? (
            <>
              <button type="button" className="btn btn-primary btn-wide" disabled={busy} onClick={() => void create(true)}>
                ▶ {t('onb.firstLesson')}
              </button>
              <button type="button" className="linkbtn" disabled={busy} onClick={() => void create(false)}>
                {t('onb.skipLesson')}
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary btn-wide" disabled={busy} onClick={() => void create(false)}>
              {t('common.continue')}
            </button>
          )
        }
      >
        {studyChosen.length === 0 && <p className="muted">{t('onb.level.trialOnly')}</p>}
        {studyChosen.map(({ pack }) => {
          const m = pack.manifest;
          const c = choices[m.lang]!;
          return (
            <section key={m.id} className="card stack" data-testid={`level-${m.id}`}>
              <h2 lang={m.bcp47} style={{ marginTop: 0 }}>
                {m.displayName.native}
              </h2>
              <Pills label={t('onb.packs.level')} options={[BEGINNER, NOT_SURE, ...m.levels.map((l) => l.label)]} value={c.level || undefined} onChange={(level) => setChoices((p) => ({ ...p, [m.lang]: { ...c, level } }))} render={(v) => (v === BEGINNER ? t('onb.level.starting') : v === NOT_SURE ? t('onb.level.notSure') : levelLabel(m.levels.find((l) => l.label === v)!))} />
              {c.level && <LevelCoverageNote entry={s.packs.find((p) => p.pack.manifest.lang === m.lang)} chosen={c.level === BEGINNER || c.level === NOT_SURE ? undefined : c.level} />}
            </section>
          );
        })}
      </Page>
    );

  if (!has) return null;
  return <PostSteps cur={(POST as readonly string[]).includes(cur) ? (cur as (typeof POST)[number]) : 'goal'} next={next} back={back} setUiLang={setLang} />;
}

/** The questions after the first win; each saves to the stored profile on Continue (safe if the learner stops). */
function PostSteps({ cur, next, back, setUiLang }: { cur: (typeof POST)[number]; next(): void; back?: () => void; setUiLang(l: string): void }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  const { profile, langs, reload } = useProfile();
  const [goal, setGoal] = useState<number>(DAILY_GOAL_DEFAULT_MIN);
  const [rep, setRep] = useState<KnownLanguage[]>(profile?.repertoire.languages ?? []);
  const [support, setSupport] = useState<string[] | undefined>();
  const [persist, setPersist] = useState<boolean | undefined>();
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const packSets = useMemo(() => langs.filter((l) => l.enabled).flatMap((l) => s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack.manifest.supportLanguages ?? []), [langs, s.packs]);
  const sets = langs.filter((l) => l.enabled).flatMap((l) => { const m = s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack.manifest; return m ? [m.supportLanguages] : []; });
  const allSupport = sets.length ? sets.reduce((a, b) => a.filter((x) => b.includes(x))) : [...new Set(packSets)];
  const suggested = defaultSupportLangs(rep, sets, uiLang);
  const list = support ?? (suggested.length ? suggested : allSupport.slice(0, 1));
  useEffect(() => {
    if (profile) void s.repos.core.getSetting<number>(profile.id, 'dailyGoal').then((g) => g && setGoal(g));
  }, [s, profile]);
  if (!profile) return null;

  const save = async (patch: Partial<typeof profile>) => {
    await s.repos.core.putProfile({ ...profile, ...patch, updatedAt: s.clock.now().getTime() });
    await reload();
  };
  /** a small celebration per finished step (CSS pop; static with reduced motion) */
  const done = async (work?: () => Promise<void>) => {
    if (work) await work();
    setCelebrate(true);
    next();
  };
  const cta = (onClick: () => void, label = t('common.continue')) => (
    <>
      <button type="button" className={`btn btn-primary btn-wide${celebrate ? ' step-done' : ''}`} onClick={onClick}>
        {label}
      </button>
      {cur !== 'done' && (
        <button type="button" className="linkbtn" onClick={() => nav.go('/', { replace: true })}>
          {t('onb.later')}
        </button>
      )}
    </>
  );

  if (cur === 'goal')
    return (
      <Page step="goal" title={t('goal.title')} cta={cta(() => void done(() => s.repos.core.putSetting({ profileId: profile.id, key: 'dailyGoal', value: goal, updatedAt: s.clock.now().getTime() })))}>
        <p className="muted">{t('goal.help')}</p>
        <div className="choice-list" role="radiogroup" aria-label={t('goal.title')}>
          {GOAL_CHOICES.map((n) => (
            <button key={n} type="button" role="radio" className="choice" aria-checked={goal === n} onClick={() => setGoal(n)}>
              <span className="choice-main">
                <span className="choice-title">{t('home.min', { n })}</span>
                <span className="choice-sub">{t(`goal.kind.${n}` as 'goal.kind.5')}</span>
              </span>
              <span className="choice-check" aria-hidden="true">
                {goal === n && <Icon name="check" size={18} />}
              </span>
            </button>
          ))}
        </div>
      </Page>
    );

  if (cur === 'languages') {
    const available = knownLanguages().filter((l) => !rep.some((r) => r.lang === l));
    const q = query.trim().toLowerCase();
    const matches = available.filter((l) => !q || languageName(l, uiLang).toLowerCase().includes(q) || l.includes(q));
    return (
      <Page step="languages" back={back} title={t('onb.rep.title')} cta={cta(() => void done(() => save({ repertoire: { languages: rep } })))}>
        <p className="muted">{t('onb.rep.body')}</p>
        {rep.map((r, i) => (
          <section key={r.lang} className="card stack" data-testid={`rep-${r.lang}`}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h2 lang={r.lang} style={{ margin: 0 }}>
                {languageName(r.lang, uiLang)}
              </h2>
              {rep.length > 1 && (
                <button type="button" className="linkbtn" aria-label={`${t('onb.rep.remove')}: ${languageName(r.lang, uiLang)}`} onClick={() => setRep(rep.filter((_, j) => j !== i))}>
                  {t('onb.rep.remove')}
                </button>
              )}
            </div>
            <Pills label={`${t('onb.rep.level')}: ${languageName(r.lang, uiLang)}`} options={LEVELS} value={r.level} onChange={(level) => setRep(rep.map((x, j) => (j === i ? { ...x, level, acquisition: level === 'native' ? 'native' : 'learned' } : x)))} render={(l) => (l === 'native' ? t('onb.rep.native') : l)} />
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
                    setRep([...rep, { lang: l, level: 'B1', source: 'self', acquisition: 'learned' }]);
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
      </Page>
    );
  }

  if (cur === 'support') {
    const rest = allSupport.filter((l) => !list.includes(l));
    return (
      <Page step="support" back={back} title={t('onb.support.title')} cta={cta(() => void done(() => save({ supportLangs: list.length ? list : allSupport.slice(0, 1) })))}>
        <p className="muted">{t('onb.support.body')}</p>
        <div className="card flush">
          {list.map((l, i) => (
            <div key={l} className="list-row">
              <span className="grow">{languageName(l, uiLang)}</span>
              {i > 0 && (
                <button type="button" className="linkbtn" onClick={() => setSupport([...list.slice(0, i - 1), l, list[i - 1]!, ...list.slice(i + 1)])}>
                  {t('onb.support.up')}
                </button>
              )}
              <button type="button" className="linkbtn" onClick={() => setSupport(list.filter((x) => x !== l))}>
                {t('onb.rep.remove')}
              </button>
            </div>
          ))}
        </div>
        {rest.length > 0 && (
          <div className="row">
            {rest.map((l) => (
              <button key={l} type="button" className="pill" onClick={() => setSupport([...list, l])}>
                + {languageName(l, uiLang)}
              </button>
            ))}
          </div>
        )}
      </Page>
    );
  }

  if (cur === 'storage')
    return (
      <Page step="storage" back={back} title={t('onb.storage.title')} cta={cta(() => void done())}>
        <p>{t('welcome.persist')}</p>
        {persist === undefined ? (
          <button type="button" className="btn btn-wide" onClick={() => void s.persistence.persist().then(setPersist)}>
            {t('welcome.persistButton')}
          </button>
        ) : (
          <p role="status" className="card">
            {persist ? t('welcome.persistOk') : t('welcome.persistNo')}
          </p>
        )}
        <p className="muted small">{t('welcome.install')}</p>
      </Page>
    );

  if (cur === 'ui')
    return (
      <Page step="ui" back={back} title={t('onb.uiLang.title')} cta={cta(() => void done())}>
        <p className="muted">{t('onb.uiLang.body')}</p>
        <div className="choice-list" role="radiogroup" aria-label={t('onb.uiLang.title')}>
          {s.uiLangs.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              className="choice"
              aria-checked={uiLang === l}
              lang={l}
              onClick={() => {
                setUiLang(l);
                void save({ uiLang: l });
              }}
            >
              <span className="choice-main choice-title">{languageName(l, l)}</span>
              <span className="choice-check" aria-hidden="true">
                {uiLang === l && <Icon name="check" size={18} />}
              </span>
            </button>
          ))}
        </div>
      </Page>
    );

  // done
  const study = langs.filter((l) => l.enabled && l.role === 'study').map((l) => l.lang);
  return (
    <Page
      step="done"
      back={back}
      title={t('onb.done.title')}
      cta={
        <>
          <button type="button" className="btn btn-primary btn-wide" onClick={() => nav.go('/', { replace: true })}>
            {t('onb.done.start')}
          </button>
          {study.length > 0 && (
            <button type="button" className="btn btn-wide" onClick={() => nav.go(`/placement/${study[0]}?then=${study.slice(1).join(',')}`, { replace: true })}>
              {t('placement.offer')}
            </button>
          )}
        </>
      }
    >
      <div className="onb-hero step-done">
        <MascotSlot expression="wow" size={120} reaction="celebrate" />
      </div>
      <p>{t('onb.done.body')}</p>
    </Page>
  );
}
