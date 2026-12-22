// The 3D kit's colours: the pack's own scene palette (day or night, the same one the isometric drawing wears) plus the
// ink of the poster outline and the sky (ADR-0100). Pure.
import type { JourneySceneColour, JourneyScenePalette } from '@lw/core';
import { hex, mix, type RGB } from './mesh';

export interface Pal extends Record<JourneySceneColour, RGB> {
  ink: RGB;
  night: boolean;
  /** the ground shadow plane */
  shade: RGB;
  paper: RGB;
  /** the sea around the islands */
  sea: RGB;
}

export function paletteOf(p: JourneyScenePalette, night: boolean): Pal {
  const c = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, hex(v)])) as Record<JourneySceneColour, RGB>;
  const ink = night ? hex('#07060d') : hex('#2b1a33');
  return { ...c, ink, night, shade: mix(c.land, ink, night ? 0.45 : 0.3), paper: night ? hex('#b9b3a6') : hex('#fbf6e9'), sea: mix(c.water, c.skyLow, night ? 0.1 : 0.25) };
}
