// ADR-0096 Revise: the pure parts of the quick round over everything the learner has met. Which units (weakest first,
// open mistakes mixed in, a unit once per round, never a new one), how one answer is called, and the one real
// before/after fact for the end of the round. No clock, no random numbers: callers pass retrievability in.
import { REVISE } from '../config/defaults';
import type { FacetCode } from '../model/enums';

export interface ReviseCandidate {
  unitId: string;
  facet: FacetCode;
  /** FSRS retrievability now, 0..1 (an active card only: a unit not met has no candidate). */
  r: number;
  /** The unit has an open mistake (ADR-0064 list). */
  open: boolean;
  /** Contexts the unit was missed in: the round asks another sentence. */
  avoid: string[];
}

const cmp = (a: ReviseCandidate, b: ReviseCandidate) => a.r - b.r || (a.unitId < b.unitId ? -1 : a.unitId > b.unitId ? 1 : 0) || (a.facet < b.facet ? -1 : a.facet > b.facet ? 1 : 0);

/**
 * Picks the round: one candidate per unit (its weakest), at most `mistakes` open ones first, the rest the weakest of
 * what is not strong yet; shown weakest first. Fewer than `max` (even none) when little is left to revise.
 */
export function planRevise(cands: readonly ReviseCandidate[], max: number = REVISE.items, mistakes: number = REVISE.mistakes, strongAt: number = REVISE.strongAt): ReviseCandidate[] {
  const best = new Map<string, ReviseCandidate>();
  for (const c of [...cands].sort(cmp)) if (!best.has(c.unitId)) best.set(c.unitId, { ...c, open: cands.some((x) => x.unitId === c.unitId && x.open) });
  const useful = [...best.values()].filter((c) => c.open || c.r < strongAt).sort(cmp);
  const picked = useful.filter((c) => c.open).slice(0, Math.min(mistakes, max));
  for (const c of useful) {
    if (picked.length >= max) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return picked.sort(cmp);
}

export interface ReviseAnswer {
  correct: boolean;
  hintsUsed: number;
  format: 'typed' | 'pieces';
  confidence: 'sure' | 'unsure';
}

/** "From memory": right, typed, no hint and sure. Anything else (a hint, pieces, unsure, a miss) "comes back soon". */
export const fromMemory = (a: ReviseAnswer): boolean => a.correct && a.hintsUsed === 0 && a.format === 'typed' && a.confidence === 'sure';

export interface ReviseResult {
  unitId: string;
  fromMemory: boolean;
  /** Recall chance at the moment of the answer (the event's `retrievabilityAtReview`), 0..1. */
  rBefore?: number;
  stabilityBefore: number;
  stabilityAfter: number;
}

export interface ReviseFact {
  unitId: string;
  /** Percent, rounded. */
  beforePct: number;
  /** Days the item now holds above 90 % (FSRS stability), rounded, at least 1. */
  holdsDays: number;
}

/** The one real fact: the unit recalled from memory whose stability grew most (≥ 1 day), with its recall chance before. */
export function reviseFact(results: readonly ReviseResult[]): ReviseFact | undefined {
  const grown = results
    .filter((x) => x.fromMemory && x.rBefore !== undefined && x.stabilityAfter - x.stabilityBefore >= 1)
    .sort((a, b) => b.stabilityAfter - b.stabilityBefore - (a.stabilityAfter - a.stabilityBefore) || (a.unitId < b.unitId ? -1 : 1));
  const g = grown[0];
  if (!g) return undefined;
  return { unitId: g.unitId, beforePct: Math.round((g.rBefore ?? 0) * 100), holdsDays: Math.max(1, Math.round(g.stabilityAfter)) };
}
