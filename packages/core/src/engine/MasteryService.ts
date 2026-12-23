// ALGORITHMS §8 honest mastery: a deterministic fold over the review log (append-only evidence, golden rule 6).
import { MASTERY_MIN_GAP_DAYS, MASTERY_RECALLS, MASTERY_RELAPSE_WINDOW_DAYS, PERCEPTION_MASTERY } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { ReviewEvent } from '../model/events';

const DAY = 86_400_000;
const daysBetween = (a: number, b: number) => (b - a) / DAY;

export interface FacetMastery {
  recalls: { eventId: string; ts: number; contextId?: string }[];
  transferEventId?: string;
  transferContextId?: string;
  masteredAt?: number;
  needsRefreshSince?: number;
  refreshedAt?: number;
  revokedAt?: number;
  usedHeldOutIds: string[];
}

function isTransfer(e: ReviewEvent, m: FacetMastery): boolean {
  if (e.taskFormat === 'pieces') return false; // ADR-0047: built from given pieces, never a transfer
  if (!e.correct || (e.hintsUsed ?? 0) > 0 || e.overridden) return false;
  const heldOut = (e.kind === 'transfer' || e.kind === 'review' || e.kind === 'audit') && e.heldOut === true && e.confidence === 'sure';
  if (heldOut) return !(e.contextId && m.usedHeldOutIds.includes(e.contextId));
  return e.kind === 'transfer' && (e.transferSource === 'conversation' || e.transferSource === 'writing' || e.transferSource === 'sentence');
}

/** Folds events (any order; sorted by ts) into per "unitId|facet" mastery states. `dayOf(ts)` = local day key. */
export function foldMastery(events: readonly ReviewEvent[], dayOf: (ts: number) => string): Map<string, FacetMastery> {
  const voided = new Set(events.filter((e) => e.voidsEventId).map((e) => e.voidsEventId));
  const out = new Map<string, FacetMastery>();
  const lastRated = new Map<string, number>();
  const sorted = [...events].sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
  for (const e of sorted) {
    if (e.voidsEventId || voided.has(e.id) || isRevisePractice(e)) continue;
    const key = `${e.unitId}|${e.facet}`;
    let m = out.get(key);
    if (!m) out.set(key, (m = { recalls: [], usedHeldOutIds: [] }));
    const prevRated = lastRated.get(key);
    if (e.rating !== undefined) lastRated.set(key, e.ts);
    step(m, e, prevRated, dayOf);
  }
  return out;
}

/** ADR-0108: a Revise answer about a unit the app has not taught that neither moved a card (no rating) nor seeded one
 * (no snapshot). It is evidence for the learner model, but the unit is not part of the learner's course by it. */
export const isRevisePractice = (e: ReviewEvent): boolean => e.origin === 'revise' && e.rating === undefined && e.fsrsAfter === undefined;

function revoke(m: FacetMastery, e: ReviewEvent): void {
  m.revokedAt = e.ts;
  if (m.transferContextId) m.usedHeldOutIds.push(m.transferContextId);
  delete m.masteredAt;
  delete m.needsRefreshSince;
  delete m.refreshedAt;
  delete m.transferEventId;
  delete m.transferContextId;
  m.recalls = [];
}

function step(m: FacetMastery, e: ReviewEvent, prevRated: number | undefined, dayOf: (ts: number) => string): void {
  // ADR-0061: a quiz answer moves FSRS a little but never touches mastery (no recall, no transfer, no lapse here)
  if (e.kind === 'quiz') return;
  if (e.kind === 'audit' && e.correct === false) return revoke(m, e);
  if (e.rating === 1 && m.masteredAt !== undefined) {
    if (m.needsRefreshSince !== undefined) {
      if (dayOf(e.ts) !== dayOf(m.needsRefreshSince)) revoke(m, e);
      return;
    }
    const relapse = m.refreshedAt !== undefined && daysBetween(m.refreshedAt, e.ts) < MASTERY_RELAPSE_WINDOW_DAYS && dayOf(e.ts) !== dayOf(m.refreshedAt);
    if (relapse) return revoke(m, e);
    m.needsRefreshSince = e.ts;
    return;
  }
  if (m.needsRefreshSince !== undefined && e.masteryEligible && e.taskFormat !== 'pieces' && e.ts > m.needsRefreshSince && dayOf(e.ts) !== dayOf(m.needsRefreshSince)) {
    delete m.needsRefreshSince;
    m.refreshedAt = e.ts;
    return;
  }
  if (e.masteryEligible && e.taskFormat !== 'pieces' && (e.kind === 'review' || e.kind === 'audit')) {
    const gapOk = prevRated !== undefined && daysBetween(prevRated, e.ts) >= MASTERY_MIN_GAP_DAYS;
    const last = m.recalls[m.recalls.length - 1];
    const spaced = !last || daysBetween(last.ts, e.ts) >= MASTERY_MIN_GAP_DAYS;
    const newContext = !m.recalls.some((r) => r.contextId === e.contextId);
    if (gapOk && spaced && newContext) m.recalls.push({ eventId: e.id, ts: e.ts, ...(e.contextId ? { contextId: e.contextId } : {}) });
  }
  if (m.transferEventId === undefined && isTransfer(e, m)) {
    m.transferEventId = e.id;
    if (e.heldOut && e.contextId) m.transferContextId = e.contextId;
  }
  if (m.recalls.length >= MASTERY_RECALLS && m.transferEventId !== undefined && m.masteredAt === undefined) m.masteredAt = e.ts;
}

export type UnitMasteryState = 'new' | 'learning' | 'mastered' | 'needs-refresh';

/**
 * §8.4: unit mastered ⇔ every mastery facet (S excluded by the facet plan) is mastered; "needs refresh" shown apart.
 * `poolShort` (§5 tiers, TEST_PLAN §4.3 item 9): a user unit with < 3 contexts or a pack unit flagged
 * `contextPoolShort` is never mastered and shows as "learning".
 */
export function unitMastery(masteryFacets: readonly FacetCode[], states: ReadonlyMap<string, FacetMastery>, unitId: string, opts: { poolShort?: boolean } = {}): { state: UnitMasteryState } {
  const ms = masteryFacets.map((f) => states.get(`${unitId}|${f}`));
  if (ms.every((m) => !m)) return { state: 'new' };
  if (opts.poolShort) return { state: 'learning' };
  if (ms.every((m) => m?.masteredAt !== undefined)) return { state: ms.some((m) => m!.needsRefreshSince !== undefined) ? 'needs-refresh' : 'mastered' };
  return { state: 'learning' };
}

/** §8.3 perception: 2 qualifying identification sessions ≥ 7 d apart + transfer accuracy ≥ 0.80. */
export function masteredPerception(sessions: readonly { ts: number; trials: number; correct: number; talkers: readonly string[] }[], transferAccuracy: number): boolean {
  const P = PERCEPTION_MASTERY;
  const ok = sessions.filter((s) => s.trials >= P.minTrials && s.correct / s.trials >= P.minAccuracy && new Set(s.talkers).size >= P.minTalkers).sort((a, b) => a.ts - b.ts);
  const spaced = ok.length >= 2 && daysBetween(ok[0]!.ts, ok[ok.length - 1]!.ts) >= P.minGapDays;
  return spaced && transferAccuracy >= P.transferAccuracy;
}
