// ADR-0108 revise a level: the pure parts (which units, what a Revise-only answer does to cities and unit states).
import { describe, expect, it } from 'vitest';
import { REVISE, REVISE_LEVEL, isRevisePractice, planLevelRevise, seededRng, spreadDays, unitStates, unitsMet } from '../../src';
import type { ReviewEvent, ReviseCandidate } from '../../src';

const met = (id: string, r: number, open = false): ReviseCandidate => ({ unitId: id, facet: 'R', r, open, avoid: [] });
const ev = (unitId: string, o: Partial<ReviewEvent> = {}): ReviewEvent => ({ id: `e-${unitId}-${o.ts ?? 1}`, profileId: 'p', lang: 'xx', ts: 1, dayKey: 'd', deviceId: 'd', kind: 'review', unitId, facet: 'R', taskType: 't', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...o });

describe('planLevelRevise', () => {
  const fresh = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
  it('open mistakes (capped), then returning, then weak met units; two places for never-asked units', () => {
    const out = planLevelRevise({ met: [met('m1', 0.2, true), met('m2', 0.3, true), met('m3', 0.1, true), met('s', 0.99), met('w', 0.5)], returning: ['r1'], fresh, rng: seededRng(1) });
    expect(out.picked).toHaveLength(REVISE.items);
    expect(out.picked.filter((p) => p.from === 'fresh')).toHaveLength(REVISE_LEVEL.fresh);
    expect(out.picked.slice(0, 3).map((p) => p.unitId)).toEqual(['m3', 'm1', 'r1']);
    expect(out.picked.map((p) => p.unitId)).not.toContain('s');
    // the spares start with never-asked units (the fresh share survives a unit that cannot be asked)
    expect(out.spares[0]!.from).toBe('fresh');
  });
  it('fills with never-asked units; without them the others fill; nothing left gives nothing', () => {
    expect(planLevelRevise({ met: [], returning: [], fresh, rng: seededRng(1) }).picked).toHaveLength(5);
    expect(planLevelRevise({ met: [], returning: ['a', 'b', 'c', 'd', 'e', 'f'], fresh: [], rng: seededRng(1) }).picked.map((p) => p.unitId)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(planLevelRevise({ met: [met('s', 0.99)], returning: [], fresh: [], rng: seededRng(1) })).toEqual({ picked: [], spares: [] });
  });
});

describe('a Revise-only answer', () => {
  const ids = new Set(['a', 'b', 'c']);
  it('opens no city; an answer of the same unit outside Revise does, so existing counts never shrink', () => {
    const before = [ev('a'), ev('b', { kind: 'probe' })];
    expect(unitsMet(before, ids)).toBe(2);
    const after = [...before, ev('a', { ts: 2, origin: 'revise', rating: 3 }), ev('c', { ts: 2, kind: 'challenge', origin: 'revise' })];
    expect(unitsMet(after, ids)).toBe(2);
    expect(unitsMet([...after, ev('c', { ts: 3 })], ids)).toBe(3);
  });
  it('without a card it is practice only (no unit state); a seeding answer puts the unit in the course', () => {
    const miss = ev('a', { kind: 'challenge', origin: 'revise', correct: false });
    const known = ev('b', { kind: 'challenge', origin: 'revise', correct: true, fsrsAfter: { state: 2, due: 1, stability: 10, difficulty: 5, reps: 1, lapses: 0 } });
    expect([miss, known].map(isRevisePractice)).toEqual([true, false]);
    const states = unitStates({ units: [{ id: 'a', kind: 'lexeme' }, { id: 'b', kind: 'lexeme' }], events: [miss, known], dayOf: () => 'd' });
    expect(states).toEqual({ a: 'new', b: 'learning' });
  });
  it('the extra wait of a seeded card is fixed per unit and below spreadDays', () => {
    for (const id of ['xx.a', 'xx.b', 'xx.long.unit.id']) {
      expect(spreadDays(id)).toBe(spreadDays(id));
      expect(spreadDays(id)).toBeGreaterThanOrEqual(0);
      expect(spreadDays(id)).toBeLessThan(REVISE_LEVEL.spreadDays);
    }
  });
});
