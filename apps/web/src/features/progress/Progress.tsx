// UI_SPEC §3.11, Progress v1 (ROADMAP M2a): per study language, skill rulers on the 0–100 scale with the pack's
// level ticks ("≈ N2 (B1–B2)"), and the honest-mastery counters (mastered, needs refresh beside it, mastered
// for reading/listening, learning, speaking track). Same data in every world; no guilt copy, no red.
// ADR-0100 (owner 22 Dec 2026): Me is a growing 3D town (one house, tree or lamp for each word met), ONE big number with the next
// badge, and quiet rows — Collection (stamps, finds, picture tiles, badges), Level (the rulers, the counts, the days), Languages
// (more than one) and Settings. Every card that was here is inside a row (two taps at most); nothing was removed.
// Design A (ADR-0083): big counted-up numbers, stamps, badges and pictures first; sentences behind the info buttons
// (screen readers keep every fact in words). The surprise chest's finds are an album here.
import { Suspense, lazy, useEffect, useState } from 'react';
import { ChestService, MILESTONES_KNOWN, MILESTONES_MET, MODEL_SKILLS, chestAlbum, helpLangs, milestoneCounts } from '@lw/core';
import type { CollectibleRow, ContentUnitRow, ErrorCategory, ModelSkill, ProgressSummary, SeedRunner, TrailState } from '@lw/core';
import '../../ui/worlds/poster.css';
import './me.css';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { Icon, type IconName } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { MetaphorAlbum } from '../../ui/components/Collectibles';
import { MilestoneShelf } from '../rewards/MilestoneShelf';
import { CountUp } from '../../ui/components/CountUp';
import { useJourney } from '../journey/context';
import { Town } from './Town';

// ADR-0083: the finds of the surprise chest (its own small chunk with the reward strings)
const ChestAlbum = lazy(() => import('../rewards/Chest').then((m) => ({ default: m.ChestAlbum })));

// ADR-0056 phase 4: the passport (visited places, stamps, first and last visit) — its own small chunk
const MePassport = lazy(() => import('../journey/MePassport'));

interface LangProgress {
  rulers: Record<ModelSkill, { position: number; label: string }>;
  ticks: { position: number; label: string }[];
  summary: ProgressSummary;
  /** §26.2 "Test me out of this" scopes above the writing position. */
  scopes: { label: string; band: [number, number] }[];
  /** §17 honest-mastery rate (with n) and §13 top-3 error-bank focus. */
  insights: Awaited<ReturnType<SeedRunner['insights']>>;
}

const pct = (x: number) => `${Math.max(0, Math.min(100, x))}%`;

/** owner decision 11 Dec 2026 (declutter): one icon per skill next to its name */
const SKILL_ICON: Record<string, IconName> = { reading: 'book', listening: 'ear', spoken_production: 'mic', spoken_interaction: 'chat', written_production: 'pen' };

function Ruler({ name, icon, position, label, ticks }: { name: string; icon?: IconName; position: number; label: string; ticks: LangProgress['ticks'] }) {
  return (
    <div className="ruler-row" data-testid="ruler">
      <div className="row">
        <span className="ruler-name">
          {icon && <Icon name={icon} size={18} />}
          {name}
        </span>
        <strong>{label}</strong>
      </div>
      <div className="ruler" role="img" aria-label={`${name}: ${label}`}>
        {ticks.map((tk) => (
          <span key={tk.position} className="ruler-tick" style={{ left: pct(tk.position) }} title={tk.label} />
        ))}
        <span className="ruler-mark" style={{ left: pct(position) }} />
      </div>
    </div>
  );
}

function Stat({ n, label, full, extra, testId }: { n: number | string; label: string; full: string; extra?: string | undefined; testId?: string }) {
  return (
    <div className="stat" {...(testId ? { 'data-testid': testId } : {})}>
      <b aria-hidden="true">{n}</b>
      <span aria-hidden="true">{label}</span>
      {extra && (
        <small className="muted" aria-hidden="true">
          {extra}
        </small>
      )}
      <span className="sr-only">
        {full}
        {extra ? ` · ${extra}` : ''}
      </span>
    </div>
  );
}

export function Progress({ show }: { /** `passport`: the Me passport scrolls into view (the Journal's link) */ show?: string } = {}) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { journey, lang: journeyLang } = useJourney();
  // ADR-0048 addendum 2: Me shows THE current language's progress only (switch in the top bar)
  const { profile, study: allStudy, currentLang } = useProfile();
  const study = allStudy.filter((l) => l.lang === currentLang);
  const [collectibles, setCollectibles] = useState<CollectibleRow[]>([]);
  const [data, setData] = useState<Record<string, LangProgress>>({});
  const [trail, setTrail] = useState<TrailState | undefined>();
  const studyKey = study.map((l) => l.lang).join(',');
  const { tj } = useJourney();
  /** the words and patterns met, in the order they were met (the town's order) */
  const [learned, setLearned] = useState<ContentUnitRow[] | undefined>();
  const [stamps, setStamps] = useState(0);
  const [finds, setFinds] = useState(0);

  useEffect(() => {
    if (!profile || !currentLang) return;
    let live = true;
    void (async () => {
      const repo = await s.repos.lang(currentLang);
      const [units, events] = await Promise.all([s.runner.pathUnits({ profileId: profile.id, lang: currentLang }), repo.listEvents(profile.id)]);
      const first = new Map<string, number>();
      for (const e of events) first.set(e.unitId, Math.min(first.get(e.unitId) ?? Infinity, e.ts));
      const rows = units.filter((u) => u.state !== 'new').map((u) => u.row);
      rows.sort((a, b) => (first.get(a.id) ?? 0) - (first.get(b.id) ?? 0) || (a.id < b.id ? -1 : 1));
      const st = await s.journey.stamps(profile.id, currentLang).catch(() => undefined);
      const chest = await new ChestService(s.repos.core, s.clock, s.rng).state(profile.id).catch(() => undefined);
      if (!live) return;
      setLearned(rows);
      setStamps(st?.places.length ?? 0);
      setFinds(chest ? chestAlbum(chest, currentLang).length : 0);
    })();
    return () => {
      live = false;
    };
  }, [s, profile, currentLang]);

  useEffect(() => {
    if (!profile) return;
    let live = true;
    void (async () => {
      const out: Record<string, LangProgress> = {};
      for (const l of study) {
        const entry = s.packs.find((p) => p.pack.manifest.lang === l.lang);
        if (!entry) continue;
        const args = { profileId: profile.id, lang: l.lang, manifest: entry.pack.manifest };
        out[l.lang] = { ...(await s.runner.progress(args)), scopes: await s.placement.challengeScopes(args), insights: await s.runner.insights(args) };
      }
      const tr = await s.runner.trail(profile.id);
      const col = await s.repos.core.listCollectibles(profile.id);
      if (!live) return;
      setCollectibles(col);
      setData(out);
      setTrail(tr);
    })();
    return () => {
      live = false;
    };
  }, [s, profile, studyKey]); // study is derived from studyKey

  if (!profile) return null;
  /** "< ≈ A1" (below the first level mark) is "starting out"; the other labels stay as the engine words them */
  const levelWord = (label: string) => (label.startsWith('<') ? tj('journey.stage.me.level.start') : label);
  return (
    <Screen
      title={t('progress.title')}
      skin="progress"
      hub
    >
      {study.map((l) => {
        const entry = s.packs.find((p) => p.pack.manifest.lang === l.lang);
        const m = entry?.pack.manifest;
        const d = data[l.lang];
        const met = d ? milestoneCounts(d.summary).met : (learned?.length ?? 0);
        const goal = [...new Set([...MILESTONES_MET, ...MILESTONES_KNOWN])].sort((a, b) => a - b).find((g) => g > met);
        const towardKey = goal === MILESTONES_MET[0] ? 'journey.stage.me.first' : 'journey.stage.me.toward';
        const jd = journeyLang === l.lang ? journey : undefined;
        return (
          <section key={l.lang} className="stack poster-page me-page" data-testid={`progress-${l.lang}`}>
            {/* ADR-0107: one card — the town is its top, then the number, the bar and the rows */}
            <div className="poster-card me-card" {...(d ? { 'data-testid': 'me-hero' } : {})}>
              {jd && learned && <Town lang={l.lang} tl={m?.bcp47 ?? ''} rows={learned} journey={jd} tj={tj} />}
              {!d ? (
                <Skeleton label={t('common.loading')} />
              ) : (
                <>
                  <div className="me-hero">
                    <b className="me-num">
                      <CountUp value={met} />
                    </b>
                    <p className="me-hero-text">
                      {goal ? tj(towardKey, { met, n: goal - met, goal }) : tj('journey.stage.me.after')}
                      <InfoButton about={tj('journey.stage.me.about')} testId="me-count-info">
                        <p>{tj('journey.stage.me.info', { goal: goal ?? met })}</p>
                      </InfoButton>
                    </p>
                  </div>
                  {goal && (
                    <div className="poster-meter" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={met} aria-label={tj(towardKey, { met, n: goal - met, goal })}>
                      <i style={{ width: `${Math.round((met / goal) * 100)}%` }} />
                    </div>
                  )}
                  <div className="me-rows" data-testid="me-links">
                    <details className="poster-row" data-testid="me-collection" {...(show === 'passport' ? { open: true } : {})}>
                      <summary>
                        <span>{tj('journey.stage.me.collection')}</span>
                        <span className="st-val">{stamps + finds > 0 ? tj('journey.stage.me.collection.value', { stamps, finds }) : tj('journey.stage.me.collection.none')}</span>
                        <Icon name="chevron" size={18} />
                      </summary>
                      <div className="me-fold">
                        {/* ADR-0081 milestone badges (reached stays reached; same honest counters as above) */}
                        <MilestoneShelf lang={l.lang} summary={d.summary} />
                        <Suspense fallback={null}>
                          <MePassport lang={l.lang} focus={show === 'passport'} />
                        </Suspense>
                        <Suspense fallback={null}>
                          <ChestAlbum lang={l.lang} entry={entry} journey={journeyLang === l.lang ? journey : undefined} />
                        </Suspense>
                        {/* §3.11 progress metaphor (stamp book / carnet / mosaic) with the earned pieces (cumulative, also in calm mode) */}
                        {entry && <MetaphorAlbum pack={entry.pack} earned={collectibles.filter((r) => r.world === entry.pack.fun?.world).map((r) => r.designId)} glossLang={helpLangs(profile)[0] ?? m?.supportLanguages[0] ?? ''} />}
                      </div>
                    </details>
                    <details className="poster-row" data-testid="me-level">
                      <summary>
                        <span>{tj('journey.stage.me.level')}</span>
                        <span className="st-val">{levelWord(d.rulers.reading.label)}</span>
                        <Icon name="chevron" size={18} />
                      </summary>
                      <div className="me-fold">
                        {trail && trail.totalDays > 0 && (
                          // design A: the days practised as one big number and the last seven days as bars (the words for screen readers)
                          <div className="card me-trail" data-testid="trail">
                            {trail.welcomeBack && <p className="me-welcome">{t('progress.welcomeBack')}</p>}
                            <p className="me-big" aria-hidden="true">
                              <Icon name="calendar" size={28} />
                              <CountUp value={trail.totalDays} />
                            </p>
                            <span className="me-bars" aria-hidden="true">
                              {trail.week.map((dd, k) => (
                                <i key={k} data-on={dd ? 'true' : undefined} />
                              ))}
                            </span>
                            <p className="sr-only">
                              {t('progress.trail', { n: trail.totalDays })} · {t('progress.trailWeek', { n: trail.week.filter(Boolean).length })}
                            </p>
                          </div>
                        )}
                        <div className="card stack">
                          <div className="card-head">
                            <h3 className="card-kicker">{t('progress.levelTitle')}</h3>
                            <InfoButton about={t('progress.levelTitle')} testId="level-info">
                              <p>{t('progress.estimate')}</p>
                              <p>{t('challenge.offer')}</p>
                            </InfoButton>
                          </div>
                          {MODEL_SKILLS.map((k) => (
                            <Ruler key={k} name={t(`progress.skill.${k}`)} icon={SKILL_ICON[k]} position={d.rulers[k].position} label={levelWord(d.rulers[k].label)} ticks={d.ticks} />
                          ))}
                          {/* ADR-0089 (Fable item 21): ONE "Test me out" — the next level only — behind More (§26.2 scopes above the
                              writing position; the first one is the next level) */}
                          {d.scopes[0] && (
                            <details className="j-more" data-testid="challenge-entry">
                              <summary>
                                <Icon name="down" size={18} />
                                {t('session.more')}
                              </summary>
                              <div className="j-more-body">
                                <button type="button" className="btn" onClick={() => nav.go(`/challenge/${encodeURIComponent(l.lang)}/${Math.round(d.scopes[0]!.band[0])}-${Math.round(d.scopes[0]!.band[1])}`)}>
                                  {t('challenge.testMe', { level: d.scopes[0].label })}
                                </button>
                              </div>
                            </details>
                          )}
                        </div>
                        {/* owner decision 11 Dec 2026 (declutter): the counts as number tiles; each tile's full sentence stays for
                            screen readers, the meaning of "mastered" behind the info button */}
                        <div className="card stack" data-testid="mastery">
                          <div className="card-head">
                            <h3 className="card-kicker">{t('progress.countsTitle')}</h3>
                            <InfoButton about={t('progress.countsTitle')} testId="mastery-info">
                              <p>{t('progress.masteryHelp')}</p>
                              <p>{t('progress.speaking', { self: d.summary.spoken.selfChecked, verified: d.summary.spoken.verified })}</p>
                              <p>{d.insights.honest.rate === null ? t('progress.honestNone', { n: d.insights.honest.n }) : t('progress.honest', { passes: d.insights.honest.passes, n: d.insights.honest.n, rate: Math.round(d.insights.honest.rate * 100) })}</p>
                            </InfoButton>
                          </div>
                          <div className="stats">
                            <Stat n={d.summary.productive.mastered} label={t('stat.mastered')} full={t('progress.mastered', { n: d.summary.productive.mastered })} extra={d.summary.productive.needsRefresh > 0 ? t('progress.needsRefresh', { n: d.summary.productive.needsRefresh }) : undefined} />
                            <Stat n={d.summary.receptive.mastered} label={t('stat.receptive')} full={t('progress.masteredReceptive', { n: d.summary.receptive.mastered })} extra={d.summary.receptive.needsRefresh > 0 ? t('progress.needsRefresh', { n: d.summary.receptive.needsRefresh }) : undefined} />
                            <Stat n={d.summary.learning} label={t('stat.learning')} full={t('progress.learning', { n: d.summary.learning })} />
                            <Stat n={d.summary.spoken.verified} label={t('stat.speaking')} full={t('progress.speaking', { self: d.summary.spoken.selfChecked, verified: d.summary.spoken.verified })} />
                            <Stat
                              testId="honest-rate"
                              n={d.insights.honest.rate === null ? '–' : `${Math.round(d.insights.honest.rate * 100)} %`}
                              label={t('stat.audit')}
                              full={d.insights.honest.rate === null ? t('progress.honestNone', { n: d.insights.honest.n }) : t('progress.honest', { passes: d.insights.honest.passes, n: d.insights.honest.n, rate: Math.round(d.insights.honest.rate * 100) })}
                            />
                          </div>
                        </div>
                        {d.insights.focus.length > 0 && (
                          <div className="card stack" data-testid="focus">
                            <p>{t('progress.focus')}</p>
                            <ul>
                              {d.insights.focus.map((f) => (
                                <li key={f.tag}>
                                  {/* ADR-0089: words only, no internal codes */}
                                  {t(`errorCat.${f.category as ErrorCategory}`)}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </details>
                    {allStudy.length > 1 && (
                      <div className="poster-row">
                        <button type="button" className="me-rowbtn" onClick={() => nav.go('/languages')}>
                          <span>{t('langs.title')}</span>
                          <span className="st-val">{allStudy.length}</span>
                          <Icon name="chevron" size={18} />
                        </button>
                      </div>
                    )}
                    <div className="poster-row">
                      <button type="button" className="me-rowbtn" data-testid="me-settings" onClick={() => nav.go('/settings/profile?from=me')}>
                        <span>{t('home.settings')}</span>
                        <Icon name="chevron" size={18} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>
        );
      })}
    </Screen>
  );
}
