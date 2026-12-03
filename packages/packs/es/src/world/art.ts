// es world art (UI_SPEC §4.3/§4.4), loaded only when the world is shown. Own work, CC BY 4.0 (DESIGN_PROVENANCE.md):
// hand-written SVG from geometric primitives. Mosaic: square tiles with corner quarter-rosettes and one motif each,
// so neighbouring tiles join into a larger pattern.
import type { WorldArt } from '@lw/core';
import lola from './art/lola.svg?raw';

const COBALT = '#1d4e9e';
const SKY = '#3a76cf';
const SAFFRON = '#f2b632';
const g = (d: string, c = COBALT) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const f = (d: string, c = SAFFRON) => `<path d="${d}" fill="${c}"/>`;

const MOTIFS: [string, string][] = [
  ['sol', `<circle cx="32" cy="32" r="8" fill="${SAFFRON}"/>` + g('M32 14v6M32 44v6M14 32h6M44 32h6M19 19l4 4M41 41l4 4M45 19l-4 4M23 41l-4 4')],
  ['naranja', `<circle cx="32" cy="35" r="12" fill="${SAFFRON}"/>` + f('M32 23q6-8 12-4q-6 6-12 4Z', '#3f8a4a')],
  ['abanico', f('M32 46L14 28q18-16 36 0Z', SKY) + g('M32 46V24M32 46l-10-20M32 46l10-20', '#fff')],
  ['guitarra', `<circle cx="28" cy="40" r="9" fill="${SAFFRON}"/><circle cx="34" cy="31" r="6" fill="${SAFFRON}"/><circle cx="28" cy="40" r="3" fill="${COBALT}"/>` + g('M33 32L48 14')],
  ['aceituna', g('M16 46q16-4 32-28', '#3f8a4a') + `<ellipse cx="26" cy="34" rx="5" ry="7" fill="#3f8a4a" transform="rotate(-30 26 34)"/><ellipse cx="38" cy="28" rx="5" ry="7" fill="${COBALT}" transform="rotate(-30 38 28)"/>`],
  ['estrella', f('M32 14l5 12 13 1-10 8 4 13-12-7-12 7 4-13-10-8 13-1Z')],
  ['ola', g('M12 36q6-10 12 0t12 0t12 0t12 0M12 46q6-10 12 0t12 0t12 0t12 0', SKY)],
  ['luna', f('M36 16a16 16 0 1 0 12 26a12 12 0 1 1-12-26Z')],
  ['flor', [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="32" cy="22" rx="5" ry="9" fill="${SKY}" transform="rotate(${a} 32 32)"/>`).join('') + `<circle cx="32" cy="32" r="5" fill="${SAFFRON}"/>`],
  ['limon', `<ellipse cx="32" cy="34" rx="14" ry="10" fill="${SAFFRON}"/>` + f('M46 34l4-2v4Z') + f('M18 34l-4-2v4Z')],
  ['pajaro', f('M16 36q8-14 22-8l8-6-2 10q-4 12-20 10Z', SKY) + `<circle cx="38" cy="30" r="1.8" fill="#fff"/>`],
  ['concha', f('M14 44q2-26 18-28q16 2 18 28Z', SAFFRON) + g('M32 44V18M32 44L20 22M32 44l12-22M32 44L15 32M32 44l17-12')],
];

const CORNERS = [
  [0, 0],
  [64, 0],
  [0, 64],
  [64, 64],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="${SKY}"/><circle cx="${x}" cy="${y}" r="6" fill="${SAFFRON}"/>`)
  .join('');

function tile(motif: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" fill="#fff"/>${CORNERS}<rect x="1" y="1" width="62" height="62" fill="none" stroke="${COBALT}" stroke-width="2"/>${motif}</svg>`;
}

const ORNAMENTS = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="0" height="0">
<symbol id="orn-divider" viewBox="0 0 120 12"><path d="M4 6h46M70 6h46" stroke="currentColor" stroke-width="1.5"/><path d="M60 1l5 5-5 5-5-5z" fill="currentColor"/></symbol>
<symbol id="orn-corner" viewBox="0 0 24 24"><path d="M0 0h12A12 12 0 0 1 0 12Z" fill="currentColor"/></symbol>
<symbol id="orn-bullet" viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" transform="rotate(45 6 6)" fill="currentColor"/></symbol>
<symbol id="orn-badge-frame" viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="orn-bubble-tail" viewBox="0 0 16 16"><path d="M0 0h16L4 16Z" fill="currentColor"/></symbol>
<symbol id="orn-pattern-a" viewBox="0 0 40 40"><path d="M20 4l16 16-16 16L4 20z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="20" cy="20" r="4" fill="currentColor"/></symbol>
<symbol id="orn-pattern-b" viewBox="0 0 40 40"><path d="M0 0h20A20 20 0 0 1 0 20ZM40 40H20A20 20 0 0 1 40 20Z" fill="currentColor"/></symbol>
</svg>`;

export const art: WorldArt = {
  mascots: { lola },
  collectibles: Object.fromEntries(MOTIFS.map(([id, m]) => [`es-tile-${id}`, tile(m)])),
  ornaments: ORNAMENTS,
};
