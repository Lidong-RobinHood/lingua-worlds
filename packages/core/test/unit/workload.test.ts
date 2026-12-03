// ALGORITHMS §15 new-item budget (M2a: cap × intake only) and §16 backlog guard.
import { describe, expect, it } from 'vitest';
import { backlogPriority, backlogRatio, guardOrder, planSeedSession, dailyNewBudget, newCardRow, nextGuardState, remainingNewToday, reviewBudgetMinPerDay } from '../../src';
import type { CardRow } from '../../src';

const DAY = 86_400_000;
const T = Date.UTC(2026, 0, 10, 9);
const card = (extra: Partial<CardRow>): CardRow => ({ ...newCardRow('p', 'u', 'R', new Date(T)), status: 'active', state: 2, stability: 5, ...extra });

describe('dailyNewBudget (§15, M2a subset)', () => {
  it('cap × intake; maintain ≤ 6; pause 0; guard halves (mild) or zeroes (severe)', () => {
    expect(dailyNewBudget('grow', 'ok')).toBe(20);
    expect(dailyNewBudget('grow', 'ok', 1.25)).toBe(25);
    expect(dailyNewBudget('maintain', 'ok')).toBeLessThanOrEqual(6);
    expect(dailyNewBudget('pause', 'ok')).toBe(0);
    expect(dailyNewBudget('grow', 'mild')).toBe(10);
    expect(dailyNewBudget('grow', 'severe')).toBe(0);
  });
  it('unlocked facets cost 0.5 against the remaining budget', () => {
    expect(remainingNewToday(20, 4, 2)).toBe(15);
    expect(remainingNewToday(5, 6, 0)).toBe(0);
  });
});

describe('backlog guard (§16)', () => {
  it('review budget per day = 65 % of the weekly target / 7; ratio thresholds 1.0 / 2.0', () => {
    expect(reviewBudgetMinPerDay(140)).toBeCloseTo(13);
    const due = Array.from({ length: 60 }, () => card({ facet: 'W', due: T - 1000 })); // 60 × 20 s = 20 min
    expect(backlogRatio(due, T, 140)).toBeCloseTo(20 / 13, 2);
    expect(nextGuardState(undefined, 0.9, 'd1').level).toBe('ok');
    expect(nextGuardState(undefined, 1.5, 'd1').level).toBe('mild');
    expect(nextGuardState(undefined, 2.5, 'd1').level).toBe('severe');
  });
  it('exit only after 3 consecutive days with ratio ≤ 1.0; worse ratios raise immediately', () => {
    let s = nextGuardState(undefined, 2.5, 'd1');
    s = nextGuardState(s, 0.5, 'd2');
    expect(s.level).toBe('severe');
    s = nextGuardState(s, 0.5, 'd3');
    expect(s.level).toBe('severe');
    s = nextGuardState(s, 0.5, 'd4');
    expect(s.level).toBe('ok');
    s = nextGuardState(nextGuardState(s, 1.5, 'd5'), 1.5, 'd5');
    expect(s).toMatchObject({ level: 'mild', okDays: 0 });
    expect(nextGuardState(nextGuardState(s, 0.5, 'd6'), 0.5, 'd6').okDays).toBe(1); // same day counted once
  });
  it('priority: production, overdue and lapses raise it; overdue > 3 d adds 0.5', () => {
    const R = () => 0.5;
    const base = backlogPriority(card({ due: T }), T, R);
    expect(backlogPriority(card({ due: T, facet: 'W' }), T, R)).toBeCloseTo(base * 1.5);
    expect(backlogPriority(card({ due: T, lapses: 2 }), T, R)).toBeGreaterThan(base);
    const od = backlogPriority(card({ due: T - 4 * DAY }), T, R);
    expect(od).toBeGreaterThan(backlogPriority(card({ due: T - 2 * DAY }), T, R) + 0.4);
  });
  it('guard order (ADR-0038): overdue > 3 d comes before any other card, oldest first; the rest by priority', () => {
    const R = () => 0.1;
    const old = card({ due: T - 5 * DAY, stability: 30, unitId: 'old' });
    const older = card({ due: T - 9 * DAY, stability: 30, unitId: 'older' });
    const hot = card({ due: T - 1 * DAY, stability: 0.5, lapses: 5, facet: 'W', unitId: 'hot' });
    expect(backlogPriority(hot, T, R)).toBeGreaterThan(backlogPriority(old, T, R)); // the formula alone would starve `old`
    const order = [hot, old, older].sort((a, b) => guardOrder(b, T, R) - guardOrder(a, T, R)).map((c) => c.unitId);
    expect(order).toEqual(['older', 'old', 'hot']);
  });
  it("§16 unit test: a card overdue > 3 d is within the first 2 days' cut", () => {
    const R = () => 0.2;
    const hotCards = Array.from({ length: 12 }, (_, k) => card({ due: T - DAY / 2, stability: 0.5, lapses: 5, facet: 'W', unitId: `hot${k}` }));
    const old = card({ due: T - 4 * DAY, stability: 40, unitId: 'old' });
    const plan = planSeedSession({ units: [], cards: [...hotCards, old], now: new Date(T), minutes: 2, profile: 'grow', newToday: 0, newBudget: 0, priority: (c) => guardOrder(c, T, R) });
    expect(plan.reviews.map((c) => c.unitId)).toContain('old');
  });
});
