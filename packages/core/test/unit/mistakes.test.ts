// ADR-0064 "Your mistakes": recent misses derived from the append-only review log (nothing new is stored), grouped
// per unit, newest first; a miss drops off once the same unit/facet is answered right on its own in another context.
import { describe, expect, it } from 'vitest';
import { DRILL, deriveMistakes, isMixedBlock, mistakeRoundPlan } from '../../src';
import type { ReviewEvent } from '../../src';

const T0 = Date.UTC(2026, 11, 1, 9);
const H = 3_600_000;
let n = 0;
function ev(p: Partial<ReviewEvent> & { unitId: string; ts: number }): ReviewEvent {
  n++;
  return { id: `e${String(n).padStart(4, '0')}`, profileId: 'p', lang: 'xx', dayKey: '', deviceId: 'd', kind: 'review', facet: 'W', taskType: 't', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...p };
}
const miss = (unitId: string, ts: number, contextId: string, text = 'wrong', extra: Partial<ReviewEvent> = {}) => ev({ unitId, ts, contextId, correct: false, rating: 1, response: { text }, ...extra });
const right = (unitId: string, ts: number, contextId: string, extra: Partial<ReviewEvent> = {}) => ev({ unitId, ts, contextId, correct: true, rating: 3, response: { text: 'ok' }, hintsUsed: 0, ...extra });
const now = T0 + 10 * 24 * H;

describe('deriveMistakes', () => {
  it('groups misses per unit, newest group first, newest miss first, with what the learner wrote', () => {
    const out = deriveMistakes([miss('a', T0, 'a1', 'fue'), miss('b', T0 + H, 'b1', 'son'), miss('a', T0 + 2 * H, 'a2', 'era')], now);
    expect(out.map((g) => g.unitId)).toEqual(['a', 'b']);
    expect(out[0]!.open.map((m) => [m.contextId, m.typed])).toEqual([['a2', 'era'], ['a1', 'fue']]);
    expect(out[0]!.status).toBe('open');
  });
  it('a later right answer in a different context fixes the miss; the same context does not', () => {
    const out = deriveMistakes([miss('a', T0, 'a1'), right('a', T0 + H, 'a1'), miss('b', T0, 'b1'), right('b', T0 + H, 'b2')], now);
    expect(out.find((g) => g.unitId === 'a')!.status).toBe('open');
    const b = out.find((g) => g.unitId === 'b')!;
    expect(b.status).toBe('fixed');
    expect(b.open).toEqual([]);
    expect(b.fixed[0]!.fixedAt).toBe(T0 + H);
  });
  it('only an answer right on its own fixes: hints, word pieces, "I was right", another facet, quiz answers and pretest guesses do not', () => {
    const later = [right('a', T0 + H, 'a2', { hintsUsed: 1 }), right('a', T0 + H, 'a3', { taskFormat: 'pieces' }), right('a', T0 + H, 'a4', { overridden: true }), right('a', T0 + H, 'a5', { facet: 'R' }), right('a', T0 + H, 'a6', { kind: 'quiz' }), right('a', T0 + H, 'a7', { kind: 'pretest' })];
    expect(deriveMistakes([miss('a', T0, 'a1'), ...later], now)[0]!.status).toBe('open');
  });
  it('voided misses ("I was right"), pretest guesses, probes, challenges and quiz misses are not mistakes', () => {
    const m = miss('a', T0, 'a1');
    const events = [m, ev({ unitId: 'a', ts: T0 + 1, kind: 'void', voidsEventId: m.id }), miss('c', T0, 'c1', 'x', { kind: 'pretest' }), miss('d', T0, 'd1', 'x', { kind: 'probe' }), miss('e', T0, 'e1', 'x', { kind: 'challenge' }), ev({ unitId: 'f', ts: T0, kind: 'quiz', correct: false, response: { choiceId: '1' } })];
    expect(deriveMistakes(events, now)).toEqual([]);
  });
  it('"I don\'t know" (an empty pretest or review answer marked wrong) is a mistake with dontKnow; a right answer elsewhere fixes it', () => {
    const out = deriveMistakes([miss('a', T0, 'a1', '', { kind: 'pretest' }), miss('b', T0 + H, 'b1', '  '), miss('c', T0, 'c1', '', { kind: 'pretest' }), right('c', T0 + H, 'c2'), ev({ unitId: 'd', ts: T0, kind: 'pretest', correct: true, response: { text: '' } })], now);
    expect(out.map((g) => [g.unitId, g.status])).toEqual([['b', 'open'], ['a', 'open'], ['c', 'fixed']]);
    expect(out[0]!.open[0]).toMatchObject({ typed: '', dontKnow: true });
    expect(out[1]!.open[0]).toMatchObject({ typed: '', dontKnow: true, contextId: 'a1' });
    expect(deriveMistakes([miss('e', T0, 'e1', 'fue')], now)[0]!.open[0]!.dontKnow).toBeUndefined();
  });
  it('keeps the window (28 days) and dedupes the same answer in the same context to its newest time', () => {
    const old = miss('a', now - 29 * 24 * H, 'a1');
    const out = deriveMistakes([old, miss('b', T0, 'b1', 'Son '), miss('b', T0 + H, 'b1', 'son'), miss('b', T0 + 2 * H, 'b1', 'Son')], now);
    expect(out.map((g) => g.unitId)).toEqual(['b']);
    expect(out[0]!.open.map((m) => [m.typed, m.ts])).toEqual([['Son', T0 + 2 * H], ['son', T0 + H]]);
  });
  it('audits and held-out transfers are misses too; events after `now` are ignored', () => {
    const out = deriveMistakes([miss('a', T0, 'a1', 'x', { kind: 'audit' }), miss('b', T0, 'b1', 'x', { kind: 'transfer' }), miss('c', now + H, 'c1')], now);
    expect(out.map((g) => g.unitId).sort()).toEqual(['a', 'b']);
  });
});

describe('mistakeRoundPlan', () => {
  it('open groups only, newest first, the facet of the newest open miss, every missed context avoided; at most DRILL.items', () => {
    const events = [miss('a', T0, 'a1'), miss('a', T0 + H, 'a2'), miss('b', T0 + 2 * H, 'b1', 'x', { facet: 'R' }), miss('c', T0, 'c1'), right('c', T0 + H, 'c2')];
    const plan = mistakeRoundPlan(deriveMistakes(events, now));
    expect(plan).toEqual([
      { unitId: 'b', facet: 'R', avoid: ['b1'] },
      { unitId: 'a', facet: 'W', avoid: ['a2', 'a1'] },
    ]);
    const many = Array.from({ length: 20 }, (_, k) => miss(`u${k}`, T0 + k, `c${k}`));
    expect(mistakeRoundPlan(deriveMistakes(many, now))).toHaveLength(DRILL.items);
  });
});

describe('isMixedBlock (ALGORITHMS §8.1 rule 6)', () => {
  it('needs items from at least two clusters; a unit without a cluster counts as its own', () => {
    expect(isMixedBlock([{ unitId: 'a', clusterId: 'k1' }, { unitId: 'b', clusterId: 'k1' }])).toBe(false);
    expect(isMixedBlock([{ unitId: 'a', clusterId: 'k1' }, { unitId: 'b', clusterId: 'k2' }])).toBe(true);
    expect(isMixedBlock([{ unitId: 'a' }, { unitId: 'b' }])).toBe(true);
    expect(isMixedBlock([{ unitId: 'a' }, { unitId: 'a' }])).toBe(false);
    expect(isMixedBlock([])).toBe(false);
  });
});
