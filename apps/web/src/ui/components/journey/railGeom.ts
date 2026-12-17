// ADR-0083 the rail on the Journal and the stamp moment: geometry only (pure, no DOM, no language data). A window of
// a few stops is laid out bottom → top as a gently winding line (S-curves between stops); positions are in "stop
// units" (k = at stop k, k + f = the share f of the way to stop k + 1), as core's railView gives them. Own work
// (DESIGN_PROVENANCE.md).
import { railSpan } from '@lw/core';

export const RAIL_W = 300;
const GAP = 92;
const PAD = 40;
/** How far left/right the stops swing (share of the width). */
const XS = [0.4, 0.6, 0.43, 0.57, 0.4, 0.6];

export interface RailWindow {
  /** first and last stop index shown */
  lo: number;
  hi: number;
  /** viewBox height */
  h: number;
  /** stop points in viewBox units, index 0 = stop `lo` */
  pts: [number, number][];
}

/** The stops shown: core's railSpan — up to `size` of them from one stop before the lowest position, always holding
 * every position given (the token before and after the hop, the ringed next stop). */
export function railWindow(n: number, positions: readonly number[], size = 4): RailWindow {
  const { lo, hi: last } = railSpan(Math.max(1, n), positions, size);
  const hi = Math.max(lo, last);
  const count = hi - lo + 1;
  const h = (count - 1) * GAP + 2 * PAD;
  const pts: [number, number][] = [];
  for (let i = 0; i < count; i++) pts.push([Math.round(RAIL_W * XS[(lo + i) % XS.length]!), h - PAD - i * GAP]);
  return { lo, hi, h, pts };
}

type P = [number, number];
type Cubic = [P, P, P, P];

const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** The S-curve from stop i to stop i + 1 of the window. */
function segment(w: RailWindow, i: number): Cubic {
  const a = w.pts[i]!;
  const b = w.pts[i + 1]!;
  const lift = (a[1] - b[1]) / 2;
  return [a, [a[0], a[1] - lift], [b[0], b[1] + lift], b];
}

/** de Casteljau: the part [t0, t1] of a cubic. */
function part(c: Cubic, t0: number, t1: number): Cubic {
  const split = (q: Cubic, t: number): [Cubic, Cubic] => {
    const ab = mix(q[0], q[1], t);
    const bc = mix(q[1], q[2], t);
    const cd = mix(q[2], q[3], t);
    const abc = mix(ab, bc, t);
    const bcd = mix(bc, cd, t);
    const m = mix(abc, bcd, t);
    return [
      [q[0], ab, abc, m],
      [m, bcd, cd, q[3]],
    ];
  };
  const right = t0 > 0 ? split(c, t0)[1] : c;
  const t = t0 < 1 ? (t1 - t0) / (1 - t0) : 1;
  return t < 1 ? split(right, t)[0] : right;
}

const f1 = (x: number) => Math.round(x * 10) / 10;
const pt = (p: P) => `${f1(p[0])} ${f1(p[1])}`;

/** A clamp of a position to the window. */
const inWindow = (w: RailWindow, x: number) => Math.max(w.lo, Math.min(w.hi, x));

/** The SVG path of the line between positions a ≤ b (stop units), clamped to the window; '' when empty. */
export function railPath(w: RailWindow, a: number, b: number): string {
  const from = inWindow(w, Math.min(a, b));
  const to = inWindow(w, Math.max(a, b));
  if (to - from < 1e-6) return '';
  let d = '';
  for (let k = Math.floor(from - w.lo); k < to - w.lo && k < w.pts.length - 1; k++) {
    const s0 = Math.max(0, from - w.lo - k);
    const s1 = Math.min(1, to - w.lo - k);
    if (s1 - s0 < 1e-6) continue;
    const c = part(segment(w, k), s0, s1);
    d += `${d ? '' : `M${pt(c[0])}`}C${pt(c[1])} ${pt(c[2])} ${pt(c[3])}`;
  }
  return d;
}

/** A point of the line at position x, in percent of the box (for the HTML parts laid over the drawing). */
export function railPoint(w: RailWindow, x: number): { left: number; top: number } {
  const p = inWindow(w, x) - w.lo;
  const k = Math.min(w.pts.length - 2, Math.floor(p));
  let q: P;
  if (k < 0) q = w.pts[0]!;
  else {
    const c = part(segment(w, k), 0, Math.max(0, Math.min(1, p - k)));
    q = c[3];
  }
  return { left: f1((q[0] / RAIL_W) * 100), top: f1((q[1] / w.h) * 100) };
}

// ADR-0083 addendum "train drives the rail" (owner 17 Dec 2026): the train stands on the line facing along it, and on
// the stamp moment drives the drawn path from where it stood to where it stands now.

/** Point and tangent of the S-curve k at t (viewBox units). */
function at(w: RailWindow, k: number, t: number): { p: P; d: P } {
  const [a, b, c, e] = segment(w, k);
  const u = 1 - t;
  const p: P = [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * e[1]];
  const d: P = [3 * u * u * (b[0] - a[0]) + 6 * u * t * (c[0] - b[0]) + 3 * t * t * (e[0] - c[0]), 3 * u * u * (b[1] - a[1]) + 6 * u * t * (c[1] - b[1]) + 3 * t * t * (e[1] - c[1])];
  return { p, d };
}

/** Where the train stands at position x and which way it faces (degrees, 0 = right, −90 = up the screen), in viewBox
 * units — the same as the end of a CSS `offset-path` along `railPath` with `offset-rotate: auto`. */
export function railPose(w: RailWindow, x: number): { x: number; y: number; deg: number } {
  if (w.pts.length < 2) return { x: w.pts[0]![0], y: w.pts[0]![1], deg: -90 };
  const p = inWindow(w, x) - w.lo;
  const k = Math.min(w.pts.length - 2, Math.floor(p));
  const { p: q, d } = at(w, k, Math.max(0, Math.min(1, p - k)));
  return { x: f1(q[0]), y: f1(q[1]), deg: f1((Math.atan2(d[1], d[0]) * 180) / Math.PI) };
}

/** Length of the line between positions a and b (viewBox units, clamped to the window). */
export function railLength(w: RailWindow, a: number, b: number): number {
  const from = inWindow(w, Math.min(a, b)) - w.lo;
  const to = inWindow(w, Math.max(a, b)) - w.lo;
  const STEPS = 48;
  let len = 0;
  let prev: P | undefined;
  for (let i = 0; i <= STEPS; i++) {
    const x = from + ((to - from) * i) / STEPS;
    const k = Math.min(w.pts.length - 2, Math.floor(x));
    const q = k < 0 ? w.pts[0]! : at(w, k, Math.max(0, Math.min(1, x - k))).p;
    if (prev) len += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
    prev = q;
  }
  return Math.round(len * 10) / 10;
}

/** How long the drive takes (s): 1.5 s for a short step, a little longer for a longer way, never over 2.5 s. */
export function driveSeconds(length: number): number {
  return Math.round(Math.max(1.5, Math.min(2.5, 1.2 + length / 150)) * 10) / 10;
}

/** The rail window the Rail draws for a token that moves from `from` to `at` with the ringed next stop `next` (−1 =
 * none): it always holds the token before and after the drive and the next stop. */
export function railWindowFor(n: number, from: number, at: number, next: number): RailWindow {
  return railWindow(n, [from, at, ...(next >= 0 ? [next] : [])]);
}

/** How long the train drives from `from` to `at` on that window (s) — the stamp moment times the sound with it. */
export function railDriveSeconds(n: number, from: number, at: number, next: number): number {
  const w = railWindowFor(n, from, at, next);
  return driveSeconds(railLength(w, from, at));
}

// Stop names (owner, 17 Dec 2026: "Madrid" was covered by the train). Each name is placed where it touches nothing
// drawn: not the train (at every point of its drive), not a stop ring, a visit dot, the chest or the line. The name's
// size is in viewBox units (the rail sets the label font from the same number, so the estimate follows the drawing).

/** The label font size in viewBox units (rail.css / Rail.tsx scale the font with the drawing from this). */
export const LABEL_EM = 23;
/** The estimate allows for a font clamped a little larger than the drawing on a small rail. */
const EST_EM = LABEL_EM * 1.2;
/** How far a name may reach outside the drawing's box (units): the box sits centred with room beside it. */
const SPILL = 60;
/** Half the train's width and the reach of its parts along its axis (TrainArt at TRAIN_SCALE 1.3), as circles. */
const TRAIN_PARTS: [number, number][] = [
  [-24, 12],
  [-12, 12],
  [0, 12],
  [12, 12],
  [24, 12],
  [32, 8],
];

/** The clear margin kept round the train (units). */
const TRAIN_CLEAR = 8;

export type LabelSide = 'out' | 'in' | 'below' | 'above';
export interface RailLabel {
  side: LabelSide;
  /** the box in viewBox units */
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** the width the name may take before it is cut with an ellipsis (units) */
  max: number;
  /** where the box anchors: 'start' = left edge, 'end' = right edge, 'middle' = centre */
  anchor: 'start' | 'end' | 'middle';
}
interface Circle {
  x: number;
  y: number;
  r: number;
  /** only touched in passing (the train during its drive): avoided when possible, never required */
  soft?: boolean;
}

/** A rough width of a name in ems: wide (CJK, kana, hangul) characters count one em, others a little over half. */
export function nameEms(name: string): number {
  let n = 0;
  for (const ch of name) n += (ch.codePointAt(0) ?? 0) >= 0x2e80 ? 1 : 0.56;
  return n;
}

/** The circles that stand for the train at position x (TrainArt drawn round its middle, facing along the line). */
export function trainCircles(w: RailWindow, x: number): Circle[] {
  const p = railPose(w, x);
  const c = Math.cos((p.deg * Math.PI) / 180);
  const s = Math.sin((p.deg * Math.PI) / 180);
  return TRAIN_PARTS.map(([d, r]) => ({ x: p.x + d * c, y: p.y + d * s, r }));
}

const hits = (b: { x0: number; x1: number; y0: number; y1: number }, c: Circle) => {
  const dx = Math.max(b.x0 - c.x, 0, c.x - b.x1);
  const dy = Math.max(b.y0 - c.y, 0, c.y - b.y1);
  return dx * dx + dy * dy < c.r * c.r;
};

/** Everything a name must stay clear of: the train along its whole drive (from → at), the stop rings, the visit dots,
 * the chest and the line itself. */
export function railObstacles(w: RailWindow, o: { from: number; at: number; pips?: readonly number[]; chest?: number; nextIndex?: number }): Circle[] {
  const out: Circle[] = [];
  const a = Math.min(o.from, o.at);
  const b = Math.max(o.from, o.at);
  const steps = Math.max(1, Math.ceil((b - a) / 0.05));
  // the train keeps a clear margin round it where it stands before and after the drive, so a name beside it reads
  // easily; on the way it may pass a name for a moment
  for (let i = 0; i <= steps; i++) out.push(...trainCircles(w, a + ((b - a) * i) / steps).map((c) => ({ ...c, r: c.r + TRAIN_CLEAR, ...(i > 0 && i < steps ? { soft: true } : {}) })));
  w.pts.forEach(([x, y], k) => out.push({ x, y, r: (k + w.lo === o.nextIndex ? 17 : 13) + 6 }));
  for (const p of o.pips ?? []) {
    const q = railPose(w, p);
    out.push({ x: q.x, y: q.y, r: 9 });
  }
  if (o.chest !== undefined) {
    const q = railPose(w, o.chest);
    out.push({ x: q.x, y: q.y, r: 34 });
  }
  for (let x = w.lo; x <= w.hi; x += 0.1) {
    const q = railPose(w, x);
    out.push({ x: q.x, y: q.y, r: 9 });
  }
  return out;
}

/** Where each stop's name goes: the outer side of the bend if it is clear, else the inner side, a little further out,
 * below or above — the first place that touches nothing, fits and stays near the drawing; failing that, the one that
 * touches least. */
export function railLabels(w: RailWindow, names: readonly { name: string; next?: boolean }[], obstacles: readonly Circle[]): RailLabel[] {
  return names.map(({ name, next }, k) => {
    const [x, y] = w.pts[k]!;
    const em = EST_EM * (next ? 16 / 15 : 1);
    const want = Math.min(9.5, nameEms(name)) * em;
    const half = (em * 1.3) / 2;
    const gap = (next ? 17 : 13) + 8;
    const outLeft = x < RAIL_W / 2;
    const left = (max: number, extra: number): RailLabel => ({ side: outLeft ? 'out' : 'in', x0: x - gap - extra - Math.min(want, max - extra), x1: x - gap - extra, y0: y - half, y1: y + half, max: max - extra, anchor: 'end' });
    const right = (max: number, extra: number): RailLabel => ({ side: outLeft ? 'in' : 'out', x0: x + gap + extra, x1: x + gap + extra + Math.min(want, max - extra), y0: y - half, y1: y + half, max: max - extra, anchor: 'start' });
    const vert = (side: 'below' | 'above', extra: number): RailLabel => {
      const max = Math.min(want, 2 * Math.min(x + SPILL, RAIL_W + SPILL - x));
      const cy = side === 'below' ? y + gap + extra + half : y - gap - extra - half;
      return { side, x0: x - max / 2, x1: x + max / 2, y0: cy - half, y1: cy + half, max, anchor: 'middle' };
    };
    const cands: RailLabel[] = [];
    for (const extra of [0, 10, 20]) {
      const l = left(x - gap + SPILL, extra);
      const r = right(RAIL_W + SPILL - x - gap, extra);
      cands.push(...(outLeft ? [l, r] : [r, l]));
    }
    for (const extra of [0, 12]) cands.push(vert('below', extra), vert('above', extra));
    let best = cands[0]!;
    let bestScore = Infinity;
    cands.forEach((c, i) => {
      const touched = obstacles.filter((o) => hits(c, o));
      const hard = touched.filter((o) => !o.soft).length;
      const soft = touched.length - hard;
      const cut = c.max < want - 1e-6 ? 1 : 0;
      const outside = c.y0 < -SPILL / 4 || c.y1 > w.h + SPILL / 4 ? 1 : 0;
      const score = hard * 1000 + outside * 300 + soft * 20 + cut * 10 + i;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    });
    return best;
  });
}

/** How many of the circles a label box touches; `soft` ones (the train in passing) only when asked. (tests) */
export function labelHits(b: RailLabel, obstacles: readonly Circle[], withSoft = false): number {
  return obstacles.filter((o) => (withSoft || !o.soft) && hits(b, o)).length;
}
