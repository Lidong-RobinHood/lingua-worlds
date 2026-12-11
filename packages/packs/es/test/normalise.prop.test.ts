// LANGUAGE_PACK_SPEC §4: normaliser idempotent (normalise(normalise(x)) === normalise(x)).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { normalise } from '../src/capabilities/text';

describe('es normalise', () => {
  it('is idempotent on strict and folded keys', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'grapheme', maxLength: 30 }), (s) => {
        const n = normalise(s);
        expect(normalise(n.strict).strict).toBe(n.strict);
        expect(normalise(n.folded).folded).toBe(n.folded);
      }),
      { numRuns: 300, examples: [['. !'], ['hola . ?']] }, // found by the property run (7 Dec 2026)
    );
  });
});
