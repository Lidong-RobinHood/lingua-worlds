// WCAG 2.2 contrast maths and the token pairs every world is checked on (UI_SPEC §7, LANGUAGE_PACK_SPEC §7 World:
// "all text pairs ≥ 4.5:1, UI ≥ 3:1"; high contrast AAA 7:1). Pure functions: used by the AA test and report.

/** UI_SPEC §4.2: tokens every world MUST define (colour ones in light and dark). */
export const COLOUR_TOKENS = ['--c-bg', '--c-surface', '--c-surface-2', '--c-text', '--c-text-muted', '--c-primary', '--c-on-primary', '--c-accent', '--c-on-accent', '--c-ok', '--c-ok-soft', '--c-retry', '--c-retry-soft', '--c-primary-soft', '--c-line', '--c-focus', '--c-ornament', '--c-ornament-2'] as const;
/** What a world adds besides colours: its reading typeface for the target language (§6) and its scene pattern art. */
export const OTHER_TOKENS = ['--font-text', '--lh-text', '--fs-reading', '--pattern-bg', '--pattern-opacity'] as const;
/** ADR-0048 addendum (owner decision, 3 Dec 2026): one coherent cartoon look. Shapes, outlines, shadows, UI and heading
 * type and motion are defined once in base.css; a world may not override them (it differs only in colour, mascot and
 * scene art). */
export const SHARED_LOOK_TOKENS = [
  '--r-sm', '--r-md', '--r-lg', '--r-pill', '--bw', '--e-1', '--e-2', '--e-3', '--frame-style',
  '--font-display', '--font-script', '--font-ui', '--lh-heading', '--fs-body-min',
  '--ease-world', '--motion-energy', '--reward-style', '--r-btn', '--r-card', '--r-sheet', '--depth', '--bw-chunky',
] as const;
/** World-neutral scales from base.css (§4.2: durations, spacing, type scale, z-layers) that no world overrides. */
export const BASE_SCALE_TOKENS = [
  '--t-xs', '--t-sm', '--t-md', '--t-lg', '--t-xl', '--t-hero', '--text-scale', '--d-instant', '--d-fast', '--d-base', '--d-slow', '--d-reward',
  '--s-0', '--s-1', '--s-2', '--s-3', '--s-4', '--s-5', '--s-6', '--s-7', '--s-8', '--z-base', '--z-sticky', '--z-sheet', '--z-toast', '--z-modal',
] as const;

export type Kind = 'text' | 'ui';
/** [foreground, background, kind, where it is used] */
export const PAIRS: readonly [string, string, Kind, string][] = [
  ['--c-text', '--c-bg', 'text', 'body text on the page'],
  ['--c-text', '--c-surface', 'text', 'text on cards'],
  ['--c-text', '--c-surface-2', 'text', 'text on secondary surfaces'],
  ['--c-text-muted', '--c-bg', 'text', 'muted text on the page'],
  ['--c-text-muted', '--c-surface', 'text', 'muted text on cards'],
  ['--c-text-muted', '--c-surface-2', 'text', 'muted text on secondary surfaces'],
  ['--c-primary', '--c-bg', 'text', 'links and text buttons on the page'],
  ['--c-primary', '--c-surface', 'text', 'links on cards'],
  ['--c-on-primary', '--c-primary', 'text', 'primary button label'],
  ['--c-on-accent', '--c-accent', 'text', 'badge / accent label'],
  ['--c-text', '--c-ok-soft', 'text', 'text on the “right” panel (solid tint)'],
  ['--c-ok', '--c-ok-soft', 'text', '“right” heading on its panel'],
  ['--c-text', '--c-retry-soft', 'text', 'text on the “almost” panel and hints (solid tint)'],
  ['--c-retry', '--c-retry-soft', 'text', '“almost” heading on its panel'],
  ['--c-text', '--c-primary-soft', 'text', 'text on a selected choice'],
  ['--c-primary', '--c-primary-soft', 'text', 'current tab, icon tiles, pressed links'],
  ['--c-ok', '--c-bg', 'text', '“right” text on the page'],
  ['--c-ok', '--c-surface', 'text', '“right” text on cards'],
  ['--c-retry', '--c-bg', 'text', '“almost” text on the page (amber, never red)'],
  ['--c-retry', '--c-surface', 'text', '“almost” text on cards'],
  ['--c-focus', '--c-bg', 'ui', 'focus ring on the page'],
  ['--c-focus', '--c-surface', 'ui', 'focus ring on cards'],
  ['--c-focus', '--c-surface-2', 'ui', 'focus ring on secondary surfaces'],
  ['--c-primary', '--c-surface-2', 'ui', 'progress marker on the ruler'],
  ['--c-text-muted', '--c-surface', 'ui', 'input borders (worlds skin)'],
];

export function parseHex(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`not a hex colour: ${hex}`);
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(parseHex(a)), luminance(parseHex(b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Custom properties declared in the first CSS block whose selector equals `selector` (whitespace-insensitive). */
export function tokensOf(css: string, selector: string): Record<string, string> {
  const norm = (s: string) => s.replace(/\s+/g, '').replace(/"/g, "'");
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (const m of clean.matchAll(re)) {
    if (norm(m[1]!) !== norm(selector)) continue;
    const out: Record<string, string> = {};
    for (const d of m[2]!.matchAll(/(--[\w-]+)\s*:\s*((?:url\([^)]*\)|[^;])+);?/g)) out[d[1]!] = d[2]!.trim();
    return out;
  }
  return {};
}

export interface PairResult {
  fg: string;
  bg: string;
  kind: Kind;
  use: string;
  fgHex: string;
  bgHex: string;
  ratio: number;
  min: number;
  pass: boolean;
}

export function checkPairs(tokens: Record<string, string>, level: 'AA' | 'AAA'): PairResult[] {
  return PAIRS.map(([fg, bg, kind, use]) => {
    const fgHex = tokens[fg]!;
    const bgHex = tokens[bg]!;
    const ratio = contrast(fgHex, bgHex);
    const min = kind === 'ui' ? 3 : level === 'AAA' ? 7 : 4.5;
    return { fg, bg, kind, use, fgHex, bgHex, ratio, min, pass: ratio >= min };
  });
}
