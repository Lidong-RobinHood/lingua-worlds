// ALGORITHMS §15 new-item budget from the workload forecast.
import { describe, expect, it } from 'vitest';
import { dailyBudget, EST_SEC, FORECAST_HORIZON_DAYS, forecastExisting, forecastNewBudget, newCardProfile, newCardRow, remainingToday, SchedulerService } from '../../src';
import type { CardRow } from '../../src';

const DAY = 86_400_000;
const T = Date.UTC(2026, 0, 10, 4); // start of the local day
const H = FORECAST_HORIZON_DAYS;
const sched = () => new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });
const review = (unitId: string, extra: Partial<CardRow> = {}): CardRow => ({
  ...newCardRow('p', unitId, 'R', new Date(T - 10 * DAY)),
  state: 2, stability: 10, difficulty: 5, reps: 3, scheduledDays: 10, elapsedDays: 10, lastReview: T - 10 * DAY, due: T, ...extra,
});

describe('newCardProfile (§15)', () => {
  it('day 0 counts 2 reviews; later days hold expected review counts; length H + 1', () => {
    const p = newCardProfile(sched(), 0.9, H);
    expect(p).toHaveLength(H + 1);
    expect(p[0]).toBe(2);
    const later = p.slice(1).reduce((a, b) => a + b, 0);
    expect(later).toBeGreaterThan(1);
    expect(later).toBeLessThan(10);
    expect(p.every((x) => x >= 0)).toBe(true);
  });
  it('is memoised per scheduler and retention, and deterministic', () => {
    const s = sched();
    expect(newCardProfile(s, 0.9, H)).toBe(newCardProfile(s, 0.9, H));
    expect(newCardProfile(sched(), 0.9, H)).toEqual(newCardProfile(s, 0.9, H));
  });
});

describe('forecastExisting (§15)', () => {
  it('adds EST_SEC on the first due day (overdue → today) and (1 − dr) relearn the next day', () => {
    const f = forecastExisting([review('a', { due: T - 3 * DAY, stability: 2, scheduledDays: 2, elapsedDays: 2, lastReview: T - 5 * DAY })], T, H, 0.9, sched());
    expect(f).toHaveLength(H + 1);
    expect(f[0]).toBeCloseTo(EST_SEC.R, 6);
    expect(f[1]).toBeCloseTo(0.1 * EST_SEC.R, 6);
    const total = f.reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(EST_SEC.R * 1.1);
  });
  it('a card due beyond the horizon adds nothing; inactive cards are ignored', () => {
    const s = sched();
    expect(forecastExisting([review('a', { due: T + (H + 1) * DAY })], T, H, 0.9, s).every((x) => x === 0)).toBe(true);
    expect(forecastExisting([review('a', { status: 'suspended' })], T, H, 0.9, s).every((x) => x === 0)).toBe(true);
  });
  it('forecast deterministic (same input → same output, also with fuzz on)', () => {
    const cards = Array.from({ length: 30 }, (_, k) => review(`u${k}`, { due: T + (k % 9) * DAY, stability: 2 + k, facet: k % 2 ? 'W' : 'R' }));
    const fuzzy = () => new SchedulerService({ maxIntervalDays: 365, fuzz: true, shortTerm: true });
    expect(forecastExisting(cards, T, H, 0.9, fuzzy())).toEqual(forecastExisting(cards, T, H, 0.9, fuzzy()));
    expect(forecastExisting(cards, T, H, 0.9, sched())).toEqual(forecastExisting(cards, T, H, 0.9, sched()));
  });
});

describe('dailyBudget (§15)', () => {
  const base = { dr: 0.9, avgEstSec: EST_SEC.R, guard: 'ok' as const };
  const zeros = new Array<number>(H + 1).fill(0);
  it('zero existing load and generous minutes → cap', () => {
    const perNew = newCardProfile(sched(), 0.9, H);
    expect(dailyBudget({ ...base, profile: 'grow', weeklyMinutesTarget: 2000, existing: zeros, perNew })).toBe(20);
  });
  it('huge existing load → 0', () => {
    const perNew = newCardProfile(sched(), 0.9, H);
    const heavy = new Array<number>(H + 1).fill(3600);
    expect(dailyBudget({ ...base, profile: 'grow', weeklyMinutesTarget: 140, existing: heavy, perNew })).toBe(0);
  });
  it('maintain cap ≤ 6; pause 0', () => {
    const perNew = newCardProfile(sched(), 0.85, H);
    expect(dailyBudget({ ...base, dr: 0.85, profile: 'maintain', weeklyMinutesTarget: 2000, existing: zeros, perNew })).toBe(6);
    expect(dailyBudget({ ...base, profile: 'pause', weeklyMinutesTarget: 2000, existing: zeros, perNew })).toBe(0);
  });
  it('guard halves (mild) and zeroes (severe)', () => {
    const perNew = newCardProfile(sched(), 0.9, H);
    const i = { ...base, profile: 'grow' as const, weeklyMinutesTarget: 2000, existing: zeros, perNew };
    expect(dailyBudget({ ...i, guard: 'mild' })).toBe(10);
    expect(dailyBudget({ ...i, guard: 'severe' })).toBe(0);
  });
  it('a modest weekly target gives a budget between 0 and the cap, monotone in minutes', () => {
    const perNew = newCardProfile(sched(), 0.9, H);
    const at = (m: number) => dailyBudget({ ...base, profile: 'grow', weeklyMinutesTarget: m, existing: zeros, perNew });
    expect(at(15)).toBeGreaterThan(0);
    expect(at(15)).toBeLessThan(20);
    expect(at(8)).toBeLessThanOrEqual(at(15));
    expect(at(15)).toBeLessThanOrEqual(at(30));
  });
  it('the 7-day peak rule binds: a spike above 1.5 × the review budget in week 1 lowers N', () => {
    const perNew = newCardProfile(sched(), 0.9, H);
    const budgetSec = ((0.65 * 2000) / 7) * 60;
    const spike = zeros.map((_, d) => (d === 2 ? 1.5 * budgetSec + 1 : 0));
    expect(dailyBudget({ ...base, profile: 'grow', weeklyMinutesTarget: 2000, existing: spike, perNew })).toBe(0);
  });
});

describe('forecastNewBudget (§15 composed)', () => {
  it('no cards and generous minutes → cap; a big due pile → 0', () => {
    const s = sched();
    expect(forecastNewBudget({ profile: 'grow', weeklyMinutesTarget: 2000, guard: 'ok', cards: [], todayStart: T, scheduler: s })).toBe(20);
    const pile = Array.from({ length: 600 }, (_, k) => review(`u${k}`, { facet: 'W' }));
    expect(forecastNewBudget({ profile: 'grow', weeklyMinutesTarget: 140, guard: 'ok', cards: pile, todayStart: T, scheduler: s })).toBe(0);
  });
});

describe('remainingToday (§15)', () => {
  it('unlocked facets cost 0.5; never negative', () => {
    expect(remainingToday(20, 4, 2)).toBe(15);
    expect(remainingToday(20, 4, 3)).toBe(14);
    expect(remainingToday(3, 5, 0)).toBe(0);
  });
});
