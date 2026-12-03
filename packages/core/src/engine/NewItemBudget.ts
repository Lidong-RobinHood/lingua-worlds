// ALGORITHMS §15 new-item budget from the 30-day workload forecast. Pure and deterministic: the forecast walks the
// scheduler's Good path (SchedulerService.apply with rating Good) on projected copies of the cards.
// Day index 0 = today (from `todayStart`, the start of the local day); arrays have length H + 1.
import {
  EST_SEC,
  FORECAST_HORIZON_DAYS,
  FORECAST_PEAK_DAYS,
  FORECAST_PEAK_FACTOR,
  NEW_CAP,
  NEW_CARD_AGAIN_DEPTH,
  NEW_CARD_INTRO_REVIEWS,
} from '../config/defaults';
import type { BacklogLevel, Profile, Rating } from '../model/enums';
import type { CardRow } from '../model/rows';
import { newCardRow, type SchedulerService } from '../scheduler/SchedulerService';
import { remainingNewToday, reviewBudgetMinPerDay } from './Workload';

const DAY = 86_400_000;
const GOOD: Rating = 3;
const AGAIN: Rating = 1;
/** Safety bound on scheduler steps per path (learning steps are minutes apart). */
const MAX_STEPS = 64;

const dayIndex = (t: number, todayStart: number): number => Math.floor((t - todayStart) / DAY);

/**
 * Seconds per day (index 0..H) for the active cards: EST_SEC[facet] × 1.0 on the first due day d0 (overdue → today),
 * then the Good path with weight dr^k, plus one relearn of weight (1 − dr) on d0 + 1.
 */
export function forecastExisting(cards: readonly CardRow[], todayStart: number, H: number, dr: number, scheduler: SchedulerService): number[] {
  const load = new Array<number>(H + 1).fill(0);
  for (const card of cards) {
    if (card.status !== 'active') continue;
    const est = EST_SEC[card.facet];
    let c = card;
    let t = Math.max(card.due, todayStart);
    let w = 1;
    for (let k = 0; k < MAX_STEPS; k++) {
      const d = dayIndex(t, todayStart);
      if (d > H) break;
      load[d] = (load[d] ?? 0) + est * w;
      if (k === 0 && d + 1 <= H) load[d + 1] = (load[d + 1] ?? 0) + est * (1 - dr);
      c = scheduler.apply(c, GOOD, new Date(t), dr).next;
      t = Math.max(c.due, t + 1);
      w *= dr;
    }
  }
  return load;
}

const profileCache = new WeakMap<SchedulerService, Map<string, number[]>>();
/** Fixed simulation origin (any instant works: only day offsets are used). */
const ORIGIN = 0;

/**
 * Expected reviews of ONE new card on day k after introduction (index 0..H). Day 0 = introduction, counted as
 * 2 reviews (learning steps). Each later review splits into a Good branch (weight × dr) and an Again branch
 * (weight × (1 − dr): relearn the next day, then Good onwards), Again nesting depth ≤ 3. Memoised per scheduler/dr/H.
 */
export function newCardProfile(scheduler: SchedulerService, dr: number, H: number = FORECAST_HORIZON_DAYS): number[] {
  let byKey = profileCache.get(scheduler);
  if (!byKey) {
    byKey = new Map();
    profileCache.set(scheduler, byKey);
  }
  const key = `${dr}:${H}`;
  const hit = byKey.get(key);
  if (hit) return hit;

  const out = new Array<number>(H + 1).fill(0);
  out[0] = NEW_CARD_INTRO_REVIEWS;
  // Introduction: Good through the learning steps until the card graduates (all on day 0).
  let c = newCardRow('sim', 'sim', 'R', new Date(ORIGIN));
  let t = ORIGIN;
  for (let k = 0; k < MAX_STEPS; k++) {
    c = scheduler.apply(c, GOOD, new Date(t), dr).next;
    t = Math.max(c.due, t + 1);
    if (c.state === 2 || dayIndex(t, ORIGIN) > 0) break;
  }
  const walk = (card: CardRow, at: number, w: number, depth: number, steps: number): void => {
    const d = dayIndex(at, ORIGIN);
    if (d > H || steps >= MAX_STEPS) return;
    out[d] = (out[d] ?? 0) + w;
    const good = scheduler.apply(card, GOOD, new Date(at), dr).next;
    walk(good, Math.max(good.due, at + 1), w * dr, depth, steps + 1);
    if (depth < NEW_CARD_AGAIN_DEPTH) {
      const failed = scheduler.apply(card, AGAIN, new Date(at), dr).next;
      const relearnAt = at + DAY;
      const r = dayIndex(relearnAt, ORIGIN);
      if (r > H) return;
      out[r] = (out[r] ?? 0) + w * (1 - dr);
      const back = scheduler.apply(failed, GOOD, new Date(relearnAt), dr).next;
      walk(back, Math.max(back.due, relearnAt + 1), w * (1 - dr), depth + 1, steps + 2);
    }
  };
  walk(c, t, 1, 0, 0);
  byKey.set(key, out);
  return out;
}

export interface DailyBudgetInput {
  profile: Profile;
  weeklyMinutesTarget: number;
  dr: number;
  /** forecastExisting(...) in seconds, index 0..H. */
  existing: readonly number[];
  /** newCardProfile(...) in reviews, index 0..H. */
  perNew: readonly number[];
  /** Planning seconds per review of the new cards. */
  avgEstSec: number;
  guard: BacklogLevel;
  horizonDays?: number;
}

/**
 * §15: the largest N ≤ NEW_CAP[profile] whose 30-day load (existing + N new cards per day from today on) keeps the
 * mean ≤ the daily review budget and the week-1 peak ≤ 1.5 × that budget; then the guard (mild × 0.5, severe 0).
 */
export function dailyBudget(i: DailyBudgetInput): number {
  const cap = NEW_CAP[i.profile];
  if (cap === 0) return 0;
  const H = i.horizonDays ?? FORECAST_HORIZON_DAYS;
  const reviewBudgetSec = reviewBudgetMinPerDay(i.weeklyMinutesTarget) * 60;
  // cumNew[d] = Σ_{j=0..d−1} perNew[d − j] = reviews on day d from one card introduced on each of days 0..d−1
  const cumNew = new Array<number>(H + 1).fill(0);
  for (let d = 1; d <= H; d++) cumNew[d] = (cumNew[d - 1] ?? 0) + (i.perNew[d] ?? 0);
  for (let N = cap; N >= 0; N--) {
    let sum = 0;
    let peak = 0;
    for (let d = 1; d <= H; d++) {
      const load = (i.existing[d] ?? 0) + N * (cumNew[d] ?? 0) * i.avgEstSec;
      sum += load;
      if (d <= FORECAST_PEAK_DAYS) peak = Math.max(peak, load);
    }
    if (sum / H <= reviewBudgetSec && peak <= FORECAST_PEAK_FACTOR * reviewBudgetSec) return applyGuard(N, i.guard);
  }
  return 0;
}

function applyGuard(n: number, guard: BacklogLevel): number {
  return guard === 'severe' ? 0 : guard === 'mild' ? Math.floor(n * 0.5) : n;
}

export interface ForecastBudgetInput {
  profile: Profile;
  weeklyMinutesTarget: number;
  guard: BacklogLevel;
  cards: readonly CardRow[];
  /** Start of today's local day (ms). */
  todayStart: number;
  scheduler: SchedulerService;
  /** Defaults to scheduler.retentionFor(profile, 'R', guard). */
  dr?: number;
  /** Defaults to the mean EST_SEC over the active cards' facets (EST_SEC.R without cards). */
  avgEstSec?: number;
  horizonDays?: number;
}

/** §15 dailyBudget(lang, today) composed from the forecast. */
export function forecastNewBudget(i: ForecastBudgetInput): number {
  if (NEW_CAP[i.profile] === 0) return 0;
  const H = i.horizonDays ?? FORECAST_HORIZON_DAYS;
  const dr = i.dr ?? i.scheduler.retentionFor(i.profile, 'R', i.guard);
  const active = i.cards.filter((c) => c.status === 'active');
  const avgEstSec = i.avgEstSec ?? (active.length ? active.reduce((s, c) => s + EST_SEC[c.facet], 0) / active.length : EST_SEC.R);
  return dailyBudget({
    profile: i.profile,
    weeklyMinutesTarget: i.weeklyMinutesTarget,
    dr,
    existing: forecastExisting(active, i.todayStart, H, dr, i.scheduler),
    perNew: newCardProfile(i.scheduler, dr, H),
    avgEstSec,
    guard: i.guard,
    horizonDays: H,
  });
}

/** §15 remainingToday = budget − units introduced today − 0.5 × facets unlocked today (never below 0). */
export function remainingToday(budget: number, introducedUnitsToday: number, unlockedFacetsToday: number): number {
  return remainingNewToday(budget, introducedUnitsToday, unlockedFacetsToday);
}
