// ALGORITHMS §6.4 full probing and placement (M4), built on the §6.4a minimal probe (MiniPlacement, ADR-0037):
// 10 / 20 / 40-minute placement over transfer-ordered cells, per-cell probing with ancestor inference and card
// seeding, spot checks, "show me easier", re-probe offers. Pure: returns effects (KnowledgeEffects); θ itself comes
// from replaying the `probe` events (LearnerReplay, weight 1.0). Probe answers never change FSRS fields of existing
// cards and never touch mastery; the only card change is the explicit seed of a newly known item.
import { EST_SEC, MINI_PLACEMENT, PLACEMENT, SPOT_CHECK_SHARE, YESNO_TEST } from '../config/defaults';
import type { FacetCode, Skill } from '../model/enums';
import { ancestorsWithDistance, cardSeed, descendantsOf, type CardSeed, type GraphUnit, type KnowledgeWrite } from './KnowledgeEffects';
import { MODEL_SKILLS, seedThetas, type ModelSkill } from './LearnerModel';
import { nextProbe, type ProbeAnswer, type ProbeUnit } from './MiniPlacement';

const DAY = 86_400_000;

/** The facet probed for a skill cell (production formats by default: W for writing, S/V for speaking). */
export const PROBE_FACET: Record<ModelSkill, FacetCode> = {
  reading: 'R',
  listening: 'L',
  written_production: 'W',
  spoken_production: 'S',
  spoken_interaction: 'V',
};

export const skillOfCellKey = (key: string): ModelSkill => key.slice(key.lastIndexOf(key.startsWith('cluster:') ? '|' : ':') + 1) as ModelSkill;

// ---------------------------------------------------------------- placement plan

export interface PlacementCell {
  /** `skill:<s>` or `cluster:<c>|<s>`. */
  key: string;
}
export interface PlannedCell {
  key: string;
  skill: ModelSkill;
  facet: FacetCode;
  budgetItems: number;
  seconds: number;
}
export interface PlacementPlan {
  minutes: number;
  cells: PlannedCell[];
  /** the optional §26.7 yes/no check (YESNO_TEST.minutes), placed before the cells. */
  vocabTest: boolean;
  plannedSeconds: number;
}

/** Orders cells by `TransferProfile.probeOrder` (boosted priors first, §23); unknown cells keep their order after. */
export function orderCells<T extends PlacementCell>(cells: readonly T[], probeOrder: readonly string[]): T[] {
  const rank = (k: string) => {
    const r = probeOrder.indexOf(k);
    return r < 0 ? probeOrder.length : r;
  };
  return cells.map((c, idx) => ({ c, idx })).sort((a, b) => rank(a.c.key) - rank(b.c.key) || a.idx - b.idx).map((x) => x.c);
}

/**
 * Placement at onboarding (§6.4): the learner picks 10 / 20 / 40 minutes. Cells are taken in the given order
 * (already `orderCells`-ed) while their cost fits: cost = budgetItems × EST_SEC of the probed facet. A cell that
 * does not fit is skipped and a cheaper later one may still fit. The yes/no check, when chosen, is reserved first.
 * Budget per cell: a global skill cell gets MINI_PLACEMENT.itemsPerSkill (6, the §6.4a budget that meets the
 * TEST_PLAN §4.5 accuracy target); a cluster cell gets the runCell default PLACEMENT.cellBudgetItems (4).
 */
export function planPlacement(i: { minutes: number; cells: readonly PlacementCell[]; vocabTest?: boolean }): PlacementPlan {
  if (!(PLACEMENT.minutes as readonly number[]).includes(i.minutes)) throw new Error(`placement minutes must be one of ${PLACEMENT.minutes.join('/')}`);
  let left = i.minutes * 60;
  const vocab = !!i.vocabTest && left >= YESNO_TEST.minutes * 60;
  if (vocab) left -= YESNO_TEST.minutes * 60;
  const cells: PlannedCell[] = [];
  const seen = new Set<string>();
  for (const c of i.cells) {
    if (seen.has(c.key)) continue;
    const skill = skillOfCellKey(c.key);
    const facet = PROBE_FACET[skill];
    if (!facet) continue;
    const budgetItems = c.key.startsWith('skill:') ? MINI_PLACEMENT.itemsPerSkill : PLACEMENT.cellBudgetItems;
    const seconds = budgetItems * EST_SEC[facet];
    if (seconds > left) continue;
    seen.add(c.key);
    cells.push({ key: c.key, skill, facet, budgetItems, seconds });
    left -= seconds;
  }
  return { minutes: i.minutes, cells, vocabTest: vocab, plannedSeconds: i.minutes * 60 - left };
}

/** §6.4 + §6.5 + §23.3: starting θ per skill = THETA_SEED (+ offset, − reception-only discount) + thetaBoost. */
export function placementStartThetas(d0: number, offsets: Partial<Record<Skill, number>>, receptionOnly: boolean, thetaBoost: Partial<Record<ModelSkill, number>> = {}): Record<ModelSkill, number> {
  const base = seedThetas(d0, offsets, receptionOnly);
  const out = {} as Record<ModelSkill, number>;
  for (const s of MODEL_SKILLS) out[s] = base[s] + (thetaBoost[s] ?? 0);
  return out;
}

// ---------------------------------------------------------------- runCell

export interface CellProbeInput {
  /** the cell's spiral thread (units with content), each with its d_eff for the cell's skill. */
  thread: readonly ProbeUnit[];
  history: readonly ProbeAnswer[];
  /** predicted p at the cell's starting θ (incl. the transfer boost, so boosted cells start harder). */
  p0: (u: ProbeUnit) => number;
  budgetItems?: number;
}

/**
 * §6.4 runCell item choice: first the item with p closest to 0.5, then the ADR-0037 bisection on the
 * correct-and-sure boundary (it replaces the step-by-one rule, which cannot travel far enough in a few items).
 * Stops at budgetItems (default 4) or when the boundary is pinned and its miss confirmed once (ADR-0037's
 * bracket); a first unconfirmed bracket does not stop the cell, because a single miss can be a slip.
 */
export function nextCellItem(i: CellProbeInput): ProbeUnit | undefined {
  return nextProbe({ units: i.thread, history: i.history, p0: i.p0, budget: i.budgetItems ?? PLACEMENT.cellBudgetItems });
}

export interface CellResult {
  knowledge: KnowledgeWrite[];
  seeds: CardSeed[];
  /** units whose K was inferred (spot-check candidates). */
  inferred: string[];
}

const okSure = (h: ProbeAnswer) => h.correct && h.sure;

/**
 * §6.4 inference after a cell probe. A success is correct-and-sure (ADR-0037).
 * - success at item i: every ancestor a gets K = 0.85 when dist(a, i) ≤ 3 else 0.75 (raise only, inferred,
 *   source 'probe'), and i's probed facet card is seeded (Review, stability 10 d, difficulty 5, seededBy 'probe').
 * - failure at item i: every descendant d gets K = min(K(d), 0.3).
 * Conflicts (a unit that is both a failure's descendant and a success's ancestor) resolve to the cap; answered
 * units are never inferred. Cross-skill separation: every write is for `skill` only.
 */
export function resolveCell(i: { graph: readonly GraphUnit[]; history: readonly ProbeAnswer[]; skill: ModelSkill; facet: FacetCode; now: number }): CellResult {
  const answered = new Set(i.history.map((h) => h.unitId));
  const successes = [...new Set(i.history.filter(okSure).map((h) => h.unitId))];
  const failures = [...new Set(i.history.filter((h) => !okSure(h) && !successes.includes(h.unitId)).map((h) => h.unitId))];
  const capped = new Set<string>();
  for (const f of failures) for (const d of descendantsOf(i.graph, f)) if (!successes.includes(d)) capped.add(d);
  const raise = new Map<string, number>();
  for (const s of successes) {
    for (const [a, dist] of ancestorsWithDistance(i.graph, s)) {
      if (answered.has(a) || capped.has(a)) continue;
      const k = dist <= PLACEMENT.ancestorNearDist ? PLACEMENT.ancestorKNear : PLACEMENT.ancestorKFar;
      raise.set(a, Math.max(raise.get(a) ?? 0, k));
    }
  }
  const knowledge: KnowledgeWrite[] = [
    ...[...raise].sort(([a], [b]) => (a < b ? -1 : 1)).map(([unitId, K]): KnowledgeWrite => ({ unitId, skill: i.skill, K, mode: 'raise', source: 'probe', inferred: 1, confidence: 'normal' })),
    ...[...capped].sort().map((unitId): KnowledgeWrite => ({ unitId, skill: i.skill, K: PLACEMENT.descendantKCap, mode: 'cap', source: 'probe', inferred: 1, confidence: 'normal' })),
  ];
  const seeds = successes.map((u) => cardSeed(u, i.facet, i.now, PLACEMENT.seedStabilityDays, PLACEMENT.seedDifficulty, 'probe'));
  return { knowledge, seeds, inferred: [...raise.keys()].sort() };
}

// ---------------------------------------------------------------- spot checks

/** Number of frontier slots that go to spot checks (SPOT_CHECK_SHARE, rounded half up). */
export function spotCheckCount(frontierSlots: number): number {
  return Math.floor(SPOT_CHECK_SHARE * Math.max(0, frontierSlots) + 0.5);
}

/** §6.4: spot-check slots go to the inferred ancestors with the lowest predicted p (ties by id). */
export function pickSpotChecks(i: { frontierSlots: number; inferred: readonly { unitId: string; p: number }[] }): string[] {
  return [...i.inferred]
    .sort((a, b) => a.p - b.p || (a.unitId < b.unitId ? -1 : a.unitId > b.unitId ? 1 : 0))
    .slice(0, spotCheckCount(i.frontierSlots))
    .map((x) => x.unitId);
}

export interface SpotCheckOutcome {
  reopen: boolean;
  knowledge: KnowledgeWrite[];
  /** a 3–5 minute remedial block queued for the next session. */
  remedial?: { unitId: string; skill: ModelSkill; minutes: readonly [number, number] };
}

/**
 * §6.4 after a spot-check answer. `failures` counts this unit's failed spot checks including this one; a success
 * changes nothing here (the event updates θ). At 2 failures: K = 0 (source 'probe'), the subtree reopens
 * (descendants K ≤ 0.3) and a remedial block is queued.
 */
export function spotCheckOutcome(i: { unitId: string; skill: ModelSkill; failures: number; graph: readonly GraphUnit[] }): SpotCheckOutcome {
  if (i.failures < PLACEMENT.spotCheckFailures) return { reopen: false, knowledge: [] };
  const knowledge: KnowledgeWrite[] = [
    { unitId: i.unitId, skill: i.skill, K: 0, mode: 'set', source: 'probe', inferred: 0, confidence: 'normal' },
    ...descendantsOf(i.graph, i.unitId)
      .sort()
      .map((unitId): KnowledgeWrite => ({ unitId, skill: i.skill, K: PLACEMENT.descendantKCap, mode: 'cap', source: 'probe', inferred: 1, confidence: 'normal' })),
  ];
  return { reopen: true, knowledge, remedial: { unitId: i.unitId, skill: i.skill, minutes: PLACEMENT.remedialMinutes } };
}

// ---------------------------------------------------------------- learner buttons and re-probe

/** "Show me easier": θ_skill −= 5 (the caller logs a 'manual' event so replay reproduces it). */
export function showMeEasier(theta: number): number {
  return Math.max(0, theta - PLACEMENT.showEasierStep);
}

/** A 10-minute re-probe is offered (never forced) once 4 weeks have passed since the last placement or re-probe. */
export function reprobeOffered(lastProbeAt: number | undefined, now: number): boolean {
  return lastProbeAt !== undefined && now - lastProbeAt >= PLACEMENT.reprobeEveryDays[0] * DAY;
}
