// ADR-0061 / TEST_PLAN §4.3: grammar quiz evidence never makes an item mastery-eligible, is never a recall or a
// transfer, and never starts "needs refresh" or revokes mastery — over random mixes of reviews, audits, transfers and
// quiz answers (200 runs each).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { evaluate, foldMastery } from '../../src';
import type { ReviewEvent } from '../../src';

const T0 = Date.UTC(2026, 0, 1, 9);
const dayOf = (ts: number) => new Date(ts).toISOString().slice(0, 10);

const stepArb = fc.record({
  gapHours: fc.integer({ min: 0, max: 24 * 12 }),
  kind: fc.constantFrom('review', 'review', 'audit', 'transfer', 'quiz', 'quiz', 'quiz'),
  correct: fc.boolean(),
  sure: fc.boolean(),
  heldOut: fc.constantFrom(false, false, true),
  ctx: fc.integer({ min: 0, max: 5 }),
  source: fc.constantFrom(undefined, 'writing'),
});
type Step = typeof stepArb extends fc.Arbitrary<infer T> ? T : never;

function toEvents(steps: Step[]): ReviewEvent[] {
  let ts = T0;
  return steps.map((s, k) => {
    ts += s.gapHours * 3_600_000;
    const quiz = s.kind === 'quiz';
    // quiz events come from evaluate(); the rest are plain typed recalls
    const ev = quiz ? evaluate({ kind: 'quiz', facet: 'W', taskFormat: 'choice', correct: s.correct, confidence: s.sure ? 'sure' : 'unsure', hintsUsed: 0, replays: 0, overridden: false, mode: 'screen' }, 'normal', { sttCheckPassed: true }) : undefined;
    const eligible = !quiz && s.kind !== 'transfer' && s.correct && s.sure && !s.heldOut;
    return {
      id: `e${String(k).padStart(4, '0')}`, profileId: 'p', lang: 'xx', ts, dayKey: dayOf(ts), deviceId: 'd', kind: s.kind as ReviewEvent['kind'], unitId: 'u', facet: 'W', taskType: quiz ? 'quiz.choose' : 't', mode: 'screen',
      contextId: s.heldOut ? `h${s.ctx}` : `c${s.ctx}`, heldOut: s.heldOut, correct: s.correct, confidence: s.sure ? 'sure' : 'unsure', hintsUsed: 0,
      taskFormat: quiz ? 'choice' : 'typedShort', evidenceWeight: ev?.weight ?? 1, masteryEligible: ev ? ev.masteryEligible : eligible, schedulerVersion: 'v',
      rating: ev?.rating ?? ((s.correct ? (s.sure ? 3 : 2) : 1) as 1 | 2 | 3),
      ...(s.kind === 'transfer' && s.source ? { transferSource: 'writing' as const } : {}),
    } satisfies ReviewEvent;
  });
}

describe('grammar quiz and honest mastery (ADR-0061)', () => {
  it('a quiz answer is never mastery-eligible, whatever the grade', () => {
    fc.assert(
      fc.property(fc.boolean(), fc.constantFrom('sure', 'unsure', undefined), fc.constantFrom('fast', 'normal', 'slow', 'na'), fc.constantFrom('W', 'R', 'S'), (correct, confidence, rt, facet) => {
        const r = evaluate({ kind: 'quiz', facet, taskFormat: 'choice', correct, ...(confidence ? { confidence } : {}), hintsUsed: 0, replays: 0, overridden: false, mode: 'screen' }, rt, { sttCheckPassed: true });
        expect(r.masteryEligible).toBe(false);
        expect(r.weight).toBe(0.5);
        expect(r.rating).toBe(correct ? 2 : 1);
        expect(r.misconception).toBeUndefined();
      }),
      { numRuns: 200 },
    );
  });

  it('a quiz event never changes the mastery state: no recall, no transfer, no needs-refresh, no revoke', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 2, maxLength: 60 }), (steps) => {
        const events = toEvents(steps);
        for (let k = 0; k < events.length; k++) {
          if (events[k]!.kind !== 'quiz') continue;
          const before = foldMastery(events.slice(0, k), dayOf).get('u|W');
          const after = foldMastery(events.slice(0, k + 1), dayOf).get('u|W')!;
          expect({ ...after, usedHeldOutIds: [...after.usedHeldOutIds] }).toEqual(before ?? { recalls: [], usedHeldOutIds: [] });
        }
        const m = foldMastery(events, dayOf).get('u|W');
        const kindOf = new Map(events.map((e) => [e.id, e.kind]));
        for (const r of m?.recalls ?? []) expect(kindOf.get(r.eventId)).not.toBe('quiz');
        if (m?.transferEventId) expect(kindOf.get(m.transferEventId)).not.toBe('quiz');
      }),
      { numRuns: 200 },
    );
  });
});
