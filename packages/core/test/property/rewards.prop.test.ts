// ADR-0081 invariants (golden rule 11, no guilt): the weekly view never produces a negative count, a "missed" field or
// more than seven days; a milestone is never celebrated twice for one profile and pack, whatever the counts do
// (lapses, revoked mastery, restores), and a reached badge never disappears.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { dayNumberOfKey, dueMilestones, keyOfDayNumber, markMilestonesShown, normalizeMilestonesShown, reachedMilestones, weeklyGoal } from '../../src';

const D0 = dayNumberOfKey('2026-11-02');
const key = (i: number) => keyOfDayNumber(D0 + i);

describe('weekly goal view (property)', () => {
  it('always 7 days Mon–Sun, 0 ≤ done ≤ 7, done = practised dots, no miss or loss fields', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 80 }), { maxLength: 60 }), fc.integer({ min: 0, max: 80 }), fc.integer({ min: -3, max: 12 }), (days, today, goal) => {
        const v = weeklyGoal({ practisedDays: days.map(key), todayKey: key(today), goalDays: goal });
        expect(v.days).toHaveLength(7);
        expect(v.done).toBeGreaterThanOrEqual(0);
        expect(v.done).toBeLessThanOrEqual(7);
        expect(v.done).toBe(v.days.filter((d) => d.practised).length);
        expect(v.goalDays).toBeGreaterThanOrEqual(2);
        expect(v.goalDays).toBeLessThanOrEqual(7);
        expect(v.reached).toBe(v.done >= v.goalDays);
        expect(v.days.every((d) => !(d.upcoming && d.practised))).toBe(true);
        expect(v.days.filter((d) => d.today)).toHaveLength(1);
        const text = JSON.stringify(v).toLowerCase();
        for (const word of ['miss', 'lost', 'behind', 'late', 'fail']) expect(text).not.toContain(word);
      }),
    );
  });
});

describe('milestones (property)', () => {
  it('each milestone fires at most once and a reached badge never disappears', () => {
    fc.assert(
      fc.property(fc.array(fc.record({ known: fc.integer({ min: 0, max: 5000 }), extra: fc.integer({ min: 0, max: 300 }) }), { maxLength: 40 }), (steps) => {
        let shown = normalizeMilestonesShown(undefined);
        const fired = new Set<string>();
        let badges = new Set<string>();
        for (const s of steps) {
          const counts = { known: s.known, met: s.known + s.extra };
          const due = dueMilestones(counts, shown);
          for (const m of due) {
            const id = `${m.kind}:${m.n}`;
            expect(fired.has(id), id).toBe(false);
            fired.add(id);
            expect(m.kind === 'known' ? counts.known : counts.met).toBeGreaterThanOrEqual(m.n);
          }
          shown = markMilestonesShown(shown, due);
          const now = new Set(reachedMilestones(counts, shown).map((m) => `${m.kind}:${m.n}`));
          for (const b of badges) expect(now.has(b), b).toBe(true);
          badges = now;
        }
      }),
    );
  });
});
