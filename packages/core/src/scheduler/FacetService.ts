// ALGORITHMS §2: facet plans by unit kind, introduction and unlocking. Pure: unlocking is a function of the
// card that was just applied, so replaying the event log reproduces it.
import { FACET_UNLOCK_STABILITY_DAYS } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { CardRow } from '../model/rows';
import { newCardRow } from './SchedulerService';

export type FacetUnitKind = 'lexeme' | 'chunk' | 'grammar' | 'script' | 'pron' | 'variant' | 'culture' | 'pragmatics' | 'proverb' | 'errorCloze' | 'mined' | 'captured';

export interface FacetUnit {
  id: string;
  kind: FacetUnitKind | string;
  /** Lexemes/mined: pack flag, learner flag or error-bank appearance (§2.2 "Active"). */
  active?: boolean;
  recognitionOnly?: boolean;
  /** Proverbs: the learner tapped "keep". */
  kept?: boolean;
}

export interface FacetFlags {
  /** §2.2 listening-first entry (pack `lexemeEntry` for the class or `profileLangs.lexemeEntry`). */
  lexemeEntry?: 'read' | 'listen';
  /** Pack handwriting capability enabled (script units R → H). */
  handwriting?: boolean;
  /** §20 production gate for variants (base unit mastered and register allows production). */
  productionAllowed?: (unitId: string) => boolean;
}

export interface FacetPlan {
  entry: FacetCode[];
  all: FacetCode[];
  unlocks: Partial<Record<FacetCode, FacetCode[]>>;
  /** Unit-mastery facets (§8.4); S is reported on the spoken track and never listed here. */
  mastery: FacetCode[];
}

function plan(entry: FacetCode[], unlocks: Partial<Record<FacetCode, FacetCode[]>>, mastery: FacetCode[]): FacetPlan {
  const all: FacetCode[] = [...entry];
  for (const ts of Object.values(unlocks)) for (const t of ts ?? []) if (!all.includes(t)) all.push(t);
  return { entry, all, unlocks, mastery };
}

/** §2.2 table. */
export function facetPlan(u: FacetUnit, flags: FacetFlags): FacetPlan {
  const prod = flags.productionAllowed?.(u.id) ?? false;
  switch (u.kind) {
    case 'lexeme': {
      const listen = flags.lexemeEntry === 'listen';
      const first: FacetCode = listen ? 'L' : 'R';
      const second: FacetCode = listen ? 'R' : 'L';
      if (!u.active) return plan([first], { [first]: [second] }, ['R']);
      return plan([first], listen ? { L: ['R'], R: ['W'], W: ['S'] } : { R: ['L', 'W'], W: ['S'] }, ['R', 'W']);
    }
    case 'chunk':
      return plan(['R'], { R: ['L', 'W'], W: ['S'] }, ['R', 'W']);
    case 'grammar':
      return u.recognitionOnly ? plan(['R'], { R: ['L'] }, ['R']) : plan(['W'], { W: ['L', 'S'] }, ['W']);
    case 'script':
      return plan(['R'], flags.handwriting ? { R: ['H'] } : {}, ['R']);
    case 'pron':
      return plan(['A'], { A: ['S'] }, ['A']);
    case 'variant':
      return plan(['D', 'R'], { D: ['V'], V: ['S'] }, prod ? ['D', 'V'] : ['D']);
    case 'culture':
      return plan(['C'], {}, ['C']);
    case 'pragmatics':
      return plan(['P'], {}, ['P']);
    case 'proverb':
      return plan(['R'], u.kept ? { R: ['W'] } : {}, ['R']);
    case 'errorCloze':
      return plan(['W'], {}, ['W']);
    case 'mined':
    case 'captured':
      return plan(['R'], u.active ? { R: ['L', 'W'] } : { R: ['L'] }, ['R']);
    default:
      return plan(['R'], {}, ['R']);
  }
}

/** recognitionOnly units never get S/W/V facets (§2.2). */
function allowed(u: FacetUnit, f: FacetCode): boolean {
  return !(u.recognitionOnly && (f === 'S' || f === 'W' || f === 'V'));
}

export function masteryFacetsOf(u: FacetUnit, flags: FacetFlags): FacetCode[] {
  return facetPlan(u, flags).mastery.filter((f) => allowed(u, f));
}

/** §2.3 introduceUnit: entry facets active, every other facet of the plan locked. */
export function introduceFacets(u: FacetUnit, profileId: string, now: Date, flags: FacetFlags): CardRow[] {
  const p = facetPlan(u, flags);
  return p.all
    .filter((f) => allowed(u, f))
    .map((f) => (p.entry.includes(f) ? { ...newCardRow(profileId, u.id, f, now), introducedAt: now.getTime() } : newCardRow(profileId, u.id, f, now, 'locked')));
}

/** §2.3 onCardApplied: once the applied card reaches the unlock stability, its locked targets become `ready`. */
export function unlockAfterApply(u: FacetUnit, applied: CardRow, unitCards: CardRow[], now: Date, flags: FacetFlags): CardRow[] {
  if (applied.stability < FACET_UNLOCK_STABILITY_DAYS) return [];
  const targets = facetPlan(u, flags).unlocks[applied.facet] ?? [];
  const out: CardRow[] = [];
  for (const target of targets) {
    const t = unitCards.find((c) => c.facet === target);
    if (!t || t.status !== 'locked') continue;
    if ((target === 'V' || (u.kind === 'variant' && target === 'S')) && !(flags.productionAllowed?.(u.id) ?? false)) continue; // §20 gate
    out.push({ ...t, status: 'ready', unlockedAt: now.getTime(), updatedAt: now.getTime() });
  }
  return out;
}
