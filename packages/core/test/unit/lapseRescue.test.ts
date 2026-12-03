// ALGORITHMS §14 lapse rescue and leeches.
import { describe, expect, it } from 'vitest';
import { hookHidden, mnemonicSuggestions, newCardRow, parkCard, rescueDecision, unparkDue } from '../../src';
import type { CardRow, ReviewEvent } from '../../src';

const T = Date.UTC(2026, 0, 10, 9);
const DAY = 86_400_000;
const card = (over: Partial<CardRow> = {}): CardRow => ({ ...newCardRow('p', 'u', 'W', new Date(T)), status: 'active', ...over });
const base = { rating: 1 as const, sessionFails: 1, sessionRescues: 0, dayRescues: 0, never: false, mode: 'screen' as const };

describe('rescueDecision (§14)', () => {
  it('offers once on the 2nd lapse, or after 2 fails in one session', () => {
    expect(rescueDecision({ ...base, card: card({ lapses: 1 }) })).toBe('none');
    expect(rescueDecision({ ...base, card: card({ lapses: 2 }) })).toBe('offer');
    expect(rescueDecision({ ...base, card: card({ lapses: 0 }), sessionFails: 2 })).toBe('offer');
    expect(rescueDecision({ ...base, card: card({ lapses: 2, lapseRescueOffered: 1 }) })).toBe('none');
    expect(rescueDecision({ ...base, rating: 3 as never, card: card({ lapses: 2 }) })).toBe('none');
  });
  it('queued (not shown) in audio mode', () => {
    expect(rescueDecision({ ...base, mode: 'audio', card: card({ lapses: 2 }) })).toBe('queue');
  });
  it('caps per session and per day; "never for this item" is respected', () => {
    expect(rescueDecision({ ...base, sessionRescues: 3, card: card({ lapses: 2 }) })).toBe('none');
    expect(rescueDecision({ ...base, dayRescues: 5, card: card({ lapses: 2 }) })).toBe('none');
    expect(rescueDecision({ ...base, never: true, card: card({ lapses: 2 }) })).toBe('none');
  });
  it('leech options only at 3 lapses and only after a rescue was offered (F-20)', () => {
    expect(rescueDecision({ ...base, card: card({ lapses: 3, lapseRescueOffered: 1 }) })).toBe('leech');
    expect(rescueDecision({ ...base, card: card({ lapses: 5, lapseRescueOffered: 0 }), never: true })).toBe('none');
    expect(rescueDecision({ ...base, card: card({ lapses: 2, lapseRescueOffered: 1 }) })).toBe('none');
  });
});

describe('hooks', () => {
  it('suggestions come from the pack pool in the support language, at most 3', () => {
    const pool = [1, 2, 3, 4].map((k) => ({ unitId: 'u', type: 'keyword' as const, text: { en: `hook ${k}`, de: `Haken ${k}` }, status: 'suggested' as const }));
    expect(mnemonicSuggestions([...pool, { unitId: 'v', type: 'image', text: { en: 'x' }, status: 'suggested' }], 'u', ['de', 'en'])).toEqual([
      { type: 'keyword', text: 'Haken 1', lang: 'de' },
      { type: 'keyword', text: 'Haken 2', lang: 'de' },
      { type: 'keyword', text: 'Haken 3', lang: 'de' },
    ]);
    expect(mnemonicSuggestions(undefined, 'u', ['en'])).toEqual([]);
  });
  it('fades behind a hint after 2 correct reviews with an interval > 7 days after it was saved', () => {
    const ev = (ts: number, correct = true): ReviewEvent => ({ id: `${ts}`, profileId: 'p', lang: 'xx', ts, dayKey: '', deviceId: '', kind: 'review', unitId: 'u', facet: 'W', taskType: '', mode: 'screen', correct, evidenceWeight: 1, masteryEligible: true, schedulerVersion: '' });
    const m = { createdAt: T };
    const before = ev(T - DAY);
    expect(hookHidden(m, [before, ev(T + 10 * DAY)], 'W')).toBe(false);
    expect(hookHidden(m, [before, ev(T + 10 * DAY), ev(T + 13 * DAY)], 'W')).toBe(false);
    expect(hookHidden(m, [before, ev(T + 10 * DAY), ev(T + 13 * DAY), ev(T + 30 * DAY)], 'W')).toBe(true);
    expect(hookHidden(m, [before, ev(T + 10 * DAY), ev(T + 30 * DAY, false)], 'W')).toBe(false);
    expect(hookHidden(m, [ev(T - 30 * DAY), ev(T - 10 * DAY), ev(T - DAY)], 'W')).toBe(false);
  });
});

describe('parking (PARK_DAYS)', () => {
  it('parks with FSRS state intact and returns after 7 days', () => {
    const c = card({ lapses: 3, stability: 2.5, due: T });
    const p = parkCard(c, new Date(T));
    expect([p.status, p.parkedUntil, p.stability, p.due]).toEqual(['parked', T + 7 * DAY, 2.5, T]);
    expect(unparkDue([p], new Date(T + 6 * DAY))).toEqual([]);
    const back = unparkDue([p], new Date(T + 7 * DAY));
    expect(back.map((x) => [x.status, x.parkedUntil, x.stability])).toEqual([['active', undefined, 2.5]]);
  });
});
