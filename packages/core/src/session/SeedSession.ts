// M1 sessions (ROADMAP M1): due reviews first, then new units in curriculum order. The frontier, allocator
// and immersion floor replace this in M2a. Pure functions; repositories and UI call them.
import { EST_SEC, NEW_CAP } from '../config/defaults';
import type { BacklogLevel, FacetCode, Profile, TaskFormat } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow, ContentContextRow } from '../model/rows';
import type { Clock, Rng } from '../ports/platform';
import { glossAlternatives } from '../engine/answerCheck';
import { evaluate, rtClass, type Grade } from '../scheduler/EvidenceService';
import { snap, type SchedulerService } from '../scheduler/SchedulerService';
import { introduceFacets } from '../scheduler/FacetService';
import { isBuried } from '../scheduler/SiblingService';
import { uuidv7 } from '../util/ids';
import type { NoticeTask } from './FirstEncounter';
import type { PiecesJoin } from './Pieces';
import { acceptedOf, uniqueAnswers } from './Accepted';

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
  register?: string;
  difficulty?: number;
  clusterId?: string;
  prereqs?: string[];
  /** §26.3: the earlier spiral pass this unit deepens (a clean run may precede its first introduction). */
  spiralOf?: string;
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
export function planSeedSession(input: {
  units: SeedUnit[];
  cards: CardRow[];
  now: Date;
  minutes: number;
  profile: Profile;
  newToday: number;
  todayKey?: string;
  /** §15 remaining new units today (overrides NEW_CAP − newToday). */
  newBudget?: number;
  /** §16 under a backlog guard: due queue ordered by this priority (highest first). */
  priority?: (c: CardRow) => number;
  /** §26.5 morning bonus added to the due-queue order. */
  bonus?: (c: CardRow) => number;
  /** §26.5 evening weight on the new-item share: reviews may use at most budget ÷ weight. */
  newWeight?: number;
}): SeedPlan {
  const budget = input.minutes * 60;
  const now = input.now.getTime();
  let used = 0;
  const reviews: CardRow[] = [];
  const pr = input.priority;
  const bonus = input.bonus;
  const key = (c: CardRow) => (pr ? pr(c) : 0) + (bonus ? bonus(c) : 0);
  const due = input.cards
    .filter((c) => c.status === 'active' && c.due <= now && !(input.todayKey && isBuried(c, input.todayKey)))
    .sort((a, b) => key(b) - key(a) || a.due - b.due || (a.unitId < b.unitId ? -1 : 1));
  const reviewBudget = (budget * 1.1) / (input.newWeight ?? 1);
  for (const c of due) {
    const cost = EST_SEC[c.facet];
    if (used + cost > reviewBudget && reviews.length > 0) break;
    reviews.push(c);
    used += cost;
  }
  const known = new Set(input.cards.map((c) => c.unitId));
  const newUnits: SeedUnit[] = [];
  let cap = input.newBudget ?? Math.max(0, NEW_CAP[input.profile] - input.newToday);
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
  /** Meaning recall: the support language `expected` is written in (its tolerance rules apply, ADR-0063). */
  expectedLang?: string;
  /** 'pack' = pack AnswerChecker (TL answer); 'gloss' = generic support-language normaliser. */
  checkWith: 'pack' | 'gloss';
  unreviewed: boolean;
  /** Pre-rendered clip of the whole TL sentence (played after the answer: it contains the target). */
  clipHash?: string;
  /** §6.3a: entry-facet answer on a nearest-content unit. */
  nearest?: boolean;
  /** §17: the context is held out for this unit (audits prefer one); recorded on the event. */
  heldOut?: boolean;
}

/** W facet → typed cloze of the target span; R facet → meaning recall in the first support language. */
export function buildRecallTask(u: SeedUnit, facet: FacetCode, ctx: ContentContextRow, supportLangs: string[], preferredCueLang?: string): RecallTask {
  const span = (ctx.json as { targetSpan?: [number, number] } | null)?.targetSpan ?? [0, ctx.text.length];
  const cueLang = (preferredCueLang && ctx.gloss[preferredCueLang] ? preferredCueLang : undefined) ?? supportLangs.find((l) => ctx.gloss[l]) ?? Object.keys(ctx.gloss)[0] ?? '';
  const base = { unitId: u.id, facet, contextId: ctx.id, text: ctx.text, cue: ctx.gloss[cueLang] ?? '', cueLang, situation: ctx.situation, unreviewed: ctx.review !== 'approved', ...(ctx.audio ? { clipHash: ctx.audio.clipHash } : {}) };
  // ADR-0063: the pack's accepted extras (gap readings and forms, context meanings) follow the gap text / unit gloss
  const extra = acceptedOf(ctx);
  if (facet === 'W') return { ...base, taskType: 'seed-cloze', blank: span, expected: uniqueAnswers([ctx.text.slice(span[0], span[1]), ...(extra.accept ?? [])]), checkWith: 'pack' };
  const glossLang = supportLangs.find((l) => u.glosses?.[l]) ?? cueLang;
  const expected = uniqueAnswers([...glossAlternatives(u.glosses?.[glossLang] ?? ''), ...(extra.meaning?.[glossLang] ?? [])]);
  return { ...base, taskType: 'seed-meaning', highlight: span, expected, ...(glossLang ? { expectedLang: glossLang } : {}), checkWith: 'gloss' };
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
  /** §16: severe backlog lowers DR for newly scheduled intervals (floor 0.80). */
  guard?: BacklogLevel;
  sched: SchedulerService;
  clock: Clock;
  rng: Rng;
  lang: string;
  deviceId: string;
  sessionId: string;
  profile: Profile;
  /** §17: an audit item is graded like a review (FSRS applies its rating) but logged as kind 'audit'. */
  kind?: 'review' | 'audit';
  /** §26.3 clean-run item: a normal review (FSRS moves) that is never mastery-eligible (single thread). */
  cleanRun?: boolean;
  /** ADR-0047: 'pieces' when the answer was built from word pieces (default typed). */
  taskFormat?: Extract<TaskFormat, 'typedShort' | 'pieces'>;
  /** ADR-0108: answered in Revise. */
  origin?: 'revise';
}): { event: ReviewEvent; card: CardRow } {
  const { task, card, answer, sched, clock, rng } = args;
  const kind = args.kind ?? 'review';
  const taskFormat = args.taskFormat ?? 'typedShort';
  const now = clock.now();
  const grade: Grade = {
    kind,
    facet: task.facet,
    taskFormat,
    correct: answer.correct,
    partial: answer.partial,
    confidence: answer.confidence,
    rtMs: answer.rtMs,
    hintsUsed: answer.hintsUsed,
    replays: 0,
    overridden: answer.overridden,
    mode: 'screen',
  };
  const ev0 = evaluate(grade, rtClass(grade, { n: 0, median: 0, q25: 0, q90: 0 }, answer.responseText.length), { sttCheckPassed: false });
  const ev = args.cleanRun ? { ...ev0, masteryEligible: false } : ev0;
  const dr = sched.retentionFor(args.profile, task.facet, args.guard ?? 'ok');
  const applied = ev.rating !== undefined ? sched.apply(card, ev.rating, now, dr) : undefined;
  const event: ReviewEvent = {
    id: uuidv7(clock, rng),
    profileId: card.profileId,
    lang: args.lang,
    ts: now.getTime(),
    dayKey: clock.localDayKey(now),
    sessionId: args.sessionId,
    deviceId: args.deviceId,
    kind,
    ...(args.origin ? { origin: args.origin } : {}),
    unitId: card.unitId,
    facet: card.facet,
    taskType: task.taskType,
    contextId: task.contextId,
    heldOut: task.heldOut ?? false,
    mode: 'screen',
    taskFormat,
    cueLang: task.cueLang,
    cueMode: 'text',
    ...(task.nearest ? { nearest: true } : {}),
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
    ...(original.origin ? { origin: original.origin } : {}),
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

export interface SessionStep {
  task: RecallTask;
  /** Present when the unit is new: show the intro, then create its cards on the first submit. */
  intro?: SeedUnit;
  /** §26.1 guess-first item (new grammar/chunks): typed, "I don't know" allowed, FSRS untouched. */
  pretest?: RecallTask;
  /** §26.1 notice items: tap the span that carries the meaning (exposure on R). */
  notice?: NoticeTask[];
  /** §14 the learner's own memory hook; `hidden` = faded behind the hint link. */
  hook?: { text: string; hidden: boolean };
  /** §17 weekly audit of a mastered facet (never labelled on screen; screen sessions only). */
  audit?: { auditId: string };
  /** §26.3 clean run before the first introduction of a deeper spiral pass: quick typed items over the earlier pass. */
  cleanRun?: RecallTask[];
  /** ADR-0047: word pieces offered for this step's typed answer (screen only); "Type instead" stays available. */
  pieces?: { options: string[]; join: PiecesJoin };
  /** ADR-0059: pieces for the guess-first pretest (same help ladder; pretest events stay evidence-only). */
  pretestPieces?: { options: string[]; join: PiecesJoin };
  /** §9.4 / §26.4 the one re-ask of an item missed earlier in this session ("I don't know" stays available). */
  reask?: true;
  /** ADR-0108: a level round asks a unit the app has not taught (no card); answered with DrillService.reviseAnswer. */
  unmet?: true;
}
