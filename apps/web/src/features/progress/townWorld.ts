// ADR-0100: the geometry of the Me town — islands (districts) with one cheap shape per word, all merged into one buffer.
// Pure; the colours are the pack's own scene palette. New words (index ≥ `seen`) carry the "rise" flag.
import { Mesh, type V3 } from '../../ui/stage/mesh';
import type { Pal } from '../../ui/stage/palette';
import type { StageWorld } from '../../ui/stage/Stage';
import { DISTRICT, ISLAND_R, districtCentre, districtsFor, focusOf, localSpot, spotOf } from './town';

const G = 0.1;

export function townMesh(pal: Pal, ids: readonly string[], seen: number): Mesh {
  const m = new Mesh();
  m.night = pal.night;
  const n = ids.length;
  const districts = districtsFor(n);
  m.poly([[-900, -0.5, 900], [900, -0.5, 900], [900, -0.5, -900], [-900, -0.5, -900]], pal.sea);
  for (let d = 0; d < districts; d++) {
    const [cx, cz] = districtCentre(d);
    m.cyl(cx, -0.9, cz, ISLAND_R * 1.02, ISLAND_R * 1.1, 0.9 + G, pal.slab, 24, 0.07);
    m.cyl(cx, G, cz, ISLAND_R, ISLAND_R, 0.03, pal.land, 24, 0);
  }
  // the places still free in the newest district: small pads, so the island shows where the next ones go
  const last = districts - 1;
  const [lx, lz] = districtCentre(last);
  for (let k = n - last * DISTRICT; k < DISTRICT; k++) {
    const [x, z] = localSpot(k);
    m.cyl(lx + x, G + 0.03, lz + z, 0.2, 0.2, 0.02, pal.land2, 8, 0);
  }
  for (let i = 0; i < n; i++) {
    const s = spotOf(i, ids[i]!);
    m.flag = i >= seen ? 255 : 0;
    const y = G + 0.03;
    if (s.kind === 'house') {
      const h = 0.7 + s.v * 0.28;
      m.shadow(s.x, s.z, 0.9, 0.8, h, y + 0.01, pal.shade);
      m.box(s.x, y, s.z, 0.9, h, 0.8, i % 2 ? pal.wall : pal.wall2, 0.04);
      m.gable(s.x, y + h, s.z, 1.04, 0.45, 0.94, pal.roof, 0.04);
    } else if (s.kind === 'tree') {
      m.shadow(s.x, s.z, 0.6, 0.6, 1.1, y + 0.01, pal.shade);
      m.cyl(s.x, y, s.z, 0.08, 0.06, 0.4, pal.trunk, 5, 0.03);
      m.cyl(s.x, y + 0.3, s.z, 0.46, 0, 1, s.v === 1 ? pal.leaf2 : pal.leaf, 7, 0.04);
    } else {
      m.cyl(s.x, y, s.z, 0.05, 0.04, 1.1, pal.trunk, 5, 0.03);
      m.box(s.x, y + 1.1, s.z, 0.24, 0.26, 0.24, pal.night ? pal.glass : pal.goods, 0.03);
    }
  }
  m.flag = 0;
  return m;
}

export function townWorld(pal: Pal, ids: readonly string[], seen: number, whole: { cen: V3; dist: number } | undefined, rise: number): StageWorld {
  const m = townMesh(pal, ids, seen);
  return {
    cam: { yaw: 0.5, pit: 0.66, dist: whole?.dist ?? 24, fov: 0.58, cen: whole?.cen ?? focusOf(ids.length) },
    sky: pal.night ? pal.skyTop : pal.skyLow,
    parts: { town: { mesh: m.pack() } },
    ground: G,
    fit: 1.1,
    rise,
    inkColour: pal.ink,
    ink: whole ? ids.length < 1200 : true,
  };
}
