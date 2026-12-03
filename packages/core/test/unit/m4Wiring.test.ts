// M4 wiring helpers: local day start from day keys (ALGORITHMS §15 forecast origin) and audit placement (§17).
import { describe, expect, it } from 'vitest';
import { dayKeyAt, localDayStart, mixAudits, seededRng } from '../../src';
import type { SessionStep } from '../../src';

describe('localDayStart', () => {
  it('finds the first minute of the local day for any offset and day-start hour', () => {
    for (const offset of [-600, -300, 0, 60, 540, 765]) {
      const keyOf = (d: Date) => dayKeyAt(d.getTime(), offset);
      for (const now of [Date.UTC(2026, 11, 3, 0, 7), Date.UTC(2026, 11, 3, 13, 41), Date.UTC(2026, 11, 3, 23, 59)]) {
        const start = localDayStart(keyOf, new Date(now));
        expect(keyOf(new Date(start))).toBe(keyOf(new Date(now)));
        expect(keyOf(new Date(start - 60_000))).not.toBe(keyOf(new Date(now)));
        expect(start).toBeLessThanOrEqual(now);
      }
    }
  });
});

const step = (unitId: string, intro = false, audit = false): SessionStep =>
  ({ task: { unitId, facet: 'W' }, ...(intro ? { intro: { id: unitId } } : {}), ...(audit ? { audit: { auditId: unitId } } : {}) }) as unknown as SessionStep;

describe('mixAudits', () => {
  it('places every audit among the reviews, drops the duplicate review of the audited facet, keeps new units in order', () => {
    for (let seed = 0; seed < 50; seed++) {
      const steps = [step('r1'), step('r2'), step('a1'), step('n1', true), step('n2', true)];
      const out = mixAudits(steps, [step('a1', false, true), step('a2', false, true)], seededRng(seed));
      expect(out).toHaveLength(6);
      expect(out.filter((x) => x.task.unitId === 'a1')).toHaveLength(1);
      expect(out.filter((x) => x.audit).map((x) => x.task.unitId).sort()).toEqual(['a1', 'a2']);
      expect(out.filter((x) => x.intro).map((x) => x.task.unitId)).toEqual(['n1', 'n2']);
      const lastAudit = Math.max(...out.flatMap((x, k) => (x.audit ? [k] : [])));
      expect(lastAudit).toBeLessThan(out.findIndex((x) => x.intro));
    }
  });
  it('works without reviews', () => {
    expect(mixAudits([step('n1', true)], [step('a', false, true)], seededRng(1)).map((x) => x.task.unitId)).toEqual(['a', 'n1']);
  });
});
