import { makeChecker, loadSharedSafety } from '@lw/core';
import type { LanguagePack, PackLibrary, PackCalendar, PackFun, PackJourney, PackJourneyPlot, PlaceFood, ScriptCourse } from '@lw/core';
import type { PackGlossary, PackHook, PackTaskCues, PackPdText, PackScript, PackThemes, PreToken, PackCorner, PackQuiz, PackListen, PackDialogues, PackChat, PackPortrait, SafetyModelData } from '@lw/core';
import funData from '../content/fun/fun.json';
import { normalise, typography } from './capabilities/text';
import { manifest } from './manifest';
import { world } from './world';
import { alwaysKnown } from './capabilities/lookup';
import { readingAids } from './capabilities/reading';

export { manifest, world };
export const pack: LanguagePack = {
  manifest,
  // M3: §3.1 closed class (coverage)
  text: { typography, normalise, alwaysKnown },
  // LANGUAGE_PACK_SPEC §3.9 (handwriting is M3)
  input: { ime: true, handwriting: 'none', inputAttrs: { lang: manifest.bcp47, autocapitalize: 'off', autocorrect: 'off', spellcheck: false } },
  // LANGUAGE_PACK_SPEC §3.16 world: progress metaphor, collectibles and quest templates (AI-drafted, unreviewed)
  fun: funData as PackFun,
  // LANGUAGE_PACK_SPEC §3.15 seasonal calendar: fixed, nth-weekday and Easter-based rules only (AI-drafted, unreviewed)
  calendar: { load: async () => (await import('../content/culture/calendar.json')).default as PackCalendar },
  // ADR-0056 Journey shell: rail, colours, guide and places (LANGUAGE_PACK_SPEC §3.17d), loaded on demand
  journey: { load: async () => (await import('../content/journey/journey.json')).default as PackJourney },
  // ADR-0062 the story red thread: the guide's letter, one chapter per stop of the trip (LANGUAGE_PACK_SPEC §3.17d), on demand
  plot: { load: async () => (await import('../content/journey/plot.json')).default as PackJourneyPlot },
  food: { load: async () => (await import('../content/journey/food.json')).default as PlaceFood[] },
  // ADR-0077: the kana course, offered below N4 (d0 35) and always reachable from the Library
  scriptCourse: { offerBelow: 35, load: async () => (await import('../content/script/course.json')).default as ScriptCourse },
  // M3: §3.16 world (UI_SPEC §4)
  world,
  check: makeChecker(normalise, { partial: 'minor', tag: 'OR' }),
  // §3.7 furigana from the build-time token readings; §3.2 word-sheet details (ADR-0052 Proposed)
  readingAids,
  details: { load: async () => (await import('./capabilities/details')).details },
  // per-character notes for the word sheet: readings and example words from our own tokens, plus KANJIDIC2 meanings,
  // readings, strokes and levels (CC BY-SA 4.0, content/lookup/PROVENANCE.md); Hepburn romaji for the sheet, on demand
  script: { load: async () => (await import('../content/lookup/script.json')).default as PackScript },
  romanisation: { name: 'romaji', bcp47: 'ja-Latn', load: async () => (await import('./capabilities/romaji')).romaji },
  // UI_SPEC §3.17a Library (ADR-0049 Proposed): trimmed curriculum reference, loaded only when the Library opens
  library: {
    load: async () => {
      const [meta, grammar, words, domains] = await Promise.all([import('../content/library/meta.json'), import('../content/library/grammar.json'), import('../content/library/words.json'), import('../content/library/domains.json')]);
      return { ...(meta.default as Omit<PackLibrary, 'grammar' | 'words'>), domainGloss: (domains.default as { gloss: PackLibrary['domainGloss'] }).gloss, domainRank: (domains.default as { rank: PackLibrary['domainRank'] }).rank, grammar: grammar.default as PackLibrary['grammar'], words: words.default as PackLibrary['words'] };
    },
    // ADR-0062 §5 (level + visits): only the level bands, for "opens at <level>" on the trip
    levels: async () => ((await import('../content/library/meta.json')).default as Omit<PackLibrary, 'grammar' | 'words'>).levels,
  },
  // §3 pdTexts (CONTENT_PIPELINE §6.2, ADR-0050 Proposed): own-words graded retellings of public-domain works, on demand
  // (Japanese is written without spaces between sentences; provenance in content/pd/PROVENANCE.md)
  pdTexts: { sentenceSeparator: '', load: async () => (await import('../content/pd/retellings.json')).default as PackPdText[] },
  // ADR-0051 (Proposed): reader tap-lookup glossary (curriculum lexicon, JMdict senses (CC BY-SA 4.0), AI-drafted glosses where JMdict has none), on demand
  glossary: { load: async () => (await import('../content/lookup/glossary.json')).default as PackGlossary },
  // §3.17c memory hooks, session themes and media-corner tips (ADR-0053 Proposed): AI-drafted, own words, on demand
  hooks: { load: async () => (await import('../content/hooks/hooks.json')).default as PackHook[] },
  // ADR-0059 task cues: pattern + plain meaning per grammar unit in en/de/zh (AI-drafted, unreviewed), on demand
  cues: { load: async () => (await import('../content/seed/cues.json')).default as PackTaskCues },
  themes: { load: async () => (await import('../content/hooks/themes.json')).default as PackThemes },
  // ADR-0058 (Proposed) Library corner (LANGUAGE_PACK_SPEC §3.17e): own-words timeless easy articles and curated media cards with one link each, on demand
  // ADR-0061 grammar quiz (LANGUAGE_PACK_SPEC §3.17g): 30 original items, 6 per type, AI-drafted, on demand
  quiz: { load: async () => (await import('../content/quiz/quiz.json')).default as PackQuiz },
  // ADR-0072: listening exercises (pick the meaning of a heard sentence, answer a question about a heard scene)
  listen: { load: async () => (await import('../content/listen/listen.json')).default as PackListen },
  // ADR-0093 (LANGUAGE_PACK_SPEC §3.18): authored branching dialogues for the built-in partner, on demand with the pack download
  dialogues: { load: async () => (await import('../content/dialogue/dialogues.json')).default as PackDialogues },
  // ADR-0098 (LANGUAGE_PACK_SPEC §3.20): built-in free chat data, on demand
  chat: { load: async () => ({ ...((await import('../content/chat/chat.json')).default as unknown as PackChat), safetyModel: (await import('../content/chat/safety.json')).default as unknown as SafetyModelData, shared: await loadSharedSafety() }) },
  // ADR-0104: the guide's call portrait (names and face boxes of the hosted pictures under portraits/<lang>/), on demand
  portrait: { load: async () => (await import('../portrait/portrait.json')).default as unknown as PackPortrait },
  corner: { sentenceSeparator: '', load: async () => (await import('../content/corner/corner.json')).default as PackCorner },
  // LANGUAGE_PACK_SPEC §3.1: build-time tokens of the reader texts (fugashi + UniDic: word, lemma, reading), on demand
  tokens: { load: async () => (await import('../content/lookup/tokens.json')).default as unknown as Record<string, PreToken[]> },
};

/** Seed content loaders (bundled with the app in M1; BundledPackStore). */
export const seedFiles: Record<string, () => Promise<unknown>> = {
  'seed/units.json': () => import('../content/seed/units.json'),
  'seed/contexts.json': () => import('../content/seed/contexts.json'),
  // ADR-0063: accepted answers beside the gap text and the unit gloss (content:accept; AI-drafted parts unreviewed)
  'seed/accept.json': () => import('../content/seed/accept.json'),
  'floor/scenes.json': () => import('../content/floor/scenes.json'),
  'floor/natural.json': () => import('../content/floor/natural.json'),
  'floor/culture.json': () => import('../content/floor/culture.json'),
};

/** Bump whenever the bundled seed content changes (the app then reloads c_* on the device). */
export const contentVersion = 'seed-2026-12-03.3-audio+accept-2';
