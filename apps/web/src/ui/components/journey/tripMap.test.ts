// ADR-0056 phase 4: the trip map's generic layout — one station per stop on one track, the train at today's stop,
// labels inside the picture. No snapshots: shape checks only.
import { describe, expect, it } from 'vitest';
import { GROUND_TILES } from '@lw/core';
import { drawScene, footprint } from './iso';
import { pinsIn, tripScene } from './tripMap';

describe('trip map', () => {
  for (const n of [1, 2, 3, 8]) {
    it(`lays out ${n} stop(s): one station each, all inside the ground, a pin each inside the picture`, () => {
      const { scene, at } = tripScene(n, n - 1);
      const cols = scene.ground[0]!.length;
      expect(scene.ground.every((r) => r.length === cols && [...r].every((c) => (GROUND_TILES as readonly string[]).includes(c)))).toBe(true);
      expect(scene.parts.filter((p) => p.kind === 'station')).toHaveLength(n);
      expect(scene.parts.filter((p) => p.kind === 'train')).toHaveLength(1);
      for (const p of scene.parts) {
        const [x0, y0, x1, y1] = footprint(p);
        expect(x0).toBeGreaterThanOrEqual(-0.2);
        expect(y0).toBeGreaterThanOrEqual(-0.3);
        expect(x1).toBeLessThanOrEqual(cols + 0.2);
        expect(y1).toBeLessThanOrEqual(scene.ground.length + 0.2);
      }
      expect(at).toHaveLength(n);
      const d = drawScene(scene);
      expect(d.body).not.toMatch(/NaN|undefined/);
      for (const pin of pinsIn(d, at)) {
        expect(pin.left).toBeGreaterThan(0);
        expect(pin.left).toBeLessThan(100);
        expect(pin.top).toBeGreaterThan(0);
        expect(pin.top).toBeLessThan(100);
      }
    });
  }

  it('has no train when no stop is today’s, and is the same drawing every time (deterministic)', () => {
    expect(tripScene(3, -1).scene.parts.some((p) => p.kind === 'train')).toBe(false);
    expect(drawScene(tripScene(3, 1).scene)).toEqual(drawScene(tripScene(3, 1).scene));
  });

  it('puts the stops in line order, left to right on screen', () => {
    const { scene, at } = tripScene(4, 0);
    const lefts = pinsIn(drawScene(scene), at).map((p) => p.left);
    expect([...lefts].sort((a, b) => a - b)).toEqual(lefts);
  });
});
