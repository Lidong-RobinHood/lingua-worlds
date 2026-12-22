// A pack place (`PackScene`: an 8 × 8 ground grid and the twelve parts of the isometric kit) as 3D (ADR-0100). Exactly the
// data the isometric drawing uses — house, shop, station, stall, tree, lantern, sign, person, gate, train, table, bridge —
// with nothing added for any place: no language, no city is named here, and a place that is quiet in the data stays quiet.
// Grid x → world x, grid y → world z, one tile = one unit; heights are the drawing's units / 20.
import type { PackScene, ScenePart, SceneTone } from '@lw/core';
import type { Mesh } from './mesh';
import { mix, scale, type RGB, type V3 } from './mesh';
import { addLandmark } from './landmarks3d';
import type { Pal } from './palette';

const U = 1 / 20;
/** Height of the land above the island's water level, and of the deck of the slab below. */
export const LAND = 0.5;
export const SLAB = 1.5;
/** the water level: the island's body stands in it, so its side shows (ADR-0100) */
export const WATER = -0.9;
/** What stands on the island stands this much above the land's rim (the lawn and the roads lie in between). */
export const SURF = 0.04;

export interface Island {
  /** the highest point of the island: a name floats above it */
  top: number;
  cx: number;
  cz: number;
  /** half the side of the ground */
  r: number;
}

const toneOf = (pal: Pal, t: SceneTone | undefined, fallback: SceneTone = 'wall'): RGB => pal[t ?? fallback];
const dark = (c: RGB, k = 0.6): RGB => scale(c, k);
const win = (pal: Pal): RGB => (pal.night ? pal.glow : pal.glass);

/** Ground and parts of one place, centred on (cx, cz). `people: false` leaves the figures out (a small town). */
export function addIsland(m: Mesh, scene: PackScene, pal: Pal, cx: number, cz: number, opts: { people?: boolean } = {}): Island {
  m.night = pal.night;
  const mk = m.mark();
  const rows = scene.ground.length;
  const cols = scene.ground[0]?.length ?? 0;
  const [ox, oz] = [cx - cols / 2, cz - rows / 2];
  const at = (x: number, y: number): [number, number] => [ox + x, oz + y];
  const kind = (x: number, y: number): string => scene.ground[y]?.[x] ?? '·';
  // a rounded island: a sand rim with a lawn on it, roads and ponds laid on the lawn; the body narrows downward
  const half = Math.max(cols, rows) / 2;
  const [rs, rg] = [half * 1.2, half * 1.06];
  m.prism(cx, cz, rs, -SLAB, LAND - 0.3, 0.8, pal.earth, 0.09);
  m.prism(cx, cz, rs, LAND - 0.3, LAND, 1, pal.sandSide, 0.09);
  m.plate(cx, cz, rs * 0.995, LAND + 0.01, pal.sand);
  m.plate(cx, cz, rg, LAND + 0.02, pal.grass);
  const inside = (px: number, pz: number): boolean => ((px - cx) / rg) ** 4 + ((pz - cz) / rg) ** 4 <= 1.0;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const ch = kind(x, y);
      if (ch === 'g' || ch === '·') continue;
      const [px, pz] = at(x, y);
      if (!inside(px + 0.5, pz + 0.5)) continue;
      const col = ch === 'w' ? pal.water : ch === 'p' ? pal.paved : pal.road;
      m.floor(px, pz, px + 1, pz + 1, LAND + 0.03, col);
      if (ch === 't') for (const o of [0.3, 0.7]) m.floor(px, pz + o - 0.03, px + 1, pz + o + 0.03, LAND + 0.036, pal.track);
    }
  const lms = scene.landmarks ?? [];
  const hidden = new Set(lms.flatMap((l) => (l.over === undefined ? [] : [l.over])));
  // one landmark is the biggest shape and stands free: with a landmark the island keeps only a few houses, trees and
  // lamps away from it, and no figures, tables, signs or standing train (the Trip draws its own train)
  const left: Record<string, number> = { house: 5, shop: 2, tree: 4, lantern: 2, stall: 2 };
  if (lms.some((l) => l.shape.startsWith('keep'))) Object.assign(left, { house: 0, shop: 0, stall: 1 });
  const drop = new Set(['person', 'table', 'sign', 'train', 'gate']);
  scene.parts.forEach((p, i) => {
    if (hidden.has(i) || (opts.people === false && p.kind === 'person')) return;
    if (lms.length) {
      if (drop.has(p.kind)) return;
      if (p.kind in left) {
        if (lms.some((l) => Math.hypot(p.x - l.x, p.y - l.y) < (l.shape.startsWith('keep') ? 3.3 : 1.9) * (l.s ?? 1))) return;
        if (left[p.kind]! <= 0) return;
        left[p.kind]!--;
      }
    }
    part(m, p, pal, ox, oz);
  });
  for (const l of lms) addLandmark(m, { ...l, s: (l.s ?? 1) * 1.35 }, pal, ox + l.x, oz + l.y, LAND + SURF);
  return { top: m.maxYSince(mk), cx, cz, r: rs };

}

function part(m: Mesh, p: ScenePart, pal: Pal, ox: number, oz: number): void {
  const [x, z] = [ox + p.x, oz + p.y];
  const Y = LAND + SURF;
  switch (p.kind) {
    case 'house':
    case 'shop': {
      const w = p.w, d = p.d, h = p.h * U;
      const wall = toneOf(pal, p.wall);
      m.shadow(x + w / 2, z + d / 2, w, d, h, Y + 0.005, pal.shade);
      const [mx, mz] = [x + w / 2, z + d / 2];
      m.box(mx, Y, mz, w, h, d, wall, 0.06);
      const cols = p.cols ?? 2;
      const rows = p.rows ?? 1;
      const door = p.kind === 'shop' || ('door' in p && p.door);
      const v0 = door ? 0.5 : 0.25;
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++) {
          const [a, b] = [x + (w * (j + 0.18)) / cols, x + (w * (j + 0.82)) / cols];
          const lo = Y + h * (v0 + ((1 - v0) * (i + 0.15)) / rows);
          const hi = Y + h * (v0 + ((1 - v0) * (i + 0.82)) / rows);
          m.poly([[a, lo, z + d + 0.006], [b, lo, z + d + 0.006], [b, hi, z + d + 0.006], [a, hi, z + d + 0.006]], win(pal), [0, 0, 1]);
        }
      if (pal.night) m.plate(mx, z + d + 0.5, 0.55, Y + 0.012, mix(pal.grass, pal.glow, 0.4), 2, 14);
      for (const sx of [x - 0.006, x + w + 0.006]) {
        const f: V3 = [sx < mx ? -1 : 1, 0, 0];
        for (let i = 0; i < rows; i++) {
          const lo = Y + h * (0.25 + (0.75 * (i + 0.15)) / rows);
          const hi = Y + h * (0.25 + (0.75 * (i + 0.8)) / rows);
          m.poly([[sx, lo, mz - d * 0.2], [sx, lo, mz + d * 0.2], [sx, hi, mz + d * 0.2], [sx, hi, mz - d * 0.2]], win(pal), f);
        }
      }
      if (door) m.poly([[mx - w * 0.12, Y, z + d + 0.007], [mx + w * 0.12, Y, z + d + 0.007], [mx + w * 0.12, Y + h * 0.42, z + d + 0.007], [mx - w * 0.12, Y + h * 0.42, z + d + 0.007]], dark(pal.trunk, 0.7), [0, 0, 1]);
      if (p.kind === 'shop') {
        if (p.front === 'awning') m.box(mx, Y + h * 0.44, z + d + 0.25, w - 0.2, 0.1, 0.5, pal.accent, 0.03);
        else if (p.front === 'curtain') for (const o of [-0.22, 0.22]) m.poly([[mx + o * w - w * 0.1, Y + h * 0.26, z + d + 0.008], [mx + o * w + w * 0.1, Y + h * 0.26, z + d + 0.008], [mx + o * w + w * 0.1, Y + h * 0.46, z + d + 0.008], [mx + o * w - w * 0.1, Y + h * 0.46, z + d + 0.008]], pal.accent, [0, 0, 1]);
        else for (const o of [-0.4, 0.4]) m.poly([[mx + o * w - w * 0.1, Y + h * 0.08, z + d + 0.008], [mx + o * w + w * 0.1, Y + h * 0.08, z + d + 0.008], [mx + o * w + w * 0.1, Y + h * 0.42, z + d + 0.008], [mx + o * w - w * 0.1, Y + h * 0.42, z + d + 0.008]], pal.paper, [0, 0, 1]);
      }
      const rh = (p.rh ?? 12) * U;
      if (p.roof === 'gable') m.gable(mx, Y + h, mz, w + 0.24, rh, d + 0.24, pal.roof, 0.06);
      else if (p.roof === 'mansard') {
        m.box(mx, Y + h, mz, w - 0.24, 9 * U, d - 0.24, pal.roof, 0.05);
        m.box(x + 0.65, Y + h + 9 * U, z + 0.65, 0.3, 7 * U, 0.3, pal.wall2, 0.03);
      } else m.box(mx, Y + h, mz, w + 0.16, 3 * U, d + 0.16, pal.roof, 0.05);
      const top = 'top' in p ? p.top : undefined;
      if (top) {
        m.box(mx, Y + h + 3 * U, mz, w - 0.4, top * U, d - 0.4, wall, 0.05);
        m.box(mx, Y + h + (3 + top) * U, mz, w - 0.2, 3 * U, d - 0.2, pal.roof, 0.05);
      }
      return;
    }
    case 'station': {
      const [w, d, h] = [p.w, p.d, p.h * U];
      const [mx, mz] = [x + w / 2, z + d / 2];
      m.shadow(mx, mz, w, d, h, Y + 0.005, pal.shade);
      m.box(mx, Y, mz, w, h, d, pal.wall, 0.06);
      for (const [a, b] of [[0.08, 0.3], [0.7, 0.92]] as const) m.poly([[x + w * a, Y + h * 0.3, z + d + 0.006], [x + w * b, Y + h * 0.3, z + d + 0.006], [x + w * b, Y + h * 0.72, z + d + 0.006], [x + w * a, Y + h * 0.72, z + d + 0.006]], win(pal), [0, 0, 1]);
      m.poly([[x + w * 0.38, Y, z + d + 0.007], [x + w * 0.62, Y, z + d + 0.007], [x + w * 0.62, Y + h * 0.62, z + d + 0.007], [x + w * 0.38, Y + h * 0.62, z + d + 0.007]], dark(pal.trunk, 0.7), [0, 0, 1]);
      m.box(mx, Y + h, mz, w + 0.2, 3 * U, d + 0.2, pal.roof, 0.05);
      for (const px of [x + 0.13, x + w - 0.13]) m.box(px, Y, z + d + 0.58, 0.08, h * 0.62, 0.08, pal.trunk, 0.02);
      m.box(mx, Y + h * 0.62, z + d + 0.35, w, 2 * U, 0.7, pal.roof, 0.04);
      if (p.clock) {
        m.box(mx, Y + h + 3 * U, mz, 0.4, 16 * U, 0.4, pal.wall2, 0.04);
        m.poly([[mx - 0.14, Y + h + 0.6, mz + 0.206], [mx + 0.14, Y + h + 0.6, mz + 0.206], [mx + 0.14, Y + h + 0.32, mz + 0.206], [mx - 0.14, Y + h + 0.32, mz + 0.206]], pal.paper, [0, 0, 1]);
      }
      return;
    }
    case 'stall': {
      m.shadow(x + 0.7, z + 0.4, 1.4, 0.8, 1, Y + 0.005, pal.shade);
      m.box(x + 0.7, Y, z + 0.4, 1.4, 10 * U, 0.8, pal.wood, 0.04);
      if (p.goods) for (let i = 0; i < 5; i++) m.cyl(x + 0.2 + i * 0.25, Y + 10 * U, z + 0.5, 0.11, 0.08, 0.14, pal.goods, 6, 0.02);
      for (const px of [x + 0.03, x + 1.37]) m.box(px, Y, z + 0.78, 0.07, 26 * U, 0.07, pal.trunk, 0.02);
      m.box(x + 0.7, Y + 26 * U, z + 0.4, 1.6, 3 * U, 1, pal.accent, 0.04);
      if (pal.night) {
        m.glow = true;
        m.box(x + 0.7, Y + 23 * U, z + 0.78, 1.2, 0.05, 0.05, pal.glow, 0);
        m.glow = false;
        m.plate(x + 0.7, z + 1.0, 0.7, Y + 0.012, mix(pal.grass, pal.glow, 0.45), 2, 14);
      }
      return;
    }
    case 'tree': {
      const s = p.shape === 'tall' ? 1 : 0.9;
      const leaf = p.tone === 'leaf2' ? pal.leaf2 : pal.leaf;
      m.shadow(x, z, 0.6, 0.6, 1.2, Y + 0.005, pal.shade);
      m.cyl(x, Y, z, 0.09, 0.07, 0.55, pal.trunk, 6, 0.03);
      if (p.shape === 'tall') {
        m.cyl(x, Y + 0.35, z, 0.34, 0.2, 0.55, leaf, 8, 0.05);
        m.cyl(x, Y + 0.85, z, 0.22, 0, 0.9, leaf, 8, 0.05);
      } else {
        m.cyl(x, Y + 0.35, z, 0.5 * s, 0.42 * s, 0.42, leaf, 8, 0.05);
        m.cyl(x, Y + 0.77, z, 0.42 * s, 0, 0.5, leaf, 8, 0.05);
      }
      return;
    }
    case 'lantern': {
      m.cyl(x, Y, z, 0.05, 0.04, p.style === 'paper' ? 1 : 1.5, pal.trunk, 5, 0.025);
      if (p.style === 'paper') m.box(x, Y + 0.85, z, 0.26, 0.4, 0.26, pal.accent, 0.03);
      else {
        m.glow = true;
        m.box(x, Y + 1.5, z, 0.22, 0.26, 0.22, pal.night ? pal.glow : pal.goods, 0.03);
        m.glow = false;
      }
      if (pal.night) m.plate(x, z, 0.6, Y + 0.012, mix(pal.grass, pal.glow, 0.5), 2, 14);
      return;
    }
    case 'bridge': {
      const [w, d] = p.axis === 'x' ? [p.len, 0.9] : [0.9, p.len];
      const [mx, mz] = [x + w / 2, z + d / 2];
      m.box(mx, Y - 0.1, mz, w, 0.3, d, pal.stone, 0.04);
      if (p.axis === 'x') for (const o of [0.04, d - 0.04]) m.box(mx, Y + 0.2, z + o, w, 0.2, 0.08, pal.stone, 0.03);
      else for (const o of [0.04, w - 0.04]) m.box(x + o, Y + 0.2, mz, 0.08, 0.2, d, pal.stone, 0.03);
      return;
    }
    case 'train': {
      const len = 1.7, wid = 0.55, h = 13 * U, base = Y + 0.15;
      for (let i = 0; i < p.cars; i++) {
        const [cx, cz] = p.axis === 'x' ? [x + i * (len + 0.08) + len / 2, z + wid / 2] : [x + wid / 2, z + i * (len + 0.08) + len / 2];
        const [bw, bd] = p.axis === 'x' ? [len, wid] : [wid, len];
        m.box(cx, base, cz, bw, h, bd, pal.trainBody, 0.04);
        if (p.axis === 'x') m.box(cx, base + h * 0.22, cz, len + 0.02, h * 0.14, wid + 0.02, pal.trainStripe, 0.0);
        else m.box(cx, base + h * 0.22, cz, wid + 0.02, h * 0.14, len + 0.02, pal.trainStripe, 0.0);
      }
      return;
    }
    case 'gate': {
      const s = p.span;
      for (const o of [0, s]) m.box(x + 0.08, Y, z + o, 0.16, 34 * U, 0.16, pal.accent, 0.03);
      m.box(x + 0.08, Y + 25 * U, z + s / 2, 0.14, 3 * U, s + 0.1, pal.accent, 0.02);
      m.box(x + 0.08, Y + 34 * U, z + s / 2, 0.26, 5 * U, s + 0.66, pal.accent, 0.03);
      return;
    }
    case 'table': {
      m.cyl(x, Y, z, 0.05, 0.05, 11 * U, pal.trunk, 5, 0.02);
      m.cyl(x, Y + 11 * U, z, 0.34, 0.34, 0.04, pal.paper, 10, 0.03);
      for (const o of [-0.42, 0.34]) m.box(x + o, Y, z + 0.1, 0.16, 6 * U, 0.16, pal.wood, 0.02);
      return;
    }
    case 'sign': {
      m.box(x + 0.4, Y, z, 0.08, 14 * U, 0.08, pal.trunk, 0.02);
      m.box(x + 0.4, Y + 14 * U, z, 0.8, 20 * U, 0.07, pal.paper, 0.03);
      return;
    }
    case 'person': {
      const k = p.scale ?? 1;
      const body = p.role === 'guide' ? pal.coat : scale(pal.stone, 0.75);
      m.shadow(x, z, 0.4 * k, 0.4 * k, 0.8 * k, Y + 0.005, pal.shade);
      m.cyl(x, Y, z, 0.15 * k, 0.12 * k, 0.65 * k, body, 7, 0.03);
      m.cyl(x, Y + 0.65 * k, z, 0.12 * k, 0.12 * k, 0.1 * k, p.role === 'guide' ? pal.paper : body, 7, 0.02);
      m.cyl(x, Y + 0.74 * k, z, 0.14 * k, 0.1 * k, 0.26 * k, pal.skin, 7, 0.03);
      m.cyl(x, Y + 0.94 * k, z, 0.15 * k, 0.04 * k, 0.1 * k, pal.hair, 7, 0.02);
      return;
    }
  }
}
