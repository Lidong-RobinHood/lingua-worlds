// UI catalogs (UI_SPEC §3.1 step 2: en / de / zh at launch). Language codes live here, not in features.
// English is the reference and the fallback and ships in the start-up bundle; the others load on demand (UI_SPEC §10).
import { pickAppLanguage } from '@lw/core';
import { en, type MessageKey } from './en';
import type { AiKey } from './ai';
import type { ReaderKey } from './reader';
import type { JourneyKey } from './journey';
import type { LibraryKey } from './library';
import type { ModelsKey } from './models';
import type { RewardsKey } from './rewards';
import type { ReviseKey } from './revise';
import type { ShelfKey } from './shelf';
import type { SpeechKey } from './speech';
import type { TutorKey } from './tutor';

/** ADR-0056: the Journey shell's own strings, loaded with it (not part of the start-up catalog). */
export async function loadJourneyCatalog(lang: string): Promise<Record<JourneyKey, string>> {
  if (lang === 'de') return (await import('./journey.de')).journeyDe;
  if (lang === 'zh') return (await import('./journey.zh')).journeyZh;
  return (await import('./journey')).journeyEn;
}

export type { MessageKey };
export type Catalog = Record<MessageKey, string>;
export const UI_LANGS = ['en', 'de', 'zh'];
export const FALLBACK_UI_LANG = 'en';
export const FALLBACK_CATALOG: Catalog = en;

/** The catalog of a UI language (English for unknown codes). */
export async function loadCatalog(lang: string): Promise<Catalog> {
  if (lang === 'de') return (await import('./de')).de;
  if (lang === 'zh') return (await import('./zh')).zh;
  return en;
}

/** ADR-0059 default app language: the first device language that has a catalog, else English. */
export function pickUiLang(device: string[]): string {
  return pickAppLanguage(device, UI_LANGS, FALLBACK_UI_LANG);
}

/** UI_SPEC §3.17a: the Library's own strings, loaded with the Library screen (not part of the start-up catalog). */
export async function loadLibraryCatalog(lang: string): Promise<Record<LibraryKey, string>> {
  if (lang === 'de') return (await import('./library.de')).libraryDe;
  if (lang === 'zh') return (await import('./library.zh')).libraryZh;
  return (await import('./library')).libraryEn;
}

/** ADR-0055: the speaking control's own strings, loaded with it (not part of the start-up catalog). */
export async function loadSpeechCatalog(lang: string): Promise<Record<SpeechKey, string>> {
  if (lang === 'de') return (await import('./speech.de')).speechDe;
  if (lang === 'zh') return (await import('./speech.zh')).speechZh;
  return (await import('./speech')).speechEn;
}

/** ADR-0093: the built-in partner's strings, loaded with its screens. */
export async function loadTutorCatalog(lang: string): Promise<Record<TutorKey, string>> {
  if (lang === 'de') return (await import('./tutor.de')).tutorDe;
  if (lang === 'zh') return (await import('./tutor.zh')).tutorZh;
  return (await import('./tutor')).tutorEn;
}

/** ADR-0103: the Reader, word sheet, dictation and word-inbox strings, loaded with those screens. */
export async function loadReaderCatalog(lang: string): Promise<Record<ReaderKey, string>> {
  if (lang === 'de') return (await import('./reader.de')).readerDe;
  if (lang === 'zh') return (await import('./reader.zh')).readerZh;
  return (await import('./reader')).readerEn;
}

/** ADR-0103: the AI screens' strings (Settings → AI, consent, writing coach, conversation), loaded with them. */
export async function loadAiCatalog(lang: string): Promise<Record<AiKey, string>> {
  if (lang === 'de') return (await import('./ai.de')).aiDe;
  if (lang === 'zh') return (await import('./ai.zh')).aiZh;
  return (await import('./ai')).aiEn;
}

/** ADR-0095: the downloadable-model list's strings, loaded with that list (not part of the start-up catalog). */
export async function loadModelsCatalog(lang: string): Promise<Record<ModelsKey, string>> {
  if (lang === 'de') return (await import('./models.de')).modelsDe;
  if (lang === 'zh') return (await import('./models.zh')).modelsZh;
  return (await import('./models')).modelsEn;
}

/** ADR-0101: the Practice and Library tabs' own strings, loaded with the tab. */
export async function loadShelfCatalog(lang: string): Promise<Record<ShelfKey, string>> {
  if (lang === 'de') return (await import('./shelf.de')).shelfDe;
  if (lang === 'zh') return (await import('./shelf.zh')).shelfZh;
  return (await import('./shelf')).shelfEn;
}

/** ADR-0081: the milestone and weekly-goal strings, loaded with the reward cards, Me and Settings. */
export async function loadRewardsCatalog(lang: string): Promise<Record<RewardsKey, string>> {
  if (lang === 'de') return (await import('./rewards.de')).rewardsDe;
  if (lang === 'zh') return (await import('./rewards.zh')).rewardsZh;
  return (await import('./rewards')).rewardsEn;
}

/** ADR-0096: the Revise round's own strings, loaded with it and with the Practice entry. */
export async function loadReviseCatalog(lang: string): Promise<Record<ReviseKey, string>> {
  if (lang === 'de') return (await import('./revise.de')).reviseDe;
  if (lang === 'zh') return (await import('./revise.zh')).reviseZh;
  return (await import('./revise')).reviseEn;
}

/**
 * Learner check S2-2: every catalog part of a UI language (the main catalog and the lazily loaded journey, Library,
 * speaking and reward strings), so a switch applies everywhere at once instead of half now and half after a reload.
 * A part that cannot load (offline chunk) is skipped: its screen keeps English until it loads.
 */
export async function loadAllCatalogParts(lang: string): Promise<Catalog> {
  const [main] = await Promise.all([loadCatalog(lang), loadJourneyCatalog(lang).catch(() => undefined), loadLibraryCatalog(lang).catch(() => undefined), loadSpeechCatalog(lang).catch(() => undefined), loadRewardsCatalog(lang).catch(() => undefined), loadTutorCatalog(lang).catch(() => undefined), loadReviseCatalog(lang).catch(() => undefined), loadShelfCatalog(lang).catch(() => undefined), loadModelsCatalog(lang).catch(() => undefined), loadAiCatalog(lang).catch(() => undefined), loadReaderCatalog(lang).catch(() => undefined)]);
  return main;
}
