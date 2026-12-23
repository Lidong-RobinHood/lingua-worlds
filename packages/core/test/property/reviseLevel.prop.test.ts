// ADR-0108 planLevelRevise: once per unit, only the given units, never more than `items`, the fresh share kept while
// there are any never-asked units, open mistakes capped where others can fill, deterministic for a seed.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { REVISE, REVISE_LEVEL, planLevelRevise, seededRng } from '../../src';
import type { ReviseCandidate } from '../../src';

const arb = fc.record({
  met: fc.uniqueArray(fc.record({ n: fc.nat(30), r: fc.double({ min: 0, max: 1, noNaN: true }), open: fc.boolean() }), { selector: (x) => x.n, maxLength: 20 }),
  returning: fc.nat(10),
  fresh: fc.nat(20),
  seed: fc.integer(),
});

describe('planLevelRevise (property)', () => {
  it('holds its promises for any mix', () => {
    fc.assert(
      fc.property(arb, (a) => {
        const met: ReviseCandidate[] = a.met.map((m) => ({ unitId: `m${m.n}`, facet: 'R', r: m.r, open: m.open, avoid: [] }));
        const returning = Array.from({ length: a.returning }, (_, k) => `r${k}`);
        const fresh = Array.from({ length: a.fresh }, (_, k) => `f${k}`);
        const run = () => planLevelRevise({ met, returning, fresh, rng: seededRng(a.seed) });
        const out = run();
        const all = [...out.picked, ...out.spares].map((p) => p.unitId);
        const useful = met.filter((m) => m.open || m.r < REVISE.strongAt).length;
        expect(new Set(all).size).toBe(all.length);
        expect(all.every((id) => [...met.map((m) => m.unitId), ...returning, ...fresh].includes(id))).toBe(true);
        expect(all.length).toBe(useful + returning.length + fresh.length);
        expect(out.picked.length).toBe(Math.min(REVISE.items, all.length));
        expect(out.picked.filter((p) => p.from === 'fresh').length).toBeGreaterThanOrEqual(Math.min(REVISE_LEVEL.fresh, fresh.length));
        expect(run()).toEqual(out);
      }),
    );
  });
});
