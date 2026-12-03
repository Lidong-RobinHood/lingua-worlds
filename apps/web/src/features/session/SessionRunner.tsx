// UI_SPEC §3.3 session runner (M1): due reviews, then new units with a one-screen intro; feedback; session end.
import { useEffect, useRef, useState } from 'react';
import { introOf, uuidv7 } from '@lw/core';
import type { ContentUnitRow, PickerContext, SessionStep, SubmitResult } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { RecallCard, Sentence } from './RecallCard';

type Phase = 'loading' | 'intro' | 'ask' | 'feedback' | 'end' | 'empty';
const DAY = 86_400_000;

export function SessionRunner({ id, query }: { id: string; query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const lang = query.lang ?? '';
  const entry = usePack(lang);
  const pl = langs.find((l) => l.lang === lang);
  const minutes = Number(query.minutes ?? 5) || 5;
  const sessionId = useRef(id === 'new' ? uuidv7(s.clock, s.rng) : id);
  const startedAt = useRef(s.clock.now().getTime());
  const [steps, setSteps] = useState<SessionStep[]>([]);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('loading');
  const [unit, setUnit] = useState<ContentUnitRow | undefined>();
  const [result, setResult] = useState<SubmitResult | undefined>();
  const [overridden, setOverridden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [explicit, setExplicit] = useState(false);
  const [stats, setStats] = useState({ retrievals: 0, fresh: 0 });
  const shownAt = useRef(0);

  useEffect(() => {
    if (id === 'new') nav.go(`/session/${sessionId.current}?lang=${encodeURIComponent(lang)}&minutes=${minutes}&context=${query.context ?? 'home'}`, { replace: true });
  }, [id, nav, lang, minutes, query.context]);

  useEffect(() => {
    if (!profile || !pl || !entry) return;
    let live = true;
    const calibrationLangs = langs.filter((l) => l.role === 'study').map((l) => l.lang);
    void s.runner.plan({ profileId: profile.id, lang, minutes, profile: pl.profile, supportLangs: profile.supportLangs, calibrationLangs, manifest: entry.pack.manifest }).then((p) => {
      if (!live) return;
      setExplicit(p.explicitConfidence);
      setSteps(p.steps);
      setI(0);
      void enter(p.steps, 0);
    });
    return () => {
      live = false;
    };
  }, [profile?.id, pl?.lang, sessionId.current]);

  async function enter(list: SessionStep[], idx: number) {
    const st = list[idx];
    setResult(undefined);
    setOverridden(false);
    if (!st) {
      setPhase(list.length ? 'end' : 'empty');
      return;
    }
    if (st.intro) {
      const repo = await s.repos.lang(lang);
      setUnit(await repo.getUnit(st.task.unitId));
      setPhase('intro');
    } else {
      setPhase('ask');
      shownAt.current = s.clock.now().getTime();
    }
  }

  useEffect(() => {
    if (phase !== 'end' || !profile) return;
    const now = s.clock.now();
    void s.runner.finish({
      id: sessionId.current,
      profileId: profile.id,
      dayKey: s.clock.localDayKey(now),
      startedAt: startedAt.current,
      endedAt: now.getTime(),
      plannedMinutes: minutes,
      actualMinutes: Math.round((now.getTime() - startedAt.current) / 6000) / 10,
      context: (query.context ?? 'home') as PickerContext,
      mode: 'screen',
      langs: [lang],
      explicitLang: lang,
      soundOff: true,
      blocks: [{ id: 'recall', kind: 'recall', lang, minutes, items: stats.retrievals }],
      explanation: [],
      completed: true,
      endedEarly: false,
    });
  }, [phase, profile, s, lang, minutes, query.context, stats.retrievals]);

  if (!profile || !entry || !pl) return null;
  const pack = entry.pack;
  const step = steps[i];
  const close = { label: t('session.close'), onClick: () => nav.go('/') };

  async function submit(answer: string, confidence: 'sure' | 'unsure') {
    if (!step || !profile || !pl) return;
    setBusy(true);
    try {
      const r = await s.runner.submit({
        step,
        pack,
        profileId: profile.id,
        sessionId: sessionId.current,
        profile: pl.profile,
        response: answer,
        confidence,
        rtMs: s.clock.now().getTime() - shownAt.current,
        hintsUsed: 0,
        mode: pl.accentStrictness,
      });
      setResult(r);
      setStats((x) => ({ retrievals: x.retrievals + 1, fresh: x.fresh + (step.intro ? 1 : 0) }));
      setPhase('feedback');
    } finally {
      setBusy(false);
    }
  }

  async function override() {
    if (!step || !result || !pl) return;
    setResult(await s.runner.override({ step, result, pack, sessionId: sessionId.current, profile: pl.profile }));
    setOverridden(true);
  }

  const progress = steps.length ? t('session.progress', { i: Math.min(i + 1, steps.length), n: steps.length }) : '';
  const footer = step?.task.unreviewed ? <p className="muted small">{t('common.unreviewed')}</p> : null;

  if (phase === 'loading') return <Screen title={t('common.loading')} back={close}>{null}</Screen>;
  if (phase === 'empty')
    return (
      <Screen title={pack.manifest.displayName.native ?? lang} back={close}>
        <p>{t('session.empty')}</p>
      </Screen>
    );
  if (phase === 'end')
    return (
      <Screen title={t('session.endTitle')}>
        <p aria-live="polite">{t('session.endSummary', { r: stats.retrievals, n: stats.fresh })}</p>
        <button type="button" className="btn btn-wide" onClick={() => nav.go(`/session/new?lang=${encodeURIComponent(lang)}&minutes=2&context=${query.context ?? 'home'}`)}>
          {t('session.oneMore')}
        </button>
        <button type="button" className="btn btn-primary btn-wide" onClick={() => nav.go('/')}>
          {t('common.done')}
        </button>
      </Screen>
    );

  const situation = step ? <p className="muted">{t('session.situation', { s: step.task.situation })}</p> : null;

  if (phase === 'intro' && step) {
    const info = unit ? introOf(unit, profile.supportLangs) : undefined;
    return (
      <Screen title={progress} back={close}>
        <div className="card stack">
          <span className="badge">{t('session.new')}</span>
          <p className="tl" lang={pack.manifest.bcp47}>
            <strong>{info?.headline}</strong>
            {info?.reading && <span className="muted"> · {info.reading}</span>}
          </p>
          <p lang={info?.meaningLang}>{info?.meaning}</p>
        </div>
        {footer}
        <button
          type="button"
          className="btn btn-primary btn-wide bottom"
          onClick={() => {
            setPhase('ask');
            shownAt.current = s.clock.now().getTime();
          }}
        >
          {t('session.introGotIt')}
        </button>
      </Screen>
    );
  }

  if (phase === 'ask' && step)
    return (
      <Screen title={progress} back={close}>
        {situation}
        <RecallCard pack={pack} task={step.task} explicit={explicit} onSubmit={(a, c) => void submit(a, c)} disabled={busy} />
        {footer}
      </Screen>
    );

  if (phase === 'feedback' && step && result) {
    const ok = result.check.correct;
    const days = Math.round((result.cardAfter.due - s.clock.now().getTime()) / DAY);
    const typed = result.event.response?.text ?? '';
    return (
      <Screen title={progress} back={close}>
        <div className="card stack" aria-live="polite">
          <p className={ok ? 'ok' : 'retry'}>
            <strong>{ok ? `✓ ${t('session.correct')}` : pack.manifest.copy.almost}</strong>
          </p>
          <Sentence pack={pack} task={step.task} reveal />
          {step.task.clipHash && s.clips.has(pack.manifest.lang, step.task.clipHash) && (
            <button type="button" className="btn" data-testid="listen" onClick={() => void s.clips.play(pack.manifest.lang, step.task.clipHash!)}>
              ▶ {t('session.listen')}
            </button>
          )}
          <p lang={step.task.checkWith === 'pack' ? pack.manifest.bcp47 : step.task.cueLang}>{t('session.answerWas', { a: step.task.expected.join(' · ') })}</p>
          {!ok && result.event.misconception && <p>{t('session.youWrote', { x: typed, y: result.expected })}</p>}
          {step.task.cue && (
            <p className="muted" lang={step.task.cueLang}>
              {step.task.cue}
            </p>
          )}
          {ok && <p className="muted small">{days >= 1 ? t('session.seeYou', { n: days }) : t('session.seeYouSoon')}</p>}
          {!ok && !overridden && (
            <button type="button" className="linkbtn" onClick={() => void override()}>
              {t('session.wasRight')}
            </button>
          )}
          {overridden && <p role="status">{t('session.overridden')}</p>}
        </div>
        {footer}
        <button
          type="button"
          className="btn btn-primary btn-wide bottom"
          autoFocus
          onClick={() => {
            s.clips.stop();
            setI(i + 1);
            void enter(steps, i + 1);
          }}
        >
          {t('session.next')}
        </button>
      </Screen>
    );
  }
  return null;
}
