// LANGUAGE_PACK_SPEC §4: normaliser idempotent (normalise(normalise(x)) === normalise(x)).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { normalise } from '../src/capabilities/text';

describe('ja normalise', () => {
  it('regression: NFKC whitespace + combining mark (U+FE74) is idempotent', () => {
    const n = normalise('\u{1D15E}\uFE74');
    expect(normalise(n.strict).strict).toBe(n.strict);
  });
  it('is idempotent on strict and folded keys', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'grapheme', maxLength: 30 }), (s) => {
        const n = normalise(s);
        expect(normalise(n.strict).strict).toBe(n.strict);
        expect(normalise(n.folded).folded).toBe(n.folded);
      }),
      { numRuns: 300 },
    );
  });
});
