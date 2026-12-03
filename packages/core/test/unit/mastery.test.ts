// ALGORITHMS §8 honest mastery (unit tests listed in §8.4).
import { describe, expect, it } from 'vitest';
import { foldMastery, masteredPerception, unitMastery } from '../../src';
import type { ReviewEvent } from '../../src';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 0, 1, 9);
const dayKey = (ts: number) => new Date(ts).toISOString().slice(0, 10);
let n = 0;
const ev = (day: number, extra: Partial<ReviewEvent> = {}): ReviewEvent => {
  const ts = T0 + day * DAY + n;
  return { id: `e${String(++n).padStart(4, '0')}`, profileId: 'p', lang: 'xx', ts, dayKey: dayKey(ts), deviceId: 'd', kind: 'review', unitId: 'u', facet: 'W', taskType: 't', mode: 'screen', contextId: `c${day}`, correct: true, confidence: 'sure', rating: 3, evidenceWeight: 1, masteryEligible: true, schedulerVersion: 'v', ...extra };
};
const lapse = (day: number, extra: Partial<ReviewEvent> = {}) => ev(day, { correct: false, rating: 1, masteryEligible: false, ...extra });
const transfer = (day: number) => ev(day, { heldOut: true, masteryEligible: false, contextId: `h${day}` });
const state = (events: ReviewEvent[]) => foldMastery(events, dayKey).get('u|W')!;
// a rated review 7 days before each recall keeps gapOk true
const base = () => [ev(0, { masteryEligible: false }), ev(7), ev(14)];

describe('foldMastery (§8.2)', () => {
  it('two eligible recalls 3 days apart → no mastery', () => {
    const s = state([ev(0, { masteryEligible: false }), ev(7), ev(10), transfer(11)]);
    expect(s.masteredAt).toBeUndefined();
    expect(s.recalls).toHaveLength(1);
  });
  it('7 days apart in the same context → the second does not count', () => {
    expect(state([ev(0, { masteryEligible: false }), ev(7, { contextId: 'same' }), ev(14, { contextId: 'same' })]).recalls).toHaveLength(1);
  });
  it('different contexts + transfer → mastered; unsure recall (not eligible) → not counted', () => {
    expect(state([...base(), transfer(15)]).masteredAt).toBeDefined();
    expect(state([ev(0, { masteryEligible: false }), ev(7), ev(14, { confidence: 'unsure', rating: 2, masteryEligible: false }), transfer(15)]).masteredAt).toBeUndefined();
  });
  it('a transfer before the recalls also counts', () => {
    expect(state([transfer(0), ...base()]).masteredAt).toBeDefined();
  });
  it('first lapse → needs refresh (recalls kept); eligible recall on a later day → mastered again', () => {
    const s = state([...base(), transfer(15), lapse(20)]);
    expect(s.masteredAt).toBeDefined();
    expect(s.needsRefreshSince).toBeDefined();
    expect(s.recalls).toHaveLength(2);
    const r = state([...base(), transfer(15), lapse(20), ev(21, { contextId: 'x' })]);
    expect(r.needsRefreshSince).toBeUndefined();
    expect(r.refreshedAt).toBeDefined();
  });
  it('same-day misses (re-ask, second miss later that day) keep needs refresh', () => {
    const s = state([...base(), transfer(15), lapse(20), lapse(20), lapse(20)]);
    expect(s.masteredAt).toBeDefined();
    expect(s.needsRefreshSince).toBeDefined();
    expect(s.recalls).toHaveLength(2);
  });
  it('second lapse on a later day while needs refresh → revoked, recalls cleared', () => {
    const s = state([...base(), transfer(15), lapse(20), lapse(21)]);
    expect(s.masteredAt).toBeUndefined();
    expect(s.revokedAt).toBeDefined();
    expect(s.recalls).toEqual([]);
    expect(s.usedHeldOutIds).toContain('h15');
  });
  it('lapse 10 days after a refresh → revoked; 40 days after → needs refresh', () => {
    const refreshed = [...base(), transfer(15), lapse(20), ev(21, { contextId: 'x' })];
    expect(state([...refreshed, lapse(31)]).revokedAt).toBeDefined();
    const later = state([...refreshed, lapse(61)]);
    expect(later.revokedAt).toBeUndefined();
    expect(later.needsRefreshSince).toBeDefined();
  });
  it('failed audit → revoked', () => {
    expect(state([...base(), transfer(15), ev(30, { kind: 'audit', correct: false, rating: 1, masteryEligible: false })]).revokedAt).toBeDefined();
  });
  it('transfer via a non-held-out review is not a transfer; LLM-verified writing without confidence is', () => {
    expect(state([...base(), ev(15, { masteryEligible: false, contextId: 'z' })]).transferEventId).toBeUndefined();
    const w = ev(15, { kind: 'transfer', transferSource: 'writing', masteryEligible: false });
    delete (w as Partial<ReviewEvent>).confidence;
    expect(state([...base(), w]).transferEventId).toBe(w.id);
  });
  it('after revocation the transfer must use a held-out context not used before', () => {
    const revoked = [...base(), transfer(15), lapse(20), lapse(21)];
    const again = [...revoked, ev(29, { masteryEligible: false }), ev(36, { contextId: 'n1' }), ev(43, { contextId: 'n2' })];
    expect(state([...again, { ...transfer(44), contextId: 'h15' }]).masteredAt).toBeUndefined();
    expect(state([...again, transfer(45)]).masteredAt).toBeDefined();
  });
  it('word pieces (ADR-0047): pieces events are never recalls and never the transfer, even if flagged eligible', () => {
    const pieces = { taskFormat: 'pieces' as const };
    const s = state([ev(0, { masteryEligible: false, ...pieces }), ev(7, pieces), ev(14, pieces), ev(21, { ...pieces, heldOut: true, contextId: 'h21' })]);
    expect(s.recalls).toHaveLength(0);
    expect(s.transferEventId).toBeUndefined();
    expect(s.masteredAt).toBeUndefined();
  });
  it('voided events are ignored', () => {
    const l = lapse(20);
    expect(state([...base(), transfer(15), l, ev(20, { voidsEventId: l.id, masteryEligible: false })]).needsRefreshSince).toBeUndefined();
  });
});

describe('unit mastery and perception (§8.3, §8.4)', () => {
  it('a grammar unit with W mastered and S unmastered → unit mastered, spoken track not', () => {
    const m = foldMastery([...base(), transfer(15)], dayKey);
    const u = unitMastery(['W'], m, 'u');
    expect(u.state).toBe('mastered');
    expect(m.get('u|S')?.masteredAt).toBeUndefined();
  });
  it('needs refresh shows as its own state; no evidence → learning', () => {
    expect(unitMastery(['W'], foldMastery([...base(), transfer(15), lapse(20)], dayKey), 'u').state).toBe('needs-refresh');
    expect(unitMastery(['W'], foldMastery([ev(0)], dayKey), 'u').state).toBe('learning');
  });
  it('perception: 2 sessions 6 days apart → not mastered; 7 days with 2 talkers, ≥ 10 trials, ≥ 90 % → mastered', () => {
    const s = (day: number, trials = 10, correct = 10, talkers = ['a', 'b']) => ({ ts: T0 + day * DAY, trials, correct, talkers });
    expect(masteredPerception([s(0), s(6)], 0.85)).toBe(false);
    expect(masteredPerception([s(0), s(7)], 0.85)).toBe(true);
    expect(masteredPerception([s(0), s(7, 10, 8)], 0.85)).toBe(false);
    expect(masteredPerception([s(0, 10, 10, ['a']), s(7, 10, 10, ['a'])], 0.85)).toBe(false);
    expect(masteredPerception([s(0), s(7)], 0.7)).toBe(false);
  });
});
