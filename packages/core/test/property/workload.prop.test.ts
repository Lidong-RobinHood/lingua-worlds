// TEST_PLAN §4.1 items 5–7 (200 runs): burying keeps FSRS fields and ends by the next day key; facet unlocking is
// monotone and needs source stability ≥ 7 d; the backlog guard never drops a card overdue > 3 d two days running
// (ADR-0038; when the overdue cards fit into the day's cut).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { FACET_UNLOCK_STABILITY_DAYS, OVERDUE_GUARANTEE_DAYS, buryAfterReview, guardOrder, introduceFacets, isBuried, newCardRow, planSeedSession, unlockAfterApply } from '../../src';
import type { CardRow, Clock, FacetCode } from '../../src';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 0, 10, 9);
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const FSRS = ['state', 'due', 'stability', 'difficulty', 'reps', 'lapses', 'scheduledDays', 'elapsedDays', 'learningSteps'] as const;
const pick = (c: CardRow) => FSRS.map((k) => c[k]);
const FACETS: FacetCode[] = ['R', 'W', 'L', 'S'];

describe('workload invariants (TEST_PLAN §4.1 items 5–7)', () => {
  it('5. burying never changes FSRS fields; a buried card is back on the next day key', () => {
    fc.assert(
      fc.property(fc.uniqueArray(fc.record({ unit: fc.constantFrom('a', 'b', 'c'), facet: fc.constantFrom(...FACETS), dueOff: fc.integer({ min: -10 * 24, max: 24 }), stab: fc.double({ min: 0.1, max: 50, noNaN: true }) }), { minLength: 1, maxLength: 12, selector: (r) => `${r.unit}|${r.facet}` }), fc.integer({ min: 0, max: 23 }), (raw, hour) => {
        const now = new Date(T0 + hour * 3_600_000);
        const clock: Clock = { now: () => now, localDayKey: dayKey };
        const cards = raw.map((r) => ({ ...newCardRow('p', r.unit, r.facet, now), status: 'active' as const, state: 2 as const, stability: r.stab, due: now.getTime() + r.dueOff * 3_600_000 }));
        const units = [{ id: 'a', variantGroupId: 'g' }, { id: 'b', variantGroupId: 'g' }, { id: 'c' }];
        const buried = buryAfterReview(cards[0]!, cards, units, clock, new Set());
        const tomorrow = dayKey(new Date(now.getTime() + DAY));
        for (const b of buried) {
          const before = cards.find((c) => c.unitId === b.unitId && c.facet === b.facet)!;
          expect(pick(b)).toEqual(pick(before));
          expect(isBuried(b, dayKey(now))).toBe(true);
          expect(isBuried(b, tomorrow)).toBe(false);
        }
      }),
      { numRuns: 200 },
    );
  });

  it('6. facet unlocking is monotone and only from a source with stability ≥ 7 d', () => {
    fc.assert(
      fc.property(fc.constantFrom('lexeme', 'chunk', 'grammar', 'variant', 'pron', 'mined'), fc.boolean(), fc.array(fc.tuple(fc.constantFrom(...FACETS, 'D' as FacetCode, 'V' as FacetCode, 'A' as FacetCode), fc.double({ min: 0, max: 30, noNaN: true })), { maxLength: 10 }), (kind, active, applies) => {
        const now = new Date(T0);
        const u = { id: 'u', kind, active };
        let cards = introduceFacets(u, 'p', now, {});
        for (const [facet, stability] of applies) {
          const src = cards.find((c) => c.facet === facet && c.status !== 'locked');
          if (!src) continue;
          const applied = { ...src, stability };
          const out = unlockAfterApply(u, applied, cards, now, {});
          if (out.length) expect(stability).toBeGreaterThanOrEqual(FACET_UNLOCK_STABILITY_DAYS);
          for (const o of out) {
            expect(cards.find((c) => c.facet === o.facet)!.status).toBe('locked');
            expect(o.status).not.toBe('locked');
          }
          const before = new Map(cards.map((c) => [c.facet, c.status]));
          cards = cards.map((c) => out.find((o) => o.facet === c.facet) ?? (c.facet === facet ? applied : c));
          for (const c of cards) if (before.get(c.facet) !== 'locked') expect(c.status).not.toBe('locked');
        }
      }),
      { numRuns: 200 },
    );
  });

  it('7. backlog guard: a card overdue > 3 d dropped on day D is in the cut on day D + 1 (when the overdue cards fit)', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({ dueDays: fc.double({ min: -12, max: 0, noNaN: true }), stab: fc.double({ min: 0.3, max: 60, noNaN: true }), lapses: fc.integer({ min: 0, max: 6 }), facet: fc.constantFrom<FacetCode>('R', 'W') }), { minLength: 5, maxLength: 60 }),
        fc.constantFrom(2, 5),
        (raw, minutes) => {
          let cards: CardRow[] = raw.map((r, k) => ({ ...newCardRow('p', `u${k}`, r.facet, new Date(T0)), status: 'active', state: 2, stability: r.stab, lapses: r.lapses, due: T0 + r.dueDays * DAY }));
          let droppedYesterday = new Set<string>();
          for (let d = 0; d < 4; d++) {
            const now = T0 + d * DAY;
            const R = (c: CardRow) => Math.exp(-Math.max(0, now - c.due) / DAY / Math.max(0.3, c.stability));
            const plan = planSeedSession({ units: [], cards, now: new Date(now), minutes, profile: 'grow', newToday: 0, newBudget: 0, priority: (c) => guardOrder(c, now, R) });
            const cut = new Set(plan.reviews.map((c) => c.unitId));
            const guaranteed = cards.filter((c) => c.due <= now && (now - c.due) / DAY > OVERDUE_GUARANTEE_DAYS);
            if (guaranteed.length <= plan.reviews.length) for (const id of droppedYesterday) expect(cut.has(id), `${id} dropped two days running`).toBe(true);
            droppedYesterday = new Set(guaranteed.filter((c) => !cut.has(c.unitId)).map((c) => c.unitId));
            cards = cards.map((c) => (cut.has(c.unitId) ? { ...c, due: now + 30 * DAY } : c));
          }
        },
      ),
      { numRuns: 200 },
    );
  });
});
