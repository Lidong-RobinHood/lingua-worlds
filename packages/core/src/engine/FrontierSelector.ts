// ALGORITHMS §6.2 prerequisite status, §6.3 frontier selection with the §6.3a nearest-content fallback,
// session ordering and the §6.3a early-recalibration jumps. Pure.
import { MAX_CLUSTER_RUN, NEAREST_FALLBACK, NEW_SYNONYM_MIN_GAP, PREREQ_K_OWN_DEFAULT, STRETCH_LOW_DEFAULT, STRETCH_MAX_SHARE } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { Rng } from '../ports/platform';
import { inBand, type FrontierParams, type GuessFormat, type LearnerModel, type ModelUnit } from './LearnerModel';

export interface FrontierUnit extends ModelUnit {
  kind: string;
  entryFacet: FacetCode;
  /** installed prerequisites (AND-list). */
  prereqs: string[];
  spiralOf?: string | null;
  register?: string;
  theme?: string;
  synonymGroup?: string;
  /** contexts and audio installed (§6.3a hasContent). */
  hasContent: boolean;
}

export type PrereqStatus = 'ok' | 'stretch' | 'blocked';
export interface Picked {
  unit: FrontierUnit;
  p: number;
  status: Exclude<PrereqStatus, 'blocked'>;
  reason?: 'nearest-content';
}

const PRODUCTION: ReadonlySet<FacetCode> = new Set(['S', 'W', 'V', 'P', 'H']);
const READING_CHANNEL: ReadonlySet<FacetCode> = new Set(['R', 'W', 'C', 'H']);

/** Cells in §6.3a fallback mode for these units (no un-introduced unit of the cell lies in the wide band). */
export function fallbackCells(units: readonly FrontierUnit[], model: LearnerModel, format: GuessFormat = 'typed'): Set<string> {
  const all = new Set<string>();
  const live = new Set<string>();
  for (const u of units) {
    const k = model.keyFor(u, u.entryFacet);
    all.add(k);
    if (inBand(model.predict(u, u.entryFacet, format), model.params.widenTo)) live.add(k);
  }
  return new Set([...all].filter((k) => !live.has(k)));
}

/**
 * §6.2. `kRecog(id)` = K in the facet's receptive channel (reading for R/W/C/H, listening otherwise);
 * `kOwn(id)` = K in the facet's own skill.
 */
export function prereqStatus(u: FrontierUnit, facet: FacetCode, kRecog: (id: string) => number, kOwn: (id: string) => number, p: FrontierParams): PrereqStatus {
  let stretch = 0;
  for (const pre of u.prereqs) {
    const kr = kRecog(pre);
    const need = PRODUCTION.has(facet) ? kr >= p.prereqThreshold && kOwn(pre) >= PREREQ_K_OWN_DEFAULT : kr >= p.prereqThreshold;
    if (need) continue;
    if (kr >= STRETCH_LOW_DEFAULT) {
      stretch++;
      continue;
    }
    return 'blocked';
  }
  return stretch === 0 ? 'ok' : stretch === 1 ? 'stretch' : 'blocked';
}

export function receptiveChannel(facet: FacetCode): 'reading' | 'listening' {
  return READING_CHANNEL.has(facet) ? 'reading' : 'listening';
}

function violatesDose(picked: readonly Picked[], u: FrontierUnit, n: number): boolean {
  if (u.kind === 'variant' && picked.filter((x) => x.unit.kind === 'variant').length + 1 > Math.floor(0.15 * n)) return true;
  if (u.register === 'slang' && picked.filter((x) => x.unit.register === 'slang').length >= 2) return true;
  if (u.kind === 'culture' && picked.filter((x) => x.unit.kind === 'culture').length >= 1) return true;
  return false;
}

export interface SelectNewInput {
  /** not-yet-introduced units of the installed slices. */
  units: readonly FrontierUnit[];
  model: LearnerModel;
  n: number;
  /** K(unitId) in a skill; called as K(id, skill). */
  K: (unitId: string, skill: string) => number;
  rng: Rng;
  facetsAllowed?: readonly FacetCode[];
  format?: GuessFormat;
  theme?: string;
  plateauStretch?: boolean;
  spiralReady?: (u: FrontierUnit) => boolean;
}

export function selectNew(i: SelectNewInput): Picked[] {
  const params = i.model.params;
  const target = i.plateauStretch ? 0.8 : params.targetSuccess;
  const format = i.format ?? 'typed';
  type Scored = { u: FrontierUnit; p: number; st: PrereqStatus };
  const scored: Scored[] = [];
  for (const u of i.units) {
    if (i.facetsAllowed && !i.facetsAllowed.includes(u.entryFacet)) continue;
    const ch = receptiveChannel(u.entryFacet);
    const own = SKILL_NAME[u.entryFacet];
    const st = prereqStatus(u, u.entryFacet, (id) => i.K(id, ch), (id) => i.K(id, own), params);
    if (st === 'blocked') continue;
    scored.push({ u, p: i.model.predict(u, u.entryFacet, format), st });
  }
  let C = scored.filter((x) => inBand(x.p, params.band));
  if (C.length < i.n) C = scored.filter((x) => inBand(x.p, params.widenTo));
  const w = (x: Scored) => Math.exp(-(((x.p - target) / 0.04) ** 2)) * (i.spiralReady?.(x.u) ? 1.3 : 1) * (i.theme && x.u.theme === i.theme ? 1.2 : 1);
  const picked: Picked[] = [];
  const stretchCap = Math.floor(STRETCH_MAX_SHARE * i.n + 0.5);
  while (picked.length < i.n && C.length) {
    const x = weightedSample(C, w, i.rng);
    C = C.filter((y) => y !== x);
    if (x.st === 'stretch' && picked.filter((y) => y.status === 'stretch').length >= stretchCap) continue;
    if (violatesDose(picked, x.u, i.n)) continue;
    picked.push({ unit: x.u, p: x.p, status: x.st as Picked['status'] });
  }
  // §6.3a per learner-model cell: a cell whose units have no wide-band candidate is in fallback mode.
  const cellOf = (x: Scored) => i.model.keyFor(x.u, x.u.entryFacet);
  const liveCells = new Set(scored.filter((x) => inBand(x.p, params.widenTo)).map(cellOf));
  if (picked.length < i.n) {
    const gap = (x: Scored) => i.model.dEff(x.u, x.u.entryFacet) - i.model.thetaFor(x.u, x.u.entryFacet);
    const above = scored.filter((x) => !liveCells.has(cellOf(x)) && x.u.hasContent && gap(x) > 0 && !picked.some((y) => y.unit === x.u)).sort((a, b) => gap(a) - gap(b) || (a.u.id < b.u.id ? -1 : a.u.id > b.u.id ? 1 : 0));
    for (const x of above) {
      if (picked.length >= i.n) break;
      if (violatesDose(picked, x.u, i.n)) continue;
      picked.push({ unit: x.u, p: x.p, status: 'stretch', reason: 'nearest-content' });
    }
  }
  return orderForSession(picked);
}

const SKILL_NAME: Record<FacetCode, string> = {
  R: 'reading', L: 'listening', S: 'spoken_production', W: 'written_production', D: 'listening',
  V: 'spoken_interaction', A: 'listening', C: 'reading', P: 'spoken_interaction', H: 'written_production',
};

function weightedSample<T>(xs: readonly T[], w: (x: T) => number, rng: Rng): T {
  const ws = xs.map(w);
  const total = ws.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return xs[Math.floor(rng.next() * xs.length)]!;
  let r = rng.next() * total;
  for (let k = 0; k < xs.length; k++) {
    r -= ws[k]!;
    if (r < 0) return xs[k]!;
  }
  return xs[xs.length - 1]!;
}

/** ≤ MAX_CLUSTER_RUN same cluster in a row; near-synonyms ≥ NEW_SYNONYM_MIN_GAP apart (greedy, keeps order otherwise). */
export function orderForSession<T extends { unit: { clusterId?: string; synonymGroup?: string } }>(items: readonly T[]): T[] {
  const rest = [...items];
  const out: T[] = [];
  const ok = (x: T) => {
    const c = x.unit.clusterId;
    if (c && out.length >= MAX_CLUSTER_RUN && out.slice(-MAX_CLUSTER_RUN).every((y) => y.unit.clusterId === c)) return false;
    const s = x.unit.synonymGroup;
    if (s && out.slice(-(NEW_SYNONYM_MIN_GAP - 1)).some((y) => y.unit.synonymGroup === s)) return false;
    return true;
  };
  // Among the items allowed next, take the one whose cluster/synonym group has most items left (spreads groups out).
  const pressure = (x: T) => rest.filter((y) => (x.unit.clusterId && y.unit.clusterId === x.unit.clusterId) || (x.unit.synonymGroup && y.unit.synonymGroup === x.unit.synonymGroup)).length;
  while (rest.length) {
    let k = -1;
    let best = -1;
    rest.forEach((x, idx) => {
      if (!ok(x)) return;
      const pr = pressure(x);
      if (pr > best) {
        best = pr;
        k = idx;
      }
    });
    out.push(rest.splice(k >= 0 ? k : 0, 1)[0]!);
  }
  return out;
}

export interface NearestAnswer {
  unit: ModelUnit;
  facet: FacetCode;
  correct: boolean;
  sure: boolean;
}

/** §6.3a: per block of 3 nearest answers, ≥ 2 correct and sure → θ = min(easiest correct d_eff, θ + 8) (never lowers). */
export function applyNearestJumps(model: LearnerModel, answers: readonly NearestAnswer[]): void {
  for (let k = 0; k + NEAREST_FALLBACK.jumpEvery <= answers.length; k += NEAREST_FALLBACK.jumpEvery) {
    const block = answers.slice(k, k + NEAREST_FALLBACK.jumpEvery);
    const good = block.filter((a) => a.correct && a.sure);
    if (good.length < NEAREST_FALLBACK.jumpMinCorrect) continue;
    const first = good[0]!;
    const key = `skill:${SKILL_NAME[first.facet]}`;
    const theta = model.theta(key);
    const easiest = Math.min(...good.map((a) => model.dEff(a.unit, a.facet)));
    const next = Math.min(easiest, theta + NEAREST_FALLBACK.jumpMax);
    if (next > theta) model.setTheta(key, next);
  }
}
