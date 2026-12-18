// ADR-0080 moment-to-moment rewards (owner 16 Dec 2026): praise word, combo, long-term memory count, personal best.
// Rewards are presentation only: they read answer results and never feed ratings, events, FSRS or mastery.
import { describe, expect, it } from 'vitest';
import { REWARDS, rewardSoundAllowed, comboAfter, comboOverride, emptyCombo, emptyLongTerm, isComboMilestone, longTermCount, longTermNote, personalBest, pickPraise, seededRng } from '../../src';

describe('pickPraise', () => {
  it('returns an index in range, chosen from the injected rng', () => {
    const rng = seededRng(7);
    for (let k = 0; k < 200; k++) {
      const p = pickPraise(rng, 5);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(5);
    }
  });
  it('never repeats the word shown just before (when there is more than one)', () => {
    const rng = seededRng(3);
    let prev: number | undefined;
    for (let k = 0; k < 300; k++) {
      const p = pickPraise(rng, 4, prev);
      expect(p).not.toBe(prev);
      prev = p;
    }
    expect(pickPraise(rng, 1, 0)).toBe(0);
  });
  it('is deterministic for the same seed', () => {
    const a = seededRng(11);
    const b = seededRng(11);
    const xs = Array.from({ length: 20 }, () => pickPraise(a, 6));
    const ys = Array.from({ length: 20 }, () => pickPraise(b, 6));
    expect(xs).toEqual(ys);
  });
});

describe('combo', () => {
  it('milestones at 3, 5, 10, 15, 20 … only', () => {
    const hits = Array.from({ length: 31 }, (_, n) => n).filter(isComboMilestone);
    expect(hits).toEqual([3, 5, 10, 15, 20, 25, 30]);
    expect(REWARDS.comboFirst).toBe(3);
    expect(REWARDS.comboEvery).toBe(5);
  });
  it('counts right answers in a row and reports a milestone on the step that reaches it', () => {
    let s = emptyCombo();
    const seen: (number | undefined)[] = [];
    for (let k = 0; k < 5; k++) {
      const r = comboAfter(s, true);
      s = r.state;
      seen.push(r.milestone);
    }
    expect(seen).toEqual([undefined, undefined, 3, undefined, 5]);
    expect(s.run).toBe(5);
    expect(s.best).toBe(5);
  });
  it('a miss quietly ends the run but keeps the best', () => {
    let s = emptyCombo();
    for (let k = 0; k < 4; k++) s = comboAfter(s, true).state;
    const r = comboAfter(s, false);
    expect(r.state.run).toBe(0);
    expect(r.state.best).toBe(4);
    expect(r.milestone).toBeUndefined();
  });
  it('"I was right" after a miss continues the run as if the answer had been right', () => {
    let s = emptyCombo();
    s = comboAfter(s, true).state;
    s = comboAfter(s, true).state;
    s = comboAfter(s, false).state;
    const r = comboOverride(s);
    expect(r.state.run).toBe(3);
    expect(r.milestone).toBe(3);
    expect(r.state.best).toBe(3);
    // a second override without a new miss changes nothing
    expect(comboOverride(r.state).state).toEqual(r.state);
  });
});

describe('long-term memory count', () => {
  const T = REWARDS.longTermStabilityDays;
  it('counts an item whose stability crossed the threshold this session', () => {
    let m = emptyLongTerm();
    m = longTermNote(m, 'a|R', { stability: T - 5 }, { stability: T + 3 });
    m = longTermNote(m, 'b|R', { stability: T + 1 }, { stability: T + 9 }); // already there before
    m = longTermNote(m, 'c|R', { stability: 2 }, { stability: 4 }); // still short-term
    expect(longTermCount(m)).toBe(1);
  });
  it('uses the first state of the session and the latest after (re-ask, override)', () => {
    let m = emptyLongTerm();
    m = longTermNote(m, 'a|R', { stability: 10 }, { stability: T + 2 });
    m = longTermNote(m, 'a|R', { stability: T + 2 }, { stability: 3 }); // a later lapse in the same session
    expect(longTermCount(m)).toBe(0);
    m = longTermNote(m, 'a|R', { stability: 3 }, { stability: T });
    expect(longTermCount(m)).toBe(1);
  });
  it('the threshold is three weeks', () => {
    expect(T).toBe(21);
  });
});

describe('personalBest', () => {
  it('is beaten only when an earlier record exists and the session goes above it (and reaches a combo)', () => {
    expect(personalBest(undefined, 7)).toEqual({ best: 7, beaten: false });
    expect(personalBest(4, 6)).toEqual({ best: 6, beaten: true });
    expect(personalBest(6, 6)).toEqual({ best: 6, beaten: false });
    expect(personalBest(9, 3)).toEqual({ best: 9, beaten: false });
    expect(personalBest(0, 2)).toEqual({ best: 2, beaten: false }); // below the first combo: no fanfare
    expect(personalBest(0, 3)).toEqual({ best: 3, beaten: true });
  });
});

describe('rewardSoundAllowed', () => {
  it('plays only on screen contexts with sound on — never in the car, on audio-only contexts or with sound off', () => {
    expect(rewardSoundAllowed('home', false)).toBe(true);
    expect(rewardSoundAllowed('desk', false)).toBe(true);
    expect(rewardSoundAllowed('transit-screen', false)).toBe(true);
    for (const c of ['car', 'transit-audio', 'walk', 'gym'] as const) expect(rewardSoundAllowed(c, false)).toBe(false);
    expect(rewardSoundAllowed('home', true)).toBe(false);
  });
});
