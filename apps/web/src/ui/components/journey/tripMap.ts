// ADR-0056 phase 4: the trip map — one rail line through the stops (the departure station, then the pack's places in
// pack order), drawn with the same isometric kit as the window views. A pack ships no map coordinates: the layout is
// generic (a strip of land, a track, a station per stop, a few trees, the train at today's stop). Pure: no DOM, no
// language data. Own work (DESIGN_PROVENANCE.md).
import type { PackScene, ScenePart } from '@lw/core';
import { project, type Drawing } from './iso';

/** Tiles between two stations along the line. */
const GAP = 4;
const TRACK_ROW = 1;

/** The scene for `stops` stations; `here` = the index of the stop the train waits at (none when out of range). */
export function tripScene(stops: number, here: number): { scene: PackScene; at: [number, number][] } {
  const n = Math.max(1, stops);
  const cols = (n - 1) * GAP + 3;
  const ground = ['g'.repeat(cols), 't'.repeat(cols), 'g'.repeat(cols), 'g'.repeat(cols)];
  const parts: ScenePart[] = [];
  const at: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const x = i * GAP;
    parts.push({ kind: 'station', x: x + 0.5, y: TRACK_ROW + 1.05, w: 2, d: 1, h: i === 0 ? 26 : 20, clock: i === 0 });
    // the pin sits above the station's roof, in the middle of its front
    at.push([x + 1.5, TRACK_ROW + 1.5]);
    // trees between stations, alternating sides, so the map is never bare (decoration only)
    if (i < n - 1) {
      parts.push({ kind: 'tree', x: x + 2.9, y: i % 2 ? 0.4 : 3.4, tone: i % 2 ? 'leaf2' : 'leaf' });
      parts.push({ kind: 'tree', x: x + 3.5, y: i % 2 ? 3.5 : 0.5, tone: 'leaf', shape: 'tall' });
    }
  }
  if (here >= 0 && here < n) parts.push({ kind: 'train', x: Math.max(0, here * GAP - 1.6), y: TRACK_ROW + 0.22, cars: 1, axis: 'x' });
  return { scene: { ground, parts, far: { kind: 'hills', profile: [0.2, 0.4, 0.3] } }, at };
}

/** Grid points → percentages of the drawing's viewBox (for the labels laid over the picture). */
export function pinsIn(d: Pick<Drawing, 'box'>, at: readonly [number, number][], lift = 30): { left: number; top: number }[] {
  const [x0, y0, w, h] = d.box;
  return at.map(([x, y]) => {
    const [px, py] = project(x, y, lift);
    return { left: Math.round(((px - x0) / w) * 1000) / 10, top: Math.round(((py - y0) / h) * 1000) / 10 };
  });
}
