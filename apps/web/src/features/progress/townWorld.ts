// ADR-0100: the geometry of the Me town — islands (districts) with small lanes and one object for each word: houses of
// different height, colour and roof, shops with awnings, trees, lamps and now and then a small landmark, all merged into one
// buffer. Pure; the colours are the pack's own scene palette. Words new since the last visit (index ≥ `seen`) carry the
// "rise" flag. Nothing here knows a language: a landmark shape is one the pack names for its places.
import type { LandmarkShape } from '@lw/core';
import { Mesh, mix, scale, type V3 } from '../../ui/stage/mesh';
import type { Pal } from '../../ui/stage/palette';
import type { StageWorld } from '../../ui/stage/Stage';
import type { FramePoint } from '../../ui/stage/camera';
import { addLandmark } from '../../ui/stage/landmarks3d';
import { DISTRICT, ISLAND_R, LANES, PLAZA, districtCentre, districtsFor, focusOf, lanePoint, localSpot, spotOf } from './town';

const G = 0.5;
const TOP = G + 0.03;

/** The islands of the districts from `from` on (the window on the newest district draws no other: a neighbour would be cut
 *  by the frame). */
export function townMesh(pal: Pal, ids: readonly string[], seen: number, shapes: readonly LandmarkShape[] = [], from = 0): Mesh {
  const m = new Mesh();
  m.night = pal.night;
  const n = ids.length;
  const districts = districtsFor(n);
  m.poly([[-900, -0.9, 900], [900, -0.9, 900], [900, -0.9, -900], [-900, -0.9, -900]], pal.sea);
  const small = n > 1200;
  for (let d = from; d < districts; d++) {
    const [cx, cz] = districtCentre(d);
    m.prism(cx, cz, ISLAND_R, -1.5, G - 0.3, 0.8, pal.earth, small ? 0 : 0.07, 2, small ? 16 : 28);
    m.prism(cx, cz, ISLAND_R, G - 0.3, G, 1, pal.sandSide, small ? 0 : 0.07, 2, small ? 16 : 28);
    m.plate(cx, cz, ISLAND_R * 0.985, G + 0.01, pal.sand, 2, small ? 16 : 28);
    m.plate(cx, cz, ISLAND_R * 0.88, G + 0.02, pal.grass, 2, small ? 16 : 28);
    m.plate(cx, cz, PLAZA, G + 0.03, pal.paved, 2, 14);
    // the lanes: a narrow ribbon along each, from the plaza out to the rim of the lawn
    for (let l = 0; l < LANES; l++) {
      const reach = d === districts - 1 ? Math.max(3.6, Math.min(5.6, 2.8 + 1.12 * Math.ceil((n - d * DISTRICT) / (2 * LANES)))) : 5.6;
      const steps = Math.ceil((reach - PLAZA) / 0.6);
      for (let i = 0; i < steps; i++) {
        const [r0, r1] = [PLAZA + (i * (reach - PLAZA)) / steps, PLAZA + ((i + 1) * (reach - PLAZA)) / steps];
        const [a, b] = [lanePoint(l, r0), lanePoint(l, r1)];
        const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
        const len = Math.hypot(dx, dz) || 1;
        const [nx, nz] = [(-dz / len) * 0.17, (dx / len) * 0.17];
        m.poly([[cx + a[0] - nx, G + 0.035, cz + a[1] - nz], [cx + a[0] + nx, G + 0.035, cz + a[1] + nz], [cx + b[0] + nx, G + 0.035, cz + b[1] + nz], [cx + b[0] - nx, G + 0.035, cz + b[1] - nz]], pal.road);
      }
    }
  }
  // the places still free in the newest district: small pads, so the island shows where the next ones go
  const last = districts - 1;
  const [lx, lz] = districtCentre(last);
  if (!small) for (let k = n - last * DISTRICT; k < DISTRICT; k++) {
    const [x, z] = localSpot(k);
    m.cyl(lx + x, TOP, lz + z, 0.2, 0.2, 0.02, pal.grass2, 8, 0);
  }
  if (!small && from === 0) {
    // a small boat at the shore and, while the town is new, a signpost on the lawn: a beginning, not an unfinished picture
    const [bx, bz] = [-5.4, 4.7];
    m.box(bx, -0.9, bz, 1.5, 0.45, 0.62, pal.wood, 0.04);
    m.box(bx + 0.1, -0.5, bz, 0.07, 1.1, 0.07, pal.trunk, 0.02);
    m.gable(bx + 0.1, -0.4, bz, 0.06, 0.8, 0.9, pal.paper, 0.02);
    if (n < 12) {
      m.cyl(-1.9, TOP, -1.7, 0.06, 0.05, 1.0, pal.trunk, 5, 0.03);
      m.box(-1.9, TOP + 0.75, -1.7, 0.7, 0.3, 0.08, pal.accent, 0.03);
    }
  }
  const walls = [pal.wall, pal.wall2, mix(pal.wall, pal.accent, 0.3), mix(pal.wall2, pal.leaf, 0.25), scale(pal.wall, 0.94)];
  const roofs = [pal.roof, pal.accent, scale(pal.roof, 0.82), mix(pal.roof, pal.stone, 0.4), mix(pal.accent, pal.trunk, 0.3)];
  const win = pal.night ? pal.glow : pal.glass;
  for (let i = from * DISTRICT; i < n; i++) {
    const s = spotOf(i, ids[i]!);
    m.flag = i >= seen ? 255 : 0;
    const y = TOP;
    const rim = small ? 0.03 : 0.04;
    if (s.kind === 'house' || s.kind === 'shop') {
      const h = (s.kind === 'shop' ? 0.75 : 0.75 + (s.h % 5) * 0.28) * 1;
      const [w, d] = [0.78 + (s.h % 3) * 0.05, 0.72];
      m.shadow(s.x, s.z, w, d, h, y + 0.01, pal.shade);
      m.box(s.x, y, s.z, w, h, d, s.kind === 'shop' ? pal.wall2 : walls[(s.h >>> 3) % walls.length]!, rim);
      const tall = h > 1.3;
      if ((s.h >>> 5) % 2 === 0 || tall) m.gable(s.x, y + h, s.z, w + 0.14, 0.34 + (tall ? 0.1 : 0), d + 0.14, roofs[(s.h >>> 7) % roofs.length]!, rim);
      else m.box(s.x, y + h, s.z, w + 0.1, 0.1, d + 0.1, roofs[(s.h >>> 7) % roofs.length]!, rim);
      if (!small) {
        for (const o of tall ? [0.28, 0.72] : [0.5]) m.poly([[s.x - w * 0.22, y + h * (o - 0.1), s.z + d / 2 + 0.006], [s.x + w * 0.22, y + h * (o - 0.1), s.z + d / 2 + 0.006], [s.x + w * 0.22, y + h * (o + 0.12), s.z + d / 2 + 0.006], [s.x - w * 0.22, y + h * (o + 0.12), s.z + d / 2 + 0.006]], win, [0, 0, 1]);
        if (s.kind === 'shop') m.box(s.x, y + h * 0.42, s.z + d / 2 + 0.18, w, 0.07, 0.36, pal.accent, 0.02);
      }
    } else if (s.kind === 'tree') {
      m.shadow(s.x, s.z, 0.6, 0.6, 1.1, y + 0.01, pal.shade);
      m.cyl(s.x, y, s.z, 0.08, 0.06, 0.4, pal.trunk, 5, 0.03);
      const lf = s.h % 3 === 1 ? pal.leaf2 : pal.leaf;
      if (s.h % 2) {
        m.cyl(s.x, y + 0.3, s.z, 0.34, 0.2, 0.5, lf, 7, rim);
        m.cyl(s.x, y + 0.75, s.z, 0.22, 0, 0.8, lf, 7, rim);
      } else m.cyl(s.x, y + 0.3, s.z, 0.42, 0.05, 0.95, lf, 7, rim);
    } else if (s.kind === 'lamp') {
      m.cyl(s.x, y, s.z, 0.05, 0.04, 1.1, pal.trunk, 5, 0.03);
      m.glow = true;
      m.box(s.x, y + 1.1, s.z, 0.24, 0.26, 0.24, pal.night ? pal.glow : pal.goods, 0.03);
      m.glow = false;
    } else if (shapes.length) {
      addLandmark(m, { shape: shapes[s.h % shapes.length]!, x: 0, y: 0, s: 0.42 }, pal, s.x, s.z, y);
    } else {
      m.cyl(s.x, y, s.z, 0.05, 0.04, 0.8, pal.trunk, 5, 0.03);
    }
  }
  m.flag = 0;
  return m;
}

/** Room kept below the islands for what lies over the picture: the "whole town" button (towns with more than a district,
 *  me.css), else the one-line hint (stage.css). */
export const roomBelow = (n: number): number => (n > DISTRICT ? 56 : 24);

/** The first district the window draws: every one for the whole town, else only the newest. */
export const shownFrom = (n: number, whole: boolean): number => (whole ? 0 : districtsFor(n) - 1);

/** What the window shows whole (ADR-0107): the newest district, or every one, with room below for the button or the hint. */
function frameOf(n: number, whole: boolean): FramePoint[] {
  const all = districtsFor(n);
  const bottom = roomBelow(n);
  const out: FramePoint[] = [];
  for (let d = shownFrom(n, whole); d < all; d++) {
    const [cx, cz] = districtCentre(d);
    // the boat lies off the first island's shore (townMesh)
    if (d === 0 && n <= 1200) out.push({ p: [-6.15, -0.9, 5], side: 10, bottom }, { p: [-5.3, 0.7, 4.7], side: 10 });
    for (let i = 0; i < 16; i++) {
      const [x, z] = [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)];
      out.push({ p: [cx + x * ISLAND_R, -1.5, cz + z * ISLAND_R], side: 4, bottom });
      // the roofs and tree tops
      out.push({ p: [cx + x * ISLAND_R * 0.7, G + 2.2, cz + z * ISLAND_R * 0.7] });
    }
  }
  return out;
}

export function townWorld(pal: Pal, ids: readonly string[], seen: number, whole: { cen: V3; dist: number } | undefined, rise: number, shapes: readonly LandmarkShape[] = []): StageWorld {
  const m = townMesh(pal, ids, seen, shapes, shownFrom(ids.length, !!whole));
  return {
    cam: { yaw: 0.5, pit: whole ? 1.12 : 0.62, dist: whole?.dist ?? 22, fov: 0.58, cen: whole?.cen ?? focusOf(ids.length) },
    sky: pal.air,
    parts: { town: { mesh: m.pack() } },
    ground: G,
    fit: 0.01,
    frame: frameOf(ids.length, !!whole),
    ...(whole ? {} : { fog: [8, 16] as const }),
    rise,
    inkColour: pal.ink,
    ink: whole ? ids.length < 1200 : true,
  };
}
