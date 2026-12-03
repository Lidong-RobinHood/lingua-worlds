// ALGORITHMS §4 sibling burying: after a review, other facets of the same unit and the register-variant group
// that are due today wait until tomorrow (FSRS state untouched). Leakage burying lasts for the session only.
import { OVERDUE_GUARANTEE_DAYS } from '../config/defaults';
import type { CardRow } from '../model/rows';
import type { Clock } from '../ports/platform';

const DAY = 86_400_000;

export interface SiblingUnit {
  id: string;
  variantGroupId?: string;
  /** errorCloze units: the unit they were made from (siblings of each other). */
  originUnitId?: string;
}

function siblingUnitIds(unitId: string, units: readonly SiblingUnit[]): Set<string> {
  const u = units.find((x) => x.id === unitId);
  const ids = new Set([unitId]);
  if (!u) return ids;
  for (const o of units) {
    if (u.variantGroupId && o.variantGroupId === u.variantGroupId) ids.add(o.id);
    if (u.originUnitId && o.originUnitId === u.originUnitId) ids.add(o.id);
  }
  return ids;
}

/**
 * Returns the sibling cards to bury after `reviewed` was answered. `reviewedToday` holds "unitId|facet" keys
 * already reviewed on this local day. A card overdue by more than OVERDUE_GUARANTEE_DAYS that was buried until
 * today is exempt (buried at most once).
 */
export function buryAfterReview(reviewed: CardRow, cards: readonly CardRow[], units: readonly SiblingUnit[], clock: Clock, reviewedToday: ReadonlySet<string>): CardRow[] {
  const now = clock.now();
  const today = clock.localDayKey(now);
  const tomorrow = clock.localDayKey(new Date(now.getTime() + DAY));
  const ids = siblingUnitIds(reviewed.unitId, units);
  const out: CardRow[] = [];
  for (const c of cards) {
    if (!ids.has(c.unitId) || (c.unitId === reviewed.unitId && c.facet === reviewed.facet)) continue;
    if (c.status !== 'active' || clock.localDayKey(new Date(c.due)) > today || reviewedToday.has(`${c.unitId}|${c.facet}`)) continue;
    if (c.buriedUntilDay && c.buriedUntilDay > today) continue; // already buried
    const overdueDays = (now.getTime() - c.due) / DAY;
    if (overdueDays > OVERDUE_GUARANTEE_DAYS && c.buriedUntilDay !== undefined && c.buriedUntilDay <= today) continue;
    out.push({ ...c, buriedUntilDay: tomorrow, updatedAt: now.getTime() });
  }
  return out;
}

/** True when the card may be shown today (not buried until a later day). */
export function isBuried(c: CardRow, todayKey: string): boolean {
  return c.buriedUntilDay !== undefined && c.buriedUntilDay > todayKey;
}

const MIN_LEAK_CHARS = 2;

/** Units (other than `shownUnitId`) whose answer surface appears in the shown context: skip them this session. */
export function leakedUnits(shownText: string, shownUnitId: string, candidates: readonly { unitId: string; surfaces: readonly string[] }[]): string[] {
  const hay = shownText.toLocaleLowerCase();
  return candidates.filter((c) => c.unitId !== shownUnitId && c.surfaces.some((s) => s.length >= MIN_LEAK_CHARS && hay.includes(s.toLocaleLowerCase()))).map((c) => c.unitId);
}
