// ADR-0080 moment-to-moment rewards (owner 16 Dec 2026): a short praise word on a right answer, a "N in a row" combo,
// the finish screen's "now in long-term memory" count and a personal best. Presentation only (golden rule 6): these
// functions read answer results and return display values; they never feed ratings, review events, FSRS or mastery,
// and a miss only ends the run quietly — nothing is "lost" (golden rule 11).
import { REWARDS } from '../config/defaults';
import type { PickerContext } from '../model/enums';
import type { Rng } from '../ports/platform';

/** Index of the praise word to show (0 … n-1), from the session's injected rng; never the same word twice in a row. */
export function pickPraise(rng: Rng, n: number = REWARDS.praiseWords, prev?: number): number {
  if (n <= 1) return 0;
  const avoid = prev !== undefined && prev >= 0 && prev < n;
  const k = Math.min(Math.floor(rng.next() * (avoid ? n - 1 : n)), (avoid ? n - 1 : n) - 1);
  return avoid && k >= prev ? k + 1 : k;
}

/** A combo is shown at 3 right answers in a row, then at 5, 10, 15 … */
export function isComboMilestone(n: number): boolean {
  return n === REWARDS.comboFirst || (n >= REWARDS.comboEvery && n % REWARDS.comboEvery === 0);
}

export interface ComboState {
  /** right answers in a row now */
  run: number;
  /** the longest run of this session */
  best: number;
  /** the run just before the latest answer, when that answer was a miss ("I was right" can continue it) */
  beforeMiss?: number;
}

export const emptyCombo = (): ComboState => ({ run: 0, best: 0 });

const step = (run: number, best: number): { state: ComboState; milestone?: number } => {
  const state = { run, best: Math.max(best, run) };
  return isComboMilestone(run) ? { state, milestone: run } : { state };
};

/** The combo after one checked answer. A miss sets the run to 0 without any message (it simply fades). */
export function comboAfter(s: ComboState, correct: boolean): { state: ComboState; milestone?: number } {
  if (correct) return step(s.run + 1, s.best);
  return { state: { run: 0, best: s.best, beforeMiss: s.run } };
}

/** "I was right" on the latest miss: the run continues as if that answer had been right. */
export function comboOverride(s: ComboState): { state: ComboState; milestone?: number } {
  if (s.beforeMiss === undefined) return { state: s };
  return step(s.beforeMiss + 1, s.best);
}

/** Per item (unit|facet): FSRS stability at its first answer of the session and after its latest one. */
export type LongTermTally = ReadonlyMap<string, { first: number; last: number }>;
export const emptyLongTerm = (): LongTermTally => new Map();

export function longTermNote(m: LongTermTally, key: string, before: { stability: number }, after: { stability: number }): LongTermTally {
  const next = new Map(m);
  next.set(key, { first: m.get(key)?.first ?? before.stability, last: after.stability });
  return next;
}

/** Items that entered long-term memory this session: below the threshold before, at or above it now. */
export function longTermCount(m: LongTermTally, days: number = REWARDS.longTermStabilityDays): number {
  let n = 0;
  for (const v of m.values()) if (v.first < days && v.last >= days) n++;
  return n;
}

/** The stored best combo and whether this session beat it. Beaten needs an earlier record and at least a first combo. */
export function personalBest(prev: number | undefined, session: number): { best: number; beaten: boolean } {
  const best = Math.max(prev ?? 0, session);
  return { best, beaten: prev !== undefined && session > prev && session >= REWARDS.comboFirst };
}

/** Core settings key of the best combo ever (per profile, every language). */
export const BEST_COMBO_KEY = 'rewards.bestCombo';

/** Audio-only contexts (the commute player's world): no reward sound there, and never in the car (golden rule 8). */
const AUDIO_ONLY: ReadonlySet<PickerContext> = new Set(['transit-audio', 'walk', 'gym', 'car']);

/** ADR-0080: the reward chime plays only in a screen lesson with sound on. */
export function rewardSoundAllowed(context: PickerContext, soundOff: boolean): boolean {
  return !soundOff && !AUDIO_ONLY.has(context);
}
