// The 3D kit's colours: the pack's own scene palette (day or night, the same one the isometric drawing wears) plus the
// ink of the poster outline and the sky (ADR-0100). Pure.
import type { JourneySceneColour, JourneyScenePalette } from '@lw/core';
import { hex, mix, scale, type RGB } from './mesh';

export interface Pal extends Record<JourneySceneColour, RGB> {
  ink: RGB;
  night: boolean;
  /** the ground shadow plane */
  shade: RGB;
  paper: RGB;
  /** the sea around the islands, and the sky the far sea fades into */
  sea: RGB;
  air: RGB;
  /** the island's lawn (green in every pack) and its sand rim (the pack's own ground colour) */
  grass: RGB;
  grass2: RGB;
  sand: RGB;
  /** a lit window or lamp at night */
  glow: RGB;
  /** the island's side: earth below, a sand ledge on top (a dark violet brown at night) */
  earth: RGB;
  sandSide: RGB;
}

export function paletteOf(p: JourneyScenePalette, night: boolean): Pal {
  const c = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, hex(v)])) as Record<JourneySceneColour, RGB>;
  if (night) {
    // moonlit, not muddy: what stands on the islands is lifted a little so it reads against the violet water (ADR-0107)
    const moon = hex('#d8d2ff');
    for (const k of ['land', 'road', 'paved', 'wall', 'wall2', 'roof', 'leaf', 'leaf2', 'accent', 'wood', 'stone', 'trunk'] as const) c[k] = mix(c[k], moon, k === 'roof' || k === 'accent' ? 0.14 : 0.18);
  }
  const ink = night ? hex('#07060d') : hex('#2b1a33');
  const grass = night ? mix(c.leaf, hex('#2a6658'), 0.5) : mix(c.leaf, hex('#a8cf6a'), 0.6);
  const grass2 = night ? scale(grass, 0.88) : mix(grass, hex('#8fbf5e'), 0.5);
  return {
    ...c,
    ink,
    night,
    shade: mix(grass, ink, night ? 0.5 : 0.3),
    paper: night ? hex('#b9b3a6') : hex('#fbf6e9'),
    // the water and the sky belong to the page (ADR-0107): a pale paper blue fading into warm cream by day, the deep
    // violet of the night cards after dark; both mixed from the pack's own sky
    sea: mix(c.skyTop, c.skyLow, night ? 0.36 : 0.3),
    air: night ? mix(c.skyTop, c.skyLow, 0.17) : c.skyLow,
    water: night ? mix(c.water, c.skyLow, 0.35) : c.water,
    grass,
    grass2,
    sand: night ? mix(c.land, hex('#5a4258'), 0.45) : c.land,
    sandSide: night ? hex('#543a52') : mix(c.land, hex('#c9a46a'), 0.5),
    earth: night ? hex('#35284a') : mix(c.slab, hex('#8a5a38'), 0.55),
    glow: hex('#ffdc85'),
  };
}
