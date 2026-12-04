// UI_SPEC §3.2 Today (ADR-0048, minimal): language chips at the top, greeting with the world mascot, ONE plan card with
// the daily goal ring and ONE Start; the last time/place/sound are remembered — time as small chips, place and sound
// behind one "Change" chip (sheet). Quests, calendar, culture, story, exam and the album sit behind "More".
// Screen 2/5/15/30/60 min (30/60 = §11 deep session with the allocator's "why" lines); trial packs apart.
import { useEffect, useRef, useState } from 'react';
import { EPISODE_MINUTES, deepBudgetOf, parseExplain } from '@lw/core';
import type { PickerContext } from '@lw/core';
import { Pills, Screen, Sheet } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { GoalRing } from '../../ui/components/GoalRing';
import { RecapCard } from '../commute/RecapCard';
import { HomeFun } from './HomeFun';
import { CultureStrip } from '../culture/CultureStrip';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useWorldLang } from '../../state/world';
import { GOAL_CHOICES, useDailyGoal } from '../../state/goal';
import { MascotLine } from '../../ui/components/Mascot';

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
  /** §10 explanation codes of the 30/60-min plan (rendered as 1–2 calm lines). */
  const [why, setWhy] = useState<string[]>([]);
  const [sheet, setSheet] = useState<'place' | 'goal' | undefined>();
  const [showWhy, setShowWhy] = useState(false);
  const touched = useRef(false);
  const goal = useDailyGoal();
  const lang = study.find((l) => l.lang === prefs.lang)?.lang ?? study[0]?.lang;
  const audio = AUDIO_CONTEXTS.includes(prefs.context);
  const episode = prefs.episode ?? 15;
  useWorldLang(lang); // UI_SPEC §4.5: the chosen study language sets the world

  useEffect(() => {
    if (!profile) return;
    void s.repos.core.getSetting<HomePrefs>(profile.id, 'home').then((p) => p && !touched.current && setPrefs(p));
  }, [s, profile]);

  useEffect(() => {
    if (!profile || !lang) return;
    const pl = langs.find((l) => l.lang === lang)!;
    let live = true;
    void s.runner.plan({ profileId: profile.id, lang, minutes: prefs.minutes, profile: pl.profile, supportLangs: profile.supportLangs, context: prefs.context as PickerContext }).then((p) => {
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
    audio ? nav.go(`/commute?lang=${encodeURIComponent(l)}&minutes=${episode}&context=${prefs.context}`) : nav.go(`/session/new?lang=${encodeURIComponent(l)}&minutes=${prefs.minutes}&context=${prefs.context}${prefs.sound === 'off' ? '&sound=off' : ''}`);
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
    est === undefined ? t('common.loading') : est === 0 ? t('home.planNothing') : est < chosen - 1 && est < chosen * PLAN_SHORT_SHARE ? t('home.planShort', { n: est }) : t('home.plan', { min: chosen });

  return (
    <Screen
      title={t('home.greeting')}
      skin="home"
      actions={
        <>
          <div role="group" aria-label={t('home.lang')} className="lang-row" data-testid="lang-switch">
            {study.map((l) => (
              <button key={l.lang} type="button" className="lang-chip" aria-pressed={l.lang === lang} onClick={() => save({ lang: l.lang })} lang={packName(l.lang)?.bcp47}>
                {packName(l.lang)?.displayName.native ?? l.lang}
              </button>
            ))}
          </div>
          <button type="button" className="iconbtn" aria-label={t('home.addLang')} onClick={() => nav.go('/languages?add=1')}>
            <Icon name="plus" />
          </button>
          <button type="button" className="iconbtn" aria-label={t('home.settings')} onClick={() => nav.go('/settings/profile')}>
            <Icon name="settings" />
          </button>
        </>
      }
      mascot={<MascotLine event="greet" size={120} />}
    >
      <CultureStrip />
      <RecapCard profileId={profile.id} profileFor={(l) => langs.find((x) => x.lang === l)?.profile} />
      {lang && (
        <section className="hero stack" aria-live="polite" data-testid="plan-card">
          <div className="goal">
            {goal && (
              <button type="button" className="iconbtn" style={{ width: 'auto', height: 'auto', borderRadius: '50%' }} aria-label={`${t('goal.change')}: ${goal.done} / ${goal.goal} ${t('goal.unit')}`} onClick={() => setSheet('goal')}>
                <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} unit={t('goal.unit')} />
              </button>
            )}
            <div>
              <strong lang={m?.bcp47}>{m?.displayName.native}</strong>
              {m?.tier === 'pilot' && <span className="badge"> {t('common.pilot')}</span>}
              <p className="muted" data-testid="plan-line">{audio ? t('home.episode', { n: episode }) : planLine(estMin, prefs.minutes)}</p>
            </div>
          </div>
          {deep && estMin !== undefined && estMin > 0 && (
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
          <button type="button" className="btn btn-primary btn-wide" onClick={() => start(lang)} disabled={!audio && estMin === 0}>
            ▶ {t('home.start')}
          </button>
          {audio ? (
            <Pills label={t('home.time')} options={EPISODE_MINUTES} value={episode} onChange={(n) => save({ episode: n })} render={(n) => t('home.min', { n })} />
          ) : (
            <Pills label={t('home.time')} options={MINUTES} value={prefs.minutes} onChange={(minutes) => save({ minutes })} render={(n) => t('home.min', { n })} />
          )}
          <button type="button" className="pill" data-testid="place-chip" aria-haspopup="dialog" onClick={() => setSheet('place')}>
            {t('home.placeChip', { place: t(`home.ctx.${prefs.context}`) })}
            {!audio && ` · ${t(`home.sound.${prefs.sound ?? 'on'}`)}`}
          </button>
          {audio && <p className="muted small">{t(prefs.context === 'car' ? 'home.audioCar' : 'home.audioHint')}</p>}
        </section>
      )}
      {sheet === 'place' && (
        <Sheet label={t('home.where')} onClose={() => setSheet(undefined)} testId="place-sheet">
          <h2>{t('home.where')}</h2>
          <Pills<(typeof CONTEXTS)[number]> label={t('home.where')} options={CONTEXTS} value={prefs.context} onChange={(context) => save({ context })} render={(c) => t(`home.ctx.${c}`)} />
          {!audio && (
            <>
              <h2>{t('home.sound')}</h2>
              <Pills<(typeof SOUND)[number]> label={t('home.sound')} options={SOUND} value={prefs.sound ?? 'on'} onChange={(sound) => save({ sound })} render={(v) => t(`home.sound.${v}`)} />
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
          <Pills label={t('goal.title')} options={GOAL_CHOICES} value={goal.chosen ?? goal.goal} onChange={(n) => goal.choose(n)} render={(n) => t('home.min', { n })} />
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
      <HomeFun />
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
