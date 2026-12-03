// ALGORITHMS §26.5 evening new, morning review (soft preference).
import { describe, expect, it } from 'vitest';
import { morningBonus, newCardRow, newWeightAt, planSeedSession } from '../../src';
import type { CardRow, Clock, SeedUnit } from '../../src';

// local time = UTC in this test clock; the day starts at 04:00
const clock: Clock = { now: () => new Date(0), localDayKey: (d) => new Date(d.getTime() - 4 * 3600_000).toISOString().slice(0, 10), localHour: (d) => d.getUTCHours() };
const at = (day: number, h: number) => new Date(Date.UTC(2026, 0, day, h));

describe('§26.5 weights', () => {
  it('new weight 1.2 only from 17:00 and only when the setting is on', () => {
    expect(newWeightAt(clock, at(10, 16), true)).toBe(1);
    expect(newWeightAt(clock, at(10, 17), true)).toBe(1.2);
    expect(newWeightAt(clock, at(10, 23), false)).toBe(1);
  });
  it('morning bonus only before 12:00 and only for items introduced after 17:00 on the previous local day', () => {
    const card = (introduced: Date): CardRow => ({ ...newCardRow('p', 'u', 'W', introduced), status: 'active' });
    const evening = card(at(9, 19));
    expect(morningBonus(clock, at(10, 9), evening, true)).toBe(0.3);
    expect(morningBonus(clock, at(10, 12), evening, true)).toBe(0);
    expect(morningBonus(clock, at(10, 9), card(at(9, 15)), true)).toBe(0);
    expect(morningBonus(clock, at(10, 9), card(at(8, 19)), true)).toBe(0);
    expect(morningBonus(clock, at(10, 9), evening, false)).toBe(0);
  });
});

describe('planSeedSession with §26.5', () => {
  const units: SeedUnit[] = [0, 1, 2].map((k) => ({ id: `n${k}`, kind: 'grammar', order: k }));
  const due = (k: number, introduced: Date, dueAt: number): CardRow => ({ ...newCardRow('p', `u${k}`, 'W', introduced), status: 'active', due: dueAt });
  it('the morning bonus moves last evening\'s items to the front of the due queue', () => {
    const now = at(10, 8);
    const cards = [due(1, at(8, 10), now.getTime() - 5000), due(2, at(9, 20), now.getTime() - 10)];
    const p = planSeedSession({ units: [], cards, now, minutes: 5, profile: 'grow', newToday: 0, bonus: (c) => morningBonus(clock, now, c, true) });
    expect(p.reviews.map((c) => c.unitId)).toEqual(['u2', 'u1']);
  });
  it('evening weight leaves room for a new unit when reviews would fill the session; daily budget unchanged', () => {
    const now = at(10, 20);
    const cards = Array.from({ length: 16 }, (_, k) => due(k, at(1, 10), now.getTime() - k - 1));
    const base = planSeedSession({ units, cards, now, minutes: 5, profile: 'grow', newToday: 0 });
    const eve = planSeedSession({ units, cards, now, minutes: 5, profile: 'grow', newToday: 0, newWeight: 1.2 });
    expect(eve.newUnits.length).toBeGreaterThan(base.newUnits.length);
    expect(planSeedSession({ units, cards: [], now, minutes: 60, profile: 'grow', newToday: 0, newBudget: 1, newWeight: 1.2 }).newUnits).toHaveLength(1);
  });
});
