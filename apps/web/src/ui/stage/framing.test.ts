// ADR-0107: the pictures are flat cards, and the view is worked out from what must be inside them. The islands of each
// pack's first leg and the Me town lie inside the window, with the room for names and the hint, at every turn; and two
// name plates never cover each other. ES is the proof; no language branch.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PackJourney } from '@lw/core';
import { frameCam, keepApart, outline, projectTo, viewProj, type Cam, type FramePoint, type Plate } from './camera';
import { hex, Mesh } from './mesh';
import { paletteOf } from './palette';
import { tripWorld } from '../../features/journey/tripWorld';
import { townWorld } from '../../features/progress/townWorld';
import { overview } from '../../features/progress/town';

const ROOT = join(__dirname, '../../../../..');
const journey = (id: string) => JSON.parse(readFileSync(join(ROOT, 'packages/packs', id, 'content/journey/journey.json'), 'utf8')) as PackJourney;
const SIZES = [[354, 206], [324, 198], [280, 168]] as const;
const TURNS = [0, 0.9, 1.8, -1.2, Math.PI];

function outside(cam: Cam, frame: readonly FramePoint[], w: number, h: number): number {
  const m = viewProj(cam, w / h, 0.01);
  return Math.max(
    ...frame.map((q) => {
      const [x, y] = projectTo(m, q.p, w, h)!;
      return Math.max((q.side ?? 0) - x, x + (q.side ?? 0) - w, (q.top ?? 0) - y, y + (q.bottom ?? 0) - h);
    }),
  );
}

describe('outline', () => {
  it('holds the outermost vertices and leaves out the first ones and what lies under the floor', () => {
    const m = new Mesh();
    m.floor(-50, -50, 50, 50, 0, hex('#000000'));
    m.box(0, 0, 0, 2, 3, 2, hex('#808080'), 0);
    m.box(0, -9, 0, 1, 1, 1, hex('#808080'), 0);
    const p = m.pack();
    const out = outline(p.data, 6, p.fill, -1);
    expect(Math.max(...out.map((v) => Math.abs(v[0])))).toBe(1);
    expect(Math.min(...out.map((v) => v[1]))).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...out.map((v) => v[1]))).toBe(3);
  });
});

describe.each(['es', 'fr', 'ja'])('the framed Trip (%s)', (id) => {
  const j = journey(id);
  const world = tripWorld(paletteOf(j.scenePalettes.day, false), j.places[0]!.scene, j.places[1]!.scene, 30, 0, 0);
  it.each(SIZES)('shows both islands and the room for their names in %i x %i at every turn', (w, h) => {
    for (const turn of TURNS) {
      const cam = frameCam({ ...world.cam, yaw: world.cam.yaw + turn }, world.frame!, w, h);
      expect(outside(cam, world.frame!, w, h), `turn ${turn}`).toBeLessThanOrEqual(0.5);
    }
  });
});

describe('the framed town', () => {
  const j = journey('es');
  const pal = paletteOf(j.scenePalettes.day, false);
  it.each([1, 40, 300])('%i words: the newest district and the whole town lie inside', (n) => {
    const ids = Array.from({ length: n }, (_, i) => `w${i}`);
    for (const whole of [undefined, overview(n)]) {
      const world = townWorld(pal, ids, n, whole, 1);
      for (const [w, h] of SIZES)
        for (const turn of TURNS) {
          const cam = frameCam({ ...world.cam, yaw: world.cam.yaw + turn }, world.frame!, w, h);
          expect(outside(cam, world.frame!, w, h), `${w}x${h} turn ${turn}`).toBeLessThanOrEqual(0.5);
        }
    }
  });
});

describe('name plates', () => {
  const overlap = (a: Plate, b: Plate) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h && b.y > a.y - a.h;
  it('never cover each other and never leave the window, side by side or stacked', () => {
    for (const [w, h] of SIZES)
      for (const [wa, wb] of [[80, 90], [110, 190], [180, 200], [260, 260]] as const)
        for (const [ax, bx, ay, by] of [[70, 220, 60, 60], [140, 150, 60, 64], [0, 0, 0, 0], [w, w, h, h], [200, 60, 90, 70]] as const) {
          const out = keepApart([{ x: ax, y: ay, w: wa, h: 44 }, { x: bx, y: by, w: wb, h: 44 }], w, h);
          expect(overlap(out[0]!, out[1]!), `${w}: ${wa}/${wb} at ${ax},${bx}`).toBe(false);
          for (const p of out) {
            expect(p.x - Math.min(p.w, w - 12) / 2).toBeGreaterThanOrEqual(0);
            expect(p.y - p.h).toBeGreaterThanOrEqual(0);
            expect(p.y).toBeLessThanOrEqual(h);
          }
        }
  });
});
