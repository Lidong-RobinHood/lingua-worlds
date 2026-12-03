// UI catalogs (UI_SPEC §3.1 step 2: en / de / zh at launch). Language codes live here, not in features.
import { de } from './de';
import { en, type MessageKey } from './en';
import { zh } from './zh';

export type { MessageKey };
export const CATALOGS: Record<string, Record<MessageKey, string>> = { en, de, zh };
export const UI_LANGS = Object.keys(CATALOGS);
export const FALLBACK_UI_LANG = 'en';

/** First device language that has a catalog. */
export function pickUiLang(device: string[]): string {
  for (const d of device) {
    const base = d.split('-')[0]!.toLowerCase();
    if (CATALOGS[base]) return base;
  }
  return FALLBACK_UI_LANG;
}
