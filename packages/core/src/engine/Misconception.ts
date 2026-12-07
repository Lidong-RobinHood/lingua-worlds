// ALGORITHMS §26.4 misconception flag (sure + wrong): re-ask 3–5 items later in another context, unseen contexts
// for the next two scheduled reviews, one error-bank row (source 'review').
import type { FacetCode } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { ErrorBankRow, ErrorCategory } from '../model/rows';
import type { Rng } from '../ports/platform';
import { REASK_AFTER, REASK_MAX_PER_SESSION } from '../config/defaults';
export { REASK_AFTER, REASK_MAX_PER_SESSION };

const UNSEEN_REVIEWS = 2;
const CATEGORIES: ReadonlySet<string> = new Set<ErrorCategory>(['OR', 'PU', 'GR', 'LX', 'RG', 'CD', 'PR', 'TK', 'SP', 'ACC', 'INT']);

export function reaskOffset(rng: Rng): number {
  const [lo, hi] = REASK_AFTER;
  return lo + Math.floor(rng.next() * (hi - lo + 1));
}

/** Inserts the re-ask `offset` items after `current`, but never into the natural/culture tail of the plan. */
export function insertReask<T extends { kind: string }>(items: readonly T[], current: number, offset: number, item: T): T[] {
  // the re-ask stays inside the current practice stretch: before the next floor or deep-session block item
  let tail = items.findIndex((x, k) => k > current && x.kind !== 'review' && x.kind !== 'new' && x.kind !== 'echo');
  if (tail < 0) tail = items.length;
  const at = Math.min(current + 1 + offset, tail);
  return [...items.slice(0, at), item, ...items.slice(at)];
}

/** The plan-item id of a unit/facet's re-ask (one id per item and session). */
export const reaskId = (unitId: string, facet: FacetCode): string => `reask:${unitId}|${facet}`;

/**
 * §9.4 / §26.4 (2): queues the re-ask of a missed item `offset` (3–5) items later. Bounded: an item is re-asked at
 * most `REASK_MAX_PER_SESSION` times per session (a re-ask that is missed again goes to FSRS, never into a loop), and
 * a re-ask that cannot come at least `REASK_AFTER[0]` items later in the practice stretch is dropped instead of being
 * squeezed in back to back. Returns `items` itself when nothing is queued.
 */
export function queueReask<T extends { kind: string; id: string }>(items: readonly T[], current: number, offset: number, item: T): T[] {
  if (items.filter((x) => x.id === item.id).length >= REASK_MAX_PER_SESSION) return items as T[];
  let tail = items.findIndex((x, k) => k > current && x.kind !== 'review' && x.kind !== 'new' && x.kind !== 'echo');
  if (tail < 0) tail = items.length;
  if (tail - (current + 1) < REASK_AFTER[0]) return items as T[];
  return insertReask(items, current, offset, item);
}

/** True while fewer than two reviews from later sessions followed the unit/facet's latest misconception. */
export function needsUnseenContext(events: readonly ReviewEvent[], unitId: string, facet: FacetCode): boolean {
  const voided = new Set(events.filter((e) => e.voidsEventId).map((e) => e.voidsEventId));
  const own = events.filter((e) => e.unitId === unitId && e.facet === facet && e.kind === 'review' && !voided.has(e.id)).sort((a, b) => a.ts - b.ts);
  const lastM = [...own].reverse().find((e) => e.misconception);
  if (!lastM) return false;
  return own.filter((e) => e.ts > lastM.ts && e.sessionId !== lastM.sessionId).length < UNSEEN_REVIEWS;
}

/** One error-bank row per distinct error (same unit, tag and wrong form); repeats raise `occurrences`. */
export function errorBankEntry(i: { event: ReviewEvent; expected: string; kind: string; explanation: string; existing: readonly ErrorBankRow[]; id: string }): ErrorBankRow | undefined {
  const e = i.event;
  if (!e.misconception) return undefined;
  const original = e.response?.text ?? '';
  const prefix = e.errorTags?.[0]?.split('-')[0] ?? '';
  const category = (CATEGORIES.has(prefix) ? prefix : i.kind === 'lexeme' ? 'LX' : 'GR') as ErrorCategory;
  const tag = e.errorTags?.[0] ?? category;
  const prev = i.existing.find((r) => r.unitId === e.unitId && r.tag === tag && r.original === original);
  if (prev) return { ...prev, occurrences: prev.occurrences + 1, lastSeen: e.ts, updatedAt: e.ts };
  return { id: i.id, profileId: e.profileId, category, tag, unitId: e.unitId, source: 'review', original, corrected: i.expected, explanation: i.explanation, occurrences: 1, firstSeen: e.ts, lastSeen: e.ts, updatedAt: e.ts };
}
