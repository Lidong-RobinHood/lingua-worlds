// TEST_PLAN §4.1 item 2 and §4.3 item 4 for M4 placement / challenge / vocabulary test (200 runs each):
// probe inference and jump-ahead challenges never set mastery; the only card change is the explicit seed of a
// probe success or a passed challenge; inference and priors never lower K (except the documented caps).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { JUMP_AHEAD, PLACEMENT, YESNO_TEST, challengeOutcome, foldMastery, resolveCell, scoreVocabTest } from '../../src';
import type { ChallengeAnswer, ChallengeUnit, GraphUnit, ProbeAnswer, ReviewEvent, VocabAnswer } from '../../src';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 1, 9);
const dayOf = (ts: number) => new Date(ts).toISOString().slice(0, 10);

/** A random DAG over u0..u(n-1): each unit links only to lower-numbered units. */
const graphArb = fc.integer({ min: 2, max: 12 }).chain((n) =>
  fc.tuple(...Array.from({ length: n }, (_, k) => fc.record({ prereqs: fc.subarray(Array.from({ length: k }, (_, j) => `u${j}`), { maxLength: Math.min(2, k) }), spiral: fc.boolean() }))).map((rows) =>
    rows.map((r, k): GraphUnit => ({ id: `u${k}`, prereqs: r.prereqs, ...(r.spiral && k > 0 ? { spiralOf: `u${k - 1}` } : {}) })),
  ),
);

describe('placement properties (M4)', () => {
  it('resolveCell: seeds only successes, never infers answered units, raises to 0.85/0.75 and caps at 0.3, never both for one unit', () => {
    fc.assert(
      fc.property(graphArb, fc.array(fc.record({ k: fc.nat(), correct: fc.boolean(), sure: fc.boolean() }), { minLength: 1, maxLength: 6 }), (graph, raw) => {
        const history: ProbeAnswer[] = raw.map((r, idx) => ({ unitId: graph[r.k % graph.length]!.id, dEff: idx, correct: r.correct, sure: r.sure }));
        const r = resolveCell({ graph, history, skill: 'reading', facet: 'R', now: NOW });
        const answered = new Set(history.map((h) => h.unitId));
        const successes = new Set(history.filter((h) => h.correct && h.sure).map((h) => h.unitId));
        expect(new Set(r.seeds.map((s) => s.unitId))).toEqual(successes);
        for (const s of r.seeds) expect(s).toMatchObject({ seededBy: 'probe', state: 2, stability: PLACEMENT.seedStabilityDays });
        const raised = r.knowledge.filter((w) => w.mode === 'raise');
        const capped = r.knowledge.filter((w) => w.mode === 'cap');
        expect(r.knowledge.every((w) => w.mode !== 'set' && w.skill === 'reading' && w.source === 'probe')).toBe(true);
        for (const w of raised) {
          expect(answered.has(w.unitId)).toBe(false);
          expect([PLACEMENT.ancestorKNear, PLACEMENT.ancestorKFar]).toContain(w.K);
        }
        for (const w of capped) expect(w.K).toBe(PLACEMENT.descendantKCap);
        const capIds = new Set(capped.map((w) => w.unitId));
        for (const w of raised) expect(capIds.has(w.unitId)).toBe(false);
        for (const id of capIds) expect(successes.has(id)).toBe(false);
        expect('mastery' in r).toBe(false);
      }),
      { numRuns: 200 },
    );
  });

  it('challengeOutcome: seeds only on a pass, only un-introduced scope units up to the hardest passed item; a fail lowers nothing', () => {
    const unitArb = fc.array(fc.record({ d: fc.integer({ min: 0, max: 100 }), introduced: fc.boolean(), mastered: fc.boolean(), ok: fc.boolean(), sure: fc.boolean(), slow: fc.boolean() }), { minLength: 1, maxLength: 15 });
    fc.assert(
      fc.property(unitArb, (rows) => {
        const units: ChallengeUnit[] = rows.map((r, k) => ({ id: `u${k}`, difficulty: r.d, clusterId: `c${k % 3}`, entryFacet: 'W', introduced: r.introduced, mastered: r.introduced && r.mastered, ...(k > 0 ? { prereqs: [`u${k - 1}`] } : {}) }));
        const answers: ChallengeAnswer[] = rows.map((r, k) => ({ unitId: `u${k}`, difficulty: r.d, correct: r.ok, sure: r.sure, rt: r.slow ? 'slow' : 'normal' }));
        const o = challengeOutcome({ scope: { band: [0, 100] }, units, answers, now: NOW });
        expect('mastery' in o).toBe(false);
        const passedItems = answers.filter((a) => a.correct && a.sure && a.rt !== 'slow');
        expect(o.passed).toBe(passedItems.length / answers.length >= JUMP_AHEAD.pass - 1e-9);
        if (!o.passed) {
          expect(o.seeds).toEqual([]);
          expect(o.knowledge).toEqual([]);
          for (const q of o.queued) expect(units.find((u) => u.id === q.unitId)!.introduced).toBe(false);
          return;
        }
        const maxD = Math.max(...passedItems.map((a) => a.difficulty));
        for (const s of o.seeds) {
          const u = units.find((x) => x.id === s.unitId)!;
          expect(u.introduced).toBe(false);
          expect(u.difficulty).toBeLessThanOrEqual(maxD);
          expect(s).toMatchObject({ seededBy: 'challenge', stability: JUMP_AHEAD.seedStabilityDays, probationUntil: NOW + JUMP_AHEAD.probationDays * DAY });
        }
        for (const w of o.knowledge) expect(w).toMatchObject({ mode: 'raise', confidence: 'low', source: 'probe' });
      }),
      { numRuns: 200 },
    );
  });

  it('vocabulary test: discarded iff fa > 0.25; priors are raise-only reading K in [0, priorK] for "yes" lemmas only', () => {
    fc.assert(
      fc.property(fc.array(fc.boolean(), { minLength: 48, maxLength: 48 }), fc.array(fc.boolean(), { minLength: 12, maxLength: 12 }), (realYes, pseudoYes) => {
        const answers: VocabAnswer[] = [
          ...realYes.map((yes, k): VocabAnswer => ({ item: { kind: 'real', unitId: `l${k}`, form: `l${k}`, band: `b${k % 4}` }, yes })),
          ...pseudoYes.map((yes, k): VocabAnswer => ({ item: { kind: 'pseudo', form: `p${k}` }, yes })),
        ];
        const r = scoreVocabTest({ answers, bands: [0, 1, 2, 3].map((b) => ({ id: `b${b}`, size: 500 })) });
        const fa = pseudoYes.filter(Boolean).length / 12;
        expect(r.discarded).toBe(fa > YESNO_TEST.maxFalseAlarm);
        if (r.discarded) return;
        const yesIds = new Set(realYes.flatMap((y, k) => (y ? [`l${k}`] : [])));
        for (const w of r.knowledge) {
          expect(yesIds.has(w.unitId)).toBe(true);
          expect(w).toMatchObject({ mode: 'raise', skill: 'reading', confidence: 'low' });
          expect(w.K).toBeGreaterThan(0);
          expect(w.K).toBeLessThanOrEqual(YESNO_TEST.priorK);
        }
        expect(r.estimate.low).toBeLessThanOrEqual(r.estimate.mid);
        expect(r.estimate.mid).toBeLessThanOrEqual(r.estimate.high);
      }),
      { numRuns: 200 },
    );
  });

  it('probe and challenge events alone never set masteredAt (TEST_PLAN §4.3 item 4)', () => {
    const stepArb = fc.record({ gapDays: fc.integer({ min: 0, max: 20 }), kind: fc.constantFrom('probe', 'challenge'), correct: fc.boolean(), sure: fc.boolean(), heldOut: fc.boolean(), ctx: fc.integer({ min: 0, max: 5 }) });
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 1, maxLength: 40 }), (steps) => {
        let ts = NOW;
        const events: ReviewEvent[] = steps.map((s, k) => {
          ts += s.gapDays * DAY;
          return { id: `e${String(k).padStart(3, '0')}`, profileId: 'p', lang: 'xx', ts, dayKey: dayOf(ts), deviceId: 'd', kind: s.kind, unitId: 'u', facet: 'W', taskType: 't', contextId: `c${s.ctx}`, heldOut: s.heldOut, mode: 'screen', taskFormat: 'typedShort', correct: s.correct, confidence: s.sure ? 'sure' : 'unsure', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v' };
        });
        const m = foldMastery(events, dayOf).get('u|W');
        expect(m?.masteredAt).toBeUndefined();
        expect(m?.recalls.length ?? 0).toBe(0);
      }),
      { numRuns: 200 },
    );
  });
});
