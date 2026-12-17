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
