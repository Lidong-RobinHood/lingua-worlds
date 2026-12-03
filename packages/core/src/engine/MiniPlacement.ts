// ALGORITHMS §6.4a minimal placement probe (M2a): global written-production and reading cells only, up to
// MINI_PLACEMENT.itemsPerSkill items per skill; answers are `probe` events (weight 1, FSRS and mastery untouched).
// The bracket rule (θ := hardest correct-and-sure d_eff when a harder miss lies ≤ 8 above) lives in LearnerReplay.
import { MINI_PLACEMENT } from '../config/defaults';
import { PROBE_STEP, PROBE_BRACKET } from '../config/defaults';
export { PROBE_STEP, PROBE_BRACKET };


export interface ProbeUnit {
  id: string;
  dEff: number;
}
export interface ProbeAnswer {
  unitId: string;
  dEff: number;
  correct: boolean;
  sure: boolean;
}

const okSure = (h: ProbeAnswer) => h.correct && h.sure;

/** A correct-and-sure answer and a harder not-sure-or-wrong answer at most PROBE_BRACKET apart (ADR-0037). */
export function bracketed(history: readonly ProbeAnswer[], gap = PROBE_BRACKET): boolean {
  const ok = history.filter(okSure).map((h) => h.dEff);
  if (!ok.length) return false;
  const hardest = Math.max(...ok);
  return history.some((h) => !okSure(h) && h.dEff > hardest && h.dEff - hardest <= gap);
}

/**
 * Next probe unit (ADR-0037 bisection on the correct-and-sure boundary): first the unit with p closest to 0.5 at the
 * seed θ, then the unasked unit nearest the middle of [hardest correct-and-sure, easiest harder miss]; undefined when
 * the budget is spent, the boundary is pinned to PROBE_STEP points, or no unit lies inside the interval.
 */
export function nextProbe(i: { units: readonly ProbeUnit[]; history: readonly ProbeAnswer[]; p0: (u: ProbeUnit) => number; budget?: number }): ProbeUnit | undefined {
  const budget = i.budget ?? MINI_PLACEMENT.itemsPerSkill;
  const asked = new Set(i.history.map((h) => h.unitId));
  const pool = i.units.filter((u) => !asked.has(u.id)).sort((a, b) => a.dEff - b.dEff || (a.id < b.id ? -1 : 1));
  if (!pool.length || i.history.length >= budget) return undefined;
  if (!i.history.length) return [...pool].sort((a, b) => Math.abs(i.p0(a) - 0.5) - Math.abs(i.p0(b) - 0.5) || a.dEff - b.dEff)[0];
  const ok = i.history.filter(okSure).map((h) => h.dEff);
  const lo = ok.length ? Math.max(...ok) : undefined;
  const misses = i.history.filter((h) => !okSure(h) && (lo === undefined || h.dEff > lo)).map((h) => h.dEff);
  const hi = misses.length ? Math.min(...misses) : undefined;
  const minD = i.units.reduce((m, u) => Math.min(m, u.dEff), Infinity);
  const maxD = i.units.reduce((m, u) => Math.max(m, u.dEff), -Infinity);
  const from = lo ?? minD - 1;
  const to = hi ?? maxD + 1;
  const inside = pool.filter((u) => u.dEff > from && u.dEff < to);
  if (hi !== undefined && ((lo !== undefined && hi - lo <= PROBE_STEP) || !inside.length)) {
    // pinned: confirm the upper bound once with a second item at or just above it (a single miss can be a slip)
    const confirming = misses.filter((d) => d >= hi && d <= hi + PROBE_STEP).length;
    if (confirming >= 2) return undefined;
    return pool.find((u) => u.dEff >= hi && u.dEff <= hi + PROBE_STEP);
  }
  if (!inside.length) return undefined;
  const mid = (from + to) / 2;
  return [...inside].sort((a, b) => Math.abs(a.dEff - mid) - Math.abs(b.dEff - mid) || b.dEff - a.dEff)[0];
}
