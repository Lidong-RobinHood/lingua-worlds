// ADR-0072 (owner 10 Dec 2026): listening exercises in lessons. "Pick the meaning": hear a sentence of a unit the
// learner has met, choose its meaning among two near misses (pack data `listen.meaning`). "Answer a question": hear a
// scene, then answer one question — three options, a short typed answer, or question and options in the target
// language (pack data `listen.scenes`). The text stays hidden until the answer is checked. A meaning answer is weak
// evidence on the unit (quiz rule: Hard / Again at weight 0.5, never mastery-eligible); a scene question is practice
// only (scenes are not units, so it writes nothing).
import { ONRAMP } from '../config/defaults';
import { typoMatch, normaliseGloss } from '../engine/answerCheck';
import type { Profile } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow } from '../model/rows';
import type { Clock, Rng } from '../ports/platform';
import { evaluate } from '../scheduler/EvidenceService';
import { snap, type SchedulerService } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';

import type { ListenAudio, ListenContext, ListenQuestion, ListenTask, PackListen } from '../model/listen';
export type { ListenAudio, ListenContext, ListenQuestion, ListenTask, PackListen } from '../model/listen';

/** One listening exercise for a lesson, or undefined when the pack has none that fits (audio, app language, met unit). */
export function pickListening(i: {
  content: PackListen;
  contexts: ReadonlyMap<string, ListenContext>;
  scenes: readonly { id: string; text: string; audio?: ListenAudio }[];
  metUnits: ReadonlySet<string>;
  /** scenes already heard in this lesson (the opener) */
  avoidSceneIds: readonly string[];
  /** the app language (ADR-0059) */
  lang: string;
  /** the pack's BCP-47 tag for target-language questions */
  tlLang?: string;
  /** ADR-0072 addendum: the opener already asks a scene question, so the lesson item tries "pick the meaning" first */
  prefer?: 'meaning' | 'question';
  /** ADR-0088 addendum (owner 18 Dec 2026): the beginner on-ramp — short sentences, short options, options only */
  onRamp?: { tokens: (text: string) => number; maxTokens: number };
  rng: Rng;
}): ListenTask | undefined {
  const ramp = i.onRamp;
  // on the on-ramp an item "fits" with a sentence of ≤ maxTokens and options of ≤ ONRAMP.optionChars characters; fitting
  // items first, then the shortest options, then the shortest sentence (a random order breaks ties, so the draw stays
  // seeded). Off the on-ramp: a random pick, as before.
  const rank = <T>(x: T, text: (x: T) => string, options: (x: T) => readonly string[]) => {
    const n = ramp!.tokens(text(x));
    const w = Math.max(0, ...options(x).map((o) => o.length));
    return { fit: n <= ramp!.maxTokens && w <= ONRAMP.optionChars ? 0 : 1, w, n };
  };
  type Ranked<T> = { x: T; k: number; fit: number; w: number; n: number };
  const order = <T>(a: Ranked<T>, b: Ranked<T>) => a.fit - b.fit || a.w - b.w || a.n - b.n || a.k - b.k;
  const easiest = <T>(pool: readonly T[], text: (x: T) => string, options: (x: T) => readonly string[]): Ranked<T> | undefined => {
    const mixed = shuffle(pool, i.rng);
    if (!ramp) return mixed.length ? { x: mixed[0]!, k: 0, fit: 0, w: 0, n: 0 } : undefined;
    return mixed.map((x, k) => ({ x, k, ...rank(x, text, options) })).sort(order)[0];
  };
  const meaning = (): ListenTask | undefined => {
    const pool = i.content.meaning.filter((m) => {
      const c = i.contexts.get(m.contextId);
      return i.metUnits.has(m.unitId) && c?.audio && c.gloss[i.lang] && m.wrong.length >= 2 && m.wrong.every((w) => w[i.lang]);
    });
    const m = easiest(pool, (x) => i.contexts.get(x.contextId)!.text, (x) => [i.contexts.get(x.contextId)!.gloss[i.lang]!, ...x.wrong.slice(0, 2).map((w) => w[i.lang]!)])?.x;
    if (!m) return undefined;
    const c = i.contexts.get(m.contextId)!;
    const right = c.gloss[i.lang]!;
    const options = shuffle([right, ...m.wrong.slice(0, 2).map((w) => w[i.lang]!)], i.rng);
    return { kind: 'meaning', id: `listen.${m.contextId}`, unitId: m.unitId, contextId: m.contextId, text: c.text, gloss: right, audio: c.audio!, options, answer: options.indexOf(right), lang: i.lang };
  };
  const question = (): ListenTask | undefined => {
    const heard = new Map(i.scenes.filter((s) => s.audio && !i.avoidSceneIds.includes(s.id)).map((s) => [s.id, s]));
    // on the on-ramp only options asked in the app language (never typed, never a target-language question)
    const pool = i.content.scenes.filter((s) => heard.has(s.sceneId)).flatMap((s) => s.questions.map((q, k) => ({ s, q, k })).filter(({ q }) => fits(q, i.lang) && (!ramp || q.format === 'choice')));
    const pick = easiest(pool, (x) => heard.get(x.s.sceneId)!.text, (x) => (x.q.format === 'choice' ? x.q.options.map((o) => o[i.lang]!) : []))?.x;
    if (!pick) return undefined;
    const scene = heard.get(pick.s.sceneId)!;
    const base = { kind: 'question' as const, id: `listen.${pick.s.sceneId}.${pick.k}`, sceneId: scene.id, text: scene.text, audio: scene.audio! };
    const q = pick.q;
    if (q.format === 'typed') return { ...base, format: 'typed', q: q.q[i.lang]!, qLang: i.lang, accept: typedAccept(q, i.lang) };
    if (q.format === 'choice') {
      const order = shuffle([0, 1, 2], i.rng);
      return { ...base, format: 'choice', q: q.q[i.lang]!, qLang: i.lang, options: order.map((k) => q.options[k]![i.lang]!), answer: order.indexOf(q.answer) };
    }
    const order = shuffle([0, 1, 2], i.rng);
    return { ...base, format: 'tl-choice', q: q.q, qLang: i.tlLang ?? '', options: order.map((k) => q.options[k]!), answer: order.indexOf(q.answer) };
  };
  const coin = i.rng.next();
  if (ramp) {
    // the on-ramp takes the easier of the two kinds (the opener's "prefer" only breaks a tie)
    const [a, b] = i.prefer === 'question' ? [question(), meaning()] : [meaning(), question()];
    if (!a || !b) return a ?? b;
    const of = (t: ListenTask) => rank(t, (x) => x.text, (x) => ('options' in x ? x.options : []));
    const ra = of(a);
    const rb = of(b);
    return (ra.fit - rb.fit || ra.w - rb.w || ra.n - rb.n) <= 0 ? a : b;
  }
  const first = i.prefer ? (i.prefer === 'meaning' ? meaning : question) : coin < 0.5 ? meaning : question;
  return first() ?? (first === meaning ? question() : meaning());
}

/** ADR-0072 addendum (owner 10 Dec 2026, "listen, then answer"): the opener's question about its own scene — options or
 * a short typed answer in the app language (target-language questions stay for the lesson item). */
export function openerQuestion(i: { content: PackListen; scene: { id: string; text: string; audio?: ListenAudio }; lang: string; /** options only (the onboarding first lesson is taps only) */ tapsOnly?: boolean; rng: Rng }): ListenTask | undefined {
  if (!i.scene.audio) return undefined;
  const entry = i.content.scenes.find((s) => s.sceneId === i.scene.id);
  if (!entry) return undefined;
  const pool = entry.questions.map((q, k) => ({ q, k })).filter(({ q }) => (i.tapsOnly ? q.format === 'choice' : q.format !== 'tl-choice') && fits(q, i.lang));
  const pick = shuffle(pool, i.rng)[0];
  if (!pick) return undefined;
  const base = { kind: 'question' as const, id: `listen.${entry.sceneId}.${pick.k}`, sceneId: i.scene.id, text: i.scene.text, audio: i.scene.audio, qLang: i.lang };
  const q = pick.q;
  if (q.format === 'typed') return { ...base, format: 'typed', q: q.q[i.lang]!, accept: typedAccept(q, i.lang) };
  if (q.format !== 'choice') return undefined;
  const order = shuffle([0, 1, 2], i.rng);
  return { ...base, format: 'choice', q: q.q[i.lang]!, options: order.map((k) => q.options[k]![i.lang]!), answer: order.indexOf(q.answer) };
}

/** The app-language answers first (the first one is shown after a miss), then the target-language forms. */
function typedAccept(q: Extract<ListenQuestion, { format: 'typed' }>, lang: string): string[] {
  return [...q.accept[lang]!, ...(q.tl ?? [])];
}

function fits(q: ListenQuestion, lang: string): boolean {
  if (q.format === 'tl-choice') return q.options.length === 3 && q.answer >= 0 && q.answer < 3;
  if (q.format === 'typed') return !!q.q[lang] && (q.accept[lang]?.length ?? 0) > 0;
  return !!q.q[lang] && q.options.length === 3 && q.options.every((o) => o[lang]) && q.answer >= 0 && q.answer < 3;
}

/** Right or not: the chosen index, or a typed answer that is one of the accepted answers (support-language rules). */
export function checkListen(t: ListenTask, response: number | string): boolean {
  if (t.kind === 'meaning' || t.format !== 'typed') return response === t.answer;
  const a = normaliseGloss(String(response)).folded;
  if (!a) return false;
  if (t.accept.some((x) => normaliseGloss(x).folded === a)) return true;
  return typoMatch(String(response), t.accept, normaliseGloss) !== undefined;
}

/** The unit's card that receives a meaning answer: R (understanding), else W; active cards only. */
export function listenCard(cards: readonly CardRow[], unitId: string): CardRow | undefined {
  const own = cards.filter((c) => c.unitId === unitId && c.status === 'active');
  return own.find((c) => c.facet === 'R') ?? own.find((c) => c.facet === 'W');
}

/** A meaning answer → one `quiz`-kind event (Hard / Again at 0.5, never mastery-eligible) and the card after FSRS. */
export function listenEvent(i: { task: Extract<ListenTask, { kind: 'meaning' }>; choice: number; card: CardRow; sched: SchedulerService; clock: Clock; rng: Rng; lang: string; deviceId: string; sessionId: string; profile: Profile; rtMs: number; replays: number }): { event: ReviewEvent; card: CardRow } {
  const now = i.clock.now();
  const correct = i.choice === i.task.answer;
  const ev = evaluate({ kind: 'quiz', facet: i.card.facet, taskFormat: 'choice', correct, hintsUsed: 0, replays: i.replays, overridden: false, mode: 'screen' }, 'na', { sttCheckPassed: false });
  const dr = i.sched.retentionFor(i.profile, i.card.facet, 'ok');
  const applied = i.sched.apply(i.card, ev.rating!, now, dr);
  const event: ReviewEvent = {
    id: uuidv7(i.clock, i.rng),
    profileId: i.card.profileId,
    lang: i.lang,
    ts: now.getTime(),
    dayKey: i.clock.localDayKey(now),
    sessionId: i.sessionId,
    deviceId: i.deviceId,
    kind: 'quiz',
    unitId: i.card.unitId,
    facet: i.card.facet,
    taskType: 'listen.meaning',
    contextId: i.task.contextId,
    mode: 'screen',
    taskFormat: 'choice',
    response: { choiceId: String(i.choice) },
    correct,
    rtMs: i.rtMs,
    rating: ev.rating!,
    evidenceWeight: ev.weight,
    masteryEligible: false,
    fsrsBefore: snap(i.card),
    fsrsAfter: snap(applied.next),
    retrievabilityAtReview: applied.r,
    schedulerVersion: i.card.schedulerVersion,
    desiredRetention: dr,
  };
  return { event, card: applied.next };
}

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** The plan with the listening item placed after half of its learning items (after the opener, before the floor close). */
export function withListening<I extends { kind: string; id: string; seconds: number }>(items: readonly I[], task: ListenTask, seconds: number): (I | { kind: 'listen'; id: string; listen: ListenTask; seconds: number })[] {
  const learning = items.map((x, k) => ({ x, k })).filter(({ x }) => x.kind === 'review' || x.kind === 'new');
  const opener = items.findIndex((x) => x.kind === 'opener');
  const at = learning.length ? learning[Math.ceil(learning.length / 2) - 1]!.k + 1 : opener + 1;
  const item = { kind: 'listen' as const, id: task.id, listen: task, seconds };
  return [...items.slice(0, at), item, ...items.slice(at)];
}
