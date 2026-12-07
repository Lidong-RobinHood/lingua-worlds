// UI_SPEC §3.2 Today (ADR-0048, minimal): the current language's scene and mascot greeting, ONE plan card with
// the daily goal ring and ONE Start; the last time/place/sound are remembered — time as small chips, place and sound
// behind one "Change" chip (sheet). Quests, calendar, culture, story, exam and the album sit behind "More".
// Screen 2/5/15/30/60 min (30/60 = §11 deep session with the allocator's "why" lines); trial packs apart.
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { EPISODE_MINUTES, deepBudgetOf, parseExplain, helpLangs } from '@lw/core';
import type { PickerContext } from '@lw/core';
import { Pills, Screen, Sheet } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { GoalRing } from '../../ui/components/GoalRing';
import { CultureStrip } from '../culture/CultureStrip';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useToast } from '../../state/toast';
import { GOAL_CHOICES, useDailyGoal } from '../../state/goal';
import { MascotLine, MascotSlot } from '../../ui/components/Mascot';
import { RESUME_KEY, resumeFor, type ResumePoint } from '../session/resume';

// below the fold and often empty: loaded after the first paint (UI_SPEC §10 initial-JS budget)
const HomeFun = lazy(() => import('./HomeFun').then((m) => ({ default: m.HomeFun })));
// loaded after first paint (keeps the first download inside its budget, UI_SPEC §10)
const LevelCoverageNote = lazy(() => import('../onboarding/LevelNote').then((m) => ({ default: m.LevelCoverageNote })));
const RecapCard = lazy(() => import('../commute/RecapCard').then((m) => ({ default: m.RecapCard })));

const CONTEXTS = ['transit-screen', 'home', 'desk', 'transit-audio', 'walk', 'gym', 'car'] as const;
/** §12: audio contexts open the commute player (episodes of 10–45 min). */
const AUDIO_CONTEXTS: readonly string[] = ['transit-audio', 'walk', 'gym', 'car'];
const MINUTES = [2, 5, 15, 30, 60] as const;
const SOUND = ['on', 'off'] as const;
/** below this share of the chosen length the plan line says "a short one today" (display wording only) */
const PLAN_SHORT_SHARE = 0.8;

interface HomePrefs {
  context: (typeof CONTEXTS)[number];
  minutes: number;
  /** §12 episode length for the audio contexts. */
  episode?: number;
  /** UI_SPEC §3.2: off → text-first session (floor fallback). */
  sound?: (typeof SOUND)[number];
}

export function Home() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const toast = useToast();
  // ADR-0048 addendum 2: Today shows THE current language only (the switcher sits in the top bar of every tab)
  const { profile, langs, currentLang: lang } = useProfile();
  const [resume, setResume] = useState<ResumePoint | undefined>();
  const [prefs, setPrefs] = useState<HomePrefs>({ context: 'home', minutes: 5 });
  const [estMin, setEstMin] = useState<number | undefined>();
  /** §10 explanation codes of the 30/60-min plan (rendered as 1–2 calm lines). */
  const [why, setWhy] = useState<string[]>([]);
  const [sheet, setSheet] = useState<'place' | 'goal' | undefined>();
  const [showWhy, setShowWhy] = useState(false);
  const touched = useRef(false);
  const goal = useDailyGoal();
  const audio = AUDIO_CONTEXTS.includes(prefs.context);
  const episode = prefs.episode ?? 15;

  useEffect(() => {
    if (!profile || !lang) return;
    let live = true;
    void s.repos.core.getSetting<ResumePoint | null>(profile.id, RESUME_KEY).then((r) => live && setResume(resumeFor(r, lang, s.clock.localDayKey(s.clock.now()))));
    return () => {
      live = false;
    };
  }, [s, profile, lang]);

  useEffect(() => {
    if (!profile) return;
    void s.repos.core.getSetting<HomePrefs>(profile.id, 'home').then((p) => p && !touched.current && setPrefs(p));
  }, [s, profile]);

  useEffect(() => {
    if (!profile || !lang) return;
    const pl = langs.find((l) => l.lang === lang)!;
    let live = true;
    void s.runner.plan({ profileId: profile.id, lang, minutes: prefs.minutes, profile: pl.profile, supportLangs: helpLangs(profile), context: prefs.context as PickerContext }).then((p) => {
      if (!live) return;
      setEstMin(p.steps.length ? Math.max(1, Math.round(p.estSec / 60)) : 0);
      setWhy(p.explanation ?? []);
    });
    return () => {
      live = false;
    };
  }, [s, profile, langs, lang, prefs.minutes, prefs.context]);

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
  const start = (l: string) =>
    resume
      ? nav.go(`/session/new?lang=${encodeURIComponent(l)}&minutes=${resume.minutes}&context=${resume.context}${resume.sound === 'off' ? '&sound=off' : ''}&resume=1`)
      : audio ? nav.go(`/commute?lang=${encodeURIComponent(l)}&minutes=${episode}&context=${prefs.context}`) : nav.go(`/session/new?lang=${encodeURIComponent(l)}&minutes=${prefs.minutes}&context=${prefs.context}${prefs.sound === 'off' ? '&sound=off' : ''}`);
  const packName = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest;
  const deep = !audio && deepBudgetOf(prefs.minutes) !== undefined;
  /** the "why?" lines; the explicit-language line is left out on Home (the learner just picked the language). */
  const whyLines = why
    .map(parseExplain)
    .flatMap((l) => {
      if (!l || l.key === 'explicit') return [];
      const name = 'lang' in l ? (packName(l.lang)?.displayName.native ?? l.lang) : '';
      if (l.key === 'reviewsFirst') return [t('explain.reviewsFirst', { lang: name, n: Math.max(1, Math.round(l.dueMinutes)) })];
      if (l.key === 'strandBehind') return [t('explain.strandBehind', { strand: t(`explain.strand.${l.strand}`) })];
      if (l.key === 'deadline') return [t('explain.deadline', { lang: name, n: l.weeks })];
      if (l.key === 'cooldown') return [t('explain.cooldown', { lang: name, other: packName(l.other)?.displayName.native ?? l.other })];
      if (l.key === 'backlog') return [t('explain.backlog', { lang: name })];
      if (l.key === 'reviewsOnly') return [t('explain.reviewsOnly', { lang: name })];
      return [t('explain.nothingToPlan')];
    })
    .slice(0, 2);
  const m = lang ? packName(lang) : undefined;
  /** Finding 2: the line speaks about THIS session (the chosen length), never a second "minutes" number next to the
   * daily ring; only when clearly less is ready does it say so, calmly. */
  const planLine = (est: number | undefined, chosen: number) =>
    est === undefined ? '' : est === 0 ? t('home.planNothing') : est < chosen - 1 && est < chosen * PLAN_SHORT_SHARE ? t('home.planShort', { n: est }) : t('home.plan', { min: chosen });

  return (
    <Screen
      title={t('home.greeting')}
      skin="home"
      hub
      lead={<MascotLine event="greet" bare />}
      mascot={<MascotSlot expression="happy" size={120} />}
      actions={
        <button type="button" className="iconbtn" aria-label={t('home.settings')} onClick={() => nav.go('/settings/profile')}>
          <Icon name="settings" />
        </button>
      }
    >
      {lang && (
        <section className="card plan stack" aria-live="polite" data-testid="plan-card">
          <div className="goal">
            {goal && (
              <button type="button" className="ringbtn" aria-label={`${t('goal.change')}: ${goal.done} / ${goal.goal} ${t('goal.unit')}`} onClick={() => setSheet('goal')}>
                <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} unit={t('goal.unit')} />
              </button>
            )}
            <div className="plan-text">
              <strong className="plan-lang" lang={m?.bcp47}>
                {m?.displayName.native}
                {m?.tier === 'pilot' && <span className="badge"> {t('common.pilot')}</span>}
              </strong>
              <p className="muted" data-testid="plan-line">
                {resume ? t('home.resumeLine', { done: resume.done, n: resume.total }) : audio ? t('home.episode', { n: episode }) : estMin === undefined ? <span className="skeleton plan-skel" role="status" aria-label={t('common.loading')} /> : planLine(estMin, prefs.minutes)}
              </p>
            </div>
          </div>
          {/* S7: beginner honesty beyond onboarding — content range from the pack's own data, calm, no count */}
          <Suspense fallback={null}>
            <LevelCoverageNote entry={s.packs.find((p) => p.pack.manifest.lang === lang)} chosen={langs.find((l) => l.lang === lang)?.selfRatedLevel} />
          </Suspense>
          {deep && !resume && estMin !== undefined && estMin > 0 && (
            <div data-testid="home-deep">
              <p>{t('home.deep')}</p>
              {whyLines.length > 0 &&
                (showWhy ? (
                  <p className="muted small">
                    {t('home.why')} {whyLines.join(' ')}
                  </p>
                ) : (
                  <button type="button" className="linkbtn small" onClick={() => setShowWhy(true)}>
                    {t('home.why')}
                  </button>
                ))}
            </div>
          )}
          <button type="button" className="btn btn-primary btn-wide" data-testid={resume ? 'resume' : 'start'} onClick={() => start(lang)} disabled={!resume && !audio && estMin === 0}>
            <Icon name="play" /> {resume ? t('home.resume') : t('home.start')}
          </button>
          {resume ? (
            <button
              type="button"
              className="linkbtn"
              data-testid="resume-dismiss"
              onClick={() => {
                setResume(undefined);
                void s.repos.core.putSetting({ profileId: profile.id, key: RESUME_KEY, value: null, updatedAt: s.clock.now().getTime() });
              }}
            >
              {t('home.resumeFresh')}
            </button>
          ) : (
            <>
              {audio ? (
                <Pills variant="seg" label={t('home.time')} options={EPISODE_MINUTES} value={episode} onChange={(n) => save({ episode: n })} render={(n) => t('home.min', { n })} />
              ) : (
                <Pills variant="seg" label={t('home.time')} options={MINUTES} value={prefs.minutes} onChange={(minutes) => save({ minutes })} render={(n) => t('home.min', { n })} />
              )}
              <button type="button" className="chip-row" data-testid="place-chip" aria-haspopup="dialog" onClick={() => setSheet('place')}>
                <span className="grow">
                  {t('home.placeChip', { place: t(`home.ctx.${prefs.context}`) })}
                  {!audio && ` · ${t(`home.sound.${prefs.sound ?? 'on'}`)}`}
                </span>
                <Icon name="chevron" size={20} />
              </button>
              {audio && <p className="muted small">{t(prefs.context === 'car' ? 'home.audioCar' : 'home.audioHint')}</p>}
            </>
          )}
        </section>
      )}
      <CultureStrip />
      <Suspense fallback={null}>
        <RecapCard profileId={profile.id} profileFor={(l) => langs.find((x) => x.lang === l)?.profile} />
      </Suspense>
      {sheet === 'place' && (
        <Sheet label={t('home.where')} onClose={() => setSheet(undefined)} testId="place-sheet">
          <h2>{t('home.where')}</h2>
          <Pills<(typeof CONTEXTS)[number]> label={t('home.where')} options={CONTEXTS} value={prefs.context} onChange={(context) => save({ context })} render={(c) => t(`home.ctx.${c}`)} />
          {!audio && (
            <>
              <h2>{t('home.sound')}</h2>
              <Pills<(typeof SOUND)[number]> variant="seg" label={t('home.sound')} options={SOUND} value={prefs.sound ?? 'on'} onChange={(sound) => save({ sound })} render={(v) => t(`home.sound.${v}`)} />
            </>
          )}
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
      {sheet === 'goal' && goal && (
        <Sheet label={t('goal.title')} onClose={() => setSheet(undefined)} testId="goal-sheet">
          <h2>{t('goal.title')}</h2>
          <p className="muted">{t('goal.help')}</p>
          <Pills
            variant="seg"
            label={t('goal.title')}
            options={GOAL_CHOICES}
            value={goal.chosen ?? goal.goal}
            onChange={(n) => {
              goal.choose(n);
              toast.show(t('toast.goal', { n }));
            }}
            render={(n) => t('home.min', { n })}
          />
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
      <Suspense fallback={null}>
        <HomeFun />
      </Suspense>
    </Screen>
  );
}
