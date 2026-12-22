// ADR-0096 Revise: round planning, "from memory" and the one real before/after fact (pure).
import { describe, expect, it } from 'vitest';
import { REVISE, fromMemory, planRevise, reviseFact } from '../../src';
import type { ReviseCandidate } from '../../src';

const c = (unitId: string, r: number, open = false, facet: 'W' | 'R' = 'R'): ReviseCandidate => ({ unitId, facet, r, open, avoid: [] });

describe('planRevise', () => {
  it('takes the weakest first, at most the round size', () => {
    const cands = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id, k) => c(id, 0.5 + k * 0.05));
    const plan = planRevise(cands);
    expect(plan.map((p) => p.unitId)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(REVISE.items).toBe(5);
  });
  it('mixes open mistakes in even when they are not the weakest, at most the mistake quota', () => {
    const cands = [c('w1', 0.3), c('w2', 0.35), c('w3', 0.4), c('w4', 0.45), c('m1', 0.9, true), c('m2', 0.92, true), c('m3', 0.93, true)];
    const plan = planRevise(cands);
    const ids = plan.map((p) => p.unitId);
    expect(ids).toContain('m1');
    expect(ids).toContain('m2');
    expect(ids).not.toContain('m3');
    expect(ids).toEqual(['w1', 'w2', 'w3', 'm1', 'm2'].sort((x, y) => (cands.find((q) => q.unitId === x)!.r - cands.find((q) => q.unitId === y)!.r)));
  });
  it('never asks a unit twice (its weakest facet wins) and skips strong ones', () => {
    const plan = planRevise([c('a', 0.8, false, 'R'), c('a', 0.6, false, 'W'), c('s', 0.99)]);
    expect(plan.map((p) => `${p.unitId}${p.facet}`)).toEqual(['aW']);
  });
  it('is empty when everything is strong and there is no open mistake', () => {
    expect(planRevise([c('a', 0.97), c('b', 0.99)])).toEqual([]);
    expect(planRevise([])).toEqual([]);
  });
  it('is deterministic: ties break by unit id', () => {
    expect(planRevise([c('b', 0.5), c('a', 0.5)]).map((p) => p.unitId)).toEqual(['a', 'b']);
  });
});

describe('fromMemory', () => {
  const ok = { correct: true, hintsUsed: 0, format: 'typed' as const, confidence: 'sure' as const };
  it('is right, typed, without a hint, and sure', () => {
    expect(fromMemory(ok)).toBe(true);
    expect(fromMemory({ ...ok, correct: false })).toBe(false);
    expect(fromMemory({ ...ok, hintsUsed: 1 })).toBe(false);
    expect(fromMemory({ ...ok, format: 'pieces' })).toBe(false);
    expect(fromMemory({ ...ok, confidence: 'unsure' })).toBe(false);
  });
});

describe('reviseFact', () => {
  it('names the unit from memory whose stability grew most, with its recall chance before', () => {
    const f = reviseFact([
      { unitId: 'a', fromMemory: true, rBefore: 0.62, stabilityBefore: 2, stabilityAfter: 6 },
      { unitId: 'b', fromMemory: true, rBefore: 0.4, stabilityBefore: 1, stabilityAfter: 9.4 },
      { unitId: 'c', fromMemory: false, rBefore: 0.2, stabilityBefore: 1, stabilityAfter: 30 },
    ]);
    expect(f).toEqual({ unitId: 'b', beforePct: 40, holdsDays: 9 });
  });
  it('is undefined when nothing was recalled from memory or nothing grew (no invented fact)', () => {
    expect(reviseFact([])).toBeUndefined();
    expect(reviseFact([{ unitId: 'a', fromMemory: false, rBefore: 0.5, stabilityBefore: 1, stabilityAfter: 5 }])).toBeUndefined();
    expect(reviseFact([{ unitId: 'a', fromMemory: true, rBefore: 0.5, stabilityBefore: 5, stabilityAfter: 5.4 }])).toBeUndefined();
  });
});
