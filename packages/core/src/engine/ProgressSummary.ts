// UI_SPEC §3.11 Progress v1 and ALGORITHMS §8.4: counters from the honest-mastery fold. Only `mastered` is
// counted, "needs refresh" beside it; units whose mastery facets are all receptive are "mastered for
// reading/listening"; S is the spoken track ("self-checked" when only self-compare evidence, else "verified").
import type { FacetCode } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import { masteryFacetsOf } from '../scheduler/FacetService';
import type { FacetFlags, FacetUnit } from '../scheduler/FacetService';
import { foldMastery, unitMastery } from './MasteryService';
import type { UnitMasteryState } from './MasteryService';
import { rulerLabel } from './LearnerModel';

const PRODUCTIVE: readonly FacetCode[] = ['W', 'S', 'V', 'P'];

export interface MasteryCounts {
  mastered: number;
  needsRefresh: number;
}

export interface ProgressSummary {
  productive: MasteryCounts;
  /** "mastered for reading/listening" (§8.1 rule 6b). */
  receptive: MasteryCounts;
  learning: number;
  spoken: { selfChecked: number; verified: number };
}

export function progressSummary(i: { units: readonly FacetUnit[]; events: readonly ReviewEvent[]; dayOf: (ts: number) => string; flags?: FacetFlags; poolStatus?: (unitId: string) => 'learning' | 'ok' }): ProgressSummary {
  const states = foldMastery(i.events, i.dayOf);
  const byId = new Map(i.events.map((e) => [e.id, e]));
  const out: ProgressSummary = { productive: { mastered: 0, needsRefresh: 0 }, receptive: { mastered: 0, needsRefresh: 0 }, learning: 0, spoken: { selfChecked: 0, verified: 0 } };
  for (const u of i.units) {
    const facets = masteryFacetsOf(u, i.flags ?? {});
    const { state } = unitMastery(facets, states, u.id, { poolShort: i.poolStatus?.(u.id) === 'learning' });
    if (state === 'learning') out.learning++;
    else if (state !== 'new') {
      const bucket = facets.some((f) => PRODUCTIVE.includes(f)) ? out.productive : out.receptive;
      if (state === 'mastered') bucket.mastered++;
      else bucket.needsRefresh++;
    }
    const s = states.get(`${u.id}|S`);
    if (s?.masteredAt !== undefined && s.needsRefreshSince === undefined) {
      const ids = [...s.recalls.map((r) => r.eventId), ...(s.transferEventId ? [s.transferEventId] : [])];
      const selfOnly = ids.every((id) => byId.get(id)?.spokenRoute === 'selfCompare');
      if (selfOnly) out.spoken.selfChecked++;
      else out.spoken.verified++;
    }
  }
  return out;
}

/** Path map (UI_SPEC §3.18): every unit's display state from the same honest-mastery fold as the counters above. */
export function unitStates(i: { units: readonly FacetUnit[]; events: readonly ReviewEvent[]; dayOf: (ts: number) => string; flags?: FacetFlags; poolStatus?: (unitId: string) => 'learning' | 'ok' }): Record<string, UnitMasteryState> {
  const states = foldMastery(i.events, i.dayOf);
  const out: Record<string, UnitMasteryState> = {};
  for (const u of i.units) out[u.id] = unitMastery(masteryFacetsOf(u, i.flags ?? {}), states, u.id, { poolShort: i.poolStatus?.(u.id) === 'learning' }).state;
  return out;
}

/** Ruler ticks from the pack levels on the 0–100 scale, labelled like §6.5 ("≈ N2 (B1–B2)"). */
export function rulerTicks(levels: readonly { label: string; cefrApprox: string; d0: number }[]): { position: number; label: string }[] {
  return [...levels].sort((a, b) => a.d0 - b.d0).map((l) => ({ position: l.d0, label: rulerLabel(l) }));
}
