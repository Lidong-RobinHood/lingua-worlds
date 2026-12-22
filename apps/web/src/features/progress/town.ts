// ADR-0100: the town that grows in Me — one house, tree or lamp for each word and pattern met, in the order they were met.
// A word's place depends only on its position in that order (never on the others), so nothing moves when new ones come.
// Scaling: a district is an island of DISTRICT places on a golden-angle spiral; district k lies on a wider spiral of
// islands, so any count (0, 12, 300, 4000) is the same few cheap shapes, merged into one buffer. Pure.
import type { V3 } from '../../ui/stage/mesh';

export const DISTRICT = 40;
/** the island of a district: ground radius and the spacing of the islands' centres */
export const ISLAND_R = 6.4;
const GAP = 15;

export type Kind = 'house' | 'tree' | 'lamp';
export interface Spot {
  index: number;
  district: number;
  x: number;
  z: number;
  kind: Kind;
  /** a house's variation (0–2) */
  v: number;
}

export const districtCentre = (d: number): [number, number] => {
  if (d === 0) return [0, 0];
  const r = GAP * Math.sqrt(d) * 1.05;
  const a = d * 2.39996;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
export const localSpot = (k: number): [number, number] => {
  const r = k ? 1.05 + Math.sqrt(k) * 0.72 : 0;
  const a = k * 2.39996;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
/** FNV-1a: the same word always becomes the same kind of object */
export const hash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
export const kindOf = (id: string): Kind => {
  const h = hash(id) % 20;
  return h < 9 ? 'house' : h < 16 ? 'tree' : 'lamp';
};

export function spotOf(index: number, id: string): Spot {
  const district = Math.floor(index / DISTRICT);
  const [cx, cz] = districtCentre(district);
  const [lx, lz] = localSpot(index % DISTRICT);
  return { index, district, x: cx + lx, z: cz + lz, kind: kindOf(id), v: hash(id) % 3 };
}
export const districtsFor = (n: number): number => Math.max(1, Math.ceil(n / DISTRICT));
/** where the camera looks to see the newest district, and how far for the whole town */
export const focusOf = (n: number): V3 => {
  const [x, z] = districtCentre(districtsFor(n) - 1);
  return [x, 0.6, z];
};
export function overview(n: number): { cen: V3; dist: number } {
  const d = districtsFor(n);
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let k = 0; k < d; k++) {
    const [x, z] = districtCentre(k);
    [x0, x1, z0, z1] = [Math.min(x0, x - ISLAND_R), Math.max(x1, x + ISLAND_R), Math.min(z0, z - ISLAND_R), Math.max(z1, z + ISLAND_R)];
  }
  const span = Math.max(x1 - x0, z1 - z0);
  return { cen: [(x0 + x1) / 2, 0.6, (z0 + z1) / 2], dist: Math.max(26, span * 1.7) };
}
