// ALGORITHMS §18 plateau detector (unit tests listed in §18).
import { describe, expect, it } from 'vitest';
import { PLATEAU_COOLDOWN_DAYS, PLATEAU_MESSAGE_KEY, initialPlateauState, plateauSignals, plateauWeekly, plateauWindows, dismissPlateau } from '../../src';
import type { PlateauInput, PlateauState } from '../../src';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 2, 1, 9);
/** A stuck learner: practising fully, θ flat, a recurring error tag. */
const stuck = (over: Partial<PlateauInput> = {}): PlateauInput => ({
  skill: 'written_production',
  minutesA: 600,
  targetMinutesA: 600,
  thetaStartA: 50,
  thetaEndA: 50.5,
  tagCountsA: { 'particle-choice': 5, 'tense': 1 },
  tagCountsB: { 'particle-choice': 4 },
  masteredA: 10,
  masteredB: 12,
  ...over,
});
const run = (inputs: PlateauInput[], start: PlateauState = initialPlateauState(), t = T0) => {
  let s = start;
  const out = [];
  for (let i = 0; i < inputs.length; i++) {
    const r = plateauWeekly(s, inputs[i]!, t + i * 7 * DAY);
    out.push(r);
    s = r.state;
  }
  return out;
};

describe('signals', () => {
  it('windows A = last 28 d, B = the 28 d before', () => {
    expect(plateauWindows(T0)).toEqual({ A: [T0 - 28 * DAY, T0], B: [T0 - 56 * DAY, T0 - 28 * DAY] });
  });
  it('no signal when minutes < 70 % of target (not practising is not a plateau)', () => {
    const s = plateauSignals(stuck({ minutesA: 419 }));
    expect(s.practising).toBe(false);
    expect(s.signal).toBe(false);
    expect(plateauSignals(stuck({ minutesA: 420 })).signal).toBe(true);
  });
  it('s1 needs θ growth below the slope; s1 alone is not enough', () => {
    expect(plateauSignals(stuck({ thetaEndA: 51 })).s1).toBe(false);
    const none = plateauSignals(stuck({ tagCountsA: {}, tagCountsB: {} }));
    expect(none).toMatchObject({ s1: true, s2: false, s3: false, s4: false, signal: false });
  });
  it('s2: a top-3 tag with ≥ 3 errors in A and not fewer than in B', () => {
    expect(plateauSignals(stuck()).s2).toBe(true);
    expect(plateauSignals(stuck({ tagCountsA: { x: 2 } })).s2).toBe(false);
    expect(plateauSignals(stuck({ tagCountsA: { x: 3 }, tagCountsB: { x: 4 } })).s2).toBe(false);
    // only the top 3 tags count
    expect(plateauSignals(stuck({ tagCountsA: { a: 9, b: 9, c: 9, d: 3 }, tagCountsB: { a: 10, b: 10, c: 10 } })).s2).toBe(false);
  });
  it('s3: mastery rate halved after ≥ 10 in B', () => {
    const base = { tagCountsA: {}, tagCountsB: {} };
    expect(plateauSignals(stuck({ ...base, masteredB: 10, masteredA: 4 })).s3).toBe(true);
    expect(plateauSignals(stuck({ ...base, masteredB: 9, masteredA: 0 })).s3).toBe(false);
    expect(plateauSignals(stuck({ ...base, masteredB: 10, masteredA: 5 })).s3).toBe(false);
  });
  it('s4 only for reading/listening, when coverage at θ did not rise', () => {
    const base = { tagCountsA: {}, tagCountsB: {}, medianCoverageA: 0.93, medianCoverageB: 0.93 };
    expect(plateauSignals(stuck({ ...base, skill: 'reading' })).s4).toBe(true);
    expect(plateauSignals(stuck({ ...base, skill: 'listening', medianCoverageA: 0.94 })).s4).toBe(false);
    expect(plateauSignals(stuck({ ...base, skill: 'written_production' })).s4).toBe(false);
    expect(plateauSignals(stuck({ tagCountsA: {}, tagCountsB: {}, skill: 'reading' })).s4).toBe(false);
  });
});

describe('state machine', () => {
  it('one week → suspected (no message); two consecutive weeks → active with a positive message', () => {
    const [w1, w2] = run([stuck(), stuck()]);
    expect(w1!.state.state).toBe('suspected');
    expect(w1!.message).toBeUndefined();
    expect(w2!.state.state).toBe('active');
    expect(w2!.message).toBe(PLATEAU_MESSAGE_KEY);
  });
  it('a quiet week resets suspected to none', () => {
    const [, w2, w3] = run([stuck(), stuck({ minutesA: 0 }), stuck()]);
    expect(w2!.state.state).toBe('none');
    expect(w3!.state.state).toBe('suspected');
  });
  it('actions ≤ 2, rotating between activations', () => {
    const cooldownEnd = (PLATEAU_COOLDOWN_DAYS + 7) / 7;
    const weeks = Array.from({ length: 2 + 1 + cooldownEnd + 2 }, () => stuck());
    const res = run(weeks);
    const actives = res.filter((r) => r.actions);
    expect(actives.length).toBeGreaterThanOrEqual(2);
    for (const a of actives) {
      expect(a.actions!.length).toBeGreaterThan(0);
      expect(a.actions!.length).toBeLessThanOrEqual(2);
      expect(new Set(a.actions!.map((x) => x.kind)).size).toBe(a.actions!.length);
    }
    expect(actives[1]!.actions!.map((x) => x.kind)).not.toEqual(actives[0]!.actions!.map((x) => x.kind));
  });
  it('the stretch week lowers the frontier target to 0.80 for 7 days; drills need a stuck tag', () => {
    const all = new Set<string>();
    let s = initialPlateauState();
    for (let i = 0; i < 10; i++) {
      s = { ...s, state: 'suspected' };
      const r = plateauWeekly(s, stuck({ tagCountsA: {}, tagCountsB: {}, masteredB: 10, masteredA: 0 }), T0 + i * 100 * DAY);
      for (const a of r.actions ?? []) {
        all.add(a.kind);
        if (a.kind === 'stretch-week') expect(a).toMatchObject({ frontierTarget: 0.8, days: 7 });
      }
      s = r.state;
    }
    expect(all.has('error-drill')).toBe(false);
    expect(all.size).toBeGreaterThan(2);
  });
  it('cooldown blocks re-trigger for 14 days', () => {
    const res = run(Array.from({ length: 6 }, () => stuck()));
    expect(res.map((r) => r.state.state)).toEqual(['suspected', 'active', 'cooldown', 'cooldown', 'suspected', 'active']);
    expect(res.slice(2, 4).every((r) => !r.message && !r.actions)).toBe(true);
  });
  it('dismissing the message starts the cooldown', () => {
    const [, w2] = run([stuck(), stuck()]);
    const d = dismissPlateau(w2!.state, T0 + 8 * DAY);
    expect(d).toMatchObject({ state: 'cooldown', cooldownUntil: T0 + 8 * DAY + PLATEAU_COOLDOWN_DAYS * DAY });
    expect(plateauWeekly(d, stuck(), T0 + 14 * DAY).state.state).toBe('cooldown');
    expect(dismissPlateau(initialPlateauState(), T0)).toEqual(initialPlateauState());
  });
});
