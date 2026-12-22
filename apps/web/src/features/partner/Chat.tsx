// ADR-0098 / UI_SPEC §3.8b: "Chat freely" with the pack's story guide (Carmen, Margaux, Haruko). The view only draws and
// wires; the replies come from core's `ChatEngine` (prepared small talk, works at once for everyone, no key) or, when the
// learner already has one, `ChatModel` (a ready on-device model or their own cloud key with consent), which falls back to the
// prepared small talk whenever the model is missing, slow, offline or fails its output checks. Sound first, subtitles behind a
// switch, meaning and tap-a-word on demand, help in steps only when stuck (nothing is suggested up front), text or speech in.
// No grade, no score, no review evidence, no mastery; the chat is kept in memory only and is gone when the screen closes.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatEngine, ChatHelp, ChatModel, ChatReply, ChatReport, PackChat, PartnerTurn, TutorText, ThreadLibrary, openThreadLibrary, askHelp, helpStep, missHelp, shownHelp, startHelp, touchHelp } from '@lw/core/tutor';
import type { HelpState, HelpStep } from '@lw/core/tutor';
import type { LLM } from '@lw/core';
import { AccentBar } from '../../ui/components/AccentBar';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { OnDeviceGet } from '../ai/OnDeviceGet';
import { learnerContext, promptNames, supportLangFor } from '../ai/context';
import { TapText } from '../session/TapText';
import { SpeakBox } from '../speech/lazy';
import type { GuidePortrait as PortraitParts } from '@lw/core';
import { GuidePortrait } from '../../ui/components/journey/Parts';
import { useTPartner, type TPartner } from './useTPartner';
import './partner.css';

type Engine = { openThreadLibrary: typeof openThreadLibrary; ChatEngine: typeof ChatEngine; ChatModel: typeof ChatModel; startHelp: typeof startHelp; helpStep: typeof helpStep; shownHelp: typeof shownHelp; askHelp: typeof askHelp; touchHelp: typeof touchHelp; missHelp: typeof missHelp };
/** What writes the replies now: the prepared small talk, a model on the device, or the learner's own cloud key. */
type Source = 'prepared' | 'local' | 'cloud';
interface Entry {
  speaker: 'partner' | 'learner';
  line: TutorText;
  helped?: boolean;
  ai?: boolean;
  /** a danger line: its meaning in the app language is always shown */
  danger?: boolean;
}
interface HelpView {
  step: HelpStep;
  lines?: TutorText[];
  starts?: string;
  model?: TutorText;
}

export function Chat({ lang }: { lang: string }) {
  const s = useServices();
  const nav = useNav();
  const tp = useTPartner();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [data, setData] = useState<PackChat | null | undefined>();
  useEffect(() => {
    let live = true;
    void (async () => {
      const d = await entry?.pack.chat?.load();
      if (live) setData(d ?? null);
    })().catch(() => live && setData(null));
    return () => {
      live = false;
    };
  }, [entry]);
  const back = { label: tp('partner.title'), onClick: () => nav.go('/partner') };
  if (!entry || data === null) {
    return (
      <Screen title={tp('partner.chat.title')} back={back}>
        <p>{tp('partner.notFound')}</p>
      </Screen>
    );
  }
  if (!data) {
    return (
      <Screen title={tp('partner.chat.title')} back={back}>
        <p role="status">{tp('partner.loading')}</p>
      </Screen>
    );
  }
  return <ChatTalk entry={entry} data={data} tp={tp} />;
}

function ChatTalk({ entry, data, tp }: { entry: PackEntry; data: PackChat; tp: TPartner }) {
  const s = useServices();
  const nav = useNav();
  const { lang: uiLang, t } = useI18n();
  const { profile, langs } = useProfile();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const tl = pack.input?.inputAttrs.lang ?? pack.manifest.bcp47;
  const sl = supportLangFor(pack, uiLang);
  const fb = pack.manifest.supportLanguages[0] ?? sl;
  const persona = data.persona;
  // the guide's own portrait from the journey cards (the same drawing everywhere), for every guide
  const [portrait, setPortrait] = useState<PortraitParts | undefined>();
  useEffect(() => {
    let live = true;
    void pack.journey?.load().then(
      (j) => live && setPortrait(j.guide.portrait),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [pack]);
  const role = persona.role[sl] ?? persona.role[fb] ?? '';

  const [engine, setEngine] = useState<Engine | undefined>();
  const eng = useRef<ChatEngine | null>(null);
  const threads = useRef<ThreadLibrary | undefined>(undefined);
  const model = useRef<ChatModel | null>(null);
  const chain = useRef<readonly LLM[]>([]);
  const helpState = useRef<HelpState | null>(null);
  const [source, setSource] = useState<Source>('prepared');
  const [offer, setOffer] = useState(false);
  const [details, setDetails] = useState(false);
  const [started, setStarted] = useState(false);
  const [log, setLog] = useState<Entry[]>([]);
  const [current, setCurrent] = useState<PartnerTurn | undefined>();
  const [draft, setDraft] = useState('');
  const [help, setHelp] = useState<HelpView | undefined>();
  const [subs, setSubs] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [pending, setPending] = useState(false);
  const [clipsReady, setClipsReady] = useState(false);
  const [voice, setVoice] = useState(false);
  const [report, setReport] = useState<ChatReport | undefined>();
  const input = useRef<HTMLTextAreaElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    void Promise.all([import('@lw/core/tutor'), s.clips.prepare?.(lang), s.tts?.listVoices(tl).catch(() => [])]).then(async ([m, , voices]) => {
      // ADR-0102: the language's small thread index (our own site, memory only); without it the small talk goes on as before
      try {
        const src = await s.threads?.();
        threads.current = src ? await m.openThreadLibrary(src, lang) : undefined;
      } catch {
        threads.current = undefined;
      }
      if (!live) return;
      setEngine(m);
      setClipsReady(true);
      setVoice((voices?.length ?? 0) > 0);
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

  const playable = useCallback((x: TutorText | undefined) => !!x && ((!!x.audio && clipsReady && s.clips.has(lang, x.audio.clipHash)) || voice), [s, lang, clipsReady, voice]);
  const say = useCallback(
    async (x: TutorText): Promise<void> => {
      const clip = x.audio && s.clips.has(lang, x.audio.clipHash);
      if (!clip && !(voice && s.tts)) return;
      setSpeaking(true);
      try {
        if (clip && x.audio) await s.clips.play(lang, x.audio.clipHash);
        else await (await s.tts!.speak(x.text, { lang: tl })).done;
      } catch {
        /* no sound this time: the text is shown */
      } finally {
        setSpeaking(false);
      }
    },
    [s, lang, tl, voice],
  );
  const sayAll = useCallback(
    async (lines: readonly TutorText[]) => {
      for (const l of lines) await say(l);
    },
    [say],
  );

  const makeRunner = useCallback(
    (e: Engine, c: ChatEngine) => {
      if (!profile || !chain.current.length) return null;
      const ctx = learnerContext({ pack, profile, lang: langs.find((l) => l.lang === lang), uiLang, errors: [], now: s.clock.now().getTime() });
      const list = chain.current;
      return new e.ChatModel(c, { chain: () => list, names: promptNames(pack, sl), ctx, sleep: (ms) => new Promise((r) => setTimeout(r, ms)) }, { name: persona.name, role: persona.role.en ?? role });
    },
    [profile, langs, pack, lang, uiLang, sl, s, persona, role],
  );
  // a model that becomes ready during the chat (the download finished) joins at the next turn
  useEffect(() => {
    if (engine && eng.current && source !== 'prepared') model.current = makeRunner(engine, eng.current);
    if (source === 'prepared') model.current = null;
  }, [engine, source, makeRunner]);

  const beginTurn = useCallback(
    (e: Engine, turn: PartnerTurn) => {
      helpState.current = e.startHelp(s.clock);
      setHelp(undefined);
      setMeaning(false);
      setSubs(false);
      setCurrent(turn);
      void sayAll(turn.lines);
    },
    [s, sayAll],
  );

  const start = useCallback(() => {
    if (!engine) return;
    const c = new engine.ChatEngine(data, pack.text, s.rng.fork('chat'));
    if (threads.current) c.attachThreads(threads.current);
    eng.current = c;
    model.current = source === 'prepared' ? null : makeRunner(engine, c);
    setStarted(true);
    setReport(undefined);
    if (threads.current) void threads.current.loadMany(c.nearFiles());
    const first = c.turn;
    setLog(first.lines.map((line) => ({ speaker: 'partner' as const, line })));
    beginTurn(engine, first);
  }, [engine, data, pack, s, source, makeRunner, beginTurn]);

  // the timer: nothing appears until the learner has waited, then one step at a time (core HelpSteps)
  useEffect(() => {
    if (!engine || !started || report) return;
    const id = setInterval(() => {
      const c = eng.current;
      const st = helpState.current;
      if (!c || !st || c.ended || pending) return;
      const step = engine.helpStep(st, s.clock);
      if (step > c.helpRung) {
        helpState.current = engine.shownHelp(st, step);
        show(c.help(step));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [engine, started, report, s, pending]);

  function show(h: ChatHelp) {
    if (h.kind === 'again') {
      setHelp({ step: 1, lines: h.lines });
      void sayAll(h.lines);
    } else if (h.kind === 'hint') setHelp({ step: 2, starts: h.starts });
    else if (h.kind === 'model') setHelp({ step: 3, model: h.model });
  }
  function stuck() {
    const c = eng.current;
    const st = helpState.current;
    if (!engine || !c || !st || c.ended) return;
    const a = engine.askHelp(st, s.clock);
    helpState.current = a.state;
    show((model.current ?? c).help(a.step));
  }

  function take(text: string, r: ChatReply) {
    const c = eng.current;
    if (!engine || !c) return;
    if (r.kind !== 'said') return;
    const turn = r.turn;
    setDraft('');
    const helped = (help?.step ?? 0) >= 3;
    setLog((l) => [...l, { speaker: 'learner', line: { text: text.trim(), gloss: {} }, helped }, ...turn.lines.map((line) => ({ speaker: 'partner' as const, line, ai: turn.source === 'model', ...(turn.danger ? { danger: true } : {}) }))]);
    if (turn.ended) {
      setCurrent(turn);
      setHelp(undefined);
      setReport(c.end());
      void sayAll(turn.lines);
    } else {
      beginTurn(engine, turn);
      // a line the partner did not understand counts as a first sign of being stuck: step 1 comes at the next tick (core HelpSteps)
      if (turn.unclear && helpState.current) helpState.current = engine.missHelp(helpState.current, s.clock);
    }
  }

  async function send() {
    const c = eng.current;
    const text = draft.trim();
    if (!c || !text || pending) return;
    setPending(true);
    try {
      // the thread this line may start is fetched first (at most 2.5 s; offline or slow: the small talk answers as before)
      if (threads.current) await Promise.race([c.prepare(text), new Promise<void>((done) => setTimeout(done, 2500))]);
      const r = await (model.current ?? c).hear(text);
      take(text, r);
      const lib = threads.current;
      if (lib) void lib.loadMany(c.nearFiles());
    } finally {
      setPending(false);
    }
  }
  function newTopic() {
    const c = eng.current;
    if (!engine || !c || pending) return;
    const turn = c.changeTopic();
    if (threads.current) void threads.current.loadMany(c.nearFiles());
    setLog((l) => [...l, ...turn.lines.map((line) => ({ speaker: 'partner' as const, line }))]);
    if (turn.ended) {
      setCurrent(turn);
      setReport(c.end());
      void sayAll(turn.lines);
    } else beginTurn(engine, turn);
  }
  function finish() {
    const c = eng.current;
    if (!c) return;
    setCurrent(undefined);
    setHelp(undefined);
    setReport(c.end());
  }
  function typing(v: string) {
    setDraft(v);
    if (engine && helpState.current) helpState.current = engine.touchHelp(helpState.current, s.clock);
  }
  function restart() {
    eng.current = null;
    model.current = null;
    setStarted(false);
    setLog([]);
    setCurrent(undefined);
    setReport(undefined);
    void choose();
  }
  function turnHead(ev: React.PointerEvent) {
    const el = stage.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--turn', String(Math.max(-1, Math.min(1, ((ev.clientX - b.left) / b.width - 0.5) * 2))));
  }

  const lines = current?.lines ?? [];
  const sound = lines.some((l) => playable(l));
  const showText = !sound || subs;
  const gloss = (x: TutorText) => x.gloss[sl] ?? x.gloss[fb] ?? '';
  const mb = s.ai.onDeviceSizeMb();
  const engineLine = tp(source === 'prepared' ? 'partner.chat.engine.prepared' : source === 'local' ? 'partner.chat.engine.local' : 'partner.chat.engine.cloud');
  const detailsLine = tp(source === 'prepared' ? 'partner.chat.details.prepared' : source === 'local' ? 'partner.chat.details.local' : 'partner.chat.details.cloud', { name: persona.name });

  return (
    <Screen title={tp('partner.chat.title')} back={{ label: tp('partner.title'), onClick: () => nav.go('/partner') }}>
      <div className="partner-stage" ref={stage} data-guide={persona.id} onPointerMove={turnHead} onPointerLeave={() => stage.current?.style.setProperty('--turn', '0')}>
        <span className={speaking ? 'chat-portrait speaking' : 'chat-portrait'} data-testid="chat-portrait">{portrait && <GuidePortrait parts={portrait} size={96} />}</span>
        <p className="tl" lang={tl}>
          <strong data-testid="chat-persona">{persona.name}</strong>
        </p>
        <p className="small muted">{role}</p>
      </div>

      <section className="stack small" data-testid="chat-engine" data-source={source}>
        <p>
          {engineLine}{' '}
          <button type="button" className="linkbtn" data-testid="chat-details" aria-expanded={details} onClick={() => setDetails((v) => !v)}>
            {details ? tp('partner.chat.details.hide') : tp('partner.chat.details')}
          </button>
        </p>
        {details && <p data-testid="chat-details-body">{detailsLine}</p>}
        <p className="muted" data-testid="chat-help">{tp('partner.chat.help')}</p>
        {source === 'prepared' && offer && (
          <div className="stack" data-testid="chat-get">
            <p className="muted">{tp('partner.chat.get', { name: persona.name, size: mb ? tp('partner.chat.get.size', { mb }) : tp('partner.chat.get.unknown') })}</p>
            <OnDeviceGet onDone={() => void choose()} />
          </div>
        )}
        {source === 'prepared' && !offer && (
          <p className="muted" data-testid="chat-upgrade">
            {tp('partner.chat.upgrade')}{' '}
            <button type="button" className="linkbtn" onClick={() => nav.go('/settings/ai')}>
              {tp('partner.chat.upgrade.go')}
            </button>
          </p>
        )}
      </section>

      {!started ? (
        <section className="card stack" data-testid="chat-intro">
          <p>{tp('partner.chat.intro', { name: persona.name })}</p>
          <p className="muted small">{t('common.unreviewed')}</p>
          <button type="button" className="btn btn-primary btn-study" data-testid="chat-start" disabled={!engine} onClick={start}>
            {engine ? tp('partner.chat.start') : tp('partner.loading')}
          </button>
        </section>
      ) : (
        <>
          <ol className="partner-history" aria-label={tp('partner.chat.title')} data-testid="chat-history">
            {log.slice(0, report ? log.length : -lines.length || undefined).map((e, k) => (
              <li key={k} data-speaker={e.speaker}>
                {e.speaker === 'partner' ? (
                  <>
                    <TapText entry={entry} id={`chat.${k}`} text={e.line.text} gloss={e.line.gloss} />
                    {e.ai && <span className="badge small">{tp('partner.chat.ai')}</span>}
                    {e.danger && (
                      <p lang={sl} data-testid="chat-danger-gloss">
                        {gloss(e.line)}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="tl" lang={tl}>
                    {e.line.text}
                    {e.helped ? <span className="muted small"> ·</span> : null}
                  </p>
                )}
              </li>
            ))}
          </ol>

          {!report && current && (
            <section className="stack" data-testid="chat-turn" aria-live="polite">
              <div className="partner-bubble stack">
                {showText ? (
                  lines.map((l, k) => <TapText key={`${log.length}-${k}`} entry={entry} id={`chat.now.${k}`} text={l.text} gloss={l.gloss} />)
                ) : (
                  <p className="muted" data-testid="chat-listen">
                    {tp('partner.listening')}
                  </p>
                )}
                {current.danger &&
                  lines.map((l, k) => (
                    <p key={`d${k}`} lang={sl} data-testid="chat-danger-gloss">
                      {gloss(l)}
                    </p>
                  ))}
                {current.source === 'model' && (
                  <p className="small">
                    <span className="badge" data-testid="chat-ai-label">
                      {tp('partner.chat.ai')}
                    </span>
                  </p>
                )}
                {meaning &&
                  lines.map((l, k) => (
                    <p key={k} className="small" data-testid="chat-meaning">
                      {gloss(l) || tp('partner.chat.noGloss')}
                    </p>
                  ))}
                {current.fallback && source !== 'prepared' && (
                  <p className="small muted" data-testid="chat-fellback">
                    {tp('partner.chat.fellBack')}
                  </p>
                )}
                <div className="partner-row">
                  {sound && (
                    <button type="button" className="btn" data-testid="chat-replay" onClick={() => void sayAll(lines)}>
                      {tp('partner.replay')}
                    </button>
                  )}
                  {sound && (
                    <button type="button" className="linkbtn" data-testid="chat-subs" aria-pressed={subs} onClick={() => setSubs((v) => !v)}>
                      {subs ? tp('partner.subs.hide') : tp('partner.subs.show')}
                    </button>
                  )}
                  <button type="button" className="linkbtn" data-testid="chat-mean" aria-pressed={meaning} onClick={() => setMeaning((v) => !v)}>
                    {meaning ? tp('partner.meaning.hide') : tp('partner.meaning')}
                  </button>
                </div>
              </div>

              {help && (
                <div className="partner-help stack" data-testid="chat-help" data-step={help.step}>
                  {help.step === 1 && help.lines?.map((l, k) => (
                    <p key={k} className="tl" lang={tl}>
                      {l.text}
                    </p>
                  ))}
                  {help.step === 2 && (
                    <p>
                      {tp('partner.help.start')} <span className="tl" lang={tl}>{help.starts} …</span>
                    </p>
                  )}
                  {help.step === 3 && help.model && (
                    <>
                      <p>{tp('partner.help.whole')}</p>
                      <p className="tl" lang={tl} data-testid="chat-model">
                        {help.model.text}
                      </p>
                      <p className="small muted">{gloss(help.model)}</p>
                      <p className="small muted">{tp('partner.help.assisted')}</p>
                    </>
                  )}
                </div>
              )}

              <label className="stack">
                <span>{tp('partner.yourLine')}</span>
                <textarea
                  ref={input}
                  className="tl"
                  lang={tl}
                  rows={2}
                  data-testid="chat-input"
                  value={draft}
                  onChange={(e) => typing(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && draft.trim()) {
                      e.preventDefault();
                      void send();
                    }
                  }}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </label>
              <AccentBar chars={pack.input?.accentBar} lang={tl} target={input} value={draft} onChange={typing} label="" />
              <SpeakBox mode="dictate" lang={tl} onText={(x) => { typing(x); input.current?.focus(); }} />
              {pending && (
                <p className="muted small" role="status" data-testid="chat-thinking">
                  {tp('partner.chat.thinking', { name: persona.name })}
                </p>
              )}
              <div className="partner-row">
                <button type="button" className="btn btn-primary btn-study" data-testid="chat-send" disabled={!draft.trim() || pending} onClick={() => void send()}>
                  {tp('partner.send')}
                </button>
                {(help?.step ?? 0) < 3 && (
                  <button type="button" className="btn" data-testid="chat-stuck" onClick={stuck}>
                    {tp('partner.stuck')}
                  </button>
                )}
                <button type="button" className="btn" data-testid="chat-new-topic" disabled={pending} onClick={newTopic}>
                  {tp('partner.chat.newTopic')}
                </button>
                <button type="button" className="btn" data-testid="chat-finish" onClick={finish}>
                  {tp('partner.chat.finish')}
                </button>
              </div>
            </section>
          )}

          {report && <ChatReportView report={report} entry={entry} tl={tl} tp={tp} onAgain={restart} onDone={() => nav.go('/partner')} />}
        </>
      )}
    </Screen>
  );
}

function ChatReportView({ report, entry, tl, tp, onAgain, onDone }: { report: ChatReport; entry: PackEntry; tl: string; tp: TPartner; onAgain(): void; onDone(): void }) {
  const { t } = useI18n();
  return (
    <section className="stack card" data-testid="chat-report" aria-live="polite">
      <h2>{tp('partner.chat.end.title')}</h2>
      <p className="small">{tp('partner.chat.end.said', { n: report.said })}</p>
      {report.helped > 0 && <p className="small">{tp('partner.chat.end.helped', { n: report.helped })}</p>}
      <h3>{tp('partner.chat.end.read')}</h3>
      <ol className="partner-history" data-testid="chat-transcript">
        {report.transcript.map((e, k) => (
          <li key={k} data-speaker={e.speaker}>
            {e.speaker === 'partner' ? (
              <TapText entry={entry} id={`chat.end.${k}`} text={e.line.text} gloss={e.line.gloss} />
            ) : (
              <p className="tl" lang={tl}>
                {e.line.text}
                {e.helped ? <span className="muted small"> ·</span> : null}
              </p>
            )}
          </li>
        ))}
      </ol>
      <p className="muted small">{tp('partner.chat.end.private')}</p>
      <div className="partner-row">
        <button type="button" className="btn btn-primary btn-study" data-testid="chat-again" onClick={onAgain}>
          {tp('partner.chat.end.again')}
        </button>
        <button type="button" className="btn" onClick={onDone}>
          {t('common.done')}
        </button>
      </div>
    </section>
  );
}
