// Device UI languages (onboarding default) and the device region for the culture calendar (ADR-0010, M6).
export function deviceUiLanguages(): string[] {
  try {
    return [...(navigator.languages ?? [navigator.language])].filter(Boolean);
  } catch {
    return [];
  }
}

/** Small per-device preferences read before first paint (UI_SPEC §4.1), stored under the app prefix. */
export const localPrefs = {
  get(key: string): string | null {
    try {
      return localStorage.getItem('lingua-worlds:' + key);
    } catch {
      return null;
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem('lingua-worlds:' + key);
    } catch {
      /* storage blocked: nothing was stored */
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem('lingua-worlds:' + key, value);
    } catch {
      /* storage blocked: preference is session-only */
    }
  },
};

/** Region subtag of the first device locale that has one (e.g. "es-ES" → "ES"); undefined when none (no filter). */
export function deviceRegion(): string | undefined {
  try {
    for (const l of [...(navigator.languages ?? [navigator.language])].filter(Boolean)) {
      const r = new Intl.Locale(l).region;
      if (r) return r.toUpperCase();
    }
  } catch {
    /* no locale data */
  }
  return undefined;
}
