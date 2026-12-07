// ADR-0056: what the Journey shell hands to its screens — the current pack's journey data (rail, guide, places) and
// the shell's own strings. `journey` is undefined while it loads and for a pack that declares none (the screens then
// fall back to the classic ones).
import { createContext, useContext } from 'react';
import type { PackJourney } from '@lw/core';
import type { JourneyKey } from '../../i18n/journey';

export type TJ = (key: JourneyKey, vars?: Record<string, string | number>) => string;

export interface JourneyCtx {
  /** The language the data belongs to. */
  lang?: string;
  journey?: PackJourney;
  /** False until the pack's answer (data or none) and the strings are there. */
  ready: boolean;
  tj: TJ;
}

export const JourneyContext = createContext<JourneyCtx>({ ready: false, tj: (k) => k });
export const useJourney = (): JourneyCtx => useContext(JourneyContext);

export function makeTJ(catalog: Record<string, string> | undefined): TJ {
  return (key, vars) => {
    const s = catalog?.[key] ?? '';
    return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
  };
}

/** A date in the reader's language. */
export function dateLabel(ts: number, uiLang: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
  try {
    return new Intl.DateTimeFormat(uiLang, opts).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 10);
  }
}
