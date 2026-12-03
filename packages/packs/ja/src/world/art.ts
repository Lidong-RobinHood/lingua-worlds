// ja world art (UI_SPEC §4.3/§4.4), loaded only when the world is shown. Own work, CC BY 4.0 (DESIGN_PROVENANCE.md):
// hand-written SVG from geometric primitives. Stamp book: round eki-stamp-style frames with one ink motif each.
import type { WorldArt } from '@lw/core';
import kitsu from './art/kitsu-tan.svg?raw';

const INK = '#a8345a';
const g = (d: string) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const f = (d: string) => `<path d="${d}" fill="${INK}"/>`;

const MOTIFS: Record<string, string> = {
  sakura: [0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="22" rx="5.5" ry="8" fill="${INK}" transform="rotate(${a} 32 32)"/>`).join('') + '<circle cx="32" cy="32" r="3" fill="#fff"/>',
  train: g('M18 40V24q0-6 6-6h16q6 0 6 6v16ZM18 32h28M14 46h36') + f('M22 36h4v3h-4zM38 36h4v3h-4z'),
  onigiri: g('M32 16L48 44H16Z') + f('M24 34h16v10H24z'),
  tea: g('M18 26h24v8q0 10-12 10t-12-10ZM42 29q6 0 6 5t-6 5M24 18q2-3 0-5M32 18q2-3 0-5'),
  mountain: g('M12 46L28 22l6 8 6-6 12 22ZM24 28l4 4 4-4'),
  wave: g('M12 40q8-14 16-4t10-6q6-10 14 0M12 48q10-6 20 0t20 0'),
  lantern: g('M24 18h16M24 46h16M22 22q-4 10 0 20h20q4-10 0-20ZM32 14v4M32 46v4'),
  fan: g('M32 44L14 26q18-14 36 0ZM32 44V22M32 44l-9-19M32 44l9-19'),
  moon: f('M38 14a18 18 0 1 0 12 30a14 14 0 1 1-12-30z'),
  umbrella: g('M14 32q18-22 36 0ZM32 32v12q0 4-4 4t-4-4M32 12v4'),
  bamboo: g('M26 12v40M38 12v40M22 24h8M22 36h8M34 20h8M34 34h8M38 26q6-4 10-2'),
  cat: g('M20 46V26l4-8 5 6h6l5-6 4 8v20ZM26 34h0M38 34h0M29 40q3 2 6 0'),
};

function stamp(motif: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="29" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="32" cy="32" r="24.5" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2"/>${MOTIFS[motif]}</svg>`;
}

const ORNAMENTS = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="0" height="0">
<symbol id="orn-divider" viewBox="0 0 120 12"><path d="M4 6h44M72 6h44" stroke="currentColor" stroke-width="1.5"/><g fill="currentColor">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="60" cy="2.5" rx="1.8" ry="3" transform="rotate(${a} 60 6)"/>`).join('')}</g></symbol>
<symbol id="orn-corner" viewBox="0 0 24 24"><path d="M2 22V8q0-6 6-6h14" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="6" cy="6" r="2" fill="currentColor"/></symbol>
<symbol id="orn-bullet" viewBox="0 0 12 12"><g fill="currentColor">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="6" cy="3" rx="1.6" ry="2.6" transform="rotate(${a} 6 6)"/>`).join('')}</g></symbol>
<symbol id="orn-badge-frame" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="24.5" fill="none" stroke="currentColor" stroke-dasharray="2 2"/></symbol>
<symbol id="orn-bubble-tail" viewBox="0 0 16 16"><path d="M0 0h16L4 16Z" fill="currentColor"/></symbol>
<symbol id="orn-pattern-a" viewBox="0 0 40 40"><g fill="currentColor">${[0, 72, 144, 216, 288].map((a) => `<circle cx="20" cy="14" r="4" transform="rotate(${a} 20 20)"/>`).join('')}</g></symbol>
<symbol id="orn-pattern-b" viewBox="0 0 40 40"><path d="M4 30q8-12 16-4t16-4" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
</svg>`;

export const art: WorldArt = {
  mascots: { 'kitsu-tan': kitsu },
  collectibles: Object.fromEntries(Object.keys(MOTIFS).map((m) => [`ja-stamp-${m}`, stamp(m)])),
  ornaments: ORNAMENTS,
};
