// ADR-0100: the geometry of the Trip window — the city the train left and the next city as islands (built by the 3D kit
// from the pack's own place data), a curved bridge between them with one sleeper for each word or pattern the count asks
// for (the ones met are painted), and the train, which the screen moves along it. Pure; nothing here knows a language.
import type { PackScene } from '@lw/core';
import { Mesh, type Packed, type RGB, type V3 } from '../../ui/stage/mesh';
import type { Pal } from '../../ui/stage/palette';
import type { StageWorld } from '../../ui/stage/Stage';
import { outline, type FramePoint } from '../../ui/stage/camera';
import { LAND, SURF, WATER, addIsland } from '../../ui/stage/scene3d';

export const A: readonly [number, number] = [0, 0];
export const B: readonly [number, number] = [13.4, -6.6];
const DECK = LAND + SURF + 0.1;

/** The line the train runs: from in front of the first place's station, out to its shore, over the water, in to the next place's station. */
export interface Route {
  at(t: number): V3;
  angle(t: number): number;
  /** where the water begins and ends (route fractions), for the piers */
  wet: [number, number];
}

const cubic = (p: readonly V3[], t: number): V3 => {
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1, 2].map((k) => w[0]! * p[0]![k]! + w[1]! * p[1]![k]! + w[2]! * p[2]![k]!  + w[3]! * p[3]![k]!) as unknown as V3;
};

/** In front of the place's station (or, with none, a little off its middle) on the way to `dir` (+1 east shore, -1 west shore). */
function stationAnchor(scene: PackScene, c: readonly [number, number], dir: 1 | -1): { stop: V3; shore: V3 } {
  const cols = scene.ground[0]?.length ?? 8;
  const rows = scene.ground.length;
  const st = scene.parts.find((p) => p.kind === 'station');
  const [ox, oz] = [c[0] - cols / 2, c[1] - rows / 2];
  const [sx, sz] = st && st.kind === 'station' ? [ox + st.x + st.w / 2, oz + st.y + st.d + 0.5] : [c[0] + dir * 0.5, c[1] + 1.2];
  const half = Math.max(cols, rows) / 2;
  const rs = half * 1.12;
  // the shore at that row: where the rounded outline (exponent 4) is crossed
  const dz = (sz - c[1]) / rs;
  const dx = rs * Math.max(0.2, 1 - dz ** 4) ** 0.25;
  return { stop: [sx, DECK, sz], shore: [c[0] + dir * dx, DECK, sz] };
}

export function routeOf(from: PackScene, to: PackScene): Route {
  const a = stationAnchor(from, A, 1);
  const b = stationAnchor(to, B, -1);
  const reach = Math.max(3, (b.shore[0] - a.shore[0]) * 0.45);
  const ctrl: V3[] = [a.shore, [a.shore[0] + reach, DECK, a.shore[2]], [b.shore[0] - reach, DECK, b.shore[2]], b.shore];
  const pts: V3[] = [a.stop];
  for (let i = 0; i <= 120; i++) pts.push(cubic(ctrl, i / 120));
  pts.push(b.stop);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![2] - pts[i - 1]![2]));
  const total = cum[cum.length - 1]!;
  const where = (t: number): [V3, number] => {
    const d = Math.min(1, Math.max(0, t)) * total;
    let i = 1;
    while (i < cum.length - 1 && cum[i]! < d) i++;
    const k = (d - cum[i - 1]!) / Math.max(1e-6, cum[i]! - cum[i - 1]!);
    const [p, q] = [pts[i - 1]!, pts[i]!];
    return [[p[0] + (q[0] - p[0]) * k, DECK, p[2] + (q[2] - p[2]) * k], Math.atan2(-(q[2] - p[2]), q[0] - p[0])];
  };
  const wetFrom = cum[1]! / total;
  const wetTo = cum[cum.length - 2]! / total;
  return { at: (t) => where(t)[0], angle: (t) => where(Math.min(1, Math.max(0, t)))[1], wet: [wetFrom, wetTo] };
}

/** A box lying along `dir` (a ribbon piece of the bridge): centre, direction, length, width, height, base y. */
function slab(m: Mesh, c: V3, dir: readonly [number, number], len: number, wid: number, h: number, y: number, col: RGB, rim: number): void {
  const [dx, dz] = dir;
  const [nx, nz] = [-dz, dx];
  const v: V3[] = [];
  for (const yy of [y, y + h]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) v.push([c[0] + (dx * a * len) / 2 + (nx * b * wid) / 2, yy, c[2] + (dz * a * len) / 2 + (nz * b * wid) / 2]);
  m.solid(v, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]], col, rim);
}

function bridge(m: Mesh, pal: Pal, route: Route, total: number, learned: number): void {
  const N = 90;
  for (let i = 0; i < N; i++) {
    const [p, q] = [route.at(i / N), route.at((i + 1) / N)];
    const len = Math.hypot(q[0] - p[0], q[2] - p[2]);
    if (len < 1e-5) continue;
    const dir: [number, number] = [(q[0] - p[0]) / len, (q[2] - p[2]) / len];
    const mid: V3 = [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2];
    const wet = i / N > route.wet[0] && i / N < route.wet[1];
    if (wet) slab(m, mid, dir, len + 0.02, 0.9, 0.14, DECK - 0.16, pal.stone, 0);
    for (const o of [-0.22, 0.22]) slab(m, [mid[0] - dir[1] * o, 0, mid[2] + dir[0] * o], dir, len + 0.02, 0.07, 0.05, DECK - 0.02, pal.track, 0);
    if (wet && i % 6 === 3) m.box(mid[0], WATER, mid[2], 0.36, DECK - 0.1 - WATER, 0.36, pal.stone, 0.04);
  }
  // one sleeper for each word or pattern the leg asks for; the ones met are the accent colour
  for (let i = 0; i < total; i++) {
    const t = (i + 0.5) / total;
    const [p, q] = [route.at(Math.max(0, t - 0.01)), route.at(Math.min(1, t + 0.01))];
    const len = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
    slab(m, route.at(t), [(q[0] - p[0]) / len, (q[2] - p[2]) / len], 0.17, 0.72, 0.06, DECK - 0.03, i < learned ? pal.accent : pal.wood, 0.015);
  }
}

/** The train, built along +x with its head at x = 0.5 (the shader turns and moves it). */
export function trainMesh(pal: Pal): Mesh {
  const m = new Mesh();
  m.night = pal.night;
  [0, -1, -2].forEach((k) => {
    const x = k * 0.82;
    m.box(x, 0.02, 0, 0.76, 0.34, 0.44, pal.trainBody, 0.03);
    m.box(x, 0.12, 0, 0.78, 0.07, 0.46, pal.trainStripe, 0);
    m.box(x, 0.36, 0, 0.7, 0.05, 0.4, pal.trainStripe, 0.02);
    for (const z of [0.226, -0.226]) m.poly([[x - 0.3, 0.2, z], [x + 0.3, 0.2, z], [x + 0.3, 0.3, z], [x - 0.3, 0.3, z]], pal.night ? pal.glow : pal.glass, [0, 0, z]);
  });
  m.box(0.5, 0.02, 0, 0.22, 0.28, 0.38, pal.trainBody, 0.03);
  return m;
}

export interface TripWorld extends StageWorld {
  /** the highest point of each island: the names float above it */
  tops: { from: number; to?: number };
  route?: Route;
  centres: { from: V3; to?: V3 };
}

/** What the window must show whole: the islands as built (with room below for the hint) and the room for each name. */
function frameOf(m: Packed, names: readonly V3[]): FramePoint[] {
  return [
    // the first six vertices are the sea
    ...outline(m.data, 6, m.fill, WATER).map((p): FramePoint => ({ p, bottom: 18 })),
    ...names.map((p): FramePoint => ({ p, top: 46, side: 48 })),
  ];
}

/** The window's world: `to` undefined = one island (every city open). */
export function tripWorld(pal: Pal, from: PackScene, to: PackScene | undefined, total: number, learned: number, t: number): TripWorld {
  const m = new Mesh();
  m.night = pal.night;
  const sea = (y: number): V3[] => [[-70, y, 70], [70, y, 70], [70, y, -70], [-70, y, -70]];
  m.poly(sea(WATER), pal.sea);
  const iA = addIsland(m, from, pal, A[0], A[1]);
  let topB = 0;
  const route = to ? routeOf(from, to) : undefined;
  if (to && route) {
    topB = addIsland(m, to, pal, B[0], B[1]).top;
    bridge(m, pal, route, total, learned);
  }
  const train = trainMesh(pal);
  const land = m.pack();
  // the names stand above the highest points (TripStage)
  const names: V3[] = [[A[0], iA.top + 0.7, A[1]], ...(to ? [[B[0], topB + 0.7, B[1]] as V3] : [])];
  const sky = pal.air;
  return {
    cam: to ? { yaw: 0.38, pit: 0.6, dist: 33, fov: 0.62, cen: [6.7, 0.2, -3.3] } : { yaw: 0.38, pit: 0.6, dist: 22, fov: 0.62, cen: [0, 0.2, 0] },
    sky,
    parts: { land: { mesh: land }, ...(to && route ? { train: { mesh: train.pack(), offset: route.at(t), yaw: route.angle(t) } } : {}) },
    ...(route ? { route } : {}),
    ground: LAND,
    fit: 0.01,
    frame: frameOf(land, names),
    fog: [8, 18],
    inkColour: pal.ink,
    tops: { from: iA.top, ...(to ? { to: topB } : {}) },
    centres: { from: [A[0], 0.6, A[1]], ...(to ? { to: [B[0], 0.6, B[1]] as V3 } : {}) },
  };
}
