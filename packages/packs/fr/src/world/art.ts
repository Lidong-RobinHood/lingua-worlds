// fr world art (UI_SPEC §4.3/§4.4), loaded only when the world is shown. Own work, CC BY 4.0 (DESIGN_PROVENANCE.md):
// hand-written SVG from geometric primitives. Carnet: slightly tilted paper stickers with one two-colour motif each.
import type { WorldArt } from '@lw/core';
import pigeon from './art/pigeon.svg?raw';

const NAVY = '#233a5e';
const TERRA = '#b8553d';
const BRASS = '#c9a24a';
const g = (d: string, c = NAVY) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const f = (d: string, c = TERRA) => `<path d="${d}" fill="${c}"/>`;

const MOTIFS: [string, string][] = [
  ['cafe', f('M20 26h22v10q0 10-11 10t-11-10Z', BRASS) + g('M20 26h22v10q0 10-11 10t-11-10ZM42 29q6 0 6 5t-6 5M16 48h30M26 20q2-3 0-6M34 20q2-3 0-6')],
  ['croissant', f('M14 40q4-18 18-20q14 2 18 20q-6-6-10-4q-4-8-8-8t-8 8q-4-2-10 4Z', BRASS) + g('M14 40q4-18 18-20q14 2 18 20M24 36q4-8 8-8t8 8')],
  ['baguette', f('M14 44L44 14q6-2 6 4L20 48q-6 2-6-4Z', BRASS) + g('M24 30l6 6M30 24l6 6M36 18l6 6')],
  ['velo', g('M14 40a8 8 0 1 0 16 0a8 8 0 1 0-16 0M34 40a8 8 0 1 0 16 0a8 8 0 1 0-16 0M22 40l8-14h12l-8 14ZM42 40l-4-14M28 22h6')],
  ['livre', f('M14 18h16q2 0 2 2v26q0-2-2-2H14Z', TERRA) + f('M50 18H34q-2 0-2 2v26q0-2 2-2h16Z', NAVY)],
  ['radio', f('M14 26h36v20H14Z', TERRA) + g('M14 26h36v20H14ZM20 26l16-10') + `<circle cx="24" cy="36" r="5" fill="#fff"/><path d="M36 32h10M36 38h10" stroke="#fff" stroke-width="2"/>`],
  ['fromage', f('M12 42l34-18 6 10v12H12Z', BRASS) + `<g fill="#fff"><circle cx="24" cy="40" r="2.5"/><circle cx="38" cy="38" r="3"/><circle cx="46" cy="42" r="2"/></g>`],
  ['lampadaire', g('M32 50V22M24 50h16M26 22h12l-2-8h-8ZM32 14v-2') + f('M28 16h8v5h-8z', BRASS)],
  ['carte', f('M12 20h40v26H12Z', '#fff') + g('M12 20h40v26H12ZM12 20l20 14 20-14') + f('M42 24h6v7h-6z', TERRA)],
  ['parapluie', f('M12 32q20-24 40 0Z', TERRA) + g('M32 32v12q0 4-4 4t-4-4M32 10v4')],
  ['macaron', f('M16 26q16-10 32 0v4H16Z', TERRA) + f('M16 34h32v4q-16 10-32 0Z', TERRA) + f('M16 30h32v4H16Z', BRASS)],
  ['tour', g('M32 10v6M28 16h8M26 30h12M22 42h20M18 52q8-20 10-36h8q2 16 10 36M26 52q6-10 12 0')],
];

function sticker(i: number, motif: string): string {
  const tilt = [-4, 3, -2, 5, -3, 2][i % 6];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g transform="rotate(${tilt} 32 32)"><rect x="5" y="5" width="54" height="54" rx="8" fill="#fffdf9" stroke="${NAVY}" stroke-width="2"/><rect x="9" y="9" width="46" height="46" rx="5" fill="none" stroke="${BRASS}" stroke-width="1"/>${motif}</g></svg>`;
}

const STRIPES = [0, 1, 2, 3, 4, 5].map((k) => `<rect x="${k * 20}" y="0" width="10" height="8" fill="currentColor"/>`).join('');
const ORNAMENTS = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="0" height="0">
<symbol id="orn-divider" viewBox="0 0 120 12"><path d="M4 6h46M70 6h46" stroke="currentColor" stroke-width="1"/><path d="M4 9h46M70 9h46" stroke="currentColor" stroke-width="0.5"/><circle cx="60" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/></symbol>
<symbol id="orn-corner" viewBox="0 0 24 24"><path d="M2 22V2h20M6 22V6h16" fill="none" stroke="currentColor" stroke-width="1"/></symbol>
<symbol id="orn-bullet" viewBox="0 0 12 12"><path d="M6 1l5 5-5 5-5-5z" fill="currentColor"/></symbol>
<symbol id="orn-badge-frame" viewBox="0 0 64 64"><rect x="5" y="5" width="54" height="54" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9" y="9" width="46" height="46" rx="5" fill="none" stroke="currentColor"/></symbol>
<symbol id="orn-bubble-tail" viewBox="0 0 16 16"><path d="M0 0h16L4 16Z" fill="currentColor"/></symbol>
<symbol id="orn-pattern-a" viewBox="0 0 120 8">${STRIPES}</symbol>
<symbol id="orn-pattern-b" viewBox="0 0 40 40"><circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="20" cy="20" r="2" fill="currentColor"/></symbol>
</svg>`;

export const art: WorldArt = {
  mascots: { pigeon },
  collectibles: Object.fromEntries(MOTIFS.map(([id, m], i) => [`fr-carnet-${id}`, sticker(i, m)])),
  ornaments: ORNAMENTS,
};
