// ADR-0047: word-pieces answers never count as retrievals on the finish screen.
import { describe, expect, it } from 'vitest';
import { BAR_ENDOWED, barFill, countAnswer, countOverride, emptyStats, progressOf } from './sessionStats';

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


describe('progress bar fill (ADR-0080: endowed progress, fills with each answer)', () => {
  const ids = (...xs: string[]) => xs.map((id) => ({ id }));
  const plan = ids('o', 'a', 'b', 'reask:a|W', 'c');
  it('starts slightly filled, never empty, and reaches full at the end', () => {
    expect(barFill(plan, 0, false)).toEqual({ filled: 0, pct: Math.round(BAR_ENDOWED * 100) });
    expect(BAR_ENDOWED).toBeGreaterThan(0);
    expect(BAR_ENDOWED).toBeLessThan(0.15);
    expect(barFill(plan, 5, false).pct).toBe(100);
  });
  it('an answered card fills its share at once (before Next), and the next card keeps it — never a step back', () => {
    expect(barFill(plan, 1, true).filled).toBe(2);
    expect(barFill(plan, 2, false).filled).toBe(2);
    // an answered re-ask is an extra: no share of its own
    expect(barFill(plan, 3, true).filled).toBe(3);
    let last = -1;
    for (let i = 0; i <= plan.length; i++)
      for (const answered of [false, true]) {
        const b = barFill(plan, i, answered && i < plan.length);
        expect(b.pct).toBeGreaterThanOrEqual(last);
        last = b.pct;
      }
  });
});
