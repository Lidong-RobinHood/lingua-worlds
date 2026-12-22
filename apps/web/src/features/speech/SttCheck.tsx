// ALGORITHMS §3.1 / ADR-0034 / UI_SPEC §3.16: the per-pack speech-recognition accuracy check. 40 prompts from the
// pack's transcript-sensitive list (20 said correctly, 20 with a deliberate word change), graded by transcript
// only (never pronunciation). Until it passes, STT-graded answers stay out of mastery. Shown only when a
// speech-recognition provider is set up; each recording is sent only after the learner taps "Speak".
import { useEffect, useMemo, useRef, useState } from 'react';
import { RecorderError, STT_CHECK, STT_CHECK_SETTINGS_KEY, evaluateSttCheck, gradeByTranscript, planSttCheck, recordSttCheck } from '@lw/core';
import type { LanguagePack, STT, SttCheckPrompt, SttCheckResult, SttCheckSetting, SttSession } from '@lw/core';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useAiGate } from '../ai/AiGate';
import { useSttUsable } from '../ai/PushToTalk';
import { useTSpeak } from './useTSpeak';

interface Shown {
  /** The prompt index this sentence belongs to (a stale sentence from the previous prompt is never shown). */
  i: number;
  text: string;
  span: [number, number];
  target: string;
}

export function SttCheck({ lang }: { lang: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const pack = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack;
  const tl = pack ? (pack.input?.inputAttrs.lang ?? pack.manifest.bcp47) : '';
  const usable = useSttUsable(tl);
  const back = { label: t('common.back'), onClick: () => nav.go('/settings/ai') };
  if (!pack) return null;
  if (!usable)
    return (
      <Screen title={t('stt.check.title')} back={back}>
        <p>{t('stt.check.needsProvider')}</p>
      </Screen>
    );
  if (!pack.speech?.transcriptSensitive.length)
    return (
      <Screen title={t('stt.check.title')} back={back}>
        <p>{t('stt.check.noList')}</p>
      </Screen>
    );
  return <Runner pack={pack} tl={tl} />;
}

function Runner({ pack, tl }: { pack: LanguagePack; tl: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile } = useProfile();
  const gate = useAiGate();
  const tSpeak = useTSpeak();
  const speech = pack.speech!;
  const plan = useMemo<SttCheckPrompt[]>(() => planSttCheck(speech, s.rng), [speech, s.rng]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState<Shown | null>(null);
  const [state, setState] = useState<'idle' | 'recording' | 'transcribing' | 'heard'>('idle');
  const [heard, setHeard] = useState('');
  const [note, setNote] = useState('');
  const [results, setResults] = useState<{ sayCorrectly: boolean; accepted: boolean }[]>([]);
  const [provider, setProvider] = useState('');
  const [summary, setSummary] = useState<SttCheckResult | null>(null);
  const session = useRef<SttSession | null>(null);
  const prompt = plan[i];
  const current = shown && shown.i === i ? shown : null;

  useEffect(() => {
    if (!prompt) return;
    let live = true;
    void (async () => {
      const repo = await s.repos.lang(pack.manifest.lang);
      const ctxs = (await repo.contextsForUnit(prompt.itemId).catch(() => [])).sort((a, b) => a.text.length - b.text.length);
      const c = ctxs[i % Math.max(1, ctxs.length)];
      const span = ((c?.json as { targetSpan?: [number, number] } | undefined)?.targetSpan ?? [0, c?.text.length ?? 0]) as [number, number];
      const unit = await repo.getUnit(prompt.itemId);
      const lemma = (unit?.json as { record?: { lemma?: string } } | undefined)?.record?.lemma ?? '';
      const text = c?.text ?? lemma;
      if (live) setShown({ i, text, span: c ? span : [0, text.length], target: c ? text.slice(span[0], span[1]) : lemma });
    })();
    return () => {
      live = false;
    };
  }, [prompt, i, pack, s.repos]);

  function grade(transcript: string) {
    if (!prompt || !current) return;
    const g = gradeByTranscript({ speech, ids: [prompt.itemId], targets: [current.target], transcript, normalise: (x) => pack.text.normalise(x).strict });
    setResults((r) => [...r, { sayCorrectly: prompt.sayCorrectly, accepted: g.route === 'stt' && g.correct }]);
    setHeard(transcript);
    setState('heard');
  }

  async function speak() {
    setNote('');
    await gate.requestStt(tl, {
      sends: 'audio',
      run: async (chain) => {
        const stt: STT = chain[0]!;
        try {
          session.current = await stt.start(
            { lang: tl },
            {
              final: (r) => {
                setProvider(stt.meta.id);
                grade(r.text);
              },
              error: () => {
                setState('idle');
                setNote(t('ptt.failed'));
              },
            },
          );
          setState('recording');
        } catch (e) {
          setState('idle');
          setNote(e instanceof RecorderError && e.code === 'denied' ? `${tSpeak('speak.denied')} ${tSpeak('speak.deniedHelp')}` : t('ptt.noMic'));
        }
      },
    });
  }

  async function stop() {
    setState('transcribing');
    await session.current?.stop();
    session.current = null;
  }

  /** Next prompt; a skipped prompt is simply not counted (the check then cannot pass this run). */
  async function next() {
    setHeard('');
    setState('idle');
    if (i + 1 < plan.length) return setI(i + 1);
    const res = evaluateSttCheck(results);
    setSummary(res);
    if (profile && provider) {
      const cur = await s.repos.core.getSetting<SttCheckSetting>(profile.id, STT_CHECK_SETTINGS_KEY);
      const value = recordSttCheck(cur, pack.manifest.lang, provider, s.clock.localDayKey(s.clock.now()), res.passed);
      await s.repos.core.putSetting({ profileId: profile.id, key: STT_CHECK_SETTINGS_KEY, value, updatedAt: s.clock.now().getTime() });
    }
  }

  const pct = (x: number) => `${Math.round(x * 100)} %`;

  return (
    <Screen title={t('stt.check.title')} back={{ label: t('common.back'), onClick: () => nav.go('/settings/ai') }}>
      {!started ? (
        <section className="stack">
          <p>{t('stt.check.intro', { n: plan.length, ok: STT_CHECK.correctUtterances, wrong: STT_CHECK.wrongUtterances })}</p>
          <p className="small">{t('stt.check.thresholds', { a: pct(STT_CHECK.acceptCorrect), r: pct(STT_CHECK.rejectWrong) })}</p>
          <p className="muted small">{t('stt.check.privacy')}</p>
          <button type="button" className="btn btn-primary btn-study" onClick={() => setStarted(true)}>
            {t('stt.check.start')}
          </button>
        </section>
      ) : summary ? (
        <section className="stack" data-testid="stt-result">
          <h2>{summary.passed ? t('stt.check.resultPassed') : t('stt.check.resultNotYet')}</h2>
          <p>{t('stt.check.acceptCorrect', { pct: pct(summary.acceptCorrect), n: summary.correctN })}</p>
          <p>{t('stt.check.rejectWrong', { pct: pct(summary.rejectWrong), n: summary.wrongN })}</p>
          <p className="small">{summary.passed ? t('stt.check.passedBody') : t('stt.check.notYetBody')}</p>
          <button type="button" className="btn btn-primary btn-study" onClick={() => nav.go('/settings/ai')}>
            {t('common.done')}
          </button>
        </section>
      ) : prompt && current ? (
        <section className="stack" data-testid="stt-prompt" data-say-correctly={String(prompt.sayCorrectly)} data-target={current.target}>
          <p className="muted small">{t('stt.check.progress', { i: i + 1, n: plan.length })}</p>
          <p>
            <strong>{prompt.sayCorrectly ? t('stt.check.sayIt') : t('stt.check.changeIt')}</strong>
          </p>
          <p className="tl card" lang={tl}>
            {current.text.slice(0, current.span[0])}
            <span className="mark">{current.text.slice(current.span[0], current.span[1])}</span>
            {current.text.slice(current.span[1])}
          </p>
          {gate.gate}
          {note && <p role="status">{note}</p>}
          {state === 'heard' ? (
            <>
              <p className="small">
                {t('stt.check.heard')}: <span lang={tl}>{heard}</span>
              </p>
              <button type="button" className="btn btn-primary btn-study" onClick={() => void next()}>
                {t('stt.check.next')}
              </button>
            </>
          ) : (
            <div className="row bottom">
              {state === 'recording' ? (
                <button type="button" className="btn btn-primary btn-study" aria-pressed="true" onClick={() => void stop()}>
                  ■ {t('ptt.stop')}
                </button>
              ) : (
                <button type="button" className="btn btn-primary btn-study" disabled={state === 'transcribing' || gate.busy} onClick={() => void speak()}>
                  ● {state === 'transcribing' ? t('ptt.transcribing') : t('ptt.speak')}
                </button>
              )}
              <button type="button" className="btn btn-study" disabled={state !== 'idle'} onClick={() => void next()}>
                {t('stt.check.skip')}
              </button>
            </div>
          )}
        </section>
      ) : (
        <Skeleton label={t('common.loading')} />
      )}
    </Screen>
  );
}
