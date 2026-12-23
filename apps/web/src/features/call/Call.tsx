// ADR-0104 / UI_SPEC §3.8c: the call. The learner calls their story guide (the pack's persona: Carmen, Margaux, Haruko) and talks, like a video
// call with an illustrated person: the portrait edge to edge at the top, her name and the call time, almost no text; below it Speak, Type,
// Subtitles and Hang up. Free talk (core's ChatEngine, or a model when the learner has one) is the default; the prepared situations are one
// quiet row away before the call. Help only when the learner cannot go on, one step at a time (core HelpSteps, ADR-0093). Subtitles are off at
// first (a tap shows what she said, a second tap its meaning) and come on by themselves when there is no sound. "Type" is the text version with
// the message list. No grade, no score, no evidence, no mastery (ADR-0093/0098, golden rule 6); nothing is saved.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CALL } from '@lw/core';
import type { GuidePortrait as PortraitParts, PackPortrait } from '@lw/core';
import type { CallEnd, PackChat } from '@lw/core/tutor';
import { AccentBar } from '../../ui/components/AccentBar';
import { Icon } from '../../ui/components/Icon';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { OnDeviceGet } from '../ai/OnDeviceGet';
import { TapText } from '../session/TapText';
import { SpeakBox, useSpeechRoute } from '../speech/SpeakBox';
import { useTPartner, type TPartner } from '../partner/useTPartner';
import { Portrait } from './Portrait';
import { Phrased } from './phrases';
import { useChatTalk, type Entry } from './useChatTalk';
import './call.css';

const HONEST_KEY = 'call.honest';

export function Call({ lang }: { lang?: string }) {
  const s = useServices();
  const nav = useNav();
  const tp = useTPartner();
  const { currentLang } = useProfile();
  const use = lang || currentLang;
  const entry = s.packs.find((p) => p.pack.manifest.lang === use);
  const [data, setData] = useState<PackChat | null | undefined>();
  const [kit, setKit] = useState<PackPortrait | null | undefined>();
  const [parts, setParts] = useState<PortraitParts | undefined>();
  const [gname, setGname] = useState<string | undefined>();
  const { lang: uiLang } = useI18n();
  useEffect(() => {
    let live = true;
    setData(undefined);
    void (async () => (await entry?.pack.chat?.load()) ?? null)().then(
      (d) => live && setData(d),
      () => live && setData(null),
    );
    // the pictures' names and face boxes (a few hundred bytes); the pictures themselves are fetched when the portrait draws
    void (async () => (await entry?.pack.portrait?.load()) ?? null)().then(
      (k) => live && setKit(k),
      () => live && setKit(null),
    );
    void entry?.pack.journey?.load().then(
      (j) => {
        if (!live) return;
        setParts(j.guide.portrait);
        setGname(j.guide.name.gloss[uiLang] ?? j.guide.name.text); // the name as the learner reads it in the app language (as on Practice)
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [entry, uiLang]);
  if (!entry || data === null) {
    return (
      <main className="call-screen call-plain" data-testid="call-screen" data-phase="none">
        <button type="button" className="btn call-back" onClick={() => nav.go('/practice')}>
          <Icon name="back" /> {tp('call.back')}
        </button>
        <p>{tp('partner.notFound')}</p>
        <button type="button" className="call-row" data-testid="call-situations" onClick={() => nav.go('/partner/situations')}>
          {tp('call.situations')}
        </button>
      </main>
    );
  }
  if (!data || kit === undefined) {
    return (
      <main className="call-screen call-plain" data-testid="call-screen" data-phase="loading">
        <p role="status">{tp('partner.loading')}</p>
      </main>
    );
  }
  return <CallView key={entry.pack.manifest.lang} entry={entry} data={data} kit={kit ?? undefined} parts={parts} gname={gname} tp={tp} />;
}

type Mode = 'call' | 'type';

function CallView({ entry, data, kit, parts, gname, tp }: { entry: PackEntry; data: PackChat; kit: PackPortrait | undefined; parts: PortraitParts | undefined; gname: string | undefined; tp: TPartner }) {
  const s = useServices();
  const nav = useNav();
  const { t } = useI18n();
  const talk = useChatTalk(entry, data, kit);
  const { tutor, persona, tl, sl, current, lines, help, report } = talk;
  const pack = entry.pack;
  const fb = pack.manifest.supportLanguages[0] ?? sl;
  const lang = pack.manifest.lang;
  const role = persona.role[sl] ?? persona.role[fb] ?? '';
  const phase = report ? 'after' : talk.started ? 'call' : 'pre';
  const [mode, setMode] = useState<Mode>('call');
  const [subsWanted, setSubsWanted] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const [details, setDetails] = useState(false);
  const [draft, setDraft] = useState('');
  const [heard, setHeard] = useState<{ text: string; editing: boolean } | null>(null);
  const [said, setSaid] = useState('');
  const [noSpeech, setNoSpeech] = useState(false);
  const [sec, setSec] = useState(0);
  const [nod, setNod] = useState(0);
  const [hidden, setHidden] = useState(() => s.page?.hidden() ?? false);
  const [honest] = useState(() => s.page?.readPref(HONEST_KEY) !== '1');
  const [read, setRead] = useState(false);
  const [end, setEnd] = useState<CallEnd | undefined>();
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const { route } = useSpeechRoute(tl);
  const canRecognise = route?.kind === 'recognise';

  // appearance: night grade and a still portrait under reduced motion (read from the appearance port, never from the page)
  const look = useCallback(() => {
    const r = s.appearance.resolve(s.appearance.readPrefs());
    return { night: r.mode === 'dark', still: r.motion === 'reduced' };
  }, [s]);
  const [appearance, setAppearance] = useState(look);
  useEffect(() => s.appearance.subscribe(() => setAppearance(look())), [s, look]);
  // the page goes to the background: everything pauses (voice, clock, drawing, wait for help); the microphone lets go through its own screen
  useEffect(() => s.page?.subscribe((h) => setHidden(h)), [s]);
  useEffect(() => {
    if (hidden) talk.hush();
  }, [hidden]);
  // leaving releases the voice, the microphone (SpeakBox) and the drawing (Portrait)
  useEffect(() => talk.hush, []);
  useEffect(() => {
    if (phase !== 'call' || hidden) return;
    const id = setInterval(() => setSec((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [phase, hidden]);

  const danger = !!current?.danger;
  const subs = tutor ? tutor.callSubtitles({ sound: talk.sound, wanted: subsWanted, danger }) : { text: true, auto: true };
  const gloss = (x: { gloss: Record<string, string> }) => x.gloss[sl] ?? x.gloss[fb] ?? '';
  const native = persona.name; // on the picture, as the pack writes it
  const name = gname || native; // in the app's sentences, in the app language ("Call Haruko")
  const label = tp('call.portrait', { name, role });
  const kitUrls = useMemo(() => {
    if (!kit) return undefined;
    const u = (f: string | undefined) => (f ? (s.page?.assetUrl(`portraits/${lang}/${f}`) ?? `./portraits/${lang}/${f}`) : undefined);
    return { base: u(kit.files.base)!, depth: u(kit.files.depth)!, ...(kit.files.mouth1 ? { mouth1: u(kit.files.mouth1)! } : {}), ...(kit.files.mouth2 ? { mouth2: u(kit.files.mouth2)! } : {}), ...(kit.files.blink ? { blink: u(kit.files.blink)! } : {}) };
  }, [kit, s, lang]);

  // a new turn: the meaning closes, what was understood last time goes away
  useEffect(() => {
    setMeaning(false);
  }, [current]);
  // a spoken line: shown for a moment with a tap to correct it (a recognition error must not look like a learner error), then sent
  useEffect(() => {
    if (!heard || heard.editing) return;
    const id = setTimeout(() => {
      const text = heard.text;
      setHeard(null);
      void send(text);
    }, CALL.sendAfterMs);
    return () => clearTimeout(id);
  }, [heard]);
  useEffect(() => {
    if (mode === 'type' && phase === 'call') input.current?.focus({ preventScroll: true });
  }, [mode, phase]);
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [talk.log.length, mode]);

  async function send(text: string) {
    const ok = await talk.send(text);
    if (ok) {
      setSaid(text.trim());
      setDraft('');
      setNod((n) => n + 1);
    }
  }
  function begin() {
    s.savePref(HONEST_KEY, '1');
    setSec(0);
    setMode('call');
    setSaid('');
    setHeard(null);
    talk.start();
  }
  function hangUp() {
    setHeard(null);
    const r = talk.finish();
    if (r && tutor) setEnd(tutor.callEnd(r, talk.topics()));
  }
  function again() {
    setEnd(undefined);
    setRead(false);
    setSubsWanted(false);
    setMode('call');
    setSaid('');
    setHeard(null);
    setSec(0);
    talk.hush();
    talk.start(); // straight into the next call: a new engine, a new first line
  }
  function typing(v: string) {
    setDraft(v);
    talk.touch();
  }
  function onHeard(text: string) {
    talk.touch();
    setHeard({ text, editing: false });
  }

  const title = (id: string) => {
    const x = data.topics.find((k) => k.id === id);
    return x?.title[sl] ?? x?.title[fb] ?? x?.title.en ?? '';
  };

  const showAi = current?.source === 'model';
  const portraitEl = (head: boolean) => (
    <Portrait kit={kit} urls={kitUrls} fallback={parts} label={label} speaking={talk.speaking && !hidden} level={talk.level} nod={nod} still={appearance.still} night={appearance.night} paused={hidden} head={head} />
  );
  const portrait = portraitEl(false);
  const whoChip = (
    <div className="call-who-wrap">
      <h1 className="call-chip call-who" lang={tl} data-testid="chat-persona">
        {native}
      </h1>
      {name !== native && (
        <span className="call-gloss" data-testid="call-gloss">
          {name}
        </span>
      )}
    </div>
  );
  const header = (
    <div className="call-head">
      {phase === 'pre' || phase === 'after' ? (
        <button type="button" className="call-chip call-iconbtn" aria-label={tp('call.back')} data-testid="call-back" onClick={() => nav.go('/practice')}>
          <Icon name="back" />
        </button>
      ) : null}
      {whoChip}
      {phase === 'call' && (
        <span className="call-chip call-time" role="timer" aria-label={tp('call.time')} data-testid="call-time">
          {tutor ? tutor.callClock(sec) : '0:00'}
        </span>
      )}
    </div>
  );

  if (phase === 'pre') {
    return (
      <main className="call-screen" data-testid="call-screen" data-phase="pre" data-guide={persona.id}>
        <div className="call-top">
          {portrait}
          {header}
        </div>
        <div className="call-body">
          <p className="call-role">{role}</p>
          {honest && (
            <p className="call-honest" data-testid="call-honest">
              {tp('call.honest', { name })}
            </p>
          )}
          <button type="button" className="btn btn-primary btn-wide call-gold" data-testid="call-start" disabled={!talk.ready} onClick={begin}>
            {talk.ready ? tp('call.open', { name }) : tp('call.connecting', { name })}
          </button>
          <button type="button" className="call-row" data-testid="call-situations" onClick={() => nav.go('/partner/situations')}>
            <span>{tp('call.situations')}</span>
            <Icon name="chevron" />
          </button>
          <section className="call-engine" data-testid="chat-engine" data-source={talk.source}>
            <button type="button" className="call-row call-row-quiet" data-testid="chat-details" aria-expanded={details} onClick={() => setDetails((v) => !v)}>
              <span>{tp('call.engine', { name })}</span>
              <Icon name={details ? 'down' : 'chevron'} />
            </button>
            {details && (
              <div className="stack small" data-testid="chat-details-body">
                <p>{tp(talk.source === 'prepared' ? 'partner.chat.engine.prepared' : talk.source === 'local' ? 'partner.chat.engine.local' : 'partner.chat.engine.cloud')}</p>
                <p>{tp(talk.source === 'prepared' ? 'partner.chat.details.prepared' : talk.source === 'local' ? 'partner.chat.details.local' : 'partner.chat.details.cloud', { name })}</p>
                {talk.source === 'prepared' && talk.offer && (
                  <div className="stack" data-testid="chat-get">
                    <p className="muted">{tp('partner.chat.get', { name, size: s.ai.onDeviceSizeMb() ? tp('partner.chat.get.size', { mb: s.ai.onDeviceSizeMb()! }) : tp('partner.chat.get.unknown') })}</p>
                    <OnDeviceGet onDone={() => void talk.choose()} />
                  </div>
                )}
                {talk.source === 'prepared' && !talk.offer && (
                  <p className="muted" data-testid="chat-upgrade">
                    {tp('partner.chat.upgrade')}{' '}
                    <button type="button" className="linkbtn" onClick={() => nav.go('/settings/ai')}>
                      {tp('partner.chat.upgrade.go')}
                    </button>
                  </p>
                )}
                <p className="muted">{t('common.unreviewed')}</p>
              </div>
            )}
          </section>
          {/* ADR-0105: always there, not only the first time: a guide is no help in an emergency, a person is */}
          <p className="muted small call-emergency" data-testid="call-emergency">
            {tp('partner.chat.help')}
          </p>
        </div>
      </main>
    );
  }

  if (phase === 'after') {
    return (
      <main className="call-screen call-after" data-testid="call-screen" data-phase="after" data-guide={persona.id}>
        <div className="call-bar">
          <button type="button" className="call-chip call-iconbtn" aria-label={tp('call.back')} data-testid="call-back" onClick={() => nav.go('/practice')}>
            <Icon name="back" />
          </button>
          {portraitEl(true)}
          {whoChip}
        </div>
        <div className="call-body" data-testid="call-end" aria-live="polite">
          <h2 className="call-end-title">{tp('call.end.title')}</h2>
          {end && end.topics.length > 0 && (
            <p data-testid="call-end-about">
              {tp('call.end.about', {
                topics: end.topics
                  .map(title)
                  .filter(Boolean)
                  .slice(0, 3)
                  .join(', '),
              })}
            </p>
          )}
          {end && end.keep.length > 0 && (
            <section className="stack" data-testid="call-keep" aria-label={tp('call.end.keep')}>
              <h3 className="call-keep-title">{tp('call.end.keep')}</h3>
              <ul className="call-keep">
                {end.keep.map((l, k) => (
                  <li key={k}>
                    <TapText entry={entry} id={`call.keep.${k}`} text={l.text} gloss={l.gloss} />
                    <span className="small muted" lang={sl}>
                      {gloss(l)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="call-quiet">{tp('call.end.private')}</p>
          <button type="button" className="btn btn-primary btn-wide call-gold" data-testid="chat-again" onClick={again}>
            {tp('call.end.again', { name })}
          </button>
          <button type="button" className="call-row call-row-quiet" data-testid="call-read" aria-expanded={read} onClick={() => setRead((v) => !v)}>
            <span>{tp('call.end.read')}</span>
            <Icon name={read ? 'down' : 'chevron'} />
          </button>
          {read && (
            <ol className="call-list call-list-end" data-testid="chat-transcript">
              {report!.transcript.map((e, k) => (
                <li key={k} data-speaker={e.speaker}>
                  {e.speaker === 'partner' ? (
                    <TapText entry={entry} id={`call.end.${k}`} text={e.line.text} gloss={e.line.gloss} />
                  ) : (
                    <p className="tl" lang={tl}>
                      {e.line.text}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
          <button type="button" className="call-row call-row-quiet" data-testid="call-done" onClick={() => nav.go('/practice')}>
            <span>{tp('call.end.done')}</span>
          </button>
        </div>
      </main>
    );
  }

  // ---- the call ----
  const helpBlock = help && (
    <div className="call-help" data-testid="chat-help" data-step={help.step}>
      {help.step === 1 && <p className="small muted">{tp('partner.help.again')}</p>}
      {help.step === 2 && (
        <p>
          <span className="small muted">{tp('partner.help.start')}</span>{' '}
          <span className="tl" lang={tl}>
            {help.starts} …
          </span>
        </p>
      )}
      {help.step === 3 && help.model && (
        <>
          <p className="small muted">{tp('partner.help.whole')}</p>
          <p className="tl" lang={tl} data-testid="chat-model">
            {help.model.text}
          </p>
          <p className="small muted" lang={sl}>
            {gloss(help.model)}
          </p>
          <p className="small muted">{tp('partner.help.assisted')}</p>
        </>
      )}
    </div>
  );
  const stuckBtn = (help?.step ?? 0) < 3 && (
    <button type="button" className="linkbtn call-stuck" data-testid="chat-stuck" onClick={talk.stuck}>
      {tp('partner.stuck')}
    </button>
  );
  const dangerBlock = danger && (
    <div className="call-danger" data-testid="call-danger">
      {lines.map((l, k) => (
        <div key={k}>
          {l.lang ? (
            <p lang={l.lang}>{l.text}</p>
          ) : (
            <p className="tl" lang={tl}>
              <Phrased text={pack.text.typography.display(l.text)} lang={tl} />
            </p>
          )}
          <p lang={sl} data-testid="chat-danger-gloss">
            {gloss(l)}
          </p>
        </div>
      ))}
    </div>
  );

  if (mode === 'type') {
    // the text version: a small round head, the talk so far, then her last line (always whole, with its meaning on a tap) right above the input
    const past = talk.log.slice(0, Math.max(0, talk.log.length - (talk.log.length && talk.log[talk.log.length - 1]!.speaker === 'partner' ? lines.length : 0)));
    return (
      <main className="call-screen call-typing" data-testid="call-screen" data-phase="call" data-mode="type" data-guide={persona.id}>
        <div className="call-bar">
          {portraitEl(true)}
          {whoChip}
          <span className="call-chip call-time" role="timer" aria-label={tp('call.time')} data-testid="call-time">
            {tutor ? tutor.callClock(sec) : '0:00'}
          </span>
        </div>
        <div className="call-scroll">
          <ol ref={list} className="call-list" aria-label={tp('call.messages')} data-testid="chat-history">
            {past.map((e, k) => (
              <LogLine key={k} e={e} k={k} entry={entry} tl={tl} sl={sl} fb={fb} tp={tp} />
            ))}
          </ol>
        </div>
        <div className="call-last" data-testid="chat-last" aria-live="polite">
          {lines.map((l, k) => (
            <div key={k}>
              {l.lang ? <p lang={l.lang}>{l.text}</p> : <TapText entry={entry} id={`call.last.${k}`} text={l.text} gloss={l.gloss} />}
              {(danger || meaning) && (
                <p className="small call-meaning" lang={sl} data-testid={danger ? 'chat-danger-gloss' : 'chat-meaning'}>
                  {gloss(l) || tp('partner.chat.noGloss')}
                </p>
              )}
            </div>
          ))}
          {showAi && (
            <span className="badge small" data-testid="chat-ai-label">
              {tp('partner.chat.ai')}
            </span>
          )}
        </div>
        <section className="call-controls" data-testid="chat-turn">
          {!danger && helpBlock}
          {current?.fallback && talk.source !== 'prepared' && (
            <p className="small muted" data-testid="chat-fellback">
              {tp('partner.chat.fellBack')}
            </p>
          )}
          <label className="stack">
            <span className="sr-only">{tp('partner.yourLine')}</span>
            <textarea
              ref={input}
              className="tl call-input"
              lang={tl}
              rows={1}
              data-testid="chat-input"
              placeholder={tp('partner.yourLine')}
              value={draft}
              onChange={(e) => typing(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && draft.trim()) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>
          <div className="call-accents">
            <AccentBar chars={pack.input?.accentBar} lang={tl} target={input} value={draft} onChange={typing} label="" />
          </div>
          {talk.pending && (
            <p className="muted small" role="status" data-testid="chat-thinking">
              {tp('partner.chat.thinking', { name })}
            </p>
          )}
          <button type="button" className={danger ? 'btn btn-wide' : 'btn btn-primary btn-wide call-gold'} data-testid="chat-send" disabled={!draft.trim() || talk.pending} onClick={() => void send(draft)}>
            {tp('call.send')}
          </button>
          <div className="call-tri">
            <button type="button" className="btn" data-testid="call-voice" onClick={() => setMode('call')}>
              {tp('call.voice')}
            </button>
            <button type="button" className="btn" data-testid="chat-mean" aria-pressed={meaning} onClick={() => setMeaning((v) => !v)}>
              {tp('partner.meaning')}
            </button>
            <button type="button" className="btn" data-testid="call-hangup" onClick={hangUp}>
              {tp('call.hangup')}
            </button>
          </div>
          <div className="call-quietrow">
            {stuckBtn}
            <button type="button" className="linkbtn" data-testid="chat-new-topic" disabled={talk.pending} onClick={talk.newTopic}>
              {tp('partner.chat.newTopic')}
            </button>
          </div>
        </section>
      </main>
    );
  }

  const bubbleLines = lines.map((l) => pack.text.typography.display(l.text));
  return (
    <main className="call-screen" data-testid="call-screen" data-phase="call" data-mode="call" data-guide={persona.id} data-speaking={talk.speaking ? 'true' : 'false'}>
      <div className="call-top">
        {portrait}
        {header}
      </div>
      <div className="call-body">
        <div className="call-subs" role="status" aria-live="polite" data-testid="call-subs-region">
          {subs.auto && talk.started && (
            <p className="call-quiet" data-testid="call-note-nosound">
              {tp('call.noSound')}
            </p>
          )}
          {dangerBlock}
          {subs.text && !danger && lines.length > 0 && (
            <button type="button" className="call-bubble" data-testid="call-bubble" aria-describedby="call-bubble-hint" onClick={() => setMeaning((v) => !v)}>
              {lines.map((_l, k) => (
                <span key={k} className="tl call-line" lang={tl}>
                  <Phrased text={bubbleLines[k]!} lang={tl} />
                </span>
              ))}
              {meaning &&
                lines.map((l, k) => (
                  <span key={`m${k}`} className="call-meaning" data-testid="chat-meaning" lang={sl}>
                    {gloss(l) || tp('partner.chat.noGloss')}
                  </span>
                ))}
            </button>
          )}
          {subs.text && !danger && lines.length > 0 && (
            <span id="call-bubble-hint" className="sr-only">
              {tp('call.said', { name })}. {tp('call.tapMeaning')}
            </span>
          )}
          {showAi && (
            <span className="badge" data-testid="chat-ai-label">
              {tp('partner.chat.ai')}
            </span>
          )}
          {current?.fallback && talk.source !== 'prepared' && (
            <p className="small muted" data-testid="chat-fellback">
              {tp('partner.chat.fellBack')}
            </p>
          )}
        </div>
        <div className="call-me" data-testid="call-me" aria-live="polite">
          {heard ? (
            heard.editing ? (
              <form
                className="call-fix"
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = heard.text;
                  setHeard(null);
                  void send(text);
                }}
              >
                <label className="sr-only" htmlFor="call-fix-input">
                  {tp('call.fixLabel')}
                </label>
                <input id="call-fix-input" type="text" className="tl" lang={tl} data-testid="call-fix-input" value={heard.text} autoFocus onChange={(e) => (talk.touch(), setHeard({ text: e.target.value, editing: true }))} />
                <button type="submit" className="btn btn-primary" data-testid="call-fix-send" disabled={!heard.text.trim()}>
                  {tp('call.send')}
                </button>
              </form>
            ) : (
              <button type="button" className="call-heard" data-testid="call-heard" aria-label={`${tp('call.heard')}: ${heard.text}. ${tp('call.fix')}`} onClick={() => setHeard({ ...heard, editing: true })}>
                <span className="call-quiet">{tp('call.heard')}</span>
                <span className="tl" lang={tl}>
                  {heard.text}
                </span>
                <span className="call-quiet">{tp('call.fix')}</span>
              </button>
            )
          ) : said && !danger ? (
            <p className="call-said" data-testid="call-said">
              <span className="tl" lang={tl}>
                {said}
              </span>
            </p>
          ) : null}
          {talk.pending && (
            <p className="call-quiet" role="status" data-testid="chat-thinking">
              {tp('partner.chat.thinking', { name })}
            </p>
          )}
          {noSpeech && (
            <p className="call-quiet" data-testid="call-nospeech">
              {tp('call.noSpeech')}{' '}
              <button type="button" className="linkbtn" onClick={() => nav.go('/settings/ai')}>
                {tp('call.noSpeech.setup')}
              </button>
            </p>
          )}
          {!danger && helpBlock}
        </div>
        <div className="call-speak" data-testid="call-speak" data-quiet={danger ? 'true' : 'false'}>
          {canRecognise ? (
            <SpeakBox
              mode="dictate"
              compact
              lang={tl}
              onText={(x) => onHeard(x)}
              onPhase={(p) => {
                talk.setListening(p === 'listening' || p === 'working');
                if (p === 'listening') {
                  talk.hush();
                  setHeard(null);
                  setNoSpeech(false);
                }
              }}
            />
          ) : (
            <button
              type="button"
              className={danger ? 'btn btn-wide' : 'btn btn-primary btn-wide call-gold'}
              data-testid="call-speak-fallback"
              disabled={!route}
              onClick={() => {
                // never a dead button: no speech recognition here → the typed version, with one calm line why
                setNoSpeech(true);
                setMode('type');
              }}
            >
              <Icon name="mic" /> {tp('call.speak')}
            </button>
          )}
        </div>
        <div className="call-tri">
          <button type="button" className="btn" data-testid="call-type" onClick={() => setMode('type')}>
            {tp('call.type')}
          </button>
          <button type="button" className="btn" data-testid="chat-subs" aria-pressed={subs.text} disabled={subs.auto || danger} onClick={() => setSubsWanted((v) => !v)}>
            {tp('call.subs')}
          </button>
          <button type="button" className="btn" data-testid="call-hangup" onClick={hangUp}>
            {tp('call.hangup')}
          </button>
        </div>
        <div className="call-quietrow">
          {stuckBtn}
          <button type="button" className="linkbtn" data-testid="chat-new-topic" disabled={talk.pending} onClick={talk.newTopic}>
            {tp('partner.chat.newTopic')}
          </button>
        </div>
      </div>
    </main>
  );
}

function LogLine({ e, k, entry, tl, sl, fb, tp }: { e: Entry; k: number; entry: PackEntry; tl: string; sl: string; fb: string; tp: TPartner }) {
  const g = e.line.gloss[sl] ?? e.line.gloss[fb] ?? '';
  return (
    <li data-speaker={e.speaker}>
      {e.speaker === 'partner' ? (
        <>
          <TapText entry={entry} id={`call.${k}`} text={e.line.text} gloss={e.line.gloss} />
          {e.ai && <span className="badge small">{tp('partner.chat.ai')}</span>}
          {e.danger && (
            <p className="small" lang={sl} data-testid="chat-danger-gloss">
              {g || tp('partner.chat.noGloss')}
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
  );
}
