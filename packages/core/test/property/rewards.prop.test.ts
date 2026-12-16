// ADR-0080 / golden rule 6: rewards are presentation only. Whatever the answers, the reward bookkeeping never changes
// the answer results it reads (rating, review event, card states), and the combo is a function of correctness alone.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { comboAfter, comboOverride, emptyCombo, emptyLongTerm, isComboMilestone, longTermCount, longTermNote, pickPraise, seededRng } from '../../src';

const answerArb = fc.record({
  key: fc.constantFrom('a|R', 'b|R', 'c|L', 'd|W'),
  correct: fc.boolean(),
  override: fc.boolean(),
  rating: fc.integer({ min: 1, max: 4 }),
  weight: fc.constantFrom(0.5, 1),
  rtMs: fc.nat(60_000),
  before: fc.double({ min: 0, max: 60, noNaN: true }),
  after: fc.double({ min: 0, max: 60, noNaN: true }),
});

function deepFreeze<T>(x: T): T {
  if (x && typeof x === 'object') {
    for (const v of Object.values(x)) deepFreeze(v);
    Object.freeze(x);
  }
  return x;
}

describe('rewards never touch the evidence they read', () => {
  it('results stay identical, the combo follows correctness only, milestones only at milestone counts', () => {
    fc.assert(
      fc.property(fc.array(answerArb, { maxLength: 60 }), fc.integer(), (answers, seed) => {
        const results = answers.map((a) => ({ event: { rating: a.rating, weight: a.weight, rtMs: a.rtMs, correct: a.correct }, cardBefore: { stability: a.before }, cardAfter: { stability: a.after }, key: a.key, override: a.override }));
        const copy = JSON.parse(JSON.stringify(results)) as typeof results;
        deepFreeze(results);
        let combo = emptyCombo();
        let lt = emptyLongTerm();
        let prev: number | undefined;
        const rng = seededRng(seed);
        let run = 0;
        let best = 0;
        for (const r of results) {
          const c = comboAfter(combo, r.event.correct);
          combo = c.state;
          run = r.event.correct ? run + 1 : 0;
          if (!r.event.correct && r.override) {
            const o = comboOverride(combo);
            combo = o.state;
            run = combo.run;
            if (o.milestone !== undefined) expect(isComboMilestone(o.milestone)).toBe(true);
          }
          best = Math.max(best, run);
          if (c.milestone !== undefined) expect(isComboMilestone(c.milestone) && c.milestone === combo.run).toBe(true);
          expect(combo.run).toBe(run);
          expect(combo.best).toBe(best);
          lt = longTermNote(lt, r.key, r.cardBefore, r.cardAfter);
          prev = pickPraise(rng, 5, prev);
        }
        expect(longTermCount(lt)).toBeLessThanOrEqual(new Set(results.map((r) => r.key)).size);
        expect(results).toEqual(copy);
      }),
    );
  });
});
