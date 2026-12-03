// ALGORITHMS §15 / §7 sanity properties (not a TEST_PLAN §4 suite; cheap guards for the forecast budget and coverage).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { coverage, dailyBudget, FORECAST_HORIZON_DAYS, NEW_CAP, newCardProfile, SchedulerService } from '../../src';

const H = FORECAST_HORIZON_DAYS;
const perNew = newCardProfile(new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true }), 0.9, H);
const load = fc.array(fc.double({ min: 0, max: 3000, noNaN: true }), { minLength: H + 1, maxLength: H + 1 });
const profile = fc.constantFrom('grow' as const, 'maintain' as const, 'pause' as const);
const guard = fc.constantFrom('ok' as const, 'mild' as const, 'severe' as const);

describe('dailyBudget properties (§15)', () => {
  it('0 ≤ N ≤ NEW_CAP; more existing load never raises N; more minutes never lower N; guard never raises N', () => {
    fc.assert(
      fc.property(profile, guard, load, fc.double({ min: 0, max: 2000, noNaN: true }), fc.double({ min: 0, max: 500, noNaN: true }), fc.double({ min: 0, max: 600, noNaN: true }), (p, g, existing, minutes, extraLoad, extraMin) => {
        const at = (ex: readonly number[], m: number, gd = g) => dailyBudget({ profile: p, weeklyMinutesTarget: m, dr: 0.9, existing: ex, perNew, avgEstSec: 10, guard: gd });
        const n = at(existing, minutes);
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(NEW_CAP[p]);
        expect(at(existing.map((x) => x + extraLoad), minutes)).toBeLessThanOrEqual(n);
        expect(at(existing, minutes + extraMin)).toBeGreaterThanOrEqual(n);
        expect(n).toBeLessThanOrEqual(at(existing, minutes, 'ok'));
      }),
      { numRuns: 200 },
    );
  });
});

describe('coverage properties (§7)', () => {
  it('lexical and grammar in [0, 1]; newPer100 = 100 × (1 − lexical)', () => {
    fc.assert(
      fc.property(fc.dictionary(fc.string({ maxLength: 4 }), fc.nat(50)), fc.array(fc.string({ maxLength: 3 }), { maxLength: 6 }), fc.func(fc.boolean()), (counts, grammarIds, known) => {
        const c = coverage({ lemmaCounts: counts, grammarIds }, 'read', {
          alwaysKnown: (l) => known(l),
          unitByLemma: () => undefined,
          cardR: () => undefined,
          knowledgeK: () => undefined,
          grammarK: (id) => (known(id) ? 1 : 0),
        });
        expect(c.lexical).toBeGreaterThanOrEqual(0);
        expect(c.lexical).toBeLessThanOrEqual(1);
        expect(c.grammar).toBeGreaterThanOrEqual(0);
        expect(c.grammar).toBeLessThanOrEqual(1);
        expect(c.newPer100).toBeCloseTo(100 * (1 - c.lexical), 9);
      }),
      { numRuns: 200 },
    );
  });
});
