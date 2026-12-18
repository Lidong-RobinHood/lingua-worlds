// ADR-0064 / TEST_PLAN §4: the mistakes list is a pure, replayable view of the review log — the same for any order of
// the same events and for a JSON copy of them (a backup); "Practise these" avoids every context the unit was missed in,
// and a miss is only ever "fixed" by a later right answer on its own in another context (200 runs each).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { deriveMistakes, mistakeRoundPlan } from '../../src';
import type { ReviewEvent } from '../../src';

const T0 = Date.UTC(2026, 11, 1, 9);
const stepArb = fc.record({
  gapMin: fc.integer({ min: 0, max: 60 * 24 * 3 }),
  unit: fc.constantFrom('u1', 'u2', 'u3'),
  facet: fc.constantFrom('W', 'W', 'R'),
  ctx: fc.integer({ min: 0, max: 4 }),
  kind: fc.constantFrom('review', 'review', 'review', 'audit', 'quiz', 'pretest'),
  correct: fc.boolean(),
  text: fc.constantFrom('', 'fue', 'era', 'Era ', 'son'),
  hints: fc.constantFrom(0, 0, 1),
  pieces: fc.constantFrom(false, false, true),
  voidIt: fc.constantFrom(false, false, false, true),
});
type Step = typeof stepArb extends fc.Arbitrary<infer T> ? T : never;

function toEvents(steps: Step[]): ReviewEvent[] {
  let ts = T0;
  const out: ReviewEvent[] = [];
  steps.forEach((s, k) => {
    ts += s.gapMin * 60_000;
    const e: ReviewEvent = {
      id: `e${String(k).padStart(4, '0')}`, profileId: 'p', lang: 'xx', ts, dayKey: '', deviceId: 'd', kind: s.kind as ReviewEvent['kind'], unitId: s.unit, facet: s.facet as ReviewEvent['facet'], taskType: 't', mode: 'screen',
      contextId: `${s.unit}.c${s.ctx}`, correct: s.correct, response: { text: s.text }, hintsUsed: s.hints, ...(s.pieces ? { taskFormat: 'pieces' as const } : {}), evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v',
    };
    out.push(e);
    if (s.voidIt) out.push({ ...e, id: `v${String(k).padStart(4, '0')}`, ts: ts + 1, kind: 'void', voidsEventId: e.id, response: {} });
  });
  return out;
}
const nowOf = (ev: ReviewEvent[]) => (ev.length ? Math.max(...ev.map((e) => e.ts)) + 1 : T0);

describe('mistakes list (ADR-0064)', () => {
  it('is the same for any order of the events and for a JSON copy of them (replayable)', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { maxLength: 40 }), fc.integer(), (steps, seed) => {
        const ev = toEvents(steps);
        const now = nowOf(ev);
        const shuffled = [...ev].sort((a, b) => ((a.id.charCodeAt(1) * 31 + seed) % 7) - ((b.id.charCodeAt(1) * 31 + seed) % 7) || (a.id < b.id ? 1 : -1));
        const base = deriveMistakes(ev, now);
        expect(deriveMistakes(shuffled, now)).toEqual(base);
        expect(deriveMistakes(JSON.parse(JSON.stringify(ev)) as ReviewEvent[], now)).toEqual(base);
      }),
      { numRuns: 200 },
    );
  });
  it('a fixed miss always has a later right answer on its own, same unit and facet, in another context', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { maxLength: 40 }), (steps) => {
        const ev = toEvents(steps);
        const voided = new Set(ev.flatMap((e) => (e.voidsEventId ? [e.voidsEventId] : [])));
        for (const g of deriveMistakes(ev, nowOf(ev)))
          for (const m of g.fixed) {
            const f = ev.find((e) => !voided.has(e.id) && e.kind !== 'void' && e.kind !== 'quiz' && e.kind !== 'pretest' && e.ts === m.fixedAt && e.unitId === m.unitId && e.facet === m.facet && e.correct && !e.hintsUsed && e.taskFormat !== 'pieces' && e.contextId !== m.contextId);
            expect(f).toBeDefined();
            expect(f!.ts).toBeGreaterThanOrEqual(m.ts);
          }
      }),
      { numRuns: 200 },
    );
  });
  it('"Practise these" avoids every context the unit was missed in on that facet, and asks open groups only', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { maxLength: 40 }), (steps) => {
        const ev = toEvents(steps);
        const groups = deriveMistakes(ev, nowOf(ev));
        for (const p of mistakeRoundPlan(groups)) {
          const g = groups.find((x) => x.unitId === p.unitId)!;
          expect(g.status).toBe('open');
          for (const m of [...g.open, ...g.fixed]) if (m.facet === p.facet) expect(p.avoid).toContain(m.contextId);
        }
      }),
      { numRuns: 200 },
    );
  });
});
