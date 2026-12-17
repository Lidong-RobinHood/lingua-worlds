// ADR-0083 rail geometry: the window follows the token, the drawn line and the token's point agree.
import { describe, expect, it } from 'vitest';
import { driveSeconds, railLength, railPath, railPoint, railPose, railWindow } from './railGeom';

describe('rail geometry (ADR-0083)', () => {
  it('shows up to four stops, one before the token, bottom to top', () => {
    const w = railWindow(7, [2.5, 3]);
    expect([w.lo, w.hi]).toEqual([1, 4]);
    expect(w.pts).toHaveLength(4);
    for (let i = 1; i < w.pts.length; i++) expect(w.pts[i]![1]).toBeLessThan(w.pts[i - 1]![1]);
    expect(railWindow(7, [0])).toMatchObject({ lo: 0, hi: 3 });
    expect(railWindow(7, [6])).toMatchObject({ lo: 3, hi: 6 });
    expect(railWindow(2, [0, 1])).toMatchObject({ lo: 0, hi: 1 });
    expect(railWindow(1, [0]).pts).toHaveLength(1);
  });

  it('a whole stop lands on the stop; the line ends where the token stands', () => {
    const w = railWindow(5, [1]);
    const stop = (i: number) => ({ left: Math.round((w.pts[i - w.lo]![0] / 300) * 1000) / 10, top: Math.round((w.pts[i - w.lo]![1] / w.h) * 1000) / 10 });
    expect(railPoint(w, 2)).toEqual(stop(2));
    expect(railPoint(w, 0)).toEqual(stop(0));
    const d = railPath(w, 0, 1.5);
    const end = d.split(/[ MC]/).filter(Boolean).slice(-2).map(Number);
    const p = railPoint(w, 1.5);
    expect(Math.abs((end[0]! / 300) * 100 - p.left)).toBeLessThan(0.2);
    expect(Math.abs((end[1]! / w.h) * 100 - p.top)).toBeLessThan(0.2);
    expect(railPath(w, 1, 1)).toBe('');
  });

  it('a ringed next stop behind the token is still drawn (review repro: token at 3, next stop 1)', () => {
    const w = railWindow(7, [3, 3, 1]);
    expect(w.lo).toBeLessThanOrEqual(1);
    expect(w.hi).toBeGreaterThanOrEqual(3);
    expect(w.pts).toHaveLength(w.hi - w.lo + 1);
  });
});

describe('the train on the rail (ADR-0083 addendum: train drives the rail)', () => {
  it('stands on the line, facing up the screen at a stop and along the bend between stops', () => {
    const w = railWindow(5, [1]);
    for (const x of [0, 1, 1.33, 2.5, 3]) {
      const pose = railPose(w, x);
      const p = railPoint(w, x);
      expect(Math.abs((pose.x / 300) * 100 - p.left)).toBeLessThan(0.2);
      expect(Math.abs((pose.y / w.h) * 100 - p.top)).toBeLessThan(0.2);
    }
    expect(railPose(w, 1).deg).toBeCloseTo(-90, 0);
    const mid = railPose(w, 1.5).deg;
    expect(mid).toBeGreaterThan(-180);
    expect(mid).toBeLessThan(0);
    expect(Math.abs(mid + 90)).toBeGreaterThan(10);
    expect(railPose(railWindow(1, [0]), 0)).toEqual({ x: 120, y: 40, deg: -90 });
  });

  it('measures the way driven, and the drive lasts 1.5–2.5 s, longer for a longer way', () => {
    const w = railWindow(5, [0, 2]);
    const one = railLength(w, 0, 1);
    expect(one).toBeGreaterThan(92);
    expect(one).toBeLessThan(130);
    expect(railLength(w, 0, 2)).toBeCloseTo(one + railLength(w, 1, 2), 0);
    expect(railLength(w, 1, 1)).toBe(0);
    expect(driveSeconds(0)).toBe(1.5);
    expect(driveSeconds(35)).toBe(1.5);
    expect(driveSeconds(one)).toBeGreaterThan(1.5);
    expect(driveSeconds(one * 2)).toBeGreaterThan(driveSeconds(one));
    expect(driveSeconds(10_000)).toBe(2.5);
  });
});
