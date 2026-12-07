// ADR-0058: ONE help language ("App language"). The profile's `uiLang` is the single source of truth for everything
// that is not the target language: UI chrome, task instructions, translations and glosses, hints, explanations,
// memory hooks and culture notes. There is no second, separate gloss-language setting any more.
import type { ProfileRow } from '../model/rows';

/** The app language of a device: its first language that has a UI catalog, else `fallback`. */
export function pickAppLanguage(device: readonly string[], supported: readonly string[], fallback: string): string {
  for (const d of device) {
    const base = (d.split('-')[0] ?? '').toLowerCase();
    if (supported.includes(base)) return base;
  }
  return fallback;
}

/**
 * The languages help text is looked up in, in order: the app language only. Callers keep their existing fallback
 * (first available text) for data that has no text in the app language, and label it where it matters.
 */
export function helpLangs(profile: Pick<ProfileRow, 'uiLang'> | undefined): string[] {
  return profile?.uiLang ? [profile.uiLang] : [];
}

/**
 * Migration of profiles written before ADR-0058 (core DB v2, backup import): the profile used to keep the UI
 * language and an ordered list of gloss languages apart. The first gloss language becomes the app language (the
 * owner's decision: what the learner read meanings in stays), and the old list is dropped. Idempotent.
 */
export function migrateAppLanguage<T extends { uiLang?: string; supportLangs?: string[] }>(row: T): T {
  const { supportLangs, ...rest } = row;
  if (supportLangs === undefined) return row;
  const first = supportLangs.find((l) => typeof l === 'string' && l.length > 0);
  return { ...rest, ...(first ? { uiLang: first } : {}) } as T;
}
