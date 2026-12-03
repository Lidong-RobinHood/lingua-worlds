// ALGORITHMS §4 sibling burying.
import { describe, expect, it } from 'vitest';
import { buryAfterReview, leakedUnits, newCardRow } from '../../src';
import type { CardRow, Clock, SiblingUnit } from '../../src';

const DAY = 86_400_000;
const T = Date.UTC(2026, 0, 10, 9);
const key = (d: Date) => d.toISOString().slice(0, 10);
const clock: Clock = { now: () => new Date(T), localDayKey: key };
const card = (unitId: string, facet: CardRow['facet'], due: number, extra: Partial<CardRow> = {}): CardRow => ({ ...newCardRow('p1', unitId, facet, new Date(due)), due, ...extra });
const units: SiblingUnit[] = [{ id: 'a' }, { id: 'b', variantGroupId: 'g' }, { id: 'c', variantGroupId: 'g' }, { id: 'd' }];

describe('buryAfterReview (§4)', () => {
  it('R reviewed → W of the same unit due today is buried until tomorrow (FSRS state unchanged)', () => {
    const w = card('a', 'W', T - 1000, { stability: 3.3 });
    const out = buryAfterReview(card('a', 'R', T), [w, card('d', 'R', T)], units, clock, new Set());
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ unitId: 'a', facet: 'W', buriedUntilDay: '2026-01-11', stability: 3.3, due: w.due });
  });
  it('a card due after today, already reviewed today, or not active is not buried', () => {
    const later = card('a', 'W', T + 2 * DAY);
    const seen = card('a', 'L', T - 1000);
    const locked = card('a', 'S', T - 1000, { status: 'locked' });
    expect(buryAfterReview(card('a', 'R', T), [later, seen, locked], units, clock, new Set(['a|L']))).toEqual([]);
  });
  it('variant-group members are buried', () => {
    const out = buryAfterReview(card('b', 'D', T), [card('c', 'D', T - 1000), card('c', 'R', T)], units, clock, new Set());
    expect(out.map((c) => `${c.unitId}|${c.facet}`)).toEqual(['c|D', 'c|R']);
  });
  it('an overdue (4 d) sibling buried today is not buried again tomorrow', () => {
    const w = card('a', 'W', T - 4 * DAY);
    const [buried] = buryAfterReview(card('a', 'R', T), [w], units, clock, new Set());
    expect(buried!.buriedUntilDay).toBe('2026-01-11');
    const tomorrow: Clock = { now: () => new Date(T + DAY), localDayKey: key };
    expect(buryAfterReview(card('a', 'R', T + DAY), [buried!], units, tomorrow, new Set())).toEqual([]);
  });
  it('the reviewed card itself is never buried (same-session relearning)', () => {
    const r = card('a', 'R', T);
    expect(buryAfterReview(r, [r], units, clock, new Set())).toEqual([]);
  });
});

describe('leakedUnits (§4 leakage)', () => {
  it('a shown context that contains the answer of unit B hides B for the rest of the session', () => {
    expect(leakedUnits('Le colis arrive demain matin.', 'a', [{ unitId: 'b', surfaces: ['demain'] }, { unitId: 'c', surfaces: ['hier'] }, { unitId: 'a', surfaces: ['colis'] }])).toEqual(['b']);
  });
  it('matching ignores case and very short surfaces', () => {
    expect(leakedUnits('Demain, oui.', 'x', [{ unitId: 'b', surfaces: ['demain'] }, { unitId: 'c', surfaces: ['a'] }])).toEqual(['b']);
  });
});
