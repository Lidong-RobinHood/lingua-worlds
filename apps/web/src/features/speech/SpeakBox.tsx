// ADR-0055 / UI_SPEC §3.8, §5: the one microphone control. The route is chosen for the learner and said in one
// line: a speech recogniser they switched on (browser, on-device or their cloud key), or — always available with a
// microphone — record, play back next to the model and self-check. States: idle → listening (live level) →
// working → result. A transcript is compared with the model line gently (amber marks, never a score, never a
// grade, ADR-0034); a refused microphone gets plain help; "Use typing instead" is always one tap away.
// `mode="dictate"` only fills a text field (conversation); `mode="practise"` shows the comparison or self-check.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ProviderError, RecorderError, diffTranscript } from '@lw/core';
import type { BlobLike, DiffPart, RecorderErrorCode, STT, SpeechRoute, SttSession } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useAiGate } from '../ai/AiGate';
import { useTSpeak, type SpeechKey } from './useTSpeak';
import './speech.css';

type Phase = 'idle' | 'listening' | 'working' | 'result';
type Trouble = RecorderErrorCode | 'failed';

const VIA: Record<string, SpeechKey> = { onDevice: 'speak.via.onDevice', browser: 'speak.via.browser', cloud: 'speak.via.cloud' };
const TROUBLE: Record<Trouble, SpeechKey> = { denied: 'speak.denied', 'no-device': 'speak.noDevice', busy: 'speak.busy', unsupported: 'speak.noDevice', unknown: 'speak.failed', failed: 'speak.failed' };

/** The speaking route for the active profile and this language; `refresh` after a settings change. */
export function useSpeechRoute(lang: string): { route: SpeechRoute | undefined; refresh(): void } {
  const { ai } = useServices();
  const { profile } = useProfile();
  const [route, setRoute] = useState<SpeechRoute | undefined>();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void ai.speechRoute(profile.id, lang).then((r) => live && setRoute(r));
    return () => {
      live = false;
    };
  }, [ai, profile, lang, tick]);
  return { route, refresh: useCallback(() => setTick((n) => n + 1), []) };
}

function Parts({ parts, lang, words }: { parts: DiffPart[]; lang: string; words: boolean }) {
  return (
    <span className="tl" lang={lang}>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && words ? ' ' : ''}
          {p.same ? p.text : <mark className="speak-diff">{p.text}</mark>}
        </span>
      ))}
    </span>
  );
}

export interface SpeakBoxProps {
  /** BCP-47 tag of the language being spoken. */
  lang: string;
  mode: 'dictate' | 'practise';
  /** practise: the model line the attempt is compared with. */
  expected?: string;
  /** The pack's normaliser for the comparison (case, accents, width …). */
  normalise?: (s: string) => string;
  /** practise: plays the model clip, when the line has one. */
  playModel?: () => void;
  /** dictate: receives the transcript (the learner edits it before sending). */
  onText?(text: string, providerId: string): void;
  /** Shows "Use typing instead". */
  onTyping?(): void;
  /** ADR-0090 (item 13): one mic button only — the route line and the setup link live behind the caller's ⓘ
   * (`SpeechRouteInfo`), and "Play the model" waits for the learner's own recording */
  compact?: boolean;
  /** ADR-0104 (call screen): told when the phase changes, so the call can pause its help clock while the learner speaks */
  onPhase?(phase: 'idle' | 'listening' | 'working' | 'result'): void;
}

/** The route said in one line, with the setup link when a recogniser could be switched on (for an ⓘ sheet). */
export function SpeechRouteInfo({ lang }: { lang: string }) {
  const t = useTSpeak();
  const nav = useNav();
  const { route } = useSpeechRoute(lang);
  if (!route) return null;
  const recognise = route.kind === 'recognise';
  const line = route.kind === 'none' ? 'speak.via.none' : recognise ? VIA[route.via]! : 'speak.via.selfCheck';
  return (
    <>
      <p>{t(line)}</p>
      {route.kind !== 'none' && !recognise && route.offer.length > 0 && (
        <button type="button" className="linkbtn" onClick={() => nav.go('/settings/ai')}>
          {t('speak.setup')}
        </button>
      )}
    </>
  );
}

export function SpeakBox({ lang, mode, expected, normalise, playModel, onText, onTyping, compact, onPhase }: SpeakBoxProps) {
  const s = useServices();
  const t = useTSpeak();
  const nav = useNav();
  const gate = useAiGate();
  const { route } = useSpeechRoute(lang);
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(0);
  const [heard, setHeard] = useState<string | undefined>();
  const [trouble, setTrouble] = useState<Trouble | undefined>();
  const [hasMine, setHasMine] = useState(false);
  const [selfDone, setSelfDone] = useState(false);
  const session = useRef<SttSession | null>(null);
  const mine = useRef<BlobLike | null>(null);
  const live = useRef(true);
  useEffect(() => {
    onPhase?.(phase);
  }, [phase]);
  /** the result (self-check or what was heard): scrolled into view above a lesson's sticky Continue (learner check 7 Dec 2026) */
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phase === 'result') resultRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [phase, hasMine]);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      session.current?.abort();
      if (s.recorder) void s.recorder.stop().catch(() => undefined);
    };
  }, [s.recorder]);

  if (!route) return null;
  const recognise = route.kind === 'recognise';
  const setupLink = (
    <button type="button" className="linkbtn" onClick={() => nav.go('/settings/ai')}>
      {t('speak.setup')}
    </button>
  );
  // nothing to record with (or, for dictation, nothing that turns speech into text): say so and offer the way out
  if (route.kind === 'none' || (mode === 'dictate' && !recognise))
    return (
      <div className="stack" data-testid="speak-box" data-route={route.kind}>
        <p className="muted small">
          {t(route.kind === 'none' ? 'speak.via.none' : 'speak.via.dictateOff')} {route.kind !== 'none' && setupLink}
        </p>
      </div>
    );

  function fail(e: unknown) {
    if (!live.current) return;
    setPhase('idle');
    setLevel(0);
    if (e instanceof RecorderError) setTrouble(e.code);
    else if (e instanceof ProviderError && e.code === 'auth' && /not-allowed|audio-capture/.test(e.message)) setTrouble('denied');
    else if (e instanceof ProviderError && e.message === 'no-recorder') setTrouble('no-device');
    else setTrouble('failed');
  }

  function reset() {
    setHeard(undefined);
    setTrouble(undefined);
    setHasMine(false);
    setSelfDone(false);
    mine.current = null;
    setPhase('idle');
  }

  async function start() {
    reset();
    if (route!.kind === 'selfCheck') {
      try {
        s.clips.stop();
        await s.recorder!.start({ onLevel: (v) => live.current && setLevel(v) });
        setPhase('listening');
      } catch (e) {
        fail(e);
      }
      return;
    }
    const providerId = route!.kind === 'recognise' ? route!.providerId : '';
    await gate.requestStt(lang, {
      sends: 'audio',
      run: async (chain) => {
        const stt: STT = chain.find((c) => c.meta.id === providerId) ?? chain[0]!;
        try {
          s.clips.stop();
          session.current = await stt.start(
            { lang },
            {
              level: (v) => live.current && setLevel(v),
              final: (r) => {
                if (!live.current) return;
                session.current = null;
                setLevel(0);
                if (mode === 'dictate' && r.text) {
                  setPhase('idle');
                  onText?.(r.text, stt.meta.id);
                } else {
                  setHeard(r.text);
                  setPhase('result');
                }
              },
              error: fail,
            },
          );
          if (live.current) setPhase('listening');
        } catch (e) {
          fail(e);
        }
      },
    });
  }

  async function stop() {
    setLevel(0);
    if (route!.kind === 'selfCheck') {
      const blob = await s.recorder!.stop();
      if (!live.current) return;
      mine.current = blob;
      setHasMine(blob.size > 0);
      setPhase('result');
      if (blob.size === 0) setTrouble('failed');
      return;
    }
    setPhase('working');
    try {
      await session.current?.stop();
    } catch (e) {
      fail(e);
    }
  }

  const diff = heard && expected ? diffTranscript(expected, heard, normalise) : undefined;
  const listening = phase === 'listening';
  const selfResult = phase === 'result' && !recognise && hasMine;
  return (
    <div className="stack speak-box" data-testid="speak-box" data-route={recognise ? route.via : 'selfCheck'} data-phase={phase}>
      {!compact && (
        <p className="muted small">
          {t(recognise ? VIA[route.via]! : 'speak.via.selfCheck')} {!recognise && route.offer.length > 0 && setupLink}
        </p>
      )}
      {gate.gate}
      {!selfResult && (
        <div className="row">
          <button
            type="button"
            className={`btn ${listening ? 'btn-primary speak-live' : ''} speak-btn`}
            aria-pressed={listening}
            disabled={phase === 'working' || gate.busy}
            onClick={() => void (listening ? stop() : start())}
          >
            <span aria-hidden="true">{listening ? '■' : '●'}</span> {listening ? t('speak.stop') : phase === 'result' ? t('speak.retry') : t('speak.button')}
          </button>
          {listening && (
            <span className="speak-meter" role="img" aria-label={t('speak.level')}>
              <span style={{ transform: `scaleX(${Math.max(0.04, level).toFixed(2)})` }} />
            </span>
          )}
          {/* one "Play the model" at a time (learner check 7 Dec 2026): here before and after speaking, beside
              "Play my recording" in the self-check */}
          {playModel && !listening && !(compact && phase === 'idle') && (
            <button type="button" className="btn" onClick={playModel}>
              ▶ {t('speak.playModel')}
            </button>
          )}
        </div>
      )}
      <p role="status" aria-live="polite" className="small">
        {listening ? t('speak.listening') : phase === 'working' ? t('speak.working') : trouble ? t(TROUBLE[trouble]) : ''}
      </p>
      {trouble === 'denied' && <p className="small speak-help">{t('speak.deniedHelp')}</p>}

      {phase === 'result' && recognise && heard !== undefined && (
        <div className="stack speak-result" data-testid="speak-result" ref={resultRef}>
          {heard === '' ? (
            <p>{t('speak.nothing')}</p>
          ) : (
            <>
              <p>
                <span className="muted small">{t('speak.heard')}: </span>
                {diff ? <Parts parts={diff.heard} lang={lang} words={diff.words} /> : <span className="tl" lang={lang}>{heard}</span>}
              </p>
              {diff && (
                <p>
                  <span className="muted small">{t('speak.model')}: </span>
                  <Parts parts={diff.expected} lang={lang} words={diff.words} />
                </p>
              )}
              {diff && <p className="small">{t(diff.matches ? 'speak.matches' : 'speak.differs')}</p>}
              <p className="muted small">{t('speak.notJudged')}</p>
            </>
          )}
        </div>
      )}

      {selfResult && (
        <div className="stack speak-result" data-testid="speak-self" ref={resultRef}>
          <div className="row">
            <button type="button" className="btn" onClick={() => mine.current && void s.clips.playBlob?.(mine.current)}>
              ▶ {t('speak.playMine')}
            </button>
            {playModel && (
              <button type="button" className="btn" onClick={playModel}>
                ▶ {t('speak.playModel')}
              </button>
            )}
          </div>
          <fieldset className="stack choice-group">
            <legend>{t('speak.selfCheck')}</legend>
            <div className="row">
              <button type="button" className="btn" aria-pressed={selfDone} onClick={() => setSelfDone(true)}>
                ✓ {t('speak.soundedLike')}
              </button>
              <button type="button" className="btn" onClick={() => void start()}>
                ↻ {t('speak.retry')}
              </button>
            </div>
          </fieldset>
          <p role="status" className="small">
            {selfDone ? t('speak.selfDone') : ''}
          </p>
        </div>
      )}
      {onTyping && !listening && (
        <button type="button" className="linkbtn speak-typing" onClick={onTyping}>
          {t('speak.typing')}
        </button>
      )}
    </div>
  );
}
