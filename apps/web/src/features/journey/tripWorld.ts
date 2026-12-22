// ADR-0100: the geometry of the Trip window — the city the train left and the next city as islands (built by the 3D kit
// from the pack's own place data), a curved bridge between them with one sleeper for each word or pattern the count asks
// for (the ones met are painted), and the train, which the screen moves along it. Pure; nothing here knows a language.
import type { PackScene } from '@lw/core';
import { Mesh, type RGB, type V3 } from '../../ui/stage/mesh';
import type { Pal } from '../../ui/stage/palette';
import type { StageWorld } from '../../ui/stage/Stage';
import { LAND, addIsland } from '../../ui/stage/scene3d';

export const A: readonly [number, number] = [0, 0];
export const B: readonly [number, number] = [14, -7.5];
const DECK = LAND + 0.1;
/** the bridge: from the near corner of the first island to the near corner of the next one */
const P0: V3 = [3.2, DECK, 3.1];
const P1: V3 = [11, DECK, 4.6];
const P2: V3 = [10.9, DECK, -3.5];

export const at = (t: number): V3 => {
  const u = 1 - t;
  return [u * u * P0[0] + 2 * t * u * P1[0] + t * t * P2[0], DECK, u * u * P0[2] + 2 * t * u * P1[2] + t * t * P2[2]];
};
/** The train's turn on the bridge (the shader's rotation about the up axis; the train is built along +x). */
export const angle = (t: number): number => {
  const [a, b] = t > 0.98 ? [at(0.97), at(1)] : [at(t), at(Math.min(1, t + 0.02))];
  return Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
};

/** A box lying along `dir` (a ribbon piece of the bridge): centre, direction, length, width, height, base y. */
function slab(m: Mesh, c: V3, dir: readonly [number, number], len: number, wid: number, h: number, y: number, col: RGB, rim: number): void {
  const [dx, dz] = dir;
  const [nx, nz] = [-dz, dx];
  const v: V3[] = [];
  for (const yy of [y, y + h]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) v.push([c[0] + (dx * a * len) / 2 + (nx * b * wid) / 2, yy, c[2] + (dz * a * len) / 2 + (nz * b * wid) / 2]);
  m.solid(v, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]], col, rim);
}

function bridge(m: Mesh, pal: Pal, total: number, learned: number): void {
  const N = 44;
  for (let i = 0; i < N; i++) {
    const [p, q] = [at(i / N), at((i + 1) / N)];
    const len = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const dir: [number, number] = [(q[0] - p[0]) / len, (q[2] - p[2]) / len];
    const mid: V3 = [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2];
    slab(m, mid, dir, len + 0.02, 0.9, 0.14, DECK - 0.16, pal.stone, 0);
    for (const o of [-0.22, 0.22]) slab(m, [mid[0] - dir[1] * o, 0, mid[2] + dir[0] * o], dir, len + 0.02, 0.07, 0.05, DECK - 0.02, pal.track, 0);
    if (i % 5 === 2) m.box(mid[0], -0.5, mid[2], 0.36, DECK - 0.1 + 0.5, 0.36, pal.stone, 0.04);
  }
  // one sleeper for each word or pattern the leg asks for; the ones met are the accent colour
  for (let i = 0; i < total; i++) {
    const t = (i + 0.5) / total;
    const [p, q] = [at(Math.max(0, t - 0.01)), at(Math.min(1, t + 0.01))];
    const len = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
    slab(m, at(t), [(q[0] - p[0]) / len, (q[2] - p[2]) / len], 0.17, 0.72, 0.06, DECK - 0.03, i < learned ? pal.accent : pal.wood, 0.015);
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
    for (const z of [0.226, -0.226]) m.poly([[x - 0.3, 0.2, z], [x + 0.3, 0.2, z], [x + 0.3, 0.3, z], [x - 0.3, 0.3, z]], pal.glass, [0, 0, z]);
  });
  m.box(0.5, 0.02, 0, 0.22, 0.28, 0.38, pal.trainBody, 0.03);
  return m;
}

export interface TripWorld extends StageWorld {
  centres: { from: V3; to?: V3 };
}

/** The window's world: `to` undefined = one island (every city open). */
export function tripWorld(pal: Pal, from: PackScene, to: PackScene | undefined, total: number, learned: number, t: number): TripWorld {
  const m = new Mesh();
  m.night = pal.night;
  const sea = (y: number): V3[] => [[-70, y, 70], [70, y, 70], [70, y, -70], [-70, y, -70]];
  m.poly(sea(-0.5), pal.sea);
  addIsland(m, from, pal, A[0], A[1]);
  if (to) {
    addIsland(m, to, pal, B[0], B[1]);
    bridge(m, pal, total, learned);
  }
  const train = trainMesh(pal);
  const sky = pal.night ? pal.skyTop : pal.skyLow;
  return {
    cam: to ? { yaw: 0.38, pit: 0.6, dist: 31, fov: 0.62, cen: [7, 0.6, -3.9] } : { yaw: 0.38, pit: 0.6, dist: 21, fov: 0.62, cen: [0, 0.6, 0] },
    sky,
    parts: { land: { mesh: m.pack() }, ...(to ? { train: { mesh: train.pack(), offset: at(t), yaw: angle(t) } } : {}) },
    ground: LAND,
    fit: to ? 1.35 : 1.1,
    inkColour: pal.ink,
    centres: { from: [A[0], 0.6, A[1]], ...(to ? { to: [B[0], 0.6, B[1]] as V3 } : {}) },
  };
}
