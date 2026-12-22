// The 3D kit's geometry (ADR-0100): flat-shaded convex solids with a poster ink outline, packed for one WebGL buffer.
// Pure functions, no DOM, no language data. Every solid is oriented from its own centre, so a builder never has to get
// a winding right; the outline is the same solid pushed out along its vertex normals and drawn from the back only
// (front-face culling), which leaves a thin dark rim around every silhouette — the 1960s travel-poster ink line.
export type V3 = readonly [number, number, number];
export type RGB = readonly [number, number, number];

export const hex = (h: string): RGB => {
  const s = h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
  return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as unknown as RGB;
};
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const scale = (a: RGB, k: number): RGB => [Math.min(1, a[0] * k), Math.min(1, a[1] * k), Math.min(1, a[2] * k)];

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** The light of the poster: from upper left, three flat tones (light plane, half shade, shadow plane). */
export const LIGHT: V3 = norm([-0.62, 0.8, -0.1]);
export function tone(n: V3, night: boolean): number {
  const d = dot(n, LIGHT);
  const k = d > 0.5 ? 1.05 : d > 0.05 ? 0.86 : 0.68;
  return night ? k * 0.92 : k;
}

export interface Packed {
  /** 4 floats per vertex: x, y, z and four colour bytes (r, g, b, flag) in one 32-bit word. */
  data: Float32Array;
  /** vertices of the fill pass; the ink pass follows */
  fill: number;
  total: number;
}

const word = (c: RGB, flag: number): number => ((Math.round(c[0] * 255) | (Math.round(c[1] * 255) << 8) | (Math.round(c[2] * 255) << 16)) | (flag << 24)) >>> 0;

export class Mesh {
  private fp: number[] = [];
  private fc: number[] = [];
  private ip: number[] = [];
  private ic: number[] = [];
  /** ink colour of the outline of everything added from now on */
  ink: RGB = [0.1, 0.07, 0.14];
  night = false;
  /** 255 = the "rise once" flag for the vertices added next (the town's new objects) */
  flag = 0;
  /** triangles in the fill pass */
  get tris(): number {
    return this.fc.length / 3;
  }

  tri(a: V3, b: V3, c: V3, col: RGB): void {
    const w = word(col, this.flag);
    this.fp.push(...a, ...b, ...c);
    this.fc.push(w, w, w);
  }
  /** A flat polygon (a ground tile, a window), turned to face `facing` (up by default), fanned from its first corner; no outline. */
  poly(pts: readonly V3[], col: RGB, facing: V3 = [0, 1, 0]): void {
    const p = dot(cross(sub(pts[1]!, pts[0]!), sub(pts[2]!, pts[0]!)), facing) < 0 ? [...pts].reverse() : pts;
    for (let i = 1; i < p.length - 1; i++) this.tri(p[0]!, p[i]!, p[i + 1]!, col);
  }
  /** A horizontal rectangle seen from above (corners x0,z0 – x1,z1). */
  floor(x0: number, z0: number, x1: number, z1: number, y: number, col: RGB): void {
    this.poly([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], col);
  }
  /** A flat shadow on the ground: the footprint dragged along the light's shadow direction (the poster's shadow plane). */
  shadow(x: number, z: number, w: number, d: number, h: number, y: number, col: RGB): void {
    const s = h * 0.45;
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2;
    this.poly([[a, y, c], [b, y, c], [b + s, y, c + s * 0.4], [b + s, y, e + s * 0.4], [a + s, y, e + s * 0.4], [a, y, e]], col);
  }

  /**
   * A convex solid: `faces` index `verts` (any winding — each face is turned to look outward from the centre). Each
   * face is lit flat; `rim` > 0 adds the ink outline (the solid grown by `rim` along its vertex normals, back faces only).
   */
  solid(verts: readonly V3[], faces: readonly (readonly number[])[], base: RGB, rim = 0): void {
    const c = [0, 0, 0] as [number, number, number];
    for (const v of verts) {
      c[0] += v[0] / verts.length;
      c[1] += v[1] / verts.length;
      c[2] += v[2] / verts.length;
    }
    const oriented: number[][] = [];
    const normals: V3[] = [];
    for (const f of faces) {
      let n = norm(cross(sub(verts[f[1]!]!, verts[f[0]!]!), sub(verts[f[2]!]!, verts[f[0]!]!)));
      let g = [...f];
      const mid = [0, 0, 0] as [number, number, number];
      for (const i of f) for (let k = 0; k < 3; k++) mid[k]! += verts[i]![k]! / f.length;
      if (dot(n, sub(mid, c)) < 0) {
        g = g.reverse();
        n = [-n[0], -n[1], -n[2]];
      }
      oriented.push(g);
      normals.push(n);
      const col = scale(base, tone(n, this.night));
      for (let i = 1; i < g.length - 1; i++) this.tri(verts[g[0]!]!, verts[g[i]!]!, verts[g[i + 1]!]!, col);
    }
    if (rim <= 0) return;
    const vn = verts.map(() => [0, 0, 0] as [number, number, number]);
    oriented.forEach((g, k) => {
      for (const i of g) for (let j = 0; j < 3; j++) vn[i]![j]! += normals[k]![j]!;
    });
    const grown = verts.map((v, i) => {
      const n = norm(vn[i]!);
      return [v[0] + n[0] * rim, v[1] + n[1] * rim, v[2] + n[2] * rim] as V3;
    });
    const w = word(this.ink, this.flag);
    for (const g of oriented)
      for (let i = 1; i < g.length - 1; i++) {
        this.ip.push(...grown[g[0]!]!, ...grown[g[i]!]!, ...grown[g[i + 1]!]!);
        this.ic.push(w, w, w);
      }
  }

  /** A box standing on y (centre x, z; no bottom face). */
  box(x: number, y: number, z: number, w: number, h: number, d: number, base: RGB, rim = 0.05): void {
    const [x0, x1, z0, z1, y1] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + h];
    const v: V3[] = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
    this.solid(v, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]], base, rim);
  }
  /** A gable roof: ridge along x, eaves at z ± d/2 (overhang `o`). */
  gable(x: number, y: number, z: number, w: number, h: number, d: number, base: RGB, rim = 0.05): void {
    const [x0, x1, z0, z1] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
    const v: V3[] = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y + h, z], [x1, y + h, z]];
    this.solid(v, [[0, 1, 5, 4], [3, 2, 5, 4], [0, 3, 4], [1, 2, 5]], base, rim);
  }
  /** A frustum with k sides: radius r0 at y, r1 at y + h (r1 = 0 is a cone). */
  cyl(x: number, y: number, z: number, r0: number, r1: number, h: number, base: RGB, k = 8, rim = 0.05): void {
    const v: V3[] = [];
    for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2;
      v.push([x + Math.cos(a) * r0, y, z + Math.sin(a) * r0]);
    }
    const top = r1 > 0.001;
    if (top) for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2;
      v.push([x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1]);
    }
    else v.push([x, y + h, z]);
    const f: number[][] = [];
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k;
      f.push(top ? [i, j, k + j, k + i] : [i, j, k]);
    }
    if (top) f.push(Array.from({ length: k }, (_, i) => k + i));
    this.solid(v, f, base, rim);
  }
  /** A slab that narrows downward (the island's body): top corners x0..x1, z0..z1 at y1, bottom inset by `inset` at y0. */
  taper(x0: number, z0: number, x1: number, z1: number, y1: number, y0: number, inset: number, base: RGB, rim: number): void {
    const v: V3[] = [[x0 + inset, y0, z0 + inset], [x1 - inset, y0, z0 + inset], [x1 - inset, y0, z1 - inset], [x0 + inset, y0, z1 - inset], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
    this.solid(v, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [0, 1, 2, 3]], base, rim);
  }

  pack(): Packed {
    const nf = this.fp.length / 3;
    const total = nf + this.ip.length / 3;
    const data = new Float32Array(total * 4);
    const words = new Uint32Array(data.buffer);
    const put = (p: number[], c: number[], from: number) => {
      for (let i = 0; i < p.length / 3; i++) {
        data[(from + i) * 4] = p[i * 3]!;
        data[(from + i) * 4 + 1] = p[i * 3 + 1]!;
        data[(from + i) * 4 + 2] = p[i * 3 + 2]!;
        words[(from + i) * 4 + 3] = c[i]!;
      }
    };
    put(this.fp, this.fc, 0);
    put(this.ip, this.ic, nf);
    return { data, fill: nf, total };
  }
}
