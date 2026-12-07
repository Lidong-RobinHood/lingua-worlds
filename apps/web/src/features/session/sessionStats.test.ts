// ADR-0047: word-pieces answers never count as retrievals on the finish screen.
import { describe, expect, it } from 'vitest';
import { countAnswer, countOverride, emptyStats, progressOf } from './sessionStats';

describe('finish-screen counters', () => {
  it('typed answers are retrievals; pieces answers are counted apart, never as retrievals', () => {
    let s = emptyStats();
    s = countAnswer(s, { format: 'typed', isNew: true, correct: true });
    s = countAnswer(s, { format: 'pieces', isNew: true, correct: true });
    s = countAnswer(s, { format: 'pieces', isNew: false, correct: false });
    expect(s).toEqual({ retrievals: 1, recalled: 1, fresh: 2, pieces: 2 });
  });
  it('"recalled" counts only checked-correct typed answers (learner check 7 Dec 2026: misses were counted)', () => {
    let s = emptyStats();
    for (let k = 0; k < 5; k++) s = countAnswer(s, { format: 'typed', isNew: false, correct: false });
    s = countAnswer(s, { format: 'typed', isNew: false, correct: true });
    expect(s.retrievals).toBe(6);
    expect(s.recalled).toBe(1);
  });
  it('"I was right" turns one counted miss into a recall', () => {
    const s = countOverride(countAnswer(emptyStats(), { format: 'typed', isNew: false, correct: false }));
    expect(s).toMatchObject({ retrievals: 1, recalled: 1 });
  });
});

describe('session progress (UI_SPEC §3.3)', () => {
  const ids = (...xs: string[]) => xs.map((id) => ({ id }));
  it('a re-ask never grows the total and the bar never steps back', () => {
    const plan = ids('o', 'a', 'b', 'c', 'd', 'nat', 'cul');
    const withReask = ids('o', 'a', 'b', 'c', 'd', 'reask:u|W', 'nat', 'cul');
    expect(progressOf(plan, 1)).toEqual({ at: 2, done: 1, total: 7 });
    expect(progressOf(withReask, 1)).toEqual({ at: 2, done: 1, total: 7 });
    let last = 0;
    for (let i = 0; i <= withReask.length; i++) {
      const p = progressOf(withReask, i);
      expect(p.total).toBe(7);
      expect(p.done).toBeGreaterThanOrEqual(last);
      last = p.done;
    }
    expect(progressOf(withReask, 6)).toEqual({ at: 6, done: 5, total: 7 });
    expect(progressOf(withReask, 8)).toEqual({ at: 7, done: 7, total: 7 });
  });
});

