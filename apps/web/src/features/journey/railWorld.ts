// ADR-0107 addendum: the Journal's rail map as a small 3D picture in the Trip's paper style. The stops of the shown window
// are round little islands with their place's landmark (else a tiny station), a track on low piers winds in a gentle
// S from left to right, the train stands at its true place. Kinds read without colour: a flag (departure, visited),
// a double ring (next), a dashed ring and pale land (not open yet), very faint (still being written). Pure.
import type { PackScene, RailStopKind } from '@lw/core';
import { Mesh, hex, mix, type Packed, type RGB, type V3 } from '../../ui/stage/mesh';
import type { Pal } from '../../ui/stage/palette';
import type { StageWorld } from '../../ui/stage/Stage';
import { frameCam, keepApart, outline, projectTo, viewProj, type FramePoint, type Plate } from '../../ui/stage/camera';
import { LAND, SURF, WATER } from '../../ui/stage/scene3d';
import { addLandmark } from '../../ui/stage/landmarks3d';
import { nameEms } from '../../ui/components/journey/railGeom';
import { trainMesh } from './tripWorld';

export interface Stop3 {
  id: string;
  kind: RailStopKind;
  name: string;
  reading?: string;
  scene?: PackScene;
}
/** Which stops are shown: from `lo` (index into the line) to `hi`. */
export interface Span {
  lo: number;
  hi: number;
}

const STEP_X = 7;
/** front, back, front …: the S that fills the card and keeps neighbours' names at different heights */
const SWING = 2.1;
const RISE = 0.5;
const R = 3;
const DECK = LAND + SURF + 0.1;
/** the station point of an island lies toward its front */
const FRONT = 1.9;
const TRAIN_K = 1.7;
const GOLD = hex('#f2b84b');

export const centreOf = (i: number): V3 => [i * STEP_X, LAND, (i % 2 ? -SWING : SWING) - i * RISE];
const station = (i: number): V3 => [i * STEP_X, DECK, centreOf(i)[2] + FRONT];

/** The point and heading of the line at `x` stops from the window's first stop (`x` may run a little past both ends). */
function lineAt(x: number, count: number): { p: V3; yaw: number } {
  const i = Math.max(0, Math.min(count - 2, Math.floor(x)));
  if (count < 2 || x <= 0 || x >= count - 1) {
    const s = station(x <= 0 ? 0 : count - 1);
    return { p: [s[0] + (x <= 0 ? x : x - (count - 1)) * STEP_X * 0.5, DECK, s[2]], yaw: 0 };
  }
  const t = x - i;
  const [a, b] = [station(i), station(i + 1)];
  const reach = STEP_X * 0.5;
  const q = [a, [a[0] + reach, DECK, a[2]], [b[0] - reach, DECK, b[2]], b] as const;
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  const d = [-3 * u * u, 3 * u * u - 6 * u * t, 6 * u * t - 3 * t * t, 3 * t * t];
  const at = (k: number, v: number[]) => v.reduce((s, f, j) => s + f * q[j]![k]!, 0);
  return { p: [at(0, w), DECK, at(2, w)], yaw: Math.atan2(-at(2, d), at(0, d)) };
}

/** Where the line is at a position in stop units of the whole line. */
export const routeAt = (span: Span, x: number): { p: V3; yaw: number } => lineAt(Math.max(span.lo, Math.min(span.hi, x)) - span.lo, span.hi - span.lo + 1);

/** A box lying along the heading `yaw` (a rail, a sleeper). */
function beam(m: Mesh, c: V3, yaw: number, len: number, wid: number, h: number, y: number, col: RGB, side = 0): void {
  const [dx, dz] = [Math.cos(yaw), -Math.sin(yaw)];
  const v: V3[] = [];
  for (const yy of [y, y + h]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) v.push([c[0] - dz * side + (dx * a * len - dz * b * wid) / 2, yy, c[2] + dx * side + (dz * a * len + dx * b * wid) / 2]);
  m.solid(v, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]], col);
}

/** A flat ring on the water round a station's island; `dash` leaves every other piece out. */
function ring(m: Mesh, c: V3, r0: number, r1: number, col: RGB, dash = false, y = WATER + 0.04): void {
  const N = 40;
  const at = (i: number, r: number): V3 => [c[0] + Math.cos((i / N) * Math.PI * 2) * r, y, c[2] + Math.sin((i / N) * Math.PI * 2) * r];
  for (let i = 0; i < N; i++) if (!dash || i % 3 !== 2) m.poly([at(i, r0), at(i + 1, r0), at(i + 1, r1), at(i, r1)], col);
}

const faded = (pal: Pal, t: number): Pal => (t ? (Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, Array.isArray(v) ? mix(v as unknown as RGB, pal.sea, t) : v])) as unknown as Pal) : pal);

function island(m: Mesh, pal: Pal, s: Stop3, c: V3): number {
  const p = faded(pal, s.kind === 'opens' ? 0.4 : s.kind === 'unwritten' ? 0.68 : 0);
  const [x, , z] = c;
  const mk = m.mark();
  const gold = s.kind === 'visited' || s.kind === 'from';
  m.prism(x, z, R, -1.5, LAND - 0.3, 0.8, p.earth, 0.08, 2.6, 24);
  m.prism(x, z, R, LAND - 0.3, LAND, 1, gold ? GOLD : p.sandSide, 0.08, 2.6, 24);
  m.plate(x, z, R * 0.99, LAND + 0.01, p.sand, 2.6, 24);
  m.plate(x, z, R * 0.86, LAND + 0.02, p.grass, 2.6, 24);
  const Y = LAND + SURF;
  const lm = s.scene?.landmarks?.[0];
  if (lm) addLandmark(m, { ...lm, s: 1.4 }, p, x, z - 0.55, Y);
  else {
    // a tiny station: hall, roof and a clock turret
    m.shadow(x, z - 0.4, 1.8, 1, 1, Y + 0.005, p.shade);
    m.box(x, Y, z - 0.45, 1.8, 0.85, 1, p.wall, 0.05);
    m.gable(x, Y + 0.85, z - 0.45, 2, 0.55, 1.2, p.roof, 0.05);
    m.box(x, Y, z - 0.45, 0.5, 1.7, 0.5, p.wall2, 0.04);
    m.cyl(x, Y + 1.7, z - 0.45, 0.42, 0, 0.45, p.roof, 4, 0.04);
  }
  for (const [ox, oz, k] of [[-2.15, 0.1, 1.15], [2.25, -0.4, 0.95]] as const) {
    m.cyl(x + ox, Y, z + oz, 0.07, 0.06, 0.4 * k, p.trunk, 5, 0.02);
    m.cyl(x + ox, Y + 0.3 * k, z + oz, 0.38 * k, 0, 0.9 * k, p.leaf, 7, 0.04);
  }
  const top = m.maxYSince(mk);
  if (gold) {
    m.cyl(x + 2, Y, z + 0.7, 0.07, 0.06, 2.4, p.trunk, 5, 0.02);
    m.poly([[x + 2, Y + 2.4, z + 0.7], [x + 3.1, Y + 2.05, z + 0.7], [x + 2, Y + 1.65, z + 0.7]], GOLD, [0, 0, 1]);
  }
  if (s.kind === 'next') {
    // two rings, the outer one in ink: read by its shape, not only its colour
    // (raised to the island's ledge, so no neighbour or water line hides it)
    ring(m, c, R * 0.98, R * 1.15, GOLD, false, LAND - 0.28);
    ring(m, c, R * 1.15, R * 1.23, pal.ink, false, LAND - 0.28);
  } else if (s.kind === 'opens' || s.kind === 'unwritten') ring(m, c, R * 1.1, R * 1.22, mix(pal.ink, pal.sea, s.kind === 'opens' ? 0.35 : 0.65), true);
  return top;
}

export interface RailWorld extends StageWorld {
  span: Span;
  /** the point each stop's name hangs from, in window order */
  anchors: V3[];
  centres: V3[];
  /** where the chest waits */
  chest: V3;
}

/** The train as a part's mesh: scaled, its middle at the origin. */
function trainPart(pal: Pal): Packed {
  const t = trainMesh(pal).pack();
  for (let i = 0; i < t.total; i++) {
    t.data[i * 4] = (t.data[i * 4]! + 0.82) * TRAIN_K;
    t.data[i * 4 + 1] = t.data[i * 4 + 1]! * TRAIN_K;
    t.data[i * 4 + 2] = t.data[i * 4 + 2]! * TRAIN_K;
  }
  return t;
}

export function railWorld(pal: Pal, stops: readonly Stop3[], span: Span, at: number, visit?: { n: number; need: number }): RailWorld {
  const m = new Mesh();
  m.night = pal.night;
  m.poly([[-90, WATER, 90], [90, WATER, 90], [90, WATER, -90], [-90, WATER, -90]], pal.sea);
  const shown = stops.slice(span.lo, span.hi + 1);
  const n = shown.length;
  const tops = shown.map((s, i) => island(m, pal, s, centreOf(i)));
  // the track: a rail either side on sleepers, piers where it crosses water; the part travelled wears the gold
  const [from, to] = [-0.3, n - 1 + 0.2];
  const pieces = Math.max(1, Math.round((to - from) * 24));
  for (let i = 0; i < pieces; i++) {
    const x = from + ((to - from) * (i + 0.5)) / pieces;
    const { p, yaw } = lineAt(x, n);
    const next = lineAt(from + ((to - from) * (i + 1.5)) / pieces, n).p;
    const prev = lineAt(from + ((to - from) * (i - 0.5)) / pieces, n).p;
    const len = Math.hypot(next[0] - prev[0], next[2] - prev[2]) / 2 + 0.04;
    const wet = !shown.some((_, k) => Math.hypot(p[0] - centreOf(k)[0], p[2] - centreOf(k)[2]) < R * 0.96);
    if (wet) beam(m, p, yaw, len, 0.8, 0.14, DECK - 0.18, pal.stone);
    if (wet && i % 7 === 3) m.box(p[0], WATER, p[2], 0.34, DECK - 0.15 - WATER, 0.34, pal.stone, 0.04);
    if (i % 2 === 0) beam(m, p, yaw, 0.2, 0.74, 0.06, DECK - 0.05, x + span.lo <= at ? GOLD : pal.wood);
    for (const side of [-0.22, 0.22]) beam(m, p, yaw, len, 0.09, 0.07, DECK - 0.01, pal.track, side);
  }
  // the chapter's visits: small posts beside the line, the ones made tall and gold
  const next = stops.findIndex((s) => s.kind === 'next');
  if (visit && next > 0 && visit.need > 1)
    for (let k = 1; k < visit.need; k++) {
      const x = next - 1 + k / visit.need;
      if (x < span.lo || x > span.hi) continue;
      const { p } = routeAt(span, x);
      const done = k <= visit.n - 1;
      m.cyl(p[0], WATER, p[2] + 0.85, 0.22, 0.22, DECK - WATER + (done ? 0.5 : 0.2), done ? GOLD : pal.paper, 8, 0.05);
    }
  const train = routeAt(span, at);
  const land = m.pack();
  const anchors = shown.map((_, i): V3 => [centreOf(i)[0], Math.min(tops[i]!, 4.2) + 0.1, centreOf(i)[2] - 0.55]);
  const mid: V3 = [((n - 1) * STEP_X) / 2, 0.6, (-(n - 1) * RISE) / 2];
  const frame: FramePoint[] = [
    ...outline(land.data, 6, land.fill, WATER).map((p): FramePoint => ({ p })),
    ...anchors.map((p): FramePoint => ({ p, top: 22, side: 26 })),
    // a short line is not blown up to fill the card
    ...[-8, 8].map((d): FramePoint => ({ p: [mid[0] + d, mid[1], mid[2]] })),
  ];
  const half = at + 0.5 <= span.hi ? at + 0.5 : Math.max(span.lo, at - 0.5);
  return {
    span,
    anchors,
    centres: shown.map((_, i) => [centreOf(i)[0], 0.8, centreOf(i)[2]]),
    chest: routeAt(span, half).p,
    cam: { yaw: 0.06, pit: 0.66, dist: 60, fov: 0.42, cen: mid },
    sky: pal.air,
    parts: { land: { mesh: land }, train: { mesh: trainPart(pal), offset: train.p, yaw: train.yaw } },
    ground: LAND,
    fit: 0.01,
    frame,
    fog: [14, 30],
    inkColour: pal.ink,
    inkPx: 1.2,
  };
}

/** A name plate's rough size in CSS pixels (rail3d.css: 12 px bold, the reading smaller). */
export function plateSize(s: Stop3): { w: number; h: number } {
  const next = s.kind === 'next';
  return { w: Math.ceil((nameEms(s.name) + (s.reading ? nameEms(s.reading) * 0.82 + 0.3 : 0)) * (next ? 12.2 : 11.2) + (next || s.kind === 'visited' ? 14 : 0)) + 14, h: next ? 23 : 20 };
}

/**
 * The names a `w` × `h` window can show without one covering another or the chest: the next stop first, then the stop the
 * train is at, then the others, without their reading if only that makes room. The rest stay in the picture's label.
 */
export function shownNames(world: RailWorld, stops: readonly Stop3[], at: number, w: number, h: number, chest = false): { id: string; on: boolean; short: boolean; plate: Plate }[] {
  const cam = frameCam(world.cam, world.frame!, w, h);
  const m = viewProj(cam, w / h, world.fit);
  const shown = stops.slice(world.span.lo, world.span.hi + 1);
  const plateOf = (i: number, s: Stop3): Plate => {
    const q = projectTo(m, world.anchors[i]!, w, h)!;
    return keepApart([{ x: q[0], y: q[1], ...plateSize(s) }], w, h)[0]!;
  };
  const all = shown.map((s, i) => ({ id: s.id, on: false, short: false, plate: plateOf(i, s) }));
  const train = Math.round(at) - world.span.lo;
  const rank = (i: number) => (shown[i]!.kind === 'next' ? 0 : i === train ? 1 : 2);
  const taken: Plate[] = [];
  const q = chest ? projectTo(m, world.chest, w, h) : undefined;
  const box = q && { x: q[0], y: q[1] + 16, w: 28, h: 30 };
  const hit = (a: Plate, b: Plate) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && a.y > b.y - b.h - 4 && b.y > a.y - a.h - 4;
  for (const i of all.map((_, i) => i).sort((a, b) => rank(a) - rank(b) || a - b)) {
    const e = all[i]!;
    // the next stop's name always shows; a chest beside it or beside the train's stop is nudged over by the window
    const free = (p: Plate) => !taken.some((t) => hit(p, t)) && !(box && rank(i) === 2 && hit(p, box));
    if (rank(i) > 0 && !free(e.plate)) {
      const bare = shown[i]!.reading ? plateOf(i, { ...shown[i]!, reading: '' }) : undefined;
      if (!bare || !free(bare)) continue;
      e.plate = bare;
      e.short = true;
    }
    e.on = true;
    taken.push(e.plate);
  }
  return all;
}
