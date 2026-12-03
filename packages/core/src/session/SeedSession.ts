// M1 sessions (ROADMAP M1): due reviews first, then new units in curriculum order. The frontier, allocator
// and immersion floor replace this in M2a. Pure functions; repositories and UI call them.
import { EST_SEC, NEW_CAP, RETENTION } from '../config/defaults';
import type { FacetCode, Profile } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow, ContentContextRow, ContextSeenRow } from '../model/rows';
import type { Clock, Rng } from '../ports/platform';
import { glossAlternatives } from '../engine/answerCheck';
import { evaluate, rtClass, type Grade } from '../scheduler/EvidenceService';
import { snap, type SchedulerService } from '../scheduler/SchedulerService';
import { introduceFacets } from '../scheduler/FacetService';
import { isBuried } from '../scheduler/SiblingService';
import { uuidv7 } from '../util/ids';

export interface SeedUnit {
  id: string;
  kind: string;
  order: number;
  /** Lexemes: support-language glosses (meaning recall answers). */
  glosses?: Record<string, string>;
  /** Grammar: form and meaning shown on the first encounter. */
  form?: string;
  meaning?: string;
  active?: boolean;
  recognitionOnly?: boolean;
}

/** ALGORITHMS §2.2 entry facet (M1 kinds). */
export function entryFacet(u: Pick<SeedUnit, 'kind' | 'recognitionOnly'>): FacetCode {
  return u.kind === 'grammar' && !u.recognitionOnly ? 'W' : 'R';
}
/** ALGORITHMS §2.2 facets created locked at introduction. */
export function lockedFacets(u: Pick<SeedUnit, 'kind' | 'active' | 'recognitionOnly'>): FacetCode[] {
  if (u.kind === 'grammar') return u.recognitionOnly ? ['L'] : ['L', 'S'];
  if (u.kind === 'chunk') return ['L', 'W', 'S'];
  return u.active ? ['L', 'W', 'S'] : ['L'];
}
/** ALGORITHMS §2.3 introduceUnit: entry facet active, the rest locked. */
export function introduceUnit(u: SeedUnit, profileId: string, now: Date): CardRow[] {
  return introduceFacets(u, profileId, now, {});
}

export interface SeedPlan {
  reviews: CardRow[];
  newUnits: SeedUnit[];
  estSec: number;
}

/** Fills `minutes` with due reviews (oldest due first), then new units in order (cost: intro + first try). */
export function planSeedSession(input: { units: SeedUnit[]; cards: CardRow[]; now: Date; minutes: number; profile: Profile; newToday: number; todayKey?: string }): SeedPlan {
  const budget = input.minutes * 60;
  const now = input.now.getTime();
  let used = 0;
  const reviews: CardRow[] = [];
  const due = input.cards.filter((c) => c.status === 'active' && c.due <= now && !(input.todayKey && isBuried(c, input.todayKey))).sort((a, b) => a.due - b.due || (a.unitId < b.unitId ? -1 : 1));
  for (const c of due) {
    const cost = EST_SEC[c.facet];
    if (used + cost > budget * 1.1 && reviews.length > 0) break;
    reviews.push(c);
    used += cost;
  }
  const known = new Set(input.cards.map((c) => c.unitId));
  const newUnits: SeedUnit[] = [];
  let cap = Math.max(0, NEW_CAP[input.profile] - input.newToday);
  for (const u of [...input.units].sort((a, b) => a.order - b.order)) {
    if (cap <= 0) break;
    if (known.has(u.id)) continue;
    const cost = EST_SEC[entryFacet(u)] * 2;
    if (used + cost > budget * 1.1 && reviews.length + newUnits.length > 0) break;
    newUnits.push(u);
    used += cost;
    cap--;
  }
  return { reviews, newUnits, estSec: used };
}

const MAX_CLOZE_GAP_SHARE = 0.5;
function gapShare(c: ContentContextRow): number {
  const span = (c.json as { targetSpan?: [number, number] } | null)?.targetSpan;
  return span && c.text.length ? (span[1] - span[0]) / c.text.length : 1;
}

/** Context rotation: practice contexts only (held-outs are reserved, ADR-0008); least shown, then oldest. */
export function pickContext(contexts: ContentContextRow[], seen: ContextSeenRow[], facet: FacetCode, rng: Rng): ContentContextRow | undefined {
  const practice = contexts.filter((c) => !c.heldOut);
  // A typed cloze whose gap covers more than half the sentence is unfair to type: prefer shorter gaps when any exist.
  const fair = facet === 'W' ? practice.filter((c) => gapShare(c) <= MAX_CLOZE_GAP_SHARE) : practice;
  const pool = fair.length ? fair : practice;
  if (pool.length === 0) return undefined;
  const stat = new Map(seen.filter((s) => s.facet === facet).map((s) => [s.contextId, s]));
  const key = (c: ContentContextRow) => [stat.get(c.id)?.count ?? 0, stat.get(c.id)?.lastShownAt ?? -1] as const;
  const best = pool.reduce<ContentContextRow[]>((acc, c) => {
    if (acc.length === 0) return [c];
    const [a, b] = [key(acc[0]!), key(c)];
    if (b[0] < a[0] || (b[0] === a[0] && b[1] < a[1])) return [c];
    if (b[0] === a[0] && b[1] === a[1]) acc.push(c);
    return acc;
  }, []);
  return best[Math.floor(rng.next() * best.length)];
}

export interface RecallTask {
  unitId: string;
  facet: FacetCode;
  contextId: string;
  taskType: 'seed-cloze' | 'seed-meaning';
  /** TL sentence; for a cloze the blank span is [start, end). */
  text: string;
  blank?: [number, number];
  highlight?: [number, number];
  /** Cue in a support language (sentence gloss). */
  cue: string;
  cueLang: string;
  situation: string;
  expected: string[];
  /** 'pack' = pack AnswerChecker (TL answer); 'gloss' = generic support-language normaliser. */
  checkWith: 'pack' | 'gloss';
  unreviewed: boolean;
  /** Pre-rendered clip of the whole TL sentence (played after the answer: it contains the target). */
  clipHash?: string;
}

/** W facet → typed cloze of the target span; R facet → meaning recall in the first support language. */
export function buildRecallTask(u: SeedUnit, facet: FacetCode, ctx: ContentContextRow, supportLangs: string[]): RecallTask {
  const span = (ctx.json as { targetSpan?: [number, number] } | null)?.targetSpan ?? [0, ctx.text.length];
  const cueLang = supportLangs.find((l) => ctx.gloss[l]) ?? Object.keys(ctx.gloss)[0] ?? '';
  const base = { unitId: u.id, facet, contextId: ctx.id, text: ctx.text, cue: ctx.gloss[cueLang] ?? '', cueLang, situation: ctx.situation, unreviewed: ctx.review !== 'approved', ...(ctx.audio ? { clipHash: ctx.audio.clipHash } : {}) };
  if (facet === 'W') return { ...base, taskType: 'seed-cloze', blank: span, expected: [ctx.text.slice(span[0], span[1])], checkWith: 'pack' };
  const glossLang = supportLangs.find((l) => u.glosses?.[l]) ?? cueLang;
  return { ...base, taskType: 'seed-meaning', highlight: span, expected: glossAlternatives(u.glosses?.[glossLang] ?? ''), checkWith: 'gloss' };
}

export interface AnswerInput {
  correct: boolean;
  partial: 'register' | 'accent' | 'minor' | null;
  confidence: 'sure' | 'unsure';
  rtMs: number;
  hintsUsed: number;
  overridden: boolean;
  responseText: string;
  errorTags: string[];
}

/** Derives the rating (ALGORITHMS §3), applies FSRS (§1) and returns the event + card to write together. */
export function gradeRecall(args: {
  task: RecallTask;
  card: CardRow;
  answer: AnswerInput;
  sched: SchedulerService;
  clock: Clock;
  rng: Rng;
  lang: string;
  deviceId: string;
  sessionId: string;
  profile: Profile;
}): { event: ReviewEvent; card: CardRow } {
  const { task, card, answer, sched, clock, rng } = args;
  const now = clock.now();
  const grade: Grade = {
    kind: 'review',
    facet: task.facet,
    taskFormat: 'typedShort',
    correct: answer.correct,
    partial: answer.partial,
    confidence: answer.confidence,
    rtMs: answer.rtMs,
    hintsUsed: answer.hintsUsed,
    replays: 0,
    overridden: answer.overridden,
    mode: 'screen',
  };
  const ev = evaluate(grade, rtClass(grade, { n: 0, median: 0, q25: 0, q90: 0 }, answer.responseText.length), { sttCheckPassed: false });
  const dr = RETENTION[args.profile];
  const applied = ev.rating !== undefined ? sched.apply(card, ev.rating, now, dr) : undefined;
  const event: ReviewEvent = {
    id: uuidv7(clock, rng),
    profileId: card.profileId,
    lang: args.lang,
    ts: now.getTime(),
    dayKey: clock.localDayKey(now),
    sessionId: args.sessionId,
    deviceId: args.deviceId,
    kind: 'review',
    unitId: card.unitId,
    facet: card.facet,
    taskType: task.taskType,
    contextId: task.contextId,
    heldOut: false,
    mode: 'screen',
    taskFormat: 'typedShort',
    cueLang: task.cueLang,
    cueMode: 'text',
    response: { text: answer.responseText },
    correct: answer.correct,
    partial: answer.partial,
    confidence: answer.confidence,
    rtMs: answer.rtMs,
    hintsUsed: answer.hintsUsed,
    overridden: answer.overridden,
    errorTags: answer.errorTags,
    ...(ev.rating !== undefined ? { rating: ev.rating } : {}),
    evidenceWeight: ev.weight,
    masteryEligible: ev.masteryEligible,
    ...(ev.misconception ? { misconception: true } : {}),
    ...(applied ? { fsrsBefore: snap(card), fsrsAfter: snap(applied.next), retrievabilityAtReview: applied.r } : {}),
    schedulerVersion: card.schedulerVersion,
    desiredRetention: dr,
  };
  return { event, card: applied ? applied.next : card };
}

/** "I was right" (UI_SPEC §3.3): the earlier event is voided by a new event; the override is graded afresh. */
export function voidEvent(original: ReviewEvent, clock: Clock, rng: Rng): ReviewEvent {
  const now = clock.now();
  return {
    id: uuidv7(clock, rng),
    profileId: original.profileId,
    lang: original.lang,
    ts: now.getTime(),
    dayKey: clock.localDayKey(now),
    ...(original.sessionId ? { sessionId: original.sessionId } : {}),
    deviceId: original.deviceId,
    kind: 'void',
    unitId: original.unitId,
    facet: original.facet,
    taskType: original.taskType,
    mode: original.mode,
    evidenceWeight: 0,
    masteryEligible: false,
    schedulerVersion: original.schedulerVersion,
    voidsEventId: original.id,
  };
}
