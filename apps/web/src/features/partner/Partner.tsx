// ADR-0093 / UI_SPEC §3.8a: the built-in partner. One partner line at a time, sound first (the text sits behind a
// subtitles switch while a clip plays; with no sound the text is shown), a text box and the existing speak box for the
// reply. NOTHING is suggested when a turn starts. Help comes in steps only when you are stuck (about 10 seconds without
// input or a reply the partner did not understand; or the small "I'm stuck" button, one step at a time): 1) the partner says
// it again, 2) the first word or two of a possible reply, 3) only then a whole line; a line said after step 3 counts as
// helped. No grade, no score, no review evidence and no mastery: this is practice (golden rule 6). All text is a course or
// authored line; the engine invents none. The step function is core's `HelpSteps`, reusable by the coming spoken call.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Dialogue, DialogueReport, DialogueRunner, IntentMatcher, LineDiff, Reply, TutorText, askHelp, helpStep, missHelp, shownHelp, startHelp, touchHelp } from '@lw/core/tutor';
import type { HelpState, HelpStep } from '@lw/core/tutor';
import { AccentBar } from '../../ui/components/AccentBar';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { supportLangFor } from '../ai/context';
import { TapText } from '../session/TapText';
import { SpeakBox } from '../speech/lazy';
import { PartnerAvatar, lookFor } from './PartnerAvatar';
import { useTPartner, type TPartner } from './useTPartner';
import './partner.css';

// the engine module, loaded on the first talk (a type only: nothing of it is in the screen chunk)
type Engine = { DialogueRunner: typeof DialogueRunner; IntentMatcher: typeof IntentMatcher; startHelp: typeof startHelp; helpStep: typeof helpStep; shownHelp: typeof shownHelp; askHelp: typeof askHelp; touchHelp: typeof touchHelp; missHelp: typeof missHelp };

interface HelpView {
  step: HelpStep;
  say?: TutorText;
  starts?: string;
  model?: TutorText;
}
interface Confirm {
  form: string;
  diff: LineDiff;
}
interface Entry {
  speaker: 'partner' | 'learner';
  line: TutorText;
  helped?: boolean;
}

export function Partner({ dialogueId, lang }: { dialogueId: string; lang: string }) {
  const s = useServices();
  const nav = useNav();
  const tp = useTPartner();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [dialogue, setDialogue] = useState<Dialogue | null | undefined>();
  useEffect(() => {
    let live = true;
    void (async () => {
      const all = (await entry?.pack.dialogues?.load())?.dialogues ?? [];
      if (live) setDialogue(all.find((d) => d.id === dialogueId) ?? null);
    })().catch(() => live && setDialogue(null));
    return () => {
      live = false;
    };
  }, [entry, dialogueId]);
  const back = { label: tp('partner.title'), onClick: () => nav.go('/partner/situations') };
  if (!entry || dialogue === null) {
    return (
      <Screen title={tp('partner.title')} back={back}>
        <p>{tp('partner.notFound')}</p>
      </Screen>
    );
  }
  if (!dialogue) {
    return (
      <Screen title={tp('partner.title')} back={back}>
        <p role="status">{tp('partner.loading')}</p>
      </Screen>
    );
  }
  return <Talk key={dialogue.id} entry={entry} dialogue={dialogue} tp={tp} />;
}

function Talk({ entry, dialogue, tp }: { entry: PackEntry; dialogue: Dialogue; tp: TPartner }) {
  const s = useServices();
  const nav = useNav();
  const { lang: uiLang, t } = useI18n();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const tl = pack.input?.inputAttrs.lang ?? pack.manifest.bcp47;
  const sl = supportLangFor(pack, uiLang);
  const fb = pack.manifest.supportLanguages[0] ?? sl;
  const look = useMemo(() => lookFor(dialogue.id), [dialogue.id]);

  const [engine, setEngine] = useState<Engine | undefined>();
  const runner = useRef<DialogueRunner | null>(null);
  const helpState = useRef<HelpState | null>(null);
  const [started, setStarted] = useState(false);
  const [log, setLog] = useState<Entry[]>([]);
  const [current, setCurrent] = useState<TutorText | undefined>();
  const [draft, setDraft] = useState('');
  const [help, setHelp] = useState<HelpView | undefined>();
  const [confirm, setConfirm] = useState<Confirm | undefined>();
  const [subs, setSubs] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [clipsReady, setClipsReady] = useState(false);
  const [report, setReport] = useState<DialogueReport | undefined>();
  const [round, setRound] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    void Promise.all([import('@lw/core/tutor'), s.clips.prepare?.(lang)]).then(([m]) => {
      if (!live) return;
      setEngine(m);
      setClipsReady(true);
    });
    return () => {
      live = false;
    };
  }, [s, lang]);

  const playable = useCallback((t: TutorText | undefined) => !!t?.audio && clipsReady && s.clips.has(lang, t.audio.clipHash), [s, lang, clipsReady]);
  const say = useCallback(
    async (t: TutorText): Promise<void> => {
      if (!t.audio || !s.clips.has(lang, t.audio.clipHash)) return;
      setSpeaking(true);
      try {
        await s.clips.play(lang, t.audio.clipHash);
      } finally {
        setSpeaking(false);
      }
    },
    [s, lang],
  );

  /** a fresh turn: the clock for "stuck" starts when the partner has finished speaking */
  const beginTurn = useCallback(
    (e: Engine, line: TutorText) => {
      const st = e.startHelp(s.clock);
      helpState.current = line.audio ? { ...st, since: st.since + line.audio.durMs } : st;
      setHelp(undefined);
      setConfirm(undefined);
      setMeaning(false);
      setSubs(false);
      setCurrent(line);
      void say(line);
    },
    [s, say],
  );

  const start = useCallback(() => {
    if (!engine) return;
    const r = new engine.DialogueRunner(dialogue, new engine.IntentMatcher(pack.text));
    runner.current = r;
    setStarted(true);
    setReport(undefined);
    const first = r.node.partner;
    setLog([{ speaker: 'partner', line: first }]);
    beginTurn(engine, first);
  }, [engine, dialogue, pack, beginTurn]);

  const show = useCallback(
    (r: Reply) => {
      const e = engine;
      if (!e) return;
      if (r.kind === 'again') {
        setHelp({ step: 1, say: r.say });
        void say(r.say).then(() => (runner.current ? say(runner.current.node.partner) : undefined));
      } else if (r.kind === 'hint') setHelp({ step: 2, starts: r.starts });
      else if (r.kind === 'model') setHelp({ step: 3, model: r.model });
    },
    [engine, say],
  );

  // the timer: nothing appears until the learner has waited, then one step at a time (core HelpSteps)
  useEffect(() => {
    if (!engine || !started || report) return;
    const id = setInterval(() => {
      const r = runner.current;
      const st = helpState.current;
      if (!r || !st || r.ended) return;
      const step = engine.helpStep(st, s.clock);
      if (step > r.helpRung) {
        helpState.current = engine.shownHelp(st, step);
        show(r.help(step));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [engine, started, report, s, show]);

  function stuck() {
    const r = runner.current;
    const st = helpState.current;
    if (!engine || !r || !st || r.ended) return;
    const a = engine.askHelp(st, s.clock);
    helpState.current = a.state;
    show(r.help(a.step));
  }

  function after(r: Reply) {
    const run = runner.current;
    if (!engine || !run) return;
    if (r.kind === 'advance') {
      setDraft('');
      setLog((l) => {
        const t = run.transcript;
        const learner = t[t.length - 2];
        const partner = t[t.length - 1];
        return [...l, ...(learner?.line ? [{ speaker: 'learner' as const, line: learner.line, helped: !!learner.helped }] : learner ? [{ speaker: 'learner' as const, line: { text: learner.text, gloss: {} }, helped: !!learner.helped }] : []), ...(partner?.line ? [{ speaker: 'partner' as const, line: partner.line }] : [])];
      });
      if (r.ended) {
        setCurrent(undefined);
        setHelp(undefined);
        setReport(run.report());
        const last = run.transcript[run.transcript.length - 1]?.line;
        if (last) void say(last);
      } else beginTurn(engine, run.node.partner);
    } else if (r.kind === 'confirm') {
      setConfirm({ form: r.form, diff: r.diff });
    } else if (r.kind !== 'empty') {
      const st = helpState.current;
      if (st) helpState.current = engine.missHelp(st, s.clock);
      show(r);
    }
  }

  function send() {
    const run = runner.current;
    if (!run || !draft.trim()) return;
    setConfirm(undefined);
    after(run.submit(draft));
  }
  function yes() {
    const run = runner.current;
    if (run) after(run.confirm());
  }
  function skip() {
    const run = runner.current;
    if (run) after(run.skip());
  }
  function typing(v: string) {
    setDraft(v);
    if (engine && helpState.current) helpState.current = engine.touchHelp(helpState.current, s.clock);
  }
  function restart() {
    setStarted(false);
    setLog([]);
    setReport(undefined);
    setRound((n) => n + 1);
  }

  // the head turns a few degrees towards a touch (CSS variable; reduced motion switches the transition off)
  function turn(ev: React.PointerEvent) {
    const el = stage.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--turn', String(Math.max(-1, Math.min(1, ((ev.clientX - b.left) / b.width - 0.5) * 2))));
  }

  const title = dialogue.title.text;
  const sound = playable(current);
  const showText = !sound || subs;
  const gloss = (x: TutorText | undefined) => x?.gloss[sl] ?? x?.gloss[fb] ?? '';

  return (
    <Screen title={tp('partner.title')} back={{ label: tp('partner.title'), onClick: () => nav.go('/partner/situations') }}>
      <div className="partner-stage" ref={stage} onPointerMove={turn} onPointerLeave={() => stage.current?.style.setProperty('--turn', '0')}>
        <PartnerAvatar look={look} speaking={speaking} label={tp('partner.avatar')} />
        <p className="tl" lang={tl}>
          <strong>{title}</strong>
        </p>
      </div>

      {!started ? (
        <section className="card stack" data-testid="partner-intro" aria-label={title}>
          <p>{dialogue.situation[sl] ?? dialogue.situation[fb]}</p>
          <p className="small">{tp('partner.goal', { goal: dialogue.goal[sl] ?? dialogue.goal[fb] ?? '' })}</p>
          {dialogue.side && <p className="small muted">{tp('partner.side', { goal: dialogue.side[sl] ?? dialogue.side[fb] ?? '' })}</p>}
          <p className="muted small">{dialogue.level} · {t('common.unreviewed')}</p>
          <button type="button" className="btn btn-primary btn-study" data-testid="partner-start" disabled={!engine} onClick={start}>
            {engine ? tp('partner.start') : tp('partner.loading')}
          </button>
        </section>
      ) : (
        <>
          <ol className="partner-history" aria-label={title} data-testid="partner-history">
            {log.slice(0, report ? log.length : -1).map((e, k) => (
              <li key={k} data-speaker={e.speaker}>
                {e.speaker === 'partner' ? (
                  <TapText entry={entry} id={`${dialogue.id}.${k}`} text={e.line.text} gloss={e.line.gloss} />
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
            <section className="stack" data-testid="partner-turn" aria-live="polite">
              <div className="partner-bubble stack">
                {showText ? (
                  <TapText entry={entry} id={`${dialogue.id}.now`} text={current.text} gloss={current.gloss} />
                ) : (
                  <p className="muted" data-testid="partner-listen">
                    {tp('partner.listening')}
                  </p>
                )}
                {meaning && (
                  <p className="small" data-testid="partner-meaning">
                    {gloss(current)}
                  </p>
                )}
                <div className="partner-row">
                  {sound && (
                    <button type="button" className="btn" data-testid="partner-replay" onClick={() => void say(current)}>
                      {tp('partner.replay')}
                    </button>
                  )}
                  {sound && (
                    <button type="button" className="linkbtn" data-testid="partner-subs" aria-pressed={subs} onClick={() => setSubs((v) => !v)}>
                      {subs ? tp('partner.subs.hide') : tp('partner.subs.show')}
                    </button>
                  )}
                  <button type="button" className="linkbtn" data-testid="partner-mean" aria-pressed={meaning} onClick={() => setMeaning((v) => !v)}>
                    {meaning ? tp('partner.meaning.hide') : tp('partner.meaning')}
                  </button>
                </div>
              </div>

              {help && (
                <div className="partner-help stack" data-testid="partner-help" data-step={help.step}>
                  {help.step === 1 && help.say && (
                    <p className="tl" lang={tl}>
                      {help.say.text}
                    </p>
                  )}
                  {help.step === 2 && (
                    <p>
                      {tp('partner.help.start')} <span className="tl" lang={tl}>{help.starts} …</span>
                    </p>
                  )}
                  {help.step === 3 && help.model && (
                    <>
                      <p>{tp('partner.help.whole')}</p>
                      <p className="tl" lang={tl} data-testid="partner-model">
                        {help.model.text}
                      </p>
                      <p className="small muted">{gloss(help.model)}</p>
                      <p className="small muted">{tp('partner.help.assisted')}</p>
                    </>
                  )}
                </div>
              )}

              {confirm && (
                <div className="partner-help stack" data-testid="partner-confirm">
                  <p>{tp('partner.confirm.q')}</p>
                  <p className="tl" lang={tl}>
                    {confirm.form}
                  </p>
                  <div className="partner-row">
                    <button type="button" className="btn btn-primary" onClick={yes}>
                      {tp('partner.confirm.yes')}
                    </button>
                    <button type="button" className="btn" onClick={() => { setConfirm(undefined); input.current?.focus(); }}>
                      {tp('partner.confirm.no')}
                    </button>
                  </div>
                </div>
              )}

              <label className="stack">
                <span>{tp('partner.yourLine')}</span>
                <textarea
                  ref={input}
                  className="tl"
                  lang={tl}
                  rows={2}
                  data-testid="partner-input"
                  value={draft}
                  onChange={(e) => typing(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && draft.trim()) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </label>
              <AccentBar chars={pack.input?.accentBar} lang={tl} target={input} value={draft} onChange={typing} label="" />
              <SpeakBox mode="dictate" lang={tl} onText={(x) => { typing(x); input.current?.focus(); }} />
              <div className="partner-row">
                <button type="button" className="btn btn-primary btn-study" data-testid="partner-send" disabled={!draft.trim()} onClick={send}>
                  {tp('partner.send')}
                </button>
                {(help?.step ?? 0) < 3 ? (
                  <button type="button" className="btn" data-testid="partner-stuck" onClick={stuck}>
                    {tp('partner.stuck')}
                  </button>
                ) : (
                  <button type="button" className="btn" data-testid="partner-skip" onClick={skip}>
                    {tp('partner.skip')}
                  </button>
                )}
              </div>
            </section>
          )}

          {report && <Report key={round} report={report} dialogue={dialogue} sl={sl} fb={fb} tp={tp} onAgain={restart} onDone={() => nav.go('/partner/situations')} />}
        </>
      )}
    </Screen>
  );
}

function Report({ report, dialogue, sl, fb, tp, onAgain, onDone }: { report: DialogueReport; dialogue: Dialogue; sl: string; fb: string; tp: TPartner; onAgain(): void; onDone(): void }) {
  const { t } = useI18n();
  const goal = dialogue.goal[sl] ?? dialogue.goal[fb] ?? '';
  const side = dialogue.side?.[sl] ?? dialogue.side?.[fb];
  return (
    <section className="stack card" data-testid="partner-report" aria-live="polite">
      <h2>{tp('partner.end.title')}</h2>
      <p>{report.goalReached ? tp('partner.end.goal', { goal }) : tp('partner.end.close')}</p>
      {report.sideReached && side && <p>{tp('partner.end.side', { goal: side })}</p>}
      <p className="small">{tp('partner.end.said', { n: report.said.length })}</p>
      {report.helped > 0 && <p className="small">{tp('partner.end.helped', { n: report.helped })}</p>}
      {report.notes.length > 0 && (
        <>
          <h3>{tp('partner.end.notes')}</h3>
          <ul className="stack">
            {report.notes.map((n, k) => (
              <li key={k} className="small">
                {n.accents ? tp('partner.end.noteAccents', { suggestion: n.suggestion }) : tp('partner.end.note', { typed: n.typed, suggestion: n.suggestion })}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="muted small">{tp('partner.end.keep')}</p>
      <div className="partner-row">
        <button type="button" className="btn btn-primary btn-study" data-testid="partner-again" onClick={onAgain}>
          {tp('partner.end.again')}
        </button>
        <button type="button" className="btn" onClick={onDone}>
          {t('common.done')}
        </button>
      </div>
    </section>
  );
}
