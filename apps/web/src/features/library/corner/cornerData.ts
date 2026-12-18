// ADR-0058 (Proposed) Library corner data: the pack's `corner` capability, loaded on demand and cached per language
// for the app's lifetime (a failed load is not remembered, so "Try again" loads afresh). Shared by the corner screens
// and the CornerKiosk, so neither pulls the other's code. No network: pack data comes from the app's own build.
import type { PackCorner } from '@lw/core';
import type { PackEntry } from '../../../state/services';

const cache = new Map<string, Promise<PackCorner>>();

export function loadCorner(entry: PackEntry | undefined): Promise<PackCorner> | undefined {
  const cap = entry?.pack.corner;
  if (!entry || !cap) return undefined;
  const lang = entry.pack.manifest.lang;
  let p = cache.get(lang);
  if (!p) {
    p = cap.load().catch((e: unknown) => {
      cache.delete(lang);
      throw e;
    });
    cache.set(lang, p);
  }
  return p;
}

/** `#/library/<lang>/corner…` paths. */
export const cornerPath = {
  home: (lang: string, q = '') => `/library/${encodeURIComponent(lang)}/corner${q}`,
  article: (lang: string, id: string) => `/library/${encodeURIComponent(lang)}/corner/article/${encodeURIComponent(id)}`,
  own: (lang: string, id: string) => `/library/${encodeURIComponent(lang)}/corner/own/${encodeURIComponent(id)}`,
};

/** The learner's level index in the pack's levels from their self-rated level label, if it is one of them. */
export function learnerLevelIndex(levels: readonly { label: string }[], selfRated: string | undefined): number | undefined {
  if (!selfRated) return undefined;
  const i = levels.findIndex((l) => l.label === selfRated);
  return i < 0 ? undefined : i;
}
