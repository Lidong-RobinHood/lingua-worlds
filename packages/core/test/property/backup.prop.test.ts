// TEST_PLAN §4.4: merge idempotent, commutative on union tables, associative for three devices.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { mergeTable } from '../../src';

const sortById = (rows: Record<string, unknown>[]) => [...rows].sort((a, b) => String(a.id).localeCompare(String(b.id)));
const eventRows = fc.uniqueArray(fc.record({ id: fc.constantFrom(...'abcdefghij'), ts: fc.nat(100) }), { selector: (r) => r.id, maxLength: 10 });
// LWW rows with distinct write times per key (ties are resolved "local wins" and are therefore order dependent by design).
const lwwRows = (offset: number) =>
  fc.uniqueArray(fc.record({ id: fc.constantFrom('p', 'q', 'r', 's'), n: fc.nat(9), updatedAt: fc.nat(1000).map((t) => t * 3 + offset) }), { selector: (r) => r.id, maxLength: 4 });

describe('backup merge properties', () => {
  it('idempotent: merge(a, a) = a', () => {
    fc.assert(fc.property(eventRows, lwwRows(0), (ev, lw) => {
      expect(sortById(mergeTable('reviewLog', ev, ev).rows)).toEqual(sortById(ev));
      expect(sortById(mergeTable('profiles', lw, lw).rows)).toEqual(sortById(lw));
    }), { numRuns: 200 });
  });
  it('union tables: commutative as sets of ids (rows with the same id are identical events)', () => {
    fc.assert(fc.property(eventRows, eventRows, (a, b) => {
      // the same id always denotes the same immutable event
      const canon = (rs: { id: string }[]) => rs.map((r) => ({ id: r.id, ts: r.id.charCodeAt(0) }));
      const [ca, cb] = [canon(a), canon(b)];
      expect(sortById(mergeTable('reviewLog', ca, cb).rows)).toEqual(sortById(mergeTable('reviewLog', cb, ca).rows));
    }), { numRuns: 200 });
  });
  it('LWW: commutative and associative for three devices', () => {
    fc.assert(fc.property(lwwRows(0), lwwRows(1), lwwRows(2), (a, b, c) => {
      const m = (x: Record<string, unknown>[], y: Record<string, unknown>[]) => mergeTable('profiles', x, y).rows;
      expect(sortById(m(a, b))).toEqual(sortById(m(b, a)));
      expect(sortById(m(m(a, b), c))).toEqual(sortById(m(a, m(b, c))));
    }), { numRuns: 200 });
  });
});
