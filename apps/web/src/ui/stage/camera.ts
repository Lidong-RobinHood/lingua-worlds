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
  const [N, F] = [2, 140];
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
