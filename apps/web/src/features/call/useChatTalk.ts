// ADR-0104: the one logic behind the call and its text version. The replies come from core's `ChatEngine` (prepared small talk) or `ChatModel`
// (a ready on-device model or the learner's own key with consent, falling back to the prepared small talk); the help is core's `HelpSteps`
// (nothing is suggested up front; she says it again more slowly, then the first words, then a whole line, each only after a silence that is
// longer than a learner needs to think, and starting to type or speak starts the wait again). Sound: a recorded clip, else the device voice,
// else nothing (the view then shows the text). No grade, no score, no evidence, no mastery (ADR-0093/0098, golden rule 6): the talk lives in
// memory and is gone when the screen closes.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CALL } from '@lw/core';
import type { LLM, PackPortrait } from '@lw/core';
import type { ThreadLibrary, ChatEngine, ChatHelp, ChatModel, ChatReply, ChatReport, PackChat, PartnerTurn, TutorText } from '@lw/core/tutor';
import type * as TutorModule from '@lw/core/tutor';
import type { HelpState, HelpStep } from '@lw/core/tutor';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';
import { learnerContext, promptNames, supportLangFor } from '../ai/context';

type Tutor = typeof TutorModule;
/** What writes the replies now: the prepared small talk, a model on the device, or the learner's own cloud key. */
export type Source = 'prepared' | 'local' | 'cloud';
export interface Entry {
  speaker: 'partner' | 'learner';
  line: TutorText;
  helped?: boolean;
  ai?: boolean;
  /** a danger line: its meaning in the app language is always shown */
  danger?: boolean;
}
export interface HelpView {
  step: HelpStep;
  lines?: TutorText[];
  starts?: string;
  model?: TutorText;
}

export function useChatTalk(entry: PackEntry, data: PackChat, kit: PackPortrait | undefined) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const { profile, langs } = useProfile();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const tl = pack.input?.inputAttrs.lang ?? pack.manifest.bcp47;
  const sl = supportLangFor(pack, uiLang);
  const persona = data.persona;

  const [tutor, setTutor] = useState<Tutor | undefined>();
  const eng = useRef<ChatEngine | null>(null);
  const threads = useRef<ThreadLibrary | undefined>(undefined);
  const model = useRef<ChatModel | null>(null);
  const chain = useRef<readonly LLM[]>([]);
  const helpState = useRef<HelpState | null>(null);
  const [source, setSource] = useState<Source>('prepared');
  const [offer, setOffer] = useState(false);
  const [started, setStarted] = useState(false);
  const [log, setLog] = useState<Entry[]>([]);
  const [current, setCurrent] = useState<PartnerTurn | undefined>();
  const [help, setHelp] = useState<HelpView | undefined>();
  const [speaking, setSpeakingState] = useState(false);
  const [pending, setPending] = useState(false);
  const [listening, setListening] = useState(false);
  const [report, setReport] = useState<ChatReport | undefined>();
  const [clipsReady, setClipsReady] = useState(false);
  const [voices, setVoices] = useState<{ id: string; label: string }[]>([]);
  const [soundFailed, setSoundFailed] = useState(false);
  const speakingRef = useRef(false);
  const token = useRef(0);
  const handle = useRef<{ stop(): void } | null>(null);
  const envRef = useRef<{ hash: string; env: readonly number[] | null } | null>(null);
  const flags = useRef({ pending: false, listening: false });
  flags.current = { pending, listening };

  useEffect(() => {
    let live = true;
    void Promise.all([import('@lw/core/tutor'), s.clips.prepare?.(lang), s.tts?.listVoices(tl).catch(() => [])]).then(async ([m, , v]) => {
      // ADR-0102: the language's small thread index (our own site, memory only); without it the small talk goes on as before
      try {
        const src = await s.threads?.();
        threads.current = src ? await m.openThreadLibrary(src, lang) : undefined;
      } catch {
        threads.current = undefined;
      }
      if (!live) return;
      setTutor(m);
      setClipsReady(true);
      setVoices((v ?? []).map((x) => ({ id: x.id, label: x.label })));
    });
    return () => {
      live = false;
    };
  }, [s, lang, tl]);

  // which engine: decided by what the learner already has (no network, no consent asked here); prepared small talk otherwise
  const choose = useCallback(async () => {
    if (!profile) return;
    const r = await s.ai.resolveLlm(profile.id, 'conversation');
    if (r.kind === 'ready') {
      chain.current = r.chain;
      setSource(r.chain[0]?.meta.privacy === 'local' ? 'local' : 'cloud');
      setOffer(false);
    } else {
      chain.current = [];
      setSource('prepared');
      setOffer(r.kind === 'download-needed');
    }
  }, [s, profile]);
  useEffect(() => {
    void choose();
  }, [choose]);

  const voiceId = tutor ? tutor.pickVoice(voices, kit?.voiceHints) : undefined;
  const hasClip = useCallback((x: TutorText | undefined) => !!x?.audio && clipsReady && s.clips.has(lang, x.audio.clipHash), [s, lang, clipsReady]);
  const playable = useCallback((x: TutorText | undefined) => !!x && !soundFailed && (hasClip(x) || (voices.length > 0 && !!s.tts)), [hasClip, voices, s, soundFailed]);

  const setSpeaking = useCallback((v: boolean) => {
    speakingRef.current = v;
    setSpeakingState(v);
  }, []);
  /** Stops her voice at once (a tap on Speak, leaving, a new turn). */
  const hush = useCallback(() => {
    token.current += 1;
    s.clips.stop();
    handle.current?.stop();
    handle.current = null;
    setSpeaking(false);
  }, [s, setSpeaking]);
  const beginHelpWait = useCallback(() => {
    if (tutor && helpState.current) helpState.current = tutor.touchHelp(helpState.current, s.clock);
  }, [tutor, s]);

  const say = useCallback(
    async (x: TutorText, slow: boolean, mine: number): Promise<void> => {
      const clip = hasClip(x);
      if (!clip && !(voices.length > 0 && s.tts)) return;
      if (mine !== token.current) return;
      setSpeaking(true);
      try {
        let played = false;
        if (clip && x.audio) {
          envRef.current = { hash: x.audio.clipHash, env: null };
          void s.clips.envelope?.(lang, x.audio.clipHash).then((env) => {
            if (envRef.current?.hash === x.audio!.clipHash) envRef.current = { hash: x.audio!.clipHash, env };
          });
          const done = new Promise<void>((ok) => void s.clips.play(lang, x.audio!.clipHash, { rate: slow ? CALL.slowRate : 1, onEnded: ok }).then((p) => ((played = p), p ? undefined : ok())));
          // a clip that never reports its end (stalled, stopped by the system) must not hold the talk: wait its length twice at most
          await Promise.race([done, new Promise<void>((ok) => setTimeout(ok, Math.max(4000, ((x.audio!.durMs || 2000) * 2) / (slow ? CALL.slowRate : 1))))]);
        }
        if (!played) {
          // no clip, or the platform could not play it: the device voice; none → the text takes over (subtitles come on by themselves)
          envRef.current = null;
          if (voices.length > 0 && s.tts) {
            const h = await s.tts.speak(x.text, { lang: tl, ...(voiceId ? { voiceId } : {}), ...(slow ? { rate: CALL.slowRate } : {}) });
            handle.current = h;
            await h.done;
          } else setSoundFailed(true);
        }
      } catch {
        setSoundFailed(true);
      }
    },
    [s, lang, tl, voiceId, voices, hasClip, setSpeaking],
  );
  const sayAll = useCallback(
    async (lines: readonly TutorText[], slow = false) => {
      const mine = ++token.current;
      // a safety reply in the learner's own language is shown, not read out in the target-language voice
      for (const l of lines) if (!l.lang) await say(l, slow, mine);
      if (mine !== token.current) return;
      setSpeaking(false);
      envRef.current = null;
      // the wait for help starts when she has finished speaking
      beginHelpWait();
    },
    [say, setSpeaking, beginHelpWait],
  );

  /** Loudness 0..1 of her voice now: measured from the clip when it can be, undefined for a device voice (the face then uses a rhythm). */
  const level = useCallback((): number | undefined => {
    const e = envRef.current?.env;
    const pos = s.clips.position?.();
    if (!e || pos === undefined) return undefined;
    return e[Math.min(e.length - 1, Math.floor(pos * CALL.envelopeFps))];
  }, [s]);

  const makeRunner = useCallback(
    (e: Tutor, c: ChatEngine) => {
      if (!profile || !chain.current.length) return null;
      const ctx = learnerContext({ pack, profile, lang: langs.find((l) => l.lang === lang), uiLang, errors: [], now: s.clock.now().getTime() });
      const list = chain.current;
      return new e.ChatModel(c, { chain: () => list, names: promptNames(pack, sl), ctx, sleep: (ms) => new Promise((r) => setTimeout(r, ms)) }, { name: persona.name, role: persona.role.en ?? '' });
    },
    [profile, langs, pack, lang, uiLang, sl, s, persona],
  );
  // a model that becomes ready during the talk (the download finished) joins at the next turn
  useEffect(() => {
    if (tutor && eng.current && source !== 'prepared') model.current = makeRunner(tutor, eng.current);
    if (source === 'prepared') model.current = null;
  }, [tutor, source, makeRunner]);

  const beginTurn = useCallback(
    (e: Tutor, turn: PartnerTurn) => {
      helpState.current = e.startHelp(s.clock);
      setHelp(undefined);
      setCurrent(turn);
      void sayAll(turn.lines);
    },
    [s, sayAll],
  );

  const start = useCallback(() => {
    if (!tutor) return;
    const c = new tutor.ChatEngine(data, pack.text, s.rng.fork('chat'));
    if (threads.current) c.attachThreads(threads.current);
    eng.current = c;
    model.current = source === 'prepared' ? null : makeRunner(tutor, c);
    setStarted(true);
    setReport(undefined);
    setSoundFailed(false);
    if (threads.current) void threads.current.loadMany(c.nearFiles());
    const first = c.turn;
    setLog(first.lines.map((line) => ({ speaker: 'partner' as const, line })));
    beginTurn(tutor, first);
  }, [tutor, data, pack, s, source, makeRunner, beginTurn]);

  function show(h: ChatHelp) {
    if (h.kind === 'again') {
      setHelp({ step: 1, lines: h.lines });
      void sayAll(h.lines, true);
    } else if (h.kind === 'hint') setHelp({ step: 2, starts: h.starts });
    else if (h.kind === 'model') setHelp({ step: 3, model: h.model });
  }

  // the timer: nothing appears until the learner has been silent long enough, then one step at a time (core HelpSteps)
  useEffect(() => {
    if (!tutor || !started || report) return;
    const id = setInterval(() => {
      const c = eng.current;
      const st = helpState.current;
      if (!c || !st || !tutor.helpClockRunning({ speaking: speakingRef.current, thinking: flags.current.pending, listening: flags.current.listening, ended: c.ended })) return;
      const step = tutor.helpStep(st, s.clock);
      if (step > c.helpRung) {
        helpState.current = tutor.shownHelp(st, step);
        show(c.help(step));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [tutor, started, report, s]);

  /** "I'm stuck": one step up from what is shown, never straight to the whole line. */
  function stuck() {
    const c = eng.current;
    const st = helpState.current;
    if (!tutor || !c || !st || c.ended) return;
    const a = tutor.askHelp(st, s.clock);
    helpState.current = a.state;
    show((model.current ?? c).help(a.step));
  }

  function take(text: string, r: ChatReply) {
    const c = eng.current;
    if (!tutor || !c || r.kind !== 'said') return;
    const turn = r.turn;
    const helped = (help?.step ?? 0) >= 3;
    setLog((l) => [...l, { speaker: 'learner', line: { text: text.trim(), gloss: {} }, helped }, ...turn.lines.map((line) => ({ speaker: 'partner' as const, line, ai: turn.source === 'model', ...(turn.danger ? { danger: true } : {}) }))]);
    if (turn.ended) {
      setCurrent(turn);
      setHelp(undefined);
      setReport(c.end());
      void sayAll(turn.lines);
    } else {
      beginTurn(tutor, turn);
      // a line she did not understand counts as a first sign of being stuck: step 1 comes at the next tick (core HelpSteps)
      if (turn.unclear && helpState.current) helpState.current = tutor.missHelp(helpState.current, s.clock);
    }
  }

  /** The learner's line (typed, or spoken and checked); resolves true when it was taken. */
  async function send(text: string): Promise<boolean> {
    const c = eng.current;
    const t = text.trim();
    if (!c || !t || pending) return false;
    hush();
    setPending(true);
    try {
      // the thread this line may start is fetched first (at most 2.5 s; offline or slow: the small talk answers as before)
      if (threads.current) await Promise.race([c.prepare(t), new Promise<void>((done) => setTimeout(done, 2500))]);
      const r = await (model.current ?? c).hear(t);
      take(t, r);
      if (threads.current) void threads.current.loadMany(c.nearFiles());
      return r.kind === 'said';
    } finally {
      setPending(false);
    }
  }
  function newTopic() {
    const c = eng.current;
    if (!tutor || !c || pending) return;
    const turn = c.changeTopic();
    if (threads.current) void threads.current.loadMany(c.nearFiles());
    setLog((l) => [...l, ...turn.lines.map((line) => ({ speaker: 'partner' as const, line }))]);
    if (turn.ended) {
      setCurrent(turn);
      setReport(c.end());
      void sayAll(turn.lines);
    } else beginTurn(tutor, turn);
  }
  /** Hang up: the end report (counts nothing, saves nothing). */
  function finish(): ChatReport | undefined {
    const c = eng.current;
    if (!c) return undefined;
    hush();
    setCurrent(undefined);
    setHelp(undefined);
    const r = c.end();
    setReport(r);
    return r;
  }
  /** Any key or word starts the wait for help again (not the steps already shown). */
  function touch() {
    if (tutor && helpState.current) helpState.current = tutor.touchHelp(helpState.current, s.clock);
  }
  function restart() {
    eng.current = null;
    model.current = null;
    hush();
    setStarted(false);
    setLog([]);
    setCurrent(undefined);
    setHelp(undefined);
    setReport(undefined);
    void choose();
  }

  const lines = current?.lines ?? [];
  /** her voice can be heard for this turn (a clip or a device voice, and the platform did not refuse to play) */
  const sound = !soundFailed && (lines.length ? lines.some((l) => playable(l)) : voices.length > 0 && !!s.tts);
  return {
    tutor,
    ready: !!tutor,
    source,
    offer,
    choose,
    started,
    log,
    current,
    lines,
    help,
    speaking,
    pending,
    report,
    sound,
    soundFailed,
    level,
    setListening,
    start,
    send,
    stuck,
    newTopic,
    finish,
    touch,
    restart,
    hush,
    replay: () => void sayAll(lines),
    topics: () => eng.current?.topicsSeen() ?? [],
    persona,
    tl,
    sl,
  };
}
