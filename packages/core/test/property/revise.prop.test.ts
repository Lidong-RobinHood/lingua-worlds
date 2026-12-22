// ADR-0096 / TEST_PLAN §4: the Revise round is a pure choice over what is met — a unit once, never more than the round
// size, never a unit that was not offered (not met), never a strong unit without an open mistake, weakest first, the same
// for any input order (200 runs).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { REVISE, planRevise } from '../../src';
import type { ReviseCandidate } from '../../src';

const cand = fc.record({
  unitId: fc.constantFrom('u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9'),
  facet: fc.constantFrom('W', 'R') as fc.Arbitrary<'W' | 'R'>,
  r: fc.double({ min: 0, max: 1, noNaN: true }),
  open: fc.boolean(),
  avoid: fc.constant([] as string[]),
});

describe('planRevise (ADR-0096)', () => {
  it('a unit once, within the size, only met units, strong only with an open mistake, weakest first, mistakes capped', () => {
    fc.assert(
      fc.property(fc.array(cand, { maxLength: 30 }), (cands: ReviseCandidate[]) => {
        const plan = planRevise(cands);
        const ids = plan.map((p) => p.unitId);
        expect(new Set(ids).size).toBe(ids.length);
        expect(plan.length).toBeLessThanOrEqual(REVISE.items);
        const met = new Set(cands.map((x) => x.unitId));
        for (const p of plan) {
          expect(met.has(p.unitId)).toBe(true);
          if (!p.open) expect(p.r).toBeLessThan(REVISE.strongAt);
        }
        expect(plan.filter((p) => p.open && p.r >= REVISE.strongAt).length).toBeLessThanOrEqual(REVISE.mistakes);
        for (let k = 1; k < plan.length; k++) expect(plan[k - 1]!.r).toBeLessThanOrEqual(plan[k]!.r);
      }),
      { numRuns: 200 },
    );
  });
  it('does not depend on the input order', () => {
    fc.assert(
      fc.property(fc.array(cand, { maxLength: 20 }), fc.nat(), (cands, k) => {
        const rot = cands.length ? [...cands.slice(k % cands.length), ...cands.slice(0, k % cands.length)] : cands;
        expect(planRevise(rot).map((p) => `${p.unitId}|${p.facet}`)).toEqual(planRevise(cands).map((p) => `${p.unitId}|${p.facet}`));
      }),
      { numRuns: 200 },
    );
  });
});
