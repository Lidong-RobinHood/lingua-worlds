// ALGORITHMS §9.4 / §26.4 (2): whatever the learner answers, a session ends within its planned items plus at most
// REASK_MAX_PER_SESSION re-asks per practised item (the learner test found an endless re-ask loop, 7 Dec 2026).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { REASK_MAX_PER_SESSION, buildScreenPlan, queueReask, reaskId, reaskOffset, seededRng } from '../../src';
import type { FloorContent, PlanItem, SessionStep } from '../../src';

const step = (id: string, facet: 'W' | 'R', intro: boolean): SessionStep => ({
  task: { unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc.', cue: '', cueLang: 'en', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true },
  ...(intro ? { intro: { id, kind: facet === 'W' ? 'grammar' : 'lexeme', order: 0 } } : {}),
});
const floor: FloorContent = {
  scenes: [{ id: 's0', text: 'w w w w w', gloss: {} }],
  natural: [{ id: 'np', kind: 'passage', text: 'w '.repeat(160), gloss: {}, coverageAt: 60 }],
  culture: [{ id: 'c0', kind: 'proverb', text: 'w w w', gloss: {} }],
};

describe('re-ask bound (§9.4, §26.4)', () => {
  it('any answer sequence ends within planned items + one re-ask per practised item', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(2, 5, 15),
        fc.array(fc.tuple(fc.constantFrom('W', 'R'), fc.boolean()), { minLength: 1, maxLength: 30 }),
        // per answer: true = wrong and sure (a misconception, the only miss that queues a re-ask)
        fc.array(fc.boolean(), { minLength: 1, maxLength: 50 }),
        fc.integer(),
        (minutes, queue, answers, seed) => {
          const reviews = queue.filter(([, n]) => !n).map(([f], i) => step(`r${i}`, f as 'W' | 'R', false));
          const newSteps = queue.filter(([, n]) => n).map(([f], i) => step(`n${i}`, f as 'W' | 'R', true));
          const rng = seededRng(seed);
          const plan = buildScreenPlan({ minutes, reviews, newSteps, floor, soundOff: false, firstOfDay: false, readingPosition: 50, rng });
          let items: PlanItem[] = plan.items;
          const planned = items.length;
          const keys = new Set(items.flatMap((x) => (x.kind === 'review' || x.kind === 'new' ? [`${x.step.task.unitId}|${x.step.task.facet}`] : [])));
          let n = 0;
          for (let i = 0; i < items.length; i++) {
            const x = items[i]!;
            if (x.kind !== 'review' && x.kind !== 'new') continue;
            const wrongSure = answers[n++ % answers.length]!;
            if (!wrongSure) continue;
            const re: PlanItem = { kind: 'review', id: reaskId(x.step.task.unitId, x.step.task.facet), step: x.step, production: false, seconds: 0 };
            const before = items;
            items = queueReask(items, i, reaskOffset(rng), re);
            if (items !== before) {
              // 3–5 other items between the miss and its re-ask, never back to back
              const at = items.indexOf(re);
              expect(at - i - 1).toBeGreaterThanOrEqual(3);
            }
            expect(items.length).toBeLessThanOrEqual(planned + keys.size * REASK_MAX_PER_SESSION);
          }
          expect(items.length).toBeLessThanOrEqual(planned + keys.size * REASK_MAX_PER_SESSION);
          // the floor's closing order is untouched: the plan still ends on the same item
          expect(items[items.length - 1]).toBe(plan.items[plan.items.length - 1]);
        },
      ),
      { numRuns: 500 },
    );
  });
});
