// UI_SPEC §3.15 practice mock (ADR-0005, ADR-0041): MC only here; items from met units, never held-out contexts;
// 4 distinct options incl. the answer; every answer is a 'mock' event with weight 0.3, no rating, never mastery.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { EVIDENCE_WEIGHT, MOCK_OPTIONS, buildPracticeMock, evaluate, foldMastery, mockEvent, mockResult, seededRng } from '../../src';
import type { ContentContextRow, ContentUnitRow } from '../../src';

const units: ContentUnitRow[] = Array.from({ length: 12 }, (_, k) => ({ id: `u${k}`, kind: k % 3 === 0 ? 'grammar' : 'lexeme', difficulty: 10 + k, json: {} }));
const word = (k: number) => ['casa', 'perro', 'libro', 'mesa', 'silla', 'gato', 'coche', 'calle', 'playa', 'mano', 'agua', 'pan'][k]!;
const contexts: ContentContextRow[] = units.flatMap((u, k) =>
  [0, 1].map((j) => {
    const text = `Veo ${word(k)} aquí ${j}.`;
    return { id: `${u.id}#${j}`, unitIds: [u.id], text, register: 'neutral', situation: 's', medium: 'speech' as const, heldOut: j === 1 && k % 2 === 0, gloss: {}, review: 'unreviewed' as const, json: { targetSpan: [4, 4 + word(k).length] } };
  }),
);

describe('buildPracticeMock', () => {
  it('only met units, never held-out contexts, 4 distinct options with the answer, one item per unit (property)', () => {
    fc.assert(
      fc.property(fc.integer(), fc.subarray(units.map((u) => u.id), { minLength: 1 }), (seed, met) => {
        const items = buildPracticeMock({ units, contexts, metUnitIds: new Set(met), rng: seededRng(seed) });
        expect(items.length).toBeLessThanOrEqual(met.length);
        expect(new Set(items.map((x) => x.unitId)).size).toBe(items.length);
        for (const it of items) {
          expect(met).toContain(it.unitId);
          expect(contexts.find((c) => c.id === it.contextId)!.heldOut).toBe(false);
          expect(it.options).toHaveLength(MOCK_OPTIONS);
          expect(new Set(it.options).size).toBe(MOCK_OPTIONS);
          expect(it.options).toContain(it.answer);
          expect(it.before + it.answer + it.after).toBe(contexts.find((c) => c.id === it.contextId)!.text);
        }
      }),
      { numRuns: 200 },
    );
  });
  it('nothing met → no items', () => {
    expect(buildPracticeMock({ units, contexts, metUnitIds: new Set(), rng: seededRng(1) })).toEqual([]);
  });
});

describe('mock evidence (ADR-0005)', () => {
  const item = buildPracticeMock({ units, contexts, metUnitIds: new Set(['u1']), rng: seededRng(2) })[0]!;
  const ev = (choice: string) => mockEvent({ id: 'e', profileId: 'p', lang: 'xx', ts: 1, dayKey: '2026-12-03', sessionId: 's', deviceId: 'd', item, choice, rtMs: 900, schedulerVersion: 'v' });
  it('kind mock, weight 0.3, no rating, never mastery-eligible, choice format', () => {
    const e = ev(item.answer);
    expect(e).toMatchObject({ kind: 'mock', evidenceWeight: EVIDENCE_WEIGHT.mock, masteryEligible: false, taskFormat: 'choice', correct: true });
    expect(e.rating).toBeUndefined();
    expect(ev(item.options.find((o) => o !== item.answer)!).correct).toBe(false);
    expect(evaluate({ kind: 'mock' } as Parameters<typeof evaluate>[0], 'normal', { sttCheckPassed: false })).toMatchObject({ weight: 0.3, masteryEligible: false });
  });
  it('a pile of correct mock answers on different days never folds into mastery', () => {
    const evs = Array.from({ length: 6 }, (_, k) => ({ ...ev(item.answer), id: `e${k}`, ts: k * 9 * 86_400_000, dayKey: `2026-0${k + 1}-01`, contextId: `c${k}`, confidence: 'sure' as const }));
    expect([...foldMastery(evs, (ts) => new Date(ts).toISOString().slice(0, 10)).values()].every((m) => m.masteredAt === undefined)).toBe(true);
  });
  it('result is a small skill map', () => {
    const r = mockResult([{ item, choice: item.answer }, { item, choice: null }]);
    expect(r[item.section]).toEqual({ right: 1, asked: 2 });
  });
});
