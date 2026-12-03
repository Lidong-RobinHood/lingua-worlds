// Device UI languages (onboarding default). Region/hemisphere arrive with the calendar (M6).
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
  set(key: string, value: string): void {
    try {
      localStorage.setItem('lingua-worlds:' + key, value);
    } catch {
      /* storage blocked: preference is session-only */
    }
  },
};
