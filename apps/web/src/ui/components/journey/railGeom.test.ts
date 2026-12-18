// ADR-0083 rail geometry: the window follows the token, the drawn line and the token's point agree.
import { describe, expect, it } from 'vitest';
import { driveSeconds, labelHits, nameEms, railLabels, railLength, railObstacles, railPath, railPoint, railPose, railWindow, railWindowFor, trainCircles } from './railGeom';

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

describe('stop names never touch the train, a stop, a visit dot or the line (owner, 17 Dec 2026)', () => {
  // ADR-0091 (Fable item 16): a target-language name with the reader's reading ("京都 Kyoto") is placed as one name
  const lists = [
    ['Madrid', 'Valencia', 'Tarragona', 'Barcelona', 'Zaragoza', '東京', '京都', 'Marseille-Saint-Charles'],
    ['東京 Tokyo', '京都 Kyoto', '大阪 Osaka', '名古屋 Nagoya', '神戸 Kobe', '広島 Hiroshima', '札幌 Sapporo', '奈良 Nara'],
  ];
  // the fixture positions: on a stop, a third and two thirds of the way, a drive of a third, and a drive over a stop
  const cases: { n: number; from: number; at: number; next: number; need?: number }[] = [
    { n: 6, from: 0, at: 0, next: 1, need: 3 },
    { n: 6, from: 0, at: 1 / 3, next: 1, need: 3 },
    { n: 6, from: 1 / 3, at: 2 / 3, next: 1, need: 3 },
    { n: 6, from: 2, at: 2, next: 3 },
    { n: 6, from: 2.5, at: 3, next: 3 },
    { n: 8, from: 4, at: 5, next: 5 },
    { n: 3, from: 0, at: 1, next: 2 },
  ];
  for (const names of lists)
  for (const c of cases)
    for (const shift of [0, 5])
      it(`${c.n} stops, ${c.from.toFixed(2)} → ${c.at.toFixed(2)} (names from #${shift}, ${names[0]})`, () => {
        const w = railWindowFor(c.n, c.from, c.at, c.next);
        const pips = c.need ? Array.from({ length: c.need - 1 }, (_, k) => c.next - 1 + (k + 1) / c.need!) : [];
        const obs = railObstacles(w, { from: c.from, at: c.at, pips, nextIndex: c.next });
        const shown = w.pts.map((_, k) => ({ name: names[(k + w.lo + shift) % names.length]!, next: k + w.lo === c.next }));
        const labels = railLabels(w, shown, obs);
        labels.forEach((l) => {
          expect(labelHits(l, obs)).toBe(0);
          expect(l.x0).toBeGreaterThanOrEqual(-60);
          expect(l.x1).toBeLessThanOrEqual(360);
        });
        // no two names on top of each other
        for (let i = 0; i < labels.length; i++)
          for (let j = i + 1; j < labels.length; j++) {
            const a = labels[i]!;
            const b = labels[j]!;
            expect(a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0).toBe(true);
          }
      });

  it('the train itself is where it is drawn: its circles hold its middle and reach along the line', () => {
    const w = railWindow(5, [1]);
    const cs = trainCircles(w, 1);
    const p = railPose(w, 1);
    expect(cs.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 1)).toBe(true);
    expect(Math.max(...cs.map((c) => Math.abs(c.y - p.y) + c.r))).toBeGreaterThan(30);
    expect(nameEms('東京')).toBe(2);
    expect(nameEms('Madrid')).toBeCloseTo(3.36, 5);
  });
});
