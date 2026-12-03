// Shared effect types for ALGORITHMS §6.4 placement, §26.2 jump-ahead challenge and §26.7 vocabulary test.
// The engine services are pure: they return these effects and the caller writes them through the repositories
// (DATA_MODEL `knowledge` and `cards`). By construction no effect can touch `mastery` (golden rule 6: probes,
// challenges and priors never grant mastery).
import type { FacetCode } from '../model/enums';
import type { ModelSkill } from './LearnerModel';

const DAY = 86_400_000;

/**
 * A `knowledge` row write (DATA_MODEL: K 0–1, source, inferred, confidence).
 * - `raise`: K := max(existing, K) — inference and priors never lower K.
 * - `cap`: K := min(existing, K) — a failure caps the descendants.
 * - `set`: K := K — explicit reset (spot-check failure, probation failure).
 */
export interface KnowledgeWrite {
  unitId: string;
  skill: ModelSkill;
  K: number;
  mode: 'raise' | 'cap' | 'set';
  source: 'probe';
  inferred: 0 | 1;
  confidence: 'normal' | 'low';
}

/** A card seeded as already known (FSRS state Review). Seeding is explicit, never a side effect of applying an event. */
export interface CardSeed {
  unitId: string;
  facet: FacetCode;
  state: 2;
  stability: number;
  difficulty: number;
  due: number;
  seededBy: 'probe' | 'challenge';
  probationUntil?: number;
}

export function cardSeed(unitId: string, facet: FacetCode, now: number, stabilityDays: number, difficulty: number, seededBy: CardSeed['seededBy'], probationUntil?: number): CardSeed {
  return { unitId, facet, state: 2, stability: stabilityDays, difficulty, due: now + Math.round(stabilityDays * DAY), seededBy, ...(probationUntil !== undefined ? { probationUntil } : {}) };
}

/** Units with their soft links (installed prerequisites and the earlier spiral pass). */
export interface GraphUnit {
  id: string;
  prereqs?: readonly string[];
  spiralOf?: string | null;
}

const parentsOf = (u: GraphUnit | undefined): string[] => (u ? [...(u.prereqs ?? []), ...(u.spiralOf ? [u.spiralOf] : [])] : []);

/** Ancestors of `id` (transitive prereqs ∪ spiralOf among the given units) with their hop distance (BFS, shortest). */
export function ancestorsWithDistance(units: readonly GraphUnit[], id: string): Map<string, number> {
  const byId = new Map(units.map((u) => [u.id, u]));
  const out = new Map<string, number>();
  let frontier = [id];
  for (let dist = 1; frontier.length; dist++) {
    const next: string[] = [];
    for (const f of frontier) {
      for (const p of parentsOf(byId.get(f))) {
        if (p === id || out.has(p) || !byId.has(p)) continue;
        out.set(p, dist);
        next.push(p);
      }
    }
    frontier = next;
  }
  return out;
}

/** Descendants of `id` (every unit that has `id` among its ancestors). */
export function descendantsOf(units: readonly GraphUnit[], id: string): string[] {
  return units.filter((u) => u.id !== id && ancestorsWithDistance(units, u.id).has(id)).map((u) => u.id);
}

/** Applies writes in order to a K lookup keyed `<unitId>|<skill>` (previews, tests; repositories do the same). */
export function applyKnowledgeWrites(current: ReadonlyMap<string, number>, writes: readonly KnowledgeWrite[]): Map<string, number> {
  const out = new Map(current);
  for (const w of writes) {
    const key = `${w.unitId}|${w.skill}`;
    const k = out.get(key) ?? 0;
    out.set(key, w.mode === 'set' ? w.K : w.mode === 'cap' ? Math.min(k, w.K) : Math.max(k, w.K));
  }
  return out;
}
