// ADR-0096 Revise (`#/revise/:lang`, UI_SPEC §3.19a): a quick round of five typed recalls over everything met, weakest
// first, no set-up screen. After an answer the card turns over (CSS 3D, none with reduced motion), says the sentence (its
// recording) and
// "From memory" or "It comes back soon"; five dots fill; a missed item returns once, in another sentence. The round ends
// with what happened, one real fact, "5 more" and a quiet "Stop here". The answers are the normal reviews of the other
// drills (SeedRunner.submit) but never mastery-eligible. No streak, no loss, no counts of what is owed (UI_SPEC §11).
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { fromMemory, helpLangs, reviseFact, taskCueFor } from '@lw/core';
import type { LevelReviseRound, PackTaskCues, ReviseAnswerResult, ReviseResult, ReviseRound, SessionStep } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { safeFrom } from '../../state/from';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { AidSentence } from '../session/AidSentence';
import { RecallCard, Sentence } from '../session/RecallCard';
import { RescueSheet, LeechSheet } from '../session/RescueSheet';
import { AnswerLines, TypedLine } from '../session/Verdict';
import { isContentUnavailable } from '@lw/core';
import { NeedsInternet } from '../../ui/components/NeedsInternet';
import { LevelChoices, LevelSheet } from './LevelSheet';
import { usePackLevels } from './levels';
import { useTRevise } from './useTRevise';
import './revise.css';

/** ADR-0101/0107: a drag on an empty part of the card tilts it on the stack (CSS applies it only with motion allowed;
 * nothing is read or written). Controls and text are left alone, so taps and text selection work as ever. */
const NO_TILT = 'input,button,a,textarea,select,label,p,h2,.tl,.card-head,.pieces-line,.pieces-bank,.rv-sentence,.sheet-panel';
const TILT_VARS = ['--rx', '--ry', '--px', '--py'];
const tilt = {
  onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!(e.target as HTMLElement).closest(NO_TILT)) e.currentTarget.setAttribute('data-tilt', '1');
  },
  onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.buttons !== 1 || !e.currentTarget.hasAttribute('data-tilt')) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    const v = [`${(-y * 3).toFixed(1)}deg`, `${(x * 5).toFixed(1)}deg`, `${(-x * 2).toFixed(1)}px`, `${(-y * 1.5).toFixed(1)}px`];
    TILT_VARS.forEach((name, k) => e.currentTarget.style.setProperty(name, v[k]!));
  },
  onPointerUp: untilt,
  onPointerLeave: untilt,
  onPointerCancel: untilt,
};
function untilt(e: PointerEvent<HTMLDivElement>) {
  const el = e.currentTarget;
  el.removeAttribute('data-tilt');
  TILT_VARS.forEach((name) => el.style.removeProperty(name));
}

/** Revise is a screen session at home (its pieces and its sounds follow that context). */
const CONTEXT = 'home' as const;
const enc = encodeURIComponent;

function Frame({ embedded, children }: { embedded: boolean; children: ReactNode }) {
  return embedded ? (
    <section className="rv rv-embed poster-page" data-testid="revise">
      {children}
    </section>
  ) : (
    <main className="lesson rv" data-testid="revise">
      {children}
    </main>
  );
}

type Phase = 'ask' | 'turn' | 'back' | 'end';
/** A round of one level (ADR-0108) also says how much of it is learned. */
type AnyRound = ReviseRound & Partial<Pick<LevelReviseRound, 'level' | 'total' | 'learned'>>;
interface Shown {
  step: SessionStep;
  result: ReviseAnswerResult;
  fromMemory: boolean;
  typed: string;
}

/** The answered sentence: the gap is filled and marked (as `Sentence reveal` does). */
function revealed({ blank, ...task }: SessionStep['task']): SessionStep['task'] {
  return blank ? { ...task, highlight: blank } : task;
}

/** `embedded` (ADR-0101): the Practice tab's own deck: the same round and answers, drawn inside the tab (no full-screen
 * frame, no close button, no keyboard on arrival, nothing written before an answer). */
export function Revise({ lang, from, embedded = false, dotsSlot, level: wantedLevel, onLevel }: { lang: string; from?: string; embedded?: boolean; /** ADR-0101: the element on the tab's title line that carries the five dots (without it the dots sit above the card) */ dotsSlot?: HTMLElement | null; /** ADR-0108: one level of the pack (an unknown one means all levels) */ level?: string; /** the learner picked a level on an empty state */ onLevel?(level: string | null): void }) {
  const s = useServices();
  const { t } = useI18n();
  const tr = useTRevise();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const pl = langs.find((l) => l.lang === lang);
  const levels = usePackLevels(entry);
  /** the level of this round: null = all levels; undefined while the pack's levels load */
  const level = wantedLevel === undefined ? null : levels === undefined ? undefined : (levels?.find((l) => l.label === wantedLevel)?.label ?? null);
  const [picking, setPicking] = useState(false);
  const [round, setRound] = useState<AnyRound | null>();
  const [needsNet, setNeedsNet] = useState(0); // ADR-0097: a round needs sentences that are not on the device and there is no connection; >0 = retry counter
  const [queue, setQueue] = useState<SessionStep[]>([]);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('ask');
  const [shown, setShown] = useState<Shown>();
  const [firsts, setFirsts] = useState<(ReviseResult | undefined)[]>([]);
  const [all, setAll] = useState<ReviseResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [hints, setHints] = useState(0);
  const [cues, setCues] = useState<PackTaskCues>();
  const [explicit, setExplicit] = useState(false);
  const [voice, setVoice] = useState(false);
  const [sheet, setSheet] = useState<'rescue' | 'leech'>();
  const [upNext, setUpNext] = useState<AnyRound | null>();
  const [retry, setRetry] = useState(0);
  const shownAt = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const retried = useRef(new Set<string>());
  const back = safeFrom(from, '/practice');
  const tl = entry?.pack.manifest.bcp47 ?? '';

  /** Builds a round (steps with their word pieces); `null` when nothing is met or nothing is worth revising. */
  const build = async (): Promise<AnyRound | null> => {
    if (!profile || !entry || level === undefined) return null;
    const support = helpLangs(profile);
    const args = { profileId: profile.id, lang, supportLangs: support, ...(entry.pack.manifest.grammarFormLang ? { grammarFormLang: entry.pack.manifest.grammarFormLang } : {}) };
    const r: AnyRound = level === null ? await s.drill.reviseRound(args) : await s.drill.levelReviseRound({ ...args, levels: levels!, label: level });
    if (r.steps.length) await s.runner.offerPieces({ pack: entry.pack, profileId: profile.id, supportLangs: support, steps: r.steps, kind: 'review', context: CONTEXT });
    return r;
  };
  const begin = (r: AnyRound) => {
    setRound(r);
    setQueue(r.steps);
    setI(0);
    setPhase('ask');
    setShown(undefined);
    setFirsts(r.steps.map(() => undefined));
    setAll([]);
    setHints(0);
    setSheet(undefined);
    setUpNext(undefined);
    retried.current = new Set();
    shownAt.current = s.clock.now().getTime();
  };
  useEffect(() => {
    if (!profile || !entry || level === undefined) return;
    let live = true;
    void build().then(
      (r) => live && (r && r.steps.length ? begin(r) : setRound(r ? { ...r, steps: [] } : null)),
      (e) => live && (isContentUnavailable(e) ? setNeedsNet(1) : setRound(null)),
    );
    return () => {
      live = false;
    };
  }, [s, profile?.id, entry, lang, level, retry]);
  useEffect(() => {
    void entry?.pack.cues?.load().then(setCues, () => undefined);
    if (profile) void s.runner.explicitConfidence(profile.id, langs.filter((l) => l.role === 'study').map((l) => l.lang)).then(setExplicit);
  }, [entry, s, profile, langs]);
  useEffect(() => {
    let live = true;
    void (s.tts?.listVoices(tl) ?? Promise.resolve([])).then((v) => live && setVoice(v.length > 0), () => undefined);
    return () => {
      live = false;
    };
  }, [s, tl]);
  const handle = useRef<{ stop(): void } | undefined>();
  const clipOf = (x: SessionStep['task']) => (x.clipHash && s.clips.has(lang, x.clipHash) ? x.clipHash : undefined);
  const hush = () => {
    handle.current?.stop();
    s.clips.stop();
  };
  // the course recording of the sentence; the device voice only where there is none
  const say = (x: SessionStep['task']) => {
    hush();
    const clip = clipOf(x);
    if (clip) return void s.clips.play(lang, clip);
    const text = x.text;
    void s.tts?.speak(text, { lang: tl }).then((h) => (handle.current = h), () => undefined);
  };
  useEffect(() => () => s.clips.stop(), [s]);
  // the card has turned: the sentence is said once (a voice, when the device has one)
  const turned = phase === 'back' ? shown?.step.task.contextId : undefined;
  useEffect(() => {
    if (turned && shown && (voice || clipOf(shown.step.task))) say(shown.step.task);
  }, [turned, voice]);
  // the turn takes ~0.2 s; if its animation never reports (hidden tab, reduced motion), do not wait for it
  useEffect(() => {
    if (phase !== 'turn') return;
    const id = setTimeout(() => setPhase('back'), 380);
    return () => clearTimeout(id);
  }, [phase]);

  // a card starts at its top: the verdict is the first thing seen, also after the page was scrolled to reach "Check"
  useEffect(() => {
    if (all.length || i > 0 || phase === 'back') stage.current?.scrollIntoView?.({ block: 'start' });
  }, [phase === 'back', i]);

  if (!entry || !profile || !pl) return null;
  if (needsNet && round === undefined) {
    const net = <NeedsInternet onRetry={() => (setNeedsNet(0), setRetry((n) => n + 1))} />;
    if (embedded)
      return (
        <div className="rv rv-embed poster-card" data-testid="revise">
          {net}
        </div>
      );
    return (
      <main className="lesson rv" data-testid="revise">
        {net}
        <button type="button" className="linkbtn rv-stop" onClick={() => nav.go(back)} data-testid="revise-stop">
          {tr('revise.stop')}
        </button>
      </main>
    );
  }
  // the deck's own quiet placeholder, never an empty page
  if (round === undefined)
    return embedded ? (
      <div className="rv rv-embed rv-wait poster-card" aria-hidden="true" />
    ) : (
      <main className="lesson rv" data-testid="revise">
        <div className="rv-wait rv-wait--full card" aria-hidden="true" />
      </main>
    );
  const pack = entry.pack;
  const choose = (l: string | null) => onLevel?.(l);
  const sheetEl = picking && levels ? <LevelSheet lang={lang} levels={levels} value={level ?? null} onPick={choose} onClose={() => setPicking(false)} /> : null;
  const stopLink = !embedded && (
    <button type="button" className="linkbtn rv-stop" onClick={() => leave()} data-testid="revise-stop">
      {tr('revise.stop')}
    </button>
  );
  const leave = () => {
    hush();
    s.sfx.cancel();
    nav.go(back);
  };
  const gold = embedded ? 'poster-gold' : 'btn btn-primary btn-wide';
  const nextLesson = () => nav.go(`/session/new?lang=${enc(lang)}&minutes=5&context=home`);
  const n = round?.steps.length ?? 0;
  const done = firsts.filter((f) => f !== undefined).length;
  // the round's own ⓘ (what it is, that it never counts towards mastery) sits on the screens without a card of their own
  const dotsEl =
    n > 0 ? (
      <div className="rv-dots" role="progressbar" aria-label={tr('revise.progress', { n: done, total: n })} aria-valuemin={0} aria-valuemax={n} aria-valuenow={done} data-testid="revise-dots">
        {firsts.map((f, k) => (
          <span key={k} className="rv-dot" data-fill={f ? (f.fromMemory ? 'ok' : 'soon') : 'empty'} />
        ))}
      </div>
    ) : null;
  const top = (info: boolean) =>
    embedded && dotsSlot ? (
      dotsEl && createPortal(dotsEl, dotsSlot)
    ) : (
    <div className={embedded ? 'rv-top' : 'lesson-top'}>
      {!embedded && (
        <button type="button" className="iconbtn" aria-label={t('common.close')} onClick={leave} data-testid="revise-close">
          <Icon name="close" />
        </button>
      )}
      {!embedded && <h1 className="rv-title">{level ? tr('revise.level', { level }) : tr('revise.title')}</h1>}
      {dotsEl}
      {info && !embedded && (
        <InfoButton about={tr('revise.title')} testId="revise-info">
          <p>{tr('revise.lead')}</p>
        </InfoButton>
      )}
    </div>
    );

  if (!round || !round.steps.length)
    return (
      <Frame embedded={embedded}>
        {top(true)}
        <section className="lesson-body stack rv-end" data-testid="revise-nothing">
          {level ? (
            <>
              <p className="rv-score">{tr('revise.nothingLevel', { level })}</p>
              <LevelChoices lang={lang} levels={levels!} value={level} onPick={choose} />
            </>
          ) : (
            <>
              <p className="rv-score">{tr(round && round.met > 0 ? 'revise.nothing' : 'revise.noneMet')}</p>
              <button type="button" className={gold} onClick={nextLesson} data-testid="revise-lesson">
                {tr('revise.nextLesson')}
              </button>
              {levels && onLevel && (
                <button type="button" className="linkbtn rv-stop" onClick={() => setPicking(true)} data-testid="revise-pick-level">
                  {tr('revise.pickLevel')}
                </button>
              )}
            </>
          )}
          {stopLink}
        </section>
        {sheetEl}
      </Frame>
    );

  const step = queue[i];
  const support = helpLangs(profile);

  async function submit(answer: string, confidence: 'sure' | 'unsure', format?: 'typed' | 'pieces') {
    if (!step || !round || busy) return;
    setBusy(true);
    try {
      const f = format ?? 'typed';
      const r = await s.drill.reviseAnswer({ step, pack, profileId: profile!.id, sessionId: round.sessionId, profile: pl!.profile, response: answer, confidence, rtMs: s.clock.now().getTime() - shownAt.current, hintsUsed: hints, mode: pl!.accentStrictness, context: CONTEXT, neverEligible: true, ...(f === 'pieces' ? { format: 'pieces' as const } : {}) });
      const fm = fromMemory({ correct: r.check.correct, hintsUsed: hints, format: f, confidence });
      // a unit no lesson has taught has no card values: it fills its dot but gives no fact
      const res: ReviseResult = { unitId: step.task.unitId, fromMemory: r.known ? r.known === 'yes' : fm, ...(r.event.retrievabilityAtReview !== undefined ? { rBefore: r.event.retrievabilityAtReview } : {}), stabilityBefore: r.cardBefore?.stability ?? 0, stabilityAfter: r.cardAfter?.stability ?? 0 };
      if (r.cardBefore && r.cardAfter) setAll((a) => [...a, res]);
      const slot = round.steps.findIndex((x) => x.task.unitId === step.task.unitId);
      if (!step.reask && slot >= 0) setFirsts((fs) => fs.map((x, k) => (k === slot ? res : x)));
      // a miss returns once later in the round, in another sentence (the miss itself is already written: normal review)
      const key = `${step.task.unitId}|${step.task.facet}`;
      if (!r.check.correct && !step.reask && !retried.current.has(key)) {
        retried.current.add(key);
        const retry = await s.drill.reviseRetry({ profileId: profile!.id, lang, supportLangs: support, unitId: step.task.unitId, facet: step.task.facet, contextId: step.task.contextId, ...(step.unmet ? { unmet: true } : {}) });
        if (retry) {
          await s.runner.offerPieces({ pack, profileId: profile!.id, supportLangs: support, steps: [retry], kind: 'reask', context: CONTEXT });
          setQueue((q) => [...q.slice(0, Math.min(i + 3, q.length)), retry, ...q.slice(Math.min(i + 3, q.length))]);
        }
      }
      if (r.rescue) setSheet(r.rescue === 'offer' ? 'rescue' : 'leech');
      setShown({ step, result: r, fromMemory: fm, typed: r.event.response?.text ?? '' });
      setPhase('turn');
    } finally {
      setBusy(false);
    }
  }
  const next = () => {
    hush();
    setSheet(undefined);
    setHints(0);
    setShown(undefined);
    shownAt.current = s.clock.now().getTime();
    if (i + 1 < queue.length) {
      setI(i + 1);
      setPhase('ask');
      return;
    }
    setPhase('end');
    // the next round is built now, so "5 more" starts at once — and an empty one says so instead of drilling strong items
    void build().then(setUpNext, () => setUpNext(null));
  };

  if (phase === 'end') {
    const total = firsts.length;
    const good = firsts.filter((f) => f?.fromMemory).length;
    // a word says more than a grammar name ("noun gender and plural"): grammar is named only when no word qualifies
    const isWord = (id: string) => !!round.labels[id] && !round.labels[id]!.headlineLang && !round.labels[id]!.notation;
    const fact = reviseFact(all.filter((x) => isWord(x.unitId))) ?? reviseFact(all);
    const intro = fact ? round.labels[fact.unitId] : undefined;
    // a long pattern name reads badly in a sentence: its short meaning (app language) is used instead
    const useMeaning = !!intro && intro.headline.length > 28 && !!intro.meaning && intro.meaning.length < intro.headline.length;
    const label = intro ? (useMeaning ? { headline: intro.meaning!, headlineLang: intro.meaningLang } : { headline: intro.headline, headlineLang: intro.headlineLang }) : undefined;
    const [fa = '', fb = ''] = fact && label ? tr(fact.holdsDays === 1 ? 'revise.factOne' : 'revise.factMany', { word: '\u0001', pct: fact.beforePct, days: fact.holdsDays }).split('\u0001') : [];
    const more = upNext?.steps.length ?? 0;
    // the Library's own count, as fresh as the next round's (built right now)
    const counted = upNext === undefined ? undefined : (upNext ?? round);
    const levelLine =
      level && counted?.total ? (
        <div className="rv-level" data-testid="revise-level-line">
          <p>{tr('revise.levelLine', { level, n: counted.learned ?? 0, total: counted.total })}</p>
          <span className="poster-meter" aria-hidden="true">
            <i style={{ width: `${Math.round((100 * (counted.learned ?? 0)) / counted.total)}%` }} />
          </span>
        </div>
      ) : null;
    return (
      <Frame embedded={embedded}>
        {top(true)}
        <section className="lesson-body stack rv-end" data-testid="revise-done">
          <h2 className="rv-score" data-testid="revise-score">
            {tr('revise.result', { n: good, total })}
          </h2>
          {fact && label && (
            <p className="rv-fact" data-testid="revise-fact">
              {fa}
              <strong lang={label.headlineLang ?? tl}>{label.headlineLang ? label.headline : pack.text.typography.display(label.headline)}</strong>
              {fb}
            </p>
          )}
          {levelLine}
          {upNext === undefined ? null : more > 0 ? (
            <button type="button" className={gold} autoFocus={!embedded} onClick={() => upNext && begin(upNext)} data-testid="revise-more">
              {tr('revise.more', { n: more })}
            </button>
          ) : (
            <>
              <p className="muted" data-testid="revise-nothing-left">
                {level ? tr('revise.nothingLevel', { level }) : tr('revise.nothing')}
              </p>
              {level ? (
                <LevelChoices lang={lang} levels={levels!} value={level} onPick={choose} />
              ) : (
                <button type="button" className={gold} autoFocus={!embedded} onClick={nextLesson} data-testid="revise-lesson">
                  {tr('revise.nextLesson')}
                </button>
              )}
            </>
          )}
          {stopLink}
        </section>
      </Frame>
    );
  }

  const task = step!.task;
  const cue = taskCueFor({ unitId: task.unitId, cues, langs: support, answer: task.checkWith === 'pack' ? task.expected[0] : undefined });
  const answerLang = task.checkWith === 'pack' ? pack.manifest.bcp47 : task.cueLang;
  const ok = shown?.result.check.correct === true;
  // a unit no lesson has taught (ADR-0108) has its own three words; a second showing of one is practice only
  const known = shown?.result.known;
  const good = known ? known === 'yes' : shown?.fromMemory === true;
  const chip = known === 'yes' ? 'revise.youKnow' : known === 'almost' ? 'revise.almost' : known === 'no' || (shown?.step.unmet && !good) ? 'revise.missed' : good ? 'revise.fromMemory' : ok ? 'revise.rightSoon' : 'revise.comesBack';
  // ADR-0107: the cards still to come lie under the top one (three at most; none under the last)
  const under = Math.max(0, Math.min(3, queue.length - 1 - i));
  return (
    <Frame embedded={embedded}>
      {top(false)}
      <div ref={stage} className="lesson-body stack rv-stage rv-deck" data-phase={phase} data-depth="3d" data-testid="revise-stage" {...tilt}>
        {phase !== 'back' && (
          <RecallCard
            key={`${i}:${task.contextId}`}
            aidsFrom={entry}
            pack={pack}
            task={task}
            explicit={explicit}
            onSubmit={(a, c, f) => void submit(a, c, f)}
            onDontKnow={() => void submit('', 'unsure')}
            disabled={busy || phase === 'turn'}
            cue={cue}
            onHint={() => setHints((h) => h + 1)}
            testId="revise-card"
            reask={!!step!.reask}
            noAutoFocus={embedded && i === 0}
            {...(step!.reask ? { tag: <span className="badge" data-tone="quiet">{tr('revise.once')}</span> } : {})}
            {...(step!.pieces ? { pieces: step!.pieces } : {})}
          />
        )}
        {phase !== 'ask' && shown && (
          <div className="rv-back card stack" data-testid="revise-back" data-ok={good ? '1' : '0'}>
            <p className="rv-chip" data-tone={good ? 'ok' : 'soon'} role="status">
              <Icon name={good ? 'check' : 'sparkle'} size={20} />
              {tr(chip)}
            </p>
            <div className="rv-sentence">
              {/* the answer is given now: the whole sentence with reading aids, under the learner's mode */}
              {pack.readingAids ? <AidSentence entry={entry} task={revealed(task)} plain={<Sentence pack={pack} task={task} reveal />} /> : <Sentence pack={pack} task={task} reveal />}
            </div>
            {!good && (
              <>
                {!ok || shown.typed ? <TypedLine typed={shown.typed} check={shown.result.check} expected={shown.result.expected} /> : null}
                <AnswerLines expected={task.expected} lang={answerLang} />
              </>
            )}
            {task.cue && (
              <p className="muted" lang={task.cueLang}>
                {task.cue}
              </p>
            )}
            {(voice || clipOf(task)) && (
              <button type="button" className="linkbtn" onClick={() => say(task)} data-testid="revise-hear">
                {tr('revise.hear')}
              </button>
            )}
            {sheet === 'rescue' && <RescueSheet pack={pack} unitId={task.unitId} support={support} onSave={(ty, tx, so) => void s.runner.saveHook({ pack, profileId: profile.id, unitId: task.unitId, facet: task.facet, type: ty, text: tx, source: so, supportLangs: support }).then(() => setSheet(undefined))} onDecline={(never) => (void s.runner.declineRescue({ lang, profileId: profile.id, unitId: task.unitId, facet: task.facet, never }), setSheet(undefined))} />}
            {sheet === 'leech' && <LeechSheet onChoose={(choice) => (void s.runner.leechChoice({ pack, profileId: profile.id, unitId: task.unitId, facet: task.facet, choice, sessionId: round.sessionId }), setSheet(undefined))} />}
          </div>
        )}
        {Array.from({ length: under }, (_, k) => (
          <span key={`under${k}`} className="rv-under" data-k={k + 1} aria-hidden="true" />
        ))}
        {/* the card just answered leaves the top of the stack (decoration only: it never takes a tap) */}
        {i > 0 && phase === 'ask' && <span key={`gone${i}`} className="rv-gone" aria-hidden="true" />}
      </div>
      {phase === 'back' && (
        <div className={embedded ? 'rv-dock rv-dock--embed' : 'rv-dock'}>
          <button type="button" className={gold} autoFocus={!embedded} onClick={next} data-testid="revise-next">
            {t('session.next')}
          </button>
        </div>
      )}
    </Frame>
  );
}

