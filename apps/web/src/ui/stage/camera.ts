// An orbiting camera looking at a centre point: view-projection matrix and screen projection (pure, ADR-0100).
import { cross, dot, norm, sub, type V3 } from './mesh';

export interface Cam {
  /** turn around the centre (radians) */
  yaw: number;
  /** tilt down (radians) */
  pit: number;
  dist: number;
  /** vertical field of view (radians) */
  fov: number;
  cen: V3;
}

/** Column-major view-projection; a narrow window zooms out so the width keeps fitting (`fit` = the aspect that fits as is). */
export function viewProj(c: Cam, aspect: number, fit = 1.02): Float32Array {
  const e: V3 = [c.cen[0] + Math.sin(c.yaw) * Math.cos(c.pit) * c.dist, c.cen[1] + Math.sin(c.pit) * c.dist, c.cen[2] + Math.cos(c.yaw) * Math.cos(c.pit) * c.dist];
  const z = norm(sub(e, c.cen));
  const x = norm(cross([0, 1, 0], z));
  const y = cross(z, x);
  const f = Math.min(1, aspect / fit) / Math.tan(c.fov / 2);
  const [N, F] = [2, 420];
  const A = (F + N) / (N - F);
  const B = (2 * F * N) / (N - F);
  const [ex, ey, ez] = [-dot(x, e), -dot(y, e), -dot(z, e)];
  return new Float32Array([(f / aspect) * x[0], f * y[0], A * z[0], -z[0], (f / aspect) * x[1], f * y[1], A * z[1], -z[1], (f / aspect) * x[2], f * y[2], A * z[2], -z[2], (f / aspect) * ex, f * ey, A * ez + B, -ez]);
}

/** A world point in the window's CSS pixels; undefined behind the camera. */
export function projectTo(m: Float32Array, p: V3, w: number, h: number): [number, number] | undefined {
  const cw = m[3]! * p[0] + m[7]! * p[1] + m[11]! * p[2] + m[15]!;
  if (cw <= 0.01) return undefined;
  const nx = (m[0]! * p[0] + m[4]! * p[1] + m[8]! * p[2] + m[12]!) / cw;
  const ny = (m[1]! * p[0] + m[5]! * p[1] + m[9]! * p[2] + m[13]!) / cw;
  return [(nx * 0.5 + 0.5) * w, (0.5 - ny * 0.5) * h];
}

/** Something that must be inside the window: a world point and the room it needs around it in CSS pixels (a name plate). */
export interface FramePoint {
  p: V3;
  side?: number;
  top?: number;
  bottom?: number;
}

/** The distance and centre at which every point, with its room, just fits a `w` × `h` window and sits in its middle, seen
 *  from the same turn and tilt (ADR-0107: the pictures are flat cards). Draw it with a `fit` near 0 (no extra zoom-out). */
export function frameCam(c: Cam, points: readonly FramePoint[], w: number, h: number, pad = 6): Cam {
  let out = c;
  if (!points.length || w <= 2 * pad || h <= 2 * pad) return out;
  // camera right and up in world axes
  const x: V3 = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)];
  const y: V3 = [-Math.sin(c.yaw) * Math.sin(c.pit), Math.cos(c.pit), -Math.cos(c.yaw) * Math.sin(c.pit)];
  for (let i = 0; i < 24; i++) {
    const m = viewProj(out, w / h, 0.01);
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const q of points) {
      const s = projectTo(m, q.p, w, h);
      if (!s) continue;
      [x0, x1] = [Math.min(x0, s[0] - (q.side ?? 0)), Math.max(x1, s[0] + (q.side ?? 0))];
      [y0, y1] = [Math.min(y0, s[1] - (q.top ?? 0)), Math.max(y1, s[1] + (q.bottom ?? 0))];
    }
    if (!(x1 > x0 && y1 > y0)) return out;
    const k = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
    // world units for one pixel at the centre
    const px = (2 * out.dist * Math.tan(out.fov / 2)) / h;
    const [dx, dy] = [((x0 + x1 - w) / 2) * px, ((h - y0 - y1) / 2) * px];
    const cen = out.cen.map((v, j) => v + x[j]! * dx + y[j]! * dy) as unknown as V3;
    out = { ...out, cen, dist: out.dist / (1 + (k - 1) * 0.7) };
  }
  return out;
}

/** The outermost vertices of a mesh above `floor` in the 26 directions of a cube: what a window has to hold to show all of it
 *  (the first `skip` vertices, the sea, are left out). `data` is four floats a vertex, position first. */
export function outline(data: Float32Array, skip: number, count: number, floor: number): V3[] {
  const dirs: V3[] = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) if (a || b || c) dirs.push(norm([a, b, c]));
  const best = dirs.map((): { d: number; p: V3 } => ({ d: -Infinity, p: [0, 0, 0] }));
  for (let i = skip; i < count; i++) {
    const p: V3 = [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!];
    if (p[1] < floor) continue;
    dirs.forEach((v, k) => {
      const d = dot(v, p);
      if (d > best[k]!.d) best[k] = { d, p };
    });
  }
  return best.filter((x) => x.d > -Infinity).map((x) => x.p);
}

/** A name plate: the middle of its lower edge (where it wants to stand) and its size, in CSS pixels. */
export interface Plate {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Keeps every plate inside the window and no plate on another: first side by side, else one above the other. */
export function keepApart(plates: readonly Plate[], w: number, h: number, pad = 6, gap = 4): Plate[] {
  const inX = (p: Plate, x: number): number => Math.max(p.w / 2 + pad, Math.min(w - p.w / 2 - pad, x));
  const inY = (p: Plate, y: number): number => Math.max(p.h + pad, Math.min(h - pad, y));
  const out = plates.map((p) => ({ ...p, x: inX(p, p.x), y: inY(p, p.y) }));
  const hit = (a: Plate, b: Plate): boolean => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + gap && a.y > b.y - b.h - gap && b.y > a.y - a.h - gap;
  for (let j = 1; j < out.length; j++)
    for (let i = 0; i < j; i++) {
      const [a, b] = [out[i]!, out[j]!];
      if (!hit(a, b)) continue;
      const need = (a.w + b.w) / 2 + gap;
      if (a.w + b.w + gap <= w - 2 * pad) {
        const [l, r] = a.x <= b.x ? [a, b] : [b, a];
        const half = (need - (r.x - l.x)) / 2;
        l.x = inX(l, l.x - half);
        r.x = inX(r, l.x + Math.max(need, r.x - l.x));
        l.x = inX(l, Math.min(l.x, r.x - need));
      }
      if (!hit(a, b)) continue;
      const [up, low] = a.y <= b.y ? [a, b] : [b, a];
      up.y = inY(up, low.y - low.h - gap);
      if (hit(a, b)) low.y = inY(low, up.y + gap + low.h);
    }
  return out;
}
