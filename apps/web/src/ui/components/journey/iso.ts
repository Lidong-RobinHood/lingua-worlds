// ADR-0056 isometric kit: twelve reusable parts drawn by code (plain SVG polygons, no image files, no 3-D engine).
// A pack places the parts with numbers (LANGUAGE_PACK_SPEC §3.17d); colours are CSS classes that read the pack's
// scene palette (journey.css), so day and night need no second drawing. Pure functions: no DOM, no language data.
// Own work (DESIGN_PROVENANCE.md).
import type { PackScene, ScenePart } from '@lw/core';

/** Tile width and height on screen (2:1 isometric). */
export const TILE_W = 40;
export const TILE_H = 20;

type Pt = [number, number];
/** [minX, minY, maxX, maxY] of everything drawn so far. */
export type Bounds = [number, number, number, number];
interface Pen {
  bb: Bounds;
}
const pen = (): Pen => ({ bb: [Infinity, Infinity, -Infinity, -Infinity] });

/** Grid position (x right-down, y left-down, z up) → screen point. */
export function project(x: number, y: number, z = 0): Pt {
  return [((x - y) * TILE_W) / 2, ((x + y) * TILE_H) / 2 - z];
}
function P(c: Pen, x: number, y: number, z = 0): Pt {
  const p = project(x, y, z);
  c.bb = [Math.min(c.bb[0], p[0]), Math.min(c.bb[1], p[1]), Math.max(c.bb[2], p[0]), Math.max(c.bb[3], p[1])];
  return p;
}
const n = (v: number) => String(Math.round(v * 10) / 10);
const pts = (a: Pt[]) => a.map((p) => `${n(p[0])},${n(p[1])}`).join(' ');
const poly = (a: Pt[], cls: string) => `<polygon class="${cls}" points="${pts(a)}"/>`;
function grow(c: Pen, cx: number, cy: number, rx: number, ry = rx) {
  c.bb = [Math.min(c.bb[0], cx - rx), Math.min(c.bb[1], cy - ry), Math.max(c.bb[2], cx + rx), Math.max(c.bb[3], cy + ry)];
}
function circle(c: Pen, p: Pt, r: number, cls: string) {
  grow(c, p[0], p[1], r);
  return `<circle class="${cls}" cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}"/>`;
}
function ellipse(c: Pen, p: Pt, rx: number, ry: number, cls: string) {
  grow(c, p[0], p[1], rx, ry);
  return `<ellipse class="${cls}" cx="${n(p[0])}" cy="${n(p[1])}" rx="${n(rx)}" ry="${n(ry)}"/>`;
}
const line = (a: Pt, b: Pt, cls: string) => `<line class="${cls}" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;

/** A box: left face (towards the viewer on the y side), right face (x side) and top, each with its own shade. */
function box(c: Pen, x: number, y: number, w: number, d: number, h: number, tone: string, z = 0): string {
  return (
    poly([P(c, x, y + d, z + h), P(c, x + w, y + d, z + h), P(c, x + w, y + d, z), P(c, x, y + d, z)], `${tone} fl`) +
    poly([P(c, x + w, y, z + h), P(c, x + w, y + d, z + h), P(c, x + w, y + d, z), P(c, x + w, y, z)], `${tone} fr`) +
    poly([P(c, x, y, z + h), P(c, x + w, y, z + h), P(c, x + w, y + d, z + h), P(c, x, y + d, z + h)], `${tone} ft`)
  );
}
interface Block {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
}
/** A rectangle on the left face of a block, in face coordinates 0–1. */
const onLeft = (c: Pen, o: Block, u0: number, u1: number, v0: number, v1: number, cls: string) => {
  const Y = o.y + o.d;
  return poly([P(c, o.x + u0 * o.w, Y, v1 * o.h), P(c, o.x + u1 * o.w, Y, v1 * o.h), P(c, o.x + u1 * o.w, Y, v0 * o.h), P(c, o.x + u0 * o.w, Y, v0 * o.h)], cls);
};
const onRight = (c: Pen, o: Block, u0: number, u1: number, v0: number, v1: number, cls: string) => {
  const X = o.x + o.w;
  return poly([P(c, X, o.y + u0 * o.d, v1 * o.h), P(c, X, o.y + u1 * o.d, v1 * o.h), P(c, X, o.y + u1 * o.d, v0 * o.h), P(c, X, o.y + u0 * o.d, v0 * o.h)], cls);
};

type Building = Block & { roof: 'gable' | 'flat' | 'mansard'; rh?: number; rows?: number; cols?: number; wall?: string; door?: boolean; top?: number; front?: 'awning' | 'curtain' | 'boards' };

function building(c: Pen, o: Building): string {
  const wall = o.wall ?? 'wall';
  const rows = o.rows ?? 1;
  const cols = o.cols ?? 2;
  const door = o.door || !!o.front;
  let s = box(c, o.x, o.y, o.w, o.d, o.h, wall);
  const v0 = door ? 0.5 : 0.25;
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const [a, b] = [(j + 0.25) / cols, (j + 0.75) / cols];
      const [c0, c1] = [v0 + ((1 - v0) * (i + 0.2)) / rows, v0 + ((1 - v0) * (i + 0.75)) / rows];
      s += onLeft(c, o, a, b, c0, c1, 'glass');
      if (j < 2) s += onRight(c, o, a, b, c0, c1, 'glass dim');
    }
  if (door) s += onLeft(c, o, 0.38, 0.62, 0, 0.42, 'door');
  if (o.front === 'curtain') s += onLeft(c, o, 0.28, 0.49, 0.26, 0.46, 'accent ft') + onLeft(c, o, 0.51, 0.72, 0.26, 0.46, 'accent ft');
  if (o.front === 'boards') s += onLeft(c, o, 0.1, 0.3, 0.08, 0.42, 'paper') + onLeft(c, o, 0.7, 0.9, 0.08, 0.42, 'paper');
  if (o.front === 'awning') s += box(c, o.x + 0.1, o.y + o.d, o.w - 0.2, 0.5, 2, 'accent', o.h * 0.44);
  const H = o.h;
  if (o.roof === 'gable') {
    const rh = o.rh ?? 12;
    const e = 0.12;
    const [x0, x1, y0, y1, ym] = [o.x - e, o.x + o.w + e, o.y - e, o.y + o.d + e, o.y + o.d / 2];
    s +=
      poly([P(c, x0, y0, H), P(c, x1, y0, H), P(c, x1, ym, H + rh), P(c, x0, ym, H + rh)], 'roof ft') +
      poly([P(c, o.x + o.w, o.y, H), P(c, o.x + o.w, o.y + o.d, H), P(c, o.x + o.w, ym, H + rh)], `${wall} fr`) +
      poly([P(c, x0, y1, H), P(c, x1, y1, H), P(c, x1, ym, H + rh), P(c, x0, ym, H + rh)], 'roof fl');
  } else if (o.roof === 'mansard') {
    s += box(c, o.x + 0.12, o.y + 0.12, o.w - 0.24, o.d - 0.24, 9, 'roof', H) + box(c, o.x + 0.5, o.y + 0.5, 0.3, 0.3, 7, 'wall2', H + 9);
  } else {
    s += box(c, o.x - 0.08, o.y - 0.08, o.w + 0.16, o.d + 0.16, 3, 'roof', H);
  }
  if (o.top) s += box(c, o.x + 0.2, o.y + 0.2, o.w - 0.4, o.d - 0.4, o.top, wall, H + 3) + box(c, o.x + 0.1, o.y + 0.1, o.w - 0.2, o.d - 0.2, 3, 'roof', H + 3 + o.top);
  return s;
}

/** A low hall with a wide canopy over the platform side, an entrance and (optionally) a clock. */
function station(c: Pen, o: Block & { clock?: boolean }): string {
  let s = box(c, o.x, o.y, o.w, o.d, o.h, 'wall');
  s += onLeft(c, o, 0.08, 0.3, 0.3, 0.72, 'glass') + onLeft(c, o, 0.7, 0.92, 0.3, 0.72, 'glass') + onLeft(c, o, 0.38, 0.62, 0, 0.62, 'door') + onRight(c, o, 0.2, 0.8, 0.3, 0.72, 'glass dim');
  s += onLeft(c, o, 0, 1, 0.82, 0.92, 'accent fl');
  s += box(c, o.x - 0.1, o.y - 0.1, o.w + 0.2, o.d + 0.2, 3, 'roof', o.h);
  // canopy on thin posts in front
  s += box(c, o.x + 0.1, o.y + o.d + 0.55, 0.06, 0.06, o.h * 0.62, 'trunk') + box(c, o.x + o.w - 0.16, o.y + o.d + 0.55, 0.06, 0.06, o.h * 0.62, 'trunk');
  s += box(c, o.x, o.y + o.d, o.w, 0.7, 2, 'roof', o.h * 0.62);
  if (o.clock) {
    const p = P(c, o.x + o.w / 2, o.y + o.d / 2, o.h + 13);
    s += box(c, o.x + o.w / 2 - 0.2, o.y + o.d / 2 - 0.2, 0.4, 0.4, 16, 'wall2', o.h + 3) + circle(c, [p[0] - 2, p[1] + 2], 3.4, 'paper');
  }
  return s;
}

function tree(c: Pen, x: number, y: number, tone: string, shape: 'round' | 'tall'): string {
  const trunk = box(c, x - 0.07, y - 0.07, 0.14, 0.14, 16, 'trunk');
  if (shape === 'tall') {
    const p = P(c, x, y, 36);
    return trunk + ellipse(c, p, 8, 22, `${tone} ft`) + ellipse(c, [p[0] - 2.5, p[1] - 8], 3, 9, `${tone} hi`);
  }
  const p = P(c, x, y, 30);
  return trunk + circle(c, p, 13, `${tone} ft`) + circle(c, [p[0] - 4, p[1] - 5], 6, `${tone} hi`);
}

function lantern(c: Pen, x: number, y: number, style: 'lamp' | 'paper'): string {
  if (style === 'paper') {
    const [a, b] = [P(c, x, y), P(c, x, y, 20)];
    grow(c, b[0], b[1] - 2, 6, 9);
    return line(a, b, 'pole') + `<rect class="accent ft" x="${n(b[0] - 5)}" y="${n(b[1] - 10)}" width="10" height="14" rx="4"/><rect class="glass" x="${n(b[0] - 2.5)}" y="${n(b[1] - 7)}" width="5" height="8" rx="2"/>`;
  }
  const [a, b] = [P(c, x, y), P(c, x, y, 30)];
  return line(a, b, 'pole') + circle(c, b, 4, 'lampc');
}

function gate(c: Pen, x: number, y: number, span: number): string {
  return box(c, x, y, 0.16, 0.16, 34, 'accent') + box(c, x, y + span, 0.16, 0.16, 34, 'accent') + box(c, x, y - 0.05, 0.16, span + 0.26, 3, 'accent', 25) + box(c, x - 0.04, y - 0.25, 0.24, span + 0.66, 5, 'accent', 34);
}

function stall(c: Pen, x: number, y: number, goods: boolean): string {
  let s = box(c, x, y, 1.4, 0.8, 10, 'wood');
  if (goods) for (let i = 0; i < 5; i++) s += circle(c, P(c, x + 0.2 + i * 0.25, y + 0.5, 12), 3.2, 'goods');
  return s + box(c, x, y + 0.75, 0.06, 0.06, 26, 'trunk') + box(c, x + 1.34, y + 0.75, 0.06, 0.06, 26, 'trunk') + box(c, x - 0.1, y - 0.1, 1.6, 1, 3, 'accent', 26);
}

function table(c: Pen, x: number, y: number): string {
  const [a, b] = [P(c, x, y), P(c, x, y, 11)];
  const stool = (dx: number, dy: number) => box(c, x + dx, y + dy, 0.16, 0.16, 6, 'wood');
  return stool(-0.42, 0.1) + line(a, b, 'pole') + ellipse(c, b, 9, 4.5, 'paper') + stool(0.3, 0.12);
}

function sign(c: Pen, x: number, y: number): string {
  const b = P(c, x + 0.4, y, 18);
  return (
    box(c, x + 0.36, y, 0.08, 0.08, 14, 'trunk') +
    poly([P(c, x, y + 0.05, 34), P(c, x + 0.8, y + 0.05, 34), P(c, x + 0.8, y + 0.05, 14), P(c, x, y + 0.05, 14)], 'paper') +
    `<path class="signl" d="M${n(b[0] - 6)} ${n(b[1] - 12)}l9 4.5M${n(b[0] - 6)} ${n(b[1] - 7)}l9 4.5M${n(b[0] - 6)} ${n(b[1] - 2)}l6 3"/>`
  );
}

function bridge(c: Pen, x: number, y: number, len: number, axis: 'x' | 'y'): string {
  const [w, d] = axis === 'x' ? [len, 0.9] : [0.9, len];
  const rail = axis === 'x' ? box(c, x, y, w, 0.08, 4, 'stone', 5) + box(c, x, y + d - 0.08, w, 0.08, 4, 'stone', 5) : box(c, x, y, 0.08, d, 4, 'stone', 5) + box(c, x + w - 0.08, y, 0.08, d, 4, 'stone', 5);
  const pier = (t: number) => (axis === 'x' ? box(c, x + w * t - 0.1, y + 0.1, 0.2, d - 0.2, 4, 'stone', -2) : box(c, x + 0.1, y + d * t - 0.1, w - 0.2, 0.2, 4, 'stone', -2));
  return pier(0.3) + pier(0.7) + box(c, x, y, w, d, 3, 'stone', 2) + rail;
}

/** Train cars with the pack's livery: body, a stripe along the windows, a sloped nose on the leading car. */
function train(c: Pen, x: number, y: number, cars: number, axis: 'x' | 'y'): string {
  let s = '';
  const [len, wid, h, z] = [1.7, 0.55, 13, 3];
  for (let i = 0; i < cars; i++) {
    const o: Block = axis === 'x' ? { x: x + i * (len + 0.08), y, w: len, d: wid, h } : { x, y: y + i * (len + 0.08), w: wid, d: len, h };
    const lead = i === cars - 1;
    s += box(c, o.x, o.y, o.w, o.d, h, 'trainBody', z);
    const face = axis === 'x' ? onLeft : onRight;
    const lift = (str: string) => `<g transform="translate(0 ${-z})">${str}</g>`;
    s += lift(face(c, o, 0, 1, 0.22, 0.36, 'trainStripe') + [0.08, 0.3, 0.52, 0.74].map((u) => face(c, o, u, u + 0.16, 0.5, 0.82, 'glass')).join(''));
    if (lead) {
      // nose: a wedge beyond the leading end
      s +=
        axis === 'x'
          ? poly([P(c, o.x + o.w, o.y + wid, z + h), P(c, o.x + o.w + 0.7, o.y + wid, z + 3), P(c, o.x + o.w + 0.7, o.y + wid, z), P(c, o.x + o.w, o.y + wid, z)], 'trainBody fl') +
            poly([P(c, o.x + o.w, o.y, z + h), P(c, o.x + o.w + 0.7, o.y, z + 3), P(c, o.x + o.w + 0.7, o.y + wid, z + 3), P(c, o.x + o.w, o.y + wid, z + h)], 'trainBody ft') +
            poly([P(c, o.x + o.w + 0.7, o.y, z + 3), P(c, o.x + o.w + 0.7, o.y + wid, z + 3), P(c, o.x + o.w + 0.7, o.y + wid, z), P(c, o.x + o.w + 0.7, o.y, z)], 'trainStripe fr')
          : poly([P(c, o.x + wid, o.y + o.d, z + h), P(c, o.x + wid, o.y + o.d + 0.7, z + 3), P(c, o.x + wid, o.y + o.d + 0.7, z), P(c, o.x + wid, o.y + o.d, z)], 'trainBody fr') +
            poly([P(c, o.x, o.y + o.d, z + h), P(c, o.x, o.y + o.d + 0.7, z + 3), P(c, o.x + wid, o.y + o.d + 0.7, z + 3), P(c, o.x + wid, o.y + o.d, z + h)], 'trainBody ft') +
            poly([P(c, o.x, o.y + o.d + 0.7, z + 3), P(c, o.x + wid, o.y + o.d + 0.7, z + 3), P(c, o.x + wid, o.y + o.d + 0.7, z), P(c, o.x, o.y + o.d + 0.7, z)], 'trainStripe fl');
    }
  }
  return s;
}

function person(c: Pen, x: number, y: number, role: 'guide' | 'other', k: number): string {
  const [X, Y] = P(c, x, y);
  grow(c, X, Y - 15 * k, 8 * k, 16 * k);
  return (
    `<g class="person ${role}"><ellipse class="shadow" cx="${n(X)}" cy="${n(Y)}" rx="${n(8 * k)}" ry="${n(3.5 * k)}"/>` +
    `<path class="body" d="M${n(X - 6 * k)} ${n(Y - 1)}v${n(-13 * k)}a${n(6 * k)} ${n(6 * k)} 0 0 1 ${n(12 * k)} 0v${n(13 * k)}z"/>` +
    `<path class="scarf" d="M${n(X - 6 * k)} ${n(Y - 15 * k)}h${n(12 * k)}v${n(3.5 * k)}h${n(-12 * k)}z"/>` +
    `<circle class="head" cx="${n(X)}" cy="${n(Y - 23 * k)}" r="${n(5.5 * k)}"/>` +
    `<path class="hair" d="M${n(X - 5.5 * k)} ${n(Y - 23.5 * k)}a${n(5.5 * k)} ${n(5.5 * k)} 0 0 1 ${n(11 * k)} 0z"/></g>`
  );
}

/** The footprint of a part on the ground grid: [x0, y0, x1, y1]. */
export function footprint(p: ScenePart): [number, number, number, number] {
  switch (p.kind) {
    case 'house':
    case 'shop':
      return [p.x, p.y, p.x + p.w, p.y + p.d + (p.kind === 'shop' && p.front === 'awning' ? 0.5 : 0)];
    case 'station':
      return [p.x, p.y, p.x + p.w, p.y + p.d + 0.7];
    case 'stall':
      return [p.x - 0.1, p.y - 0.1, p.x + 1.5, p.y + 0.9];
    case 'bridge':
      return p.axis === 'x' ? [p.x, p.y, p.x + p.len, p.y + 0.9] : [p.x, p.y, p.x + 0.9, p.y + p.len];
    case 'train': {
      const len = p.cars * 1.78 + 0.7;
      return p.axis === 'x' ? [p.x, p.y, p.x + len, p.y + 0.55] : [p.x, p.y, p.x + 0.55, p.y + len];
    }
    case 'gate':
      return [p.x, p.y - 0.25, p.x + 0.2, p.y + p.span + 0.4];
    case 'sign':
      return [p.x, p.y, p.x + 0.8, p.y + 0.1];
    default:
      return [p.x - 0.1, p.y - 0.1, p.x + 0.1, p.y + 0.1];
  }
}

/** True when `a` must be drawn before `b`: it lies wholly behind it on one axis (and not in front on the other). */
export function behind(a: [number, number, number, number], b: [number, number, number, number]): boolean {
  const e = 1e-6;
  const aBack = a[2] <= b[0] + e || a[3] <= b[1] + e;
  const bBack = b[2] <= a[0] + e || b[3] <= a[1] + e;
  return aBack && !bBack;
}

/** Painter's order: far parts first. Repeatedly takes a part that has nothing behind it left to draw. */
export function paintOrder<T>(items: T[], fp: (t: T) => [number, number, number, number]): T[] {
  const left = items.map((t) => ({ t, f: fp(t) }));
  const out: T[] = [];
  const mid = (f: [number, number, number, number]) => f[0] + f[1] + f[2] + f[3];
  while (left.length) {
    const free = left.filter((a) => !left.some((b) => b !== a && behind(b.f, a.f)));
    // a cycle cannot be ordered: fall back to the part whose centre is farthest away
    const pick = (free.length ? free : left).reduce((m, a) => (mid(a.f) < mid(m.f) ? a : m));
    out.push(pick.t);
    left.splice(left.indexOf(pick), 1);
  }
  return out;
}

function drawPart(c: Pen, p: ScenePart): string {
  switch (p.kind) {
    case 'house':
      return building(c, p);
    case 'shop':
      return building(c, p);
    case 'station':
      return station(c, p);
    case 'stall':
      return stall(c, p.x, p.y, p.goods ?? false);
    case 'tree':
      return tree(c, p.x, p.y, p.tone ?? 'leaf', p.shape ?? 'round');
    case 'lantern':
      return lantern(c, p.x, p.y, p.style ?? 'lamp');
    case 'bridge':
      return bridge(c, p.x, p.y, p.len, p.axis);
    case 'train':
      return train(c, p.x, p.y, p.cars, p.axis);
    case 'gate':
      return gate(c, p.x, p.y, p.span);
    case 'table':
      return table(c, p.x, p.y);
    case 'sign':
      return sign(c, p.x, p.y);
    case 'person':
      return person(c, p.x, p.y, p.role, p.scale ?? 1);
  }
}

const TILE_CLASS: Record<string, string> = { r: 'road', p: 'paved', w: 'water', t: 'track' };

export interface Drawing {
  /** SVG children (no outer <svg>). */
  body: string;
  /** viewBox: x, y, width, height. */
  box: [number, number, number, number];
}

function finish(c: Pen, body: string, pad: number): Drawing {
  const [x0, y0, x1, y1] = c.bb;
  return { body, box: [Math.round(x0 - pad), Math.round(y0 - pad), Math.round(x1 - x0 + 2 * pad), Math.round(y1 - y0 + 2 * pad)] };
}

/** A whole place: ground slab and tiles, then the parts in painter's order. */
export function drawScene(scene: PackScene, opts: { people?: boolean } = {}): Drawing {
  const c = pen();
  const rows = scene.ground.length;
  const cols = scene.ground[0]?.length ?? 0;
  let s = box(c, 0, 0, cols, rows, 12, 'slab', -12);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const ch = scene.ground[y]![x]!;
      const cls = TILE_CLASS[ch] ?? ((x + y) % 2 ? 'land2' : 'land');
      s += poly([P(c, x, y), P(c, x + 1, y), P(c, x + 1, y + 1), P(c, x, y + 1)], `${cls} ft tile`);
      if (ch === 't') s += line(project(x, y + 0.35), project(x + 1, y + 0.35), 'rail') + line(project(x, y + 0.65), project(x + 1, y + 0.65), 'rail');
    }
  const parts = scene.parts.filter((p) => opts.people !== false || p.kind !== 'person');
  for (const p of paintOrder(parts, footprint)) s += drawPart(c, p);
  return finish(c, s, 8);
}

/** One part on its own (the train strip of the ticket wallet, kit tests). */
export function drawParts(parts: ScenePart[], pad = 4): Drawing {
  const c = pen();
  let s = '';
  for (const p of paintOrder(parts, footprint)) s += drawPart(c, p);
  return finish(c, s, pad);
}

/** The distant layer behind the scene: a silhouette across a 100 × 40 box, from the pack's height profile. */
export function drawFar(far: PackScene['far']): string {
  const pr = far.profile;
  const step = 100 / (pr.length - 1);
  const yOf = (v: number) => 40 - v * 30;
  if (far.kind === 'skyline') {
    // flat-topped blocks
    let d = 'M0 40';
    pr.forEach((v, i) => {
      const x0 = Math.max(0, (i - 0.5) * step);
      const x1 = Math.min(100, (i + 0.5) * step);
      d += `L${n(x0)} ${n(yOf(v))}L${n(x1)} ${n(yOf(v))}`;
    });
    return `<path class="far" d="${d}L100 40z"/>`;
  }
  // hills and coast: a soft curve through the points
  let d = `M0 40L0 ${n(yOf(pr[0]!))}`;
  for (let i = 1; i < pr.length; i++) {
    const [xa, xb] = [(i - 1) * step, i * step];
    d += `C${n(xa + step / 2)} ${n(yOf(pr[i - 1]!))} ${n(xb - step / 2)} ${n(yOf(pr[i]!))} ${n(xb)} ${n(yOf(pr[i]!))}`;
  }
  const land = `<path class="far" d="${d}L100 40z"/>`;
  return far.kind === 'coast' ? `<rect class="water far-sea" x="0" y="30" width="100" height="10"/>${land}` : land;
}
