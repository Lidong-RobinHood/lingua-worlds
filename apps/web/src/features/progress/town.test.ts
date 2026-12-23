// ADR-0100: the town's layout is stable (a place depends only on its index), never overlaps, and its islands never touch.
import { describe, expect, it } from 'vitest';
import { DISTRICT, ISLAND_R, PLAZA, districtCentre, districtsFor, kindOf, localSpot, overview, spotOf } from './town';

describe('town layout', () => {
  it('a word keeps its place when more words come', () => {
    const before = Array.from({ length: 300 }, (_, i) => spotOf(i, `w${i}`));
    const after = Array.from({ length: 4000 }, (_, i) => spotOf(i, `w${i}`)).slice(0, 300);
    expect(after).toEqual(before);
  });
  it('the same word is always the same kind of object, and all three kinds occur', () => {
    expect(kindOf('es.unit.hola')).toBe(kindOf('es.unit.hola'));
    const kinds = new Set(Array.from({ length: 200 }, (_, i) => kindOf(`u${i}`)));
    expect(kinds.size).toBe(5);
  });
  it('no two places in a district are closer than a house is wide, and all lie on the island', () => {
    const p = Array.from({ length: DISTRICT }, (_, k) => localSpot(k));
    for (let i = 0; i < p.length; i++) {
      expect(Math.hypot(...p[i]!)).toBeLessThan(ISLAND_R - 0.9);
      expect(Math.hypot(...p[i]!)).toBeGreaterThan(PLAZA + 0.9);
      for (let j = i + 1; j < p.length; j++) expect(Math.hypot(p[i]![0] - p[j]![0], p[i]![1] - p[j]![1])).toBeGreaterThan(1.05);
    }
  });
  it('the districts are far enough apart that islands never touch (4,000 words = 100 districts)', () => {
    const c = Array.from({ length: districtsFor(4000) }, (_, d) => districtCentre(d));
    expect(c).toHaveLength(100);
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) expect(Math.hypot(c[i]![0] - c[j]![0], c[i]![1] - c[j]![1])).toBeGreaterThan(2 * ISLAND_R + 1.5);
  });
  it('the overview always contains every district', () => {
    for (const n of [0, 12, 300, 4000]) {
      const o = overview(n);
      for (let d = 0; d < districtsFor(n); d++) {
        const [x, z] = districtCentre(d);
        expect(Math.hypot(x - o.cen[0], z - o.cen[2])).toBeLessThanOrEqual(o.dist);
      }
    }
  });
});

import { paletteOf } from '../../ui/stage/palette';
import { townMesh } from './townWorld';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PackJourney } from '@lw/core';

describe('town geometry', () => {
  const j = JSON.parse(readFileSync(join(__dirname, '../../../../../packages/packs/es/content/journey/journey.json'), 'utf8')) as PackJourney;
  const pal = paletteOf(j.scenePalettes.day, false);
  it('0, 12, 300 and 4,000 words: finite, growing with the count, within memory (measured)', () => {
    const rows: string[] = [];
    let last = 0;
    for (const n of [0, 12, 300, 4000]) {
      const t0 = performance.now();
      const p = townMesh(pal, Array.from({ length: n }, (_, i) => `w${i}`), 0).pack();
      const ms = Math.round(performance.now() - t0);
      rows.push(`${n} words: ${p.total / 3} triangles, ${(p.data.byteLength / 1048576).toFixed(2)} MB, build ${ms} ms`);
      expect(p.data.every((v, i) => i % 4 === 3 || Number.isFinite(v))).toBe(true);
      expect(p.total).toBeGreaterThan(last);
      last = p.total;
      if (n === 4000) expect(p.data.byteLength).toBeLessThan(20 * 1048576);
    }
    console.log(rows.join('\n'));
  });
  it('flags only the new words so only they rise', () => {
    const ids = Array.from({ length: 50 }, (_, i) => `w${i}`);
    const flagged = (seen: number) => {
      const p = townMesh(pal, ids, seen).pack();
      const w = new Uint32Array(p.data.buffer);
      let c = 0;
      for (let i = 0; i < p.total; i++) if ((w[i * 4 + 3]! >>> 24) >= 128) c++;
      return c;
    };
    expect(flagged(50)).toBe(0);
    expect(flagged(0)).toBeGreaterThan(flagged(40));
  });
});

import { frameCam, projectTo, viewProj } from '../../ui/stage/camera';
import { roomBelow, townWorld } from './townWorld';

// Me picture: nothing drawn is cut by the frame, and nothing lies under the plates at the foot of the picture
describe('town framing', () => {
  const j = JSON.parse(readFileSync(join(__dirname, '../../../../../packages/packs/es/content/journey/journey.json'), 'utf8')) as PackJourney;
  const pal = paletteOf(j.scenePalettes.day, false);
  // the picture's size on a 320, a 390 and a wide screen
  const windows = [[284, 198], [354, 206], [354, 300], [560, 300]] as const;
  it('every drawn thing is inside the window and above the button or hint, newest island and whole town', () => {
    for (const n of [0, 1, 12, 40, 41, 45, 60, 130, 300]) {
      const ids = Array.from({ length: n }, (_, i) => `w${i}`);
      for (const whole of n > DISTRICT ? [false, true] : [false]) {
        const world = townWorld(pal, ids, n, whole ? overview(n) : undefined, 1);
        const { data, total } = world.parts['town'] as unknown as { data: Float32Array; total: number };
        for (const [w, h] of windows) {
          const m = viewProj(frameCam(world.cam, world.frame!, w, h), w / h, world.fit);
          let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
          // the first six corners are the sea, which runs on past every edge
          for (let i = 6; i < total; i++) {
            const p = projectTo(m, [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!], w, h)!;
            [x0, x1, y0, y1] = [Math.min(x0, p[0]), Math.max(x1, p[0]), Math.min(y0, p[1]), Math.max(y1, p[1])];
          }
          const at = `${n} words, whole ${whole}, ${w}x${h}: ${[x0, x1, y0, y1].map(Math.round).join(' ')}`;
          expect(x0, at).toBeGreaterThanOrEqual(0);
          expect(y0, at).toBeGreaterThanOrEqual(0);
          expect(x1, at).toBeLessThanOrEqual(w);
          // the button's top is 54 px above the foot (44 px high, 10 px up), the hint's about 26
          expect(y1, at).toBeLessThanOrEqual(h - (roomBelow(n) - 2));
        }
      }
    }
  });
});
