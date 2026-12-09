// ADR-0056: a pack's journey colours (and its UI_SPEC §6 reading type) as custom properties for the root (set by the appearance adapter). Day values
// are `--jd-*` / `--sd-*`, night values `--jn-*` / `--sn-*`; journey.css maps them onto the UI_SPEC §4.2 tokens by
// `data-mode`, so dark mode keeps following the phone without any script. Pure: no DOM, no language data.
import { JOURNEY_SCENE_COLOURS, JOURNEY_UI_COLOURS } from '@lw/core';
import type { PackJourney } from '@lw/core';

export const kebab = (s: string): string => s.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`);

export function journeyVars(j: Pick<PackJourney, 'palettes' | 'scenePalettes' | 'reading'>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of JOURNEY_UI_COLOURS) {
    out[`--jd-${kebab(k)}`] = j.palettes.day[k];
    out[`--jn-${kebab(k)}`] = j.palettes.night[k];
  }
  for (const k of JOURNEY_SCENE_COLOURS) {
    out[`--sd-${kebab(k)}`] = j.scenePalettes.day[k];
    out[`--sn-${kebab(k)}`] = j.scenePalettes.night[k];
  }
  // UI_SPEC §6: the pack's reading type (the same in day and night)
  if (j.reading) {
    out['--font-text'] = j.reading.font;
    out['--lh-text'] = String(j.reading.lineHeight);
    out['--fs-reading'] = j.reading.size;
  }
  return out;
}

/** The first gloss the reader can use: the UI language, then the learner's support languages, then any. */
export function glossOf(t: { text: string; gloss: Record<string, string> }, langs: readonly string[]): string {
  for (const l of langs) if (t.gloss[l]) return t.gloss[l];
  return Object.values(t.gloss)[0] ?? t.text;
}
