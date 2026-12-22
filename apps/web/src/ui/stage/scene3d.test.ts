// ADR-0100: the 3D kit. Every place of every pack becomes a valid model (no language branch: the same code for all
// three packs, the side line included); solids face outward; the town of Hiroshima gets nothing the data does not say.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANDMARK_SHAPES, SCENE_PART_KINDS, type PackJourney, type PackScene } from '@lw/core';
import { Mesh, cross, dot, hex, norm, sub, type V3 } from './mesh';
import { paletteOf } from './palette';
import { addIsland } from './scene3d';
import { addLandmark } from './landmarks3d';
import { viewProj, projectTo } from './camera';

const ROOT = join(__dirname, '../../../../..');
const PACKS = readdirSync(join(ROOT, 'packages/packs')).filter((id) => existsSync(join(ROOT, 'packages/packs', id, 'content/journey/journey.json')));
const journey = (id: string) => JSON.parse(readFileSync(join(ROOT, 'packages/packs', id, 'content/journey/journey.json'), 'utf8')) as PackJourney;

describe('mesh', () => {
  it('turns every face of a solid outward whatever order it was given', () => {
    const m = new Mesh();
    m.box(0, 0, 0, 1, 1, 1, hex('#808080'), 0);
    const p = m.pack();
    expect(p.fill).toBe(5 * 6);
    for (let t = 0; t < p.fill; t += 3) {
      const v = (i: number): V3 => [p.data[(t + i) * 4]!, p.data[(t + i) * 4 + 1]!, p.data[(t + i) * 4 + 2]!];
      const n = norm(cross(sub(v(1), v(0)), sub(v(2), v(0))));
      const mid: V3 = [(v(0)[0] + v(1)[0] + v(2)[0]) / 3, (v(0)[1] + v(1)[1] + v(2)[1]) / 3 - 0.5, (v(0)[2] + v(1)[2] + v(2)[2]) / 3];
      expect(dot(n, mid)).toBeGreaterThan(0);
    }
  });
  it('adds the ink outline after the fill and only when asked', () => {
    const a = new Mesh();
    a.cyl(0, 0, 0, 1, 0.5, 1, hex('#aa5533'), 8, 0);
    const b = new Mesh();
    b.cyl(0, 0, 0, 1, 0.5, 1, hex('#aa5533'), 8, 0.05);
    expect(a.pack().total).toBe(a.pack().fill);
    expect(b.pack().total).toBe(2 * b.pack().fill);
    expect(b.pack().fill).toBe(a.pack().fill);
  });
  it('turns a flat polygon to face the way it is told', () => {
    const m = new Mesh();
    m.poly([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], hex('#fff'), [0, 0, 1]);
    const d = m.pack().data;
    const n = cross(sub([d[4]!, d[5]!, d[6]!], [d[0]!, d[1]!, d[2]!]), sub([d[8]!, d[9]!, d[10]!], [d[0]!, d[1]!, d[2]!]));
    expect(n[2]).toBeGreaterThan(0);
  });
});

describe('camera', () => {
  it('projects the centre to the middle of the window and keeps the turn', () => {
    const m = viewProj({ yaw: 0.7, pit: 0.5, dist: 20, fov: 0.6, cen: [1, 0, 2] }, 1.5);
    const [x, y] = projectTo(m, [1, 0, 2], 300, 200)!;
    expect(x).toBeCloseTo(150, 3);
    expect(y).toBeCloseTo(100, 3);
    expect(projectTo(m, [1, 0, 200], 300, 200)).toBeUndefined();
  });
});

describe.each(PACKS)('islands from the %s pack', (id) => {
  const j = journey(id);
  for (const night of [false, true]) {
    it(`every place (${j.places.length}, the side line too) is a valid ${night ? 'night' : 'day'} model inside its ground`, () => {
      const pal = paletteOf(j.scenePalettes[night ? 'night' : 'day'], night);
      for (const p of j.places) {
        const m = new Mesh();
        const isl = addIsland(m, p.scene, pal, 10, -4);
        const pk = m.pack();
        expect(pk.fill, p.id).toBeGreaterThan(100);
        expect(pk.total).toBeGreaterThan(pk.fill);
        expect(pk.data.every((v, i) => i % 4 === 3 || Number.isFinite(v)), p.id).toBe(true);
        const r = isl.r + 1.4; // overhangs and the awning may pass the ground a little
        for (let i = 0; i < pk.total; i++) {
          expect(Math.abs(pk.data[i * 4]! - isl.cx), p.id).toBeLessThanOrEqual(r);
          expect(Math.abs(pk.data[i * 4 + 2]! - isl.cz), p.id).toBeLessThanOrEqual(r);
          expect(pk.data[i * 4 + 1]!).toBeGreaterThan(-1.6);
          expect(pk.data[i * 4 + 1]!).toBeLessThan(8);
        }
        // the colours came from the pack palette: no pure black fill
        expect(new Set(new Uint32Array(pk.data.buffer).filter((_, i) => i % 4 === 3)).size).toBeGreaterThan(5);
      }
    }, 60_000);
  }
  it('every place has a landmark of a known shape, on dry ground, and each shape builds in day and night', () => {
    for (const p of j.places) {
      const lms = p.scene.landmarks ?? [];
      expect(lms.length, p.id).toBeGreaterThan(0);
      for (const l of lms) {
        expect(LANDMARK_SHAPES).toContain(l.shape);
        if (l.shape !== 'ship' && l.shape !== 'sailboats') expect(['w', 't']).not.toContain(p.scene.ground[Math.floor(l.y)]![Math.floor(l.x)]);
        if (l.over !== undefined) expect(p.scene.parts[l.over]?.kind, p.id).toBe('house');
        for (const night of [false, true]) {
          const m = new Mesh();
          addLandmark(m, l, paletteOf(j.scenePalettes[night ? 'night' : 'day'], night), 0, 0, 0);
          expect(m.tris, `${p.id} ${l.shape}`).toBeGreaterThan(20);
        }
      }
    }
  });
  it('handles every kind of part the pack uses (and the kit knows only the twelve)', () => {
    for (const p of j.places) for (const part of p.scene.parts) expect(SCENE_PART_KINDS).toContain(part.kind);
  });
});

describe('the kit adds nothing to a place', () => {
  it('a scene without people has fewer triangles than with, and an empty ground is only ground', () => {
    const j = journey(PACKS[0]!);
    const pal = paletteOf(j.scenePalettes.day, false);
    const scene = { ...j.places[0]!.scene, landmarks: [] };
    const a = new Mesh();
    addIsland(a, scene, pal, 0, 0);
    const b = new Mesh();
    addIsland(b, scene, pal, 0, 0, { people: false });
    expect(b.tris).toBeLessThan(a.tris);
    const empty: PackScene = { ...scene, parts: [] };
    const c = new Mesh();
    addIsland(c, empty, pal, 0, 0);
    expect(c.tris).toBeLessThan(b.tris);
  });
});
