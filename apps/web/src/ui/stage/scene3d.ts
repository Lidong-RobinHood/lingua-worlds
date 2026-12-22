// A pack place (`PackScene`: an 8 × 8 ground grid and the twelve parts of the isometric kit) as 3D (ADR-0100). Exactly the
// data the isometric drawing uses — house, shop, station, stall, tree, lantern, sign, person, gate, train, table, bridge —
// with nothing added for any place: no language, no city is named here, and a place that is quiet in the data stays quiet.
// Grid x → world x, grid y → world z, one tile = one unit; heights are the drawing's units / 20.
import type { PackScene, ScenePart, SceneTone } from '@lw/core';
import type { Mesh} from './mesh';
import { scale, type RGB } from './mesh';
import type { Pal } from './palette';

const U = 1 / 20;
/** Height of the land above the island's water level, and of the deck of the slab below. */
export const LAND = 0.14;
export const SLAB = 0.9;

export interface Island {
  cx: number;
  cz: number;
  /** half the side of the ground */
  r: number;
}

const toneOf = (pal: Pal, t: SceneTone | undefined, fallback: SceneTone = 'wall'): RGB => pal[t ?? fallback];
const dark = (c: RGB, k = 0.6): RGB => scale(c, k);

/** Ground and parts of one place, centred on (cx, cz). `people: false` leaves the figures out (a small town). */
export function addIsland(m: Mesh, scene: PackScene, pal: Pal, cx: number, cz: number, opts: { people?: boolean } = {}): Island {
  m.ink = pal.ink;
  m.night = pal.night;
  const rows = scene.ground.length;
  const cols = scene.ground[0]?.length ?? 0;
  const [ox, oz] = [cx - cols / 2, cz - rows / 2];
  const at = (x: number, y: number): [number, number] => [ox + x, oz + y];
  const kind = (x: number, y: number): string => scene.ground[y]?.[x] ?? '·';
  m.taper(ox, oz, ox + cols, oz + rows, 0, -SLAB, 0.45, pal.slab, 0.09);
  const land = (ch: string, x: number, y: number): RGB => (ch === 'r' ? pal.road : ch === 'p' ? pal.paved : ch === 't' ? pal.road : (x + y) % 2 ? pal.land2 : pal.land);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const ch = kind(x, y);
      const [px, pz] = at(x, y);
      if (ch === 'w') {
        m.floor(px, pz, px + 1, pz + 1, -0.12, pal.water);
        continue;
      }
      m.floor(px, pz, px + 1, pz + 1, LAND, land(ch, x, y));
      if (ch === 't') for (const o of [0.3, 0.7]) m.floor(px, pz + o - 0.03, px + 1, pz + o + 0.03, LAND + 0.004, pal.track);
      // the bank beside water, and the rim of the island (the slab's colour)
      const edge = (dx: number, dz: number, x0: number, z0: number, x1: number, z1: number, col: RGB) => {
        const n = kind(x + dx, y + dz);
        if (n === 'w') m.poly([[x0, LAND, z0], [x1, LAND, z1], [x1, -0.12, z1], [x0, -0.12, z0]], dark(col, 0.8), [dx, 0, dz]);
        else if (n === '·') m.poly([[x0, LAND, z0], [x1, LAND, z1], [x1, 0, z1], [x0, 0, z0]], dark(pal.slab, 0.9), [dx, 0, dz]);
      };
      edge(0, 1, px, pz + 1, px + 1, pz + 1, pal.land);
      edge(0, -1, px + 1, pz, px, pz, pal.land);
      edge(1, 0, px + 1, pz + 1, px + 1, pz, pal.land);
      edge(-1, 0, px, pz, px, pz + 1, pal.land);
    }
  for (const p of scene.parts) if (opts.people !== false || p.kind !== 'person') part(m, p, pal, ox, oz);
  return { cx, cz, r: Math.max(cols, rows) / 2 };
}

function part(m: Mesh, p: ScenePart, pal: Pal, ox: number, oz: number): void {
  const [x, z] = [ox + p.x, oz + p.y];
  const Y = LAND;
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
          const [a, b] = [x + (w * (j + 0.25)) / cols, x + (w * (j + 0.75)) / cols];
          const lo = Y + h * (v0 + ((1 - v0) * (i + 0.2)) / rows);
          const hi = Y + h * (v0 + ((1 - v0) * (i + 0.75)) / rows);
          m.poly([[a, lo, z + d + 0.006], [b, lo, z + d + 0.006], [b, hi, z + d + 0.006], [a, hi, z + d + 0.006]], pal.glass, [0, 0, 1]);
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
      for (const [a, b] of [[0.08, 0.3], [0.7, 0.92]] as const) m.poly([[x + w * a, Y + h * 0.3, z + d + 0.006], [x + w * b, Y + h * 0.3, z + d + 0.006], [x + w * b, Y + h * 0.72, z + d + 0.006], [x + w * a, Y + h * 0.72, z + d + 0.006]], pal.glass, [0, 0, 1]);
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
      else m.box(x, Y + 1.5, z, 0.22, 0.26, 0.22, pal.night ? pal.glass : pal.goods, 0.03);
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
