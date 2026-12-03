// ALGORITHMS §15 new-item budget (M2a subset: NEW_CAP × intake multiplier, guard applied; the forecast is M4)
// and §16 backlog guard. Pure.
import { BACKLOG_EXIT_OK_DAYS, BACKLOG_MILD, BACKLOG_SEVERE, EST_SEC, NEW_CAP, OVERDUE_GUARANTEE_DAYS, REVIEW_SHARE_CAP, UNLOCKED_FACET_NEW_COST } from '../config/defaults';
import type { BacklogLevel, FacetCode, Profile } from '../model/enums';
import type { CardRow } from '../model/rows';

const DAY = 86_400_000;
const PRODUCTION: ReadonlySet<FacetCode> = new Set(['S', 'W', 'V', 'P', 'H']);

export function dailyNewBudget(profile: Profile, guard: BacklogLevel, intakeMultiplier = 1): number {
  const n = Math.round(NEW_CAP[profile] * intakeMultiplier);
  return guard === 'severe' ? 0 : guard === 'mild' ? Math.floor(n * 0.5) : n;
}

/** remainingToday = budget − introduced units today − 0.5 × facets unlocked and introduced today. */
export function remainingNewToday(budget: number, introducedUnitsToday: number, unlockedFacetsToday: number): number {
  return Math.max(0, Math.floor(budget - introducedUnitsToday - UNLOCKED_FACET_NEW_COST * unlockedFacetsToday));
}

export function reviewBudgetMinPerDay(weeklyMinutesTarget: number): number {
  return (REVIEW_SHARE_CAP * weeklyMinutesTarget) / 7;
}

export function backlogRatio(cards: readonly CardRow[], now: number, weeklyMinutesTarget: number): number {
  const dueSec = cards.filter((c) => c.status === 'active' && c.due <= now).reduce((s, c) => s + EST_SEC[c.facet], 0);
  return dueSec / 60 / Math.max(1e-9, reviewBudgetMinPerDay(weeklyMinutesTarget));
}

export interface GuardState {
  level: BacklogLevel;
  okDays: number;
  lastDay: string;
}

/** Level from today's ratio; a raised level only drops back to ok after 3 consecutive days with ratio ≤ 1.0. */
export function nextGuardState(prev: GuardState | undefined, ratio: number, todayKey: string): GuardState {
  const raw: BacklogLevel = ratio > BACKLOG_SEVERE ? 'severe' : ratio > BACKLOG_MILD ? 'mild' : 'ok';
  if (!prev || prev.level === 'ok') return { level: raw, okDays: 0, lastDay: todayKey };
  const rank = { ok: 0, mild: 1, severe: 2 } as const;
  if (raw !== 'ok') return { level: rank[raw] > rank[prev.level] ? raw : prev.level, okDays: 0, lastDay: todayKey };
  const okDays = prev.lastDay === todayKey ? prev.okDays : prev.okDays + 1;
  return okDays >= BACKLOG_EXIT_OK_DAYS ? { level: 'ok', okDays: 0, lastDay: todayKey } : { level: prev.level, okDays, lastDay: todayKey };
}

export function backlogPriority(c: CardRow, now: number, retrievability: (c: CardRow) => number): number {
  const overdueDays = Math.max(0, (now - c.due) / DAY);
  return (
    (1 - retrievability(c)) * (PRODUCTION.has(c.facet) ? 1.5 : 1) * (1 + Math.min(2, overdueDays / Math.max(1, c.stability))) * (1 + 0.2 * Math.min(c.lapses, 5)) +
    (overdueDays > OVERDUE_GUARANTEE_DAYS ? 0.5 : 0)
  );
}

/** Tier above every formula value for the overdue guarantee (ADR-0038). */
const GUARANTEE_TIER = 1000;

/**
 * §16 due-queue order under a guard (highest first). ADR-0038: cards overdue > OVERDUE_GUARANTEE_DAYS come before
 * every other card, oldest first, so they always land in the first 2 days' cut ("Unit tests" line of §16); the
 * rest keep the §16 priority formula.
 */
export function guardOrder(c: CardRow, now: number, retrievability: (c: CardRow) => number): number {
  const overdueDays = (now - c.due) / DAY;
  return overdueDays > OVERDUE_GUARANTEE_DAYS ? GUARANTEE_TIER + overdueDays : backlogPriority(c, now, retrievability);
}

