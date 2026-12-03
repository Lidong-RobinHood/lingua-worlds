// ALGORITHMS §6.1 learner model (ADR-0004 amended by ADR-0025: θ is the frontier, predict(θ = d_eff) = 85 %)
// and §6.5 seeds and ruler. Pure; rebuilt deterministically from seeds + review events.
import { FRONTIER_TAU, GUESS, RECEPTION_ONLY_PRODUCTIVE_DISCOUNT, SKILL_OFFSET_FALLBACK, SLIP, THETA_K } from '../config/defaults';
import type { FacetCode, Skill } from '../model/enums';

/** Skills that have learner-model cells (the facet skills of §2.1). */
export type ModelSkill = 'reading' | 'listening' | 'spoken_production' | 'spoken_interaction' | 'written_production';
export const MODEL_SKILLS: readonly ModelSkill[] = ['reading', 'listening', 'spoken_production', 'spoken_interaction', 'written_production'];
/** §2.1 facet → skill. */
export const SKILL_OF: Record<FacetCode, ModelSkill> = {
  R: 'reading', L: 'listening', S: 'spoken_production', W: 'written_production', D: 'listening',
  V: 'spoken_interaction', A: 'listening', C: 'reading', P: 'spoken_interaction', H: 'written_production',
};

export type GuessFormat = keyof typeof GUESS;

/** Curriculum manifest `frontier` + `skillOffsets` (+ `skillOffsetOverrides`, keys "cluster:<id>,<id>"). */
export interface FrontierParams {
  targetSuccess: number;
  band: [number, number];
  widenTo: [number, number];
  prereqThreshold: number;
  thetaMax: number;
  skillOffsets: Partial<Record<Skill, number>>;
  skillOffsetOverrides: Record<string, Partial<Record<Skill, number>>>;
}

export interface ModelUnit {
  id: string;
  difficulty: number;
  clusterId?: string;
  /** the unit's own `skills[skill].offset` (wins over pack values). */
  skillOffsets?: Partial<Record<Skill, number>>;
}

export interface Cell {
  theta: number;
  se: number;
  n: number;
  fallbackMode?: boolean;
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const logit = (p: number) => Math.log(p / (1 - p));
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** δ = τ · logit((target − g_typed) / (1 − g_typed − slip)); 13.5 at the defaults. */
export function frontierDelta(p: Pick<FrontierParams, 'targetSuccess'>): number {
  return FRONTIER_TAU * logit((p.targetSuccess - GUESS.typed) / (1 - GUESS.typed - SLIP));
}

/** `d_eff − θ` window of a probability band for typed formats. */
export function bandWindow(p: FrontierParams, band: [number, number]): [number, number] {
  const d = frontierDelta(p);
  const x = (q: number) => d - FRONTIER_TAU * logit((q - GUESS.typed) / (1 - GUESS.typed - SLIP));
  return [x(band[1]), x(band[0])];
}

export function inBand(prob: number, band: readonly [number, number]): boolean {
  return prob >= band[0] - 1e-9 && prob <= band[1] + 1e-9;
}

export class LearnerModel {
  private readonly cells = new Map<string, Cell>();
  /** direct (non-cluster) part of each skill cell, combined with the cluster cells into `skill:<s>`. */
  private readonly direct = new Map<ModelSkill, Cell>();
  readonly delta: number;

  constructor(readonly params: FrontierParams) {
    this.delta = frontierDelta(params);
  }

  seedSkill(s: ModelSkill, theta: number): void {
    const t = clamp(theta, 0, this.params.thetaMax);
    this.direct.set(s, { theta: t, se: 12, n: 0 });
    for (const k of [...this.cells.keys()]) if (k.endsWith(`|${s}`)) this.cells.delete(k);
    this.cells.set(`skill:${s}`, { theta: t, se: 12, n: 0 });
  }

  /** Sets a cell's θ (placement bracket, nearest jump); keeps n. */
  setTheta(key: string, theta: number): void {
    const c = this.cells.get(key) ?? { theta: 0, se: 12, n: 0 };
    this.cells.set(key, { ...c, theta: clamp(theta, 0, this.params.thetaMax) });
    if (key.startsWith('skill:')) {
      const s = key.slice(6) as ModelSkill;
      const d = this.direct.get(s) ?? { theta: 0, se: 12, n: 0 };
      this.direct.set(s, { ...d, theta: clamp(theta, 0, this.params.thetaMax) });
      for (const k of [...this.cells.keys()]) if (k.startsWith('cluster:') && k.endsWith(`|${s}`)) this.cells.set(k, { ...this.cells.get(k)!, theta: clamp(theta, 0, this.params.thetaMax) });
    }
  }

  cell(key: string): Cell | undefined {
    return this.cells.get(key);
  }
  theta(key: string): number {
    return this.cells.get(key)?.theta ?? 0;
  }
  cellsSnapshot(): Record<string, Cell> {
    return Object.fromEntries([...this.cells.entries()].map(([k, v]) => [k, { ...v }]));
  }

  offset(u: ModelUnit, facet: FacetCode): number {
    const s = SKILL_OF[facet];
    const own = u.skillOffsets?.[s];
    if (own !== undefined) return own;
    if (u.clusterId) {
      for (const [key, o] of Object.entries(this.params.skillOffsetOverrides)) {
        if (key.startsWith('cluster:') && key.slice(8).split(',').includes(u.clusterId) && o[s] !== undefined) return o[s]!;
      }
    }
    return this.params.skillOffsets[s] ?? SKILL_OFFSET_FALLBACK[facet];
  }
  dEff(u: ModelUnit, facet: FacetCode): number {
    return u.difficulty + this.offset(u, facet);
  }
  /** Cell key used for prediction: the cluster cell when it exists, else the global skill cell. */
  keyFor(u: ModelUnit, facet: FacetCode): string {
    const s = SKILL_OF[facet];
    const ck = u.clusterId ? `cluster:${u.clusterId}|${s}` : undefined;
    return ck && this.cells.has(ck) ? ck : `skill:${s}`;
  }
  thetaFor(u: ModelUnit, facet: FacetCode): number {
    return this.theta(this.keyFor(u, facet));
  }
  predictAt(theta: number, u: ModelUnit, facet: FacetCode, format: GuessFormat): number {
    const g = GUESS[format];
    return g + (1 - g - SLIP) * sigmoid((theta - this.dEff(u, facet) + this.delta) / FRONTIER_TAU);
  }
  predict(u: ModelUnit, facet: FacetCode, format: GuessFormat): number {
    return this.predictAt(this.thetaFor(u, facet), u, facet, format);
  }

  /** §6.1 update. `early` forces THETA_K.early (nearest-content answers while n < 10, §6.3a). */
  update(u: ModelUnit, facet: FacetCode, format: GuessFormat, outcome: 0 | 1, weight: number, opts: { early?: boolean } = {}): void {
    const s = SKILL_OF[facet];
    const globalKey = `skill:${s}`;
    if (!this.cells.has(globalKey)) this.seedSkill(s, 0);
    const step = (c: Cell): Cell => {
      const p = this.predictAt(c.theta, u, facet, format);
      const k = c.n < 10 || opts.early ? THETA_K.early : Math.max(THETA_K.floor, THETA_K.late);
      const n = c.n + 1;
      return { ...c, theta: clamp(c.theta + k * weight * (outcome - p), 0, this.params.thetaMax), n, se: Math.max(2, 12 / Math.sqrt(1 + n)) };
    };
    if (u.clusterId) {
      const ck = `cluster:${u.clusterId}|${s}`;
      const base = this.cells.get(ck) ?? { theta: this.theta(globalKey), se: 12, n: 0 };
      this.cells.set(ck, step(base));
    } else {
      this.direct.set(s, step(this.direct.get(s) ?? { theta: this.theta(globalKey), se: 12, n: 0 }));
    }
    this.recomputeGlobal(s);
  }

  private recomputeGlobal(s: ModelSkill): void {
    const parts: Cell[] = [];
    const d = this.direct.get(s);
    if (d) parts.push(d);
    for (const [k, c] of this.cells) if (k.startsWith('cluster:') && k.endsWith(`|${s}`)) parts.push(c);
    const n = parts.reduce((a, c) => a + c.n, 0);
    const theta = n > 0 ? parts.reduce((a, c) => a + c.theta * c.n, 0) / n : (d?.theta ?? 0);
    const prev = this.cells.get(`skill:${s}`);
    this.cells.set(`skill:${s}`, { ...(prev ?? {}), theta, n, se: Math.max(2, 12 / Math.sqrt(1 + n)) });
  }
}

/** §6.5 per-skill seed: θ_s = d0 + offset(s) (− 10 for productive skills when the framework tests reception only). */
export function seedThetas(d0: number, offsets: Partial<Record<Skill, number>>, receptionOnly: boolean): Record<ModelSkill, number> {
  const out = {} as Record<ModelSkill, number>;
  for (const s of MODEL_SKILLS) {
    const productive = s === 'spoken_production' || s === 'spoken_interaction' || s === 'written_production';
    out[s] = d0 + (offsets[s] ?? 0) - (receptionOnly && productive ? RECEPTION_ONLY_PRODUCTIVE_DISCOUNT : 0);
  }
  return out;
}

/** §6.5 ruler tick: "≈ N2 (B1–B2)" — the official range, never a single optimistic label. */
export function rulerLabel(level: { label: string; cefrApprox: string }): string {
  return level.label === level.cefrApprox ? `≈ ${level.label}` : `≈ ${level.label} (${level.cefrApprox})`;
}

/** §6.5 ruler tick for a displayed position: the highest level whose d0 ≤ position ("≈ N2 (B1–B2)"). */
export function rulerFor(position: number, levels: readonly { label: string; cefrApprox: string; d0: number }[]): { label: string; level?: string } {
  const sorted = [...levels].sort((a, b) => a.d0 - b.d0);
  const at = [...sorted].reverse().find((l) => l.d0 <= position + 1e-9);
  if (at) return { label: rulerLabel(at), level: at.label };
  return sorted[0] ? { label: `< ${rulerLabel(sorted[0])}` } : { label: `≈ ${Math.round(position)}` };
}
