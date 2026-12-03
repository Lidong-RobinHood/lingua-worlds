// ALGORITHMS §19 "Why?" probes — offline self-compare path. The LLM grading route (PROMPTS §4) is not built here;
// its verdicts ('ok' | 'partial' | 'wrong') are already handled by applyWhyVerdict. A 'why' event carries no rating
// (FSRS ignores it) and is never mastery-eligible; its weight only feeds the learner model (LearnerReplay).
import { WHY_LEARNER_WEIGHT, WHY_MAX_PER_SESSION, WHY_PROB, WHY_UNIT_COOLDOWN_DAYS, WHY_UNIT_KINDS } from '../config/defaults';
import type { Confidence, Mode, PickerContext, Rating } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { Rng } from '../ports/platform';
import type { Evaluation } from '../scheduler/EvidenceService';
import { isScreenContext } from './AuditService';

const DAY = 86_400_000;

export type WhyVerdict = 'ok' | 'partial' | 'wrong' | 'self';

export interface WhyAskInput {
  unitKind: string;
  correct?: boolean;
  confidence?: Confidence;
  mode: Mode;
  pickerContext?: PickerContext;
  /** "Why?" probes already asked in this session. */
  sessionWhyCount: number;
  /** ts of the unit's last 'why' event (see lastWhyAt). */
  lastWhyAt?: number;
  now: number;
  rng: Rng;
}

/** §19 shouldAsk. The Rng is drawn only when every other condition holds. */
export function shouldAskWhy(i: WhyAskInput): boolean {
  if (!WHY_UNIT_KINDS.includes(i.unitKind)) return false;
  if (i.correct !== true || i.confidence !== 'sure') return false;
  if (!isScreenContext({ mode: i.mode, ...(i.pickerContext ? { context: i.pickerContext } : {}) })) return false;
  if (i.sessionWhyCount >= WHY_MAX_PER_SESSION) return false;
  if (i.lastWhyAt !== undefined && (i.now - i.lastWhyAt) / DAY < WHY_UNIT_COOLDOWN_DAYS) return false;
  return i.rng.next() < WHY_PROB;
}

/** Offline grading: show the reference explanation; the learner compares their reason with it → verdict 'self'. */
export function selfCompareWhy(i: { reference: string }): { verdict: 'self'; reference: string } {
  return { verdict: 'self', reference: i.reference };
}

/**
 * §19 effect on the answered item's evaluation, applied BEFORE the FSRS update:
 * 'wrong' → rating = min(rating, Hard), not eligible; 'partial' → not eligible; 'ok' / 'self' → unchanged.
 */
export function applyWhyVerdict(ev: Evaluation, verdict: WhyVerdict): Evaluation {
  if (verdict === 'wrong') {
    const rating = ev.rating === undefined ? undefined : (Math.min(ev.rating, 2) as Rating);
    return { ...ev, ...(rating !== undefined ? { rating } : {}), masteryEligible: false };
  }
  if (verdict === 'partial') return { ...ev, masteryEligible: false };
  return ev;
}

/** §19 log: the 'why' event for the answered review event (weight 0.3 for 'self', 1.0 otherwise; no rating). */
export function whyEvent(i: { answered: ReviewEvent; id: string; ts: number; dayKey: string; prompt: string; answer: string; verdict: WhyVerdict }): ReviewEvent {
  const a = i.answered;
  return {
    id: i.id,
    profileId: a.profileId,
    lang: a.lang,
    ts: i.ts,
    dayKey: i.dayKey,
    ...(a.sessionId !== undefined ? { sessionId: a.sessionId } : {}),
    deviceId: a.deviceId,
    kind: 'why',
    unitId: a.unitId,
    facet: a.facet,
    taskType: 'why',
    ...(a.contextId !== undefined ? { contextId: a.contextId } : {}),
    mode: a.mode,
    ...(a.pickerContext !== undefined ? { pickerContext: a.pickerContext } : {}),
    ...(a.taskFormat !== undefined ? { taskFormat: a.taskFormat } : {}),
    response: { text: i.answer },
    correct: i.verdict === 'ok' || i.verdict === 'self',
    evidenceWeight: WHY_LEARNER_WEIGHT[i.verdict],
    masteryEligible: false,
    schedulerVersion: a.schedulerVersion,
    why: { prompt: i.prompt, answer: i.answer, verdict: i.verdict },
  };
}

/** ts of the latest 'why' event of a unit (for the per-unit cooldown). */
export function lastWhyAt(events: readonly ReviewEvent[], unitId: string): number | undefined {
  let last: number | undefined;
  for (const e of events) if (e.kind === 'why' && e.unitId === unitId && !e.voidsEventId && (last === undefined || e.ts > last)) last = e.ts;
  return last;
}
