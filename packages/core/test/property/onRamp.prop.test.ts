// ADR-0088 beginner on-ramp properties (ALGORITHMS §6.3b), 200 runs: whatever the curriculum, a beginner's new units are
// never above the first band, short-sentence units come first while any is left, and the order is easiest first.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { onRampPick, rotateContext, seededRng } from '../../src';
import type { ContentContextRow } from '../../src';

const unitArb = fc.record({ difficulty: fc.integer({ min: 0, max: 100 }), short: fc.integer({ min: 2, max: 20 }), met: fc.boolean(), order: fc.integer({ min: 0, max: 500 }) });

describe('on-ramp (ADR-0088)', () => {
  it('every pick is unmet and ≤ ceiling; short units first when they exist; easiest first inside each group; n respected', () => {
    fc.assert(
      fc.property(fc.array(unitArb, { minLength: 0, maxLength: 40 }), fc.integer({ min: 5, max: 60 }), fc.integer({ min: 0, max: 12 }), fc.integer({ min: 3, max: 12 }), (raw, ceiling, n, maxTokens) => {
        const units = raw.map((r, k) => ({ id: `u${k}`, kind: 'lexeme', order: r.order, difficulty: r.difficulty }));
        const introduced = new Set(raw.flatMap((r, k) => (r.met ? [`u${k}`] : [])));
        const shortest = (id: string) => raw[Number(id.slice(1))]!.short;
        const got = onRampPick({ units, introduced, ceiling, n, shortest, maxTokens });
        const eligible = units.filter((u) => !introduced.has(u.id) && u.difficulty <= ceiling);
        expect(got.length).toBe(Math.min(n, eligible.length));
        for (const u of got) {
          expect(introduced.has(u.id)).toBe(false);
          expect(u.difficulty).toBeLessThanOrEqual(ceiling);
        }
        const isShort = (id: string) => shortest(id) <= maxTokens;
        const shortLeft = eligible.filter((u) => isShort(u.id)).length;
        // the first min(n, shortLeft) picks are all short ones
        got.slice(0, Math.min(n, shortLeft)).forEach((u) => expect(isShort(u.id)).toBe(true));
        for (let k = 1; k < got.length; k++) if (isShort(got[k]!.id) === isShort(got[k - 1]!.id)) expect(got[k]!.difficulty).toBeGreaterThanOrEqual(got[k - 1]!.difficulty);
      }),
      { numRuns: 200 },
    );
  });

  it('the sentence shown has ≤ maxTokens tokens whenever the unit has such a practice sentence', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 1, max: 20 }), { minLength: 1, maxLength: 8 }), fc.integer({ min: 2, max: 12 }), fc.integer({ min: 0, max: 1000 }), (lens, maxTokens, seed) => {
        const contexts: ContentContextRow[] = lens.map((n, k) => ({ id: `c${k}`, unitIds: ['u'], text: Array.from({ length: n }, () => 'w').join(' '), register: 'neutral', situation: 's', medium: 'chat', heldOut: false, gloss: {}, review: 'unreviewed', json: {} }));
        const tokens = (t: string) => t.split(' ').length;
        const got = rotateContext({ unit: { id: 'u' }, facet: 'R', purpose: 'practice', slang: 'recognition', contexts, seen: [], ownRegisterSuccesses: 0, variantActive: false, rng: seededRng(seed), maxTokens, tokens });
        expect(got).not.toBeNull();
        const best = Math.min(...lens);
        if (best <= maxTokens) expect(tokens(got!.text)).toBeLessThanOrEqual(maxTokens);
        else expect(tokens(got!.text)).toBe(best);
      }),
      { numRuns: 200 },
    );
  });
});
