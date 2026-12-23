// LANGUAGE_PACK_SPEC §3: the language-pack port (M1 subset). Later milestones add morphology, reading aids, …
import type { PackVariety, PackVarietyNotes } from '../model/variety';
import type { PackQuiz } from '../quiz/Quiz';
import type { PackListen } from '../model/listen';
import type { FacetCode, RegisterValue } from '../model/enums';
import type { WorldDefinition } from './world';
import type { PackLibrary } from '../library/Library';
import type { PackHook, PackThemes } from '../memory/MemoryHooks';
import type { PackTaskCues } from '../session/TaskCues';
import type { PackJourney, PackJourneyPlot, PlaceFood } from '../journey/types';
import type { ScriptCourse } from '../script/ScriptCourse';
import type { PackCorner } from '../corner/types';

/** LANGUAGE_PACK_SPEC §3 MemoryAids.mnemonicPool entry. */
export interface PoolHook {
  unitId: string;
  type: 'keyword' | 'component' | 'chant' | 'image';
  text: Record<string, string>;
  status: 'suggested';
}

export type CheckMode = 'strict' | 'lenient';
export type Partial3 = null | 'register' | 'accent' | 'minor';

export interface NormaliseResult {
  /** Comparison key in strict mode. */
  strict: string;
  /** Comparison key with accents/variants folded (lenient mode). */
  folded: string;
}

export interface Expected {
  forms: string[];
  unitId: string;
  facet: FacetCode;
  register?: RegisterValue;
  allowKana?: boolean;
}
export interface CheckResult {
  correct: boolean;
  partial: Partial3;
  acceptedAs?: string;
  errorTags: string[];
}
export interface AnswerChecker {
  check(answer: string, expected: Expected, opts: { mode: CheckMode }): CheckResult;
}

/** LANGUAGE_PACK_SPEC §3.1 tap target: [start, end) offsets into the text. */
export interface WordSegment {
  text: string;
  start: number;
  end: number;
  /** Dictionary form from the pack's build-time tokens (ADR-0051), when it differs from `text`. */
  lemma?: string;
  /** Reading of the lemma from the build-time tokens (e.g. kana), never from an LLM (§3.1). */
  reading?: string;
  /** ADR-0052: reading of the word as written, when it differs from `reading` (inflected words); for reading aids. */
  surfaceReading?: string;
  /** ADR-0052: the pack's own description of an inflected word's pieces (opaque to core; `details.describe` reads it). */
  parts?: string;
}

/**
 * LANGUAGE_PACK_SPEC §3.1 build-time tokens of one of the pack's own texts (ADR-0051): tap words in text order as
 * `[surface, lemma ("" or absent = surface), reading?, surfaceReading?, parts?]` (ADR-0052: the last two feed reading
 * aids and the word sheet; `parts` is pack-defined); punctuation is left out. Keyed by text or sentence id.
 */
export type PreToken = [string, string?, string?, string?, string?];

/** One entry of the pack glossary (ADR-0051): headword, optional reading, glosses per support language. */
export interface PackGlossaryEntry {
  h: string;
  r?: string;
  g: Record<string, string>;
  /**
   * Where `g` comes from — `curriculum`: the pack's curriculum lexicon; `drafted`: glossed for the pack's reader texts
   * (AI-drafted); `dictionary`: no own gloss, only the licensed dictionary senses in `s`.
   */
  src: 'curriculum' | 'drafted' | 'dictionary';
  /** ADR-0052: part-of-speech code (pack-defined; the pack's `details` turns it into a label). */
  p?: string;
  /** ADR-0052: curriculum difficulty on the shared scale (the sheet names the pack level it falls in). */
  d?: number;
  /** ADR-0052: level label of the easiest graded text the word occurs in (drafted entries). */
  l?: string;
  /** ADR-0052: example sentences, as indexes into `PackGlossary.ex`. */
  e?: number[];
  /**
   * ADR-0052 addendum 2: senses from the licensed dictionary named in `PackGlossary.credit`, per support language:
   * `[glosses, part-of-speech codes (space-separated, pack-defined)?]`. Languages listed here replace `g`.
   */
  s?: Record<string, ([string] | [string, string])[]>;
  /** The dictionary marks the word as common (priority lists). */
  c?: 1;
}
/** Pack glossary for tap-lookup after the learner's units (ADR-0051): entries + surface form → entry indexes. */
export interface PackGlossary {
  entries: PackGlossaryEntry[];
  forms: Record<string, number[]>;
  /** ADR-0052: ids of the pack's own sentences used as examples (retelling sentences, shown contexts). */
  ex?: string[];
  /** ADR-0052 addendum 2: credit line of the licensed dictionary behind the entries' `s` senses (shown with them). */
  credit?: string;
}

/** LANGUAGE_PACK_SPEC §3.7 inline reading aid on a display text (ruby, IPA, liaison mark …). */
export interface ReadingAnnotation {
  start: number;
  end: number;
  /** Text shown above/next to the span (e.g. furigana, IPA). */
  ruby: string;
}
/**
 * LANGUAGE_PACK_SPEC §3.7 reading aids (ADR-0052). A pack declares only modes it has data for. `annotate` returns the
 * ruby spans inside one tap word (offsets into `seg.text`) from the word's build-time reading, or undefined when it
 * has none — the word is then shown plain (never invented aids).
 */
export interface ReadingAids {
  /** Mode ids; core knows `always`, `auto-known` (hide for known words) and `never`; labels are UI keys `reader.aidMode.<id>`. */
  modes: string[];
  defaultMode: string;
  /**
   * Owner decision 10 Dec 2026 (ADR-0073): a level-dependent default. Learners whose reading level estimate (0–100,
   * the displayed reading position) is below `below` — or who have no estimate yet — start with `mode`; everyone else
   * with `defaultMode`. A mode the learner picked always wins.
   */
  levelDefault?: { below: number; mode: string };
  annotate(seg: Pick<WordSegment, 'text' | 'lemma' | 'reading' | 'surfaceReading'>): ReadingAnnotation[] | undefined;
}

/** ADR-0052: what the word sheet asks the pack about one tapped word (LANGUAGE_PACK_SPEC §3.2). */
export interface WordDetailQuery {
  surface: string;
  /** Dictionary form the lookup found (entry headword), or the surface. */
  headword: string;
  reading?: string;
  /** Part-of-speech code of the entry (glossary `p`, unit record `pos`). */
  pos?: string;
  /** `WordSegment.parts` of the tapped word. */
  parts?: string;
}
/** One piece of an inflected word with a plain-words note per support language. */
export interface WordPartNote {
  text: string;
  /** Dictionary form of the piece, when it differs. */
  base?: string;
  note: Record<string, string>;
}
export interface WordDetails {
  /** Part-of-speech label per support language. */
  pos?: Record<string, string>;
  /** Short fact lines per support language (gender + article, plural, tense and person …). */
  facts?: Record<string, string>[];
  /** Inflection breakdown: the surface as pieces (stem + endings, verb + clitics …). */
  parts?: WordPartNote[];
  /** Characters of the headword worth a breakdown (the pack's `script` data is then looked up for them). */
  chars?: string[];
}
/** ADR-0052 pack capability: language facts for the word sheet. Pure; never invents a form or a gloss. */
export interface WordDetailProvider {
  describe(q: WordDetailQuery): WordDetails;
  /** ADR-0052 addendum 2: plain-words lines about one character's dictionary data (`rd`, `lv`), per support language. */
  charFacts?(c: PackCharInfo): Record<string, string>[];
}
/** ADR-0052 `scriptAids` subset: notes on one character (meaning AI-drafted and labelled; readings and example words
 * derived from the pack's own build-time tokens; addendum 2: `m`, `rd`, `n`, `lv` from a licensed character dictionary). */
export interface PackCharInfo {
  g?: Record<string, string>;
  /** Readings seen in the pack's texts (most frequent first). */
  r?: string[];
  /** Example words from the pack's texts, as `word reading`. */
  w?: string[];
  /** Meanings per support language from the character dictionary named in `PackScript.credit`. */
  m?: Record<string, string>;
  /** Dictionary readings by kind (pack-defined kinds; the pack's `details.charFacts` labels them). */
  rd?: Record<string, string[]>;
  /** Stroke count. */
  n?: number;
  /** Pack-defined level marks (school grade, exam level …), labelled by `details.charFacts`. */
  lv?: Record<string, number>;
}
/** ADR-0052 addendum 2: the pack's character notes plus the credit line of the dictionary behind `m`/`rd`/`n`/`lv`. */
export interface PackScript {
  credit?: string;
  chars: Record<string, PackCharInfo>;
}
/**
 * ADR-0052 addendum 2 / LANGUAGE_PACK_SPEC §3.7: a romanisation of the pack's readings (e.g. Hepburn for kana), shown
 * only in the word sheet when the learner turns it on. `pos` is the pack's part-of-speech code of the word, so a pack
 * can spell particles as they sound. Undefined when the reading cannot be romanised with certainty.
 */
export interface Romaniser {
  romanise(reading: string, hint?: { pos?: string }): string | undefined;
}

/** A licensed dictionary entry (PRIVACY_AND_LICENSES §5; JMdict / Wiktextract subsets in M3 when fetched). */
export interface DictionaryEntry {
  headword: string;
  reading?: string;
  /** Senses per support language. */
  senses: Record<string, string[]>;
}
/** Optional pack dictionary: only shipped when its licence is clear and the ledger row exists. */
export interface Dictionary {
  /** Ledger id of the data set (licence-ledger.csv). */
  ledgerId: string;
  /** Credit line shown under each entry. */
  credit: string;
  lookup(lemma: string): DictionaryEntry[];
}

export interface Typography {
  /** Display only; never applied to stored data (LANGUAGE_PACK_SPEC §3.6). */
  display(text: string): string;
}

import type { FrontierParams } from '../engine/LearnerModel';
import type { CalendarEvent, CalendarTables } from '../culture/CalendarEngine';
import type { CollectibleCategory } from '../fun/Collectibles';

export interface PackManifestLite {
  id: string;
  lang: string;
  bcp47: string;
  displayName: Record<string, string>;
  tier: 'full' | 'pilot';
  supportLanguages: string[];
  lexemeEntry: 'read' | 'listen';
  releaseSlices: { id: string; milestone: string }[];
  /** LANGUAGE_PACK_SPEC §9.4: honest coverage claim shown in pack settings (optional until every pack states it). */
  contentCeiling?: { label: string; d: number; note: string };
  /**
   * Self-rated level choices (LANGUAGE_PACK_SPEC §3.18 ExamMapping subset): label, official CEFR range and the seed
   * `d0` on the shared continuity scale (ALGORITHMS §6.5 table).
   */
  levels: { label: string; cefrApprox: string; d0: number }[];
  /** The levels' framework tests reception only (e.g. JLPT): productive seeds −10 (§6.5). */
  levelsReceptionOnly: boolean;
  /** Curriculum manifest `frontier` + `skillOffsets` (+ overrides), ALGORITHMS §6. */
  frontier: FrontierParams;
  /** Pack copy shown by generic screens (UI_SPEC §3.3, §11). */
  copy: { almost: string };
  /** The language a grammar unit's `form` is written in when the curriculum gives a name, not a target-language
   * pattern (same as the Library's `formLang`); generic screens then show the short title in the app language
   * (learner check round 6 N4). Absent: `form` is target-language text. */
  grammarFormLang?: string;
  /** LANGUAGE_PACK_SPEC §2 world summary: the pack's world (data-world = id) and its mascot (M3). */
  world?: { id: string; mascots: string[]; defaultMascot: string };
  /** ADR-0078: regional varieties taught in this one course (absent: one standard). */
  varieties?: PackVariety[];
  /** ADR-0078: the variety of items that name none and belong to no place. */
  defaultVariety?: string;
  /** ADR-0088 addendum (owner 18 Dec 2026): unit ids a true beginner meets first on the on-ramp, in this order —
   * greetings, courtesy, yes/no. Units missing from the installed content are skipped. */
  firstUnits?: readonly string[];
}

/** LANGUAGE_PACK_SPEC §3.9 input method. */
export interface InputMethod {
  /** Inputs must ignore Enter while composing (IME languages). */
  ime: boolean;
  /** Characters offered under typed answers (tap inserts at the cursor). */
  accentBar?: string[];
  handwriting: 'none' | 'optional';
  inputAttrs: { lang: string; autocapitalize: 'off'; autocorrect: 'off'; spellcheck: false };
}

import type { CoreErrorGroup, FewShot, Persona, RegisterLevel } from '../prompts/shared';
import type { SpeechData } from '../ai/SpeechGrading';
import type { PackDialogues } from '../tutor/types';
import type { PackChat } from '../tutor/chatTypes';

/** §3.14 writing task card (UI_SPEC §3.7): situation + register target; `modelAnswer` feeds the offline path. */
export interface WritingTaskDef {
  id: string;
  /** Task prompt in the target language. */
  prompt: string;
  /** Situation line (target language), also sent to the writing prompt. */
  situation: string;
  register: RegisterLevel;
  targetUnitIds: string[];
  modelAnswer: string;
  /** Short help per support language (optional). */
  help?: Record<string, string>;
}
/** §3.14 / PROMPTS §3 scenario card ("cartes du jour"): persona + situation + goal. */
export interface ScenarioDef {
  id: string;
  personaId: string;
  /** Card title in the target language. */
  title: string;
  situation: string;
  goal: string;
  targetUnitIds: string[];
  help?: Record<string, string>;
}
/** LANGUAGE_PACK_SPEC §3.14 AI profile (persona records inline instead of `personaIds`). */
export interface AiProfile {
  tutorNotes: Record<string, string>;
  registerDefault: string;
  forbiddenProduction: string[];
  varietyRule: string;
  personas: Persona[];
  scenarios: ScenarioDef[];
  writingTasks: WritingTaskDef[];
  correctionExamples: FewShot[];
}
/** LANGUAGE_PACK_SPEC §3.12 error taxonomy: every pack tag maps to a core group. */
export interface ErrorTaxonomy {
  tags: Record<string, { group: CoreErrorGroup; label: Record<string, string> }>;
}

export interface LanguagePack {
  manifest: PackManifestLite;
  /** §3.9 (optional until every pack declares it). */
  input?: InputMethod;
  text: {
    typography: Typography;
    normalise(input: string): NormaliseResult;
    /** §3.1 tap targets for any text; default: core `tapSegments` (words with spaces, else characters). */
    segmentWords?(text: string): WordSegment[];
    /** §3.2 deinflection (basic): lemma candidates for a surface form; only candidates the pack knows are used. */
    lemmaCandidates?(surface: string): string[];
    /** §3.1 / ALGORITHMS §7: closed-class words that always count as known (lower-case surface). */
    alwaysKnown?(surface: string): boolean;
  };
  check: AnswerChecker;
  /** LANGUAGE_PACK_SPEC §3 MemoryAids (subset): the pack's hook pool for the §14 rescue sheet. */
  aids?: { mnemonicPool: PoolHook[] };
  /** §3.14 (M5; optional until every pack declares it). */
  ai?: AiProfile;
  /** §3.12 (M5; optional until every pack declares it). */
  errors?: ErrorTaxonomy;
  /** §3.4 transcript-sensitive list for STT grading (empty until the owner checked it). */
  speech?: SpeechData & { note: string };
  /** §3.7 reading aids (furigana modes, IPA, liaison) — declared only with real data. */
  readingAids?: ReadingAids;
  /** Licensed dictionary for tap-lookup after the pack's own unit glosses (M3; optional). */
  dictionary?: Dictionary;
  /** LANGUAGE_PACK_SPEC §3.15 culture data: the seasonal calendar (M6), loaded on demand (UI_SPEC §10 start-up budget). */
  calendar?: { load(): Promise<PackCalendar> };
  /** LANGUAGE_PACK_SPEC §3.16 world: progress metaphor with collectibles, and the quest templates (ALGORITHMS §22). */
  fun?: PackFun;
  /** §3.16 world: theme tokens, mascot, progress metaphor, transition, mascot copy (M3; optional until every pack declares it). */
  world?: WorldDefinition;
  /** `storySeasons` (CONTENT_PIPELINE §5.3, ADR-0045 Proposed): season ids and a lazy loader (not bundled up front). */
  story?: { seasonIds: string[]; load(seasonId: string): Promise<PackStorySeason> };
  /**
   * `pdTexts` (LANGUAGE_PACK_SPEC §3 capability list, CONTENT_PIPELINE §6.2; ADR-0050 Proposed): graded own-words
   * retellings of public-domain works for the reader (UI_SPEC §3.5), loaded on demand. `sentenceSeparator` joins the
   * sentences into one running text (e.g. a space, or nothing for scripts written without spaces).
   */
  pdTexts?: { sentenceSeparator: string; load(): Promise<PackPdText[]> };
  /** UI_SPEC §3.17a Library (ADR-0049 Proposed): build-time trimmed curriculum reference, loaded on demand (not bundled up front). */
  library?: {
    load(): Promise<PackLibrary>;
    /** Only the level bands (the small meta file), e.g. for "opens at <level>" on the trip (ADR-0062 §5); optional. */
    levels?(): Promise<PackLibrary['levels']>;
  };
  /** ADR-0051 (Proposed): own-data glossary for reader tap-lookup (curriculum lexicon + AI-drafted glosses), on demand. */
  glossary?: { load(): Promise<PackGlossary> };
  /** ADR-0051 / §3.1: build-time tokens of the pack's reader texts (by text or sentence id), on demand. */
  tokens?: { load(): Promise<Record<string, PreToken[]>> };
  /**
   * §3.17c memory hooks (ADR-0053 Proposed): per-unit mnemonics, media and culture anchors, contrast pairs and tiny
   * scenes in the support languages, on demand. Teaching notes only: never shown beside an open recall.
   */
  hooks?: { load(): Promise<PackHook[]> };
  /**
   * ADR-0059 task cues: per grammar unit a short pattern and a plain meaning per support language (AI-drafted), for
   * the fill-the-gap "Show the pattern" hint and the notice instruction; on demand. Missing → cleaned unit glosses.
   */
  cues?: { load(): Promise<PackTaskCues> };
  /** ADR-0078: "in <other variety> this is said …" notes keyed by unit or sentence id. */
  varietyNotes?: { load(): Promise<PackVarietyNotes> };
  /** §3.17c session themes and media-corner tips (ADR-0053 Proposed; ALGORITHMS §9.7), on demand. */
  themes?: { load(): Promise<PackThemes> };
  /** ADR-0052 (Proposed) / §3.2: part of speech, forms and inflection breakdown for the word sheet, on demand
   * (the rule tables load with the first opened sheet, not with the app). */
  details?: { load(): Promise<WordDetailProvider> };
  /** ADR-0052 (Proposed) / §3.17 subset: per-character notes for the word sheet, on demand. */
  script?: { load(): Promise<PackScript> };
  /** ADR-0052 addenda 2 and 4: romanisation of readings for the word sheet and, when on, a line under the text ("Show romaji"-type setting), on demand. */
  romanisation?: { /** Name of the system as the setting shows it (e.g. "romaji"). */ name: string; /** BCP-47 tag of the romanised text (addendum 4: the `lang` of the line under the text). */ bcp47?: string; load(): Promise<Romaniser> };
  /** §3.17d journey (ADR-0056): the rail line, day and night colours, the guide and the places with their drawn
   * scenes, on demand. The Journey shell is offered only for packs that declare it. */
  journey?: { load(): Promise<PackJourney> };
  /** §3.17d story red thread (ADR-0062): the guide's letter and one chapter per stop of the trip (scenes, goals,
   *  clues), on demand. Optional; needs `journey`. A story frame only: it never locks a place or gates a session. */
  plot?: { load(): Promise<PackJourneyPlot> };
  /** ADR-0076 food stop: one local dish per trip place (lines by level, four words, a culture card), on demand. Needs `journey`. */
  food?: { load(): Promise<PlaceFood[]> };
  /** ADR-0077 script course (e.g. kana): offered before the first lessons to learners whose level estimate is below
   *  `offerBelow` (or who have none yet); always available as a guide. Practice writes no review evidence. */
  scriptCourse?: { offerBelow: number; load(): Promise<ScriptCourse> };
  /** §3.17e Library corner (ADR-0058 Proposed): timeless easy-news-style articles written by us and curated media cards
   * (learner channels, films, series, anime) with one external link each, on demand. Reading and watching only.
   * `sentenceSeparator` joins an article's sentences into one running text (a space, or nothing for scripts without). */
  corner?: { sentenceSeparator: string; load(): Promise<PackCorner> };
  /** §3.17g grammar quiz (ADR-0061): five question types on the pack's grammar units, explanations in the app
   * languages, on demand (Practice → Grammar quiz). */
  quiz?: { load(): Promise<PackQuiz> };
  /** ADR-0072: listening exercises (meaning near misses per sentence, questions per scene), AI-drafted, on demand. */
  listen?: { load(): Promise<PackListen> };
  /** ADR-0093 (LANGUAGE_PACK_SPEC §3.18): authored branching dialogues for the built-in partner (Talk), loaded on
   *  demand with the pack download. Every line is authored target language with glosses (and a clip); the engine
   *  never invents text. Optional. */
  dialogues?: { load(): Promise<PackDialogues> };
  /** ADR-0098 (LANGUAGE_PACK_SPEC §3.20): the data of the built-in small talk ("Chat freely"): persona = the pack's story guide, a fact
   *  sheet, about 15 topics with word forms and prepared lines, general meanings with example lines. Loaded on demand (a hosted
   *  static file, not precached). Optional; a pack without it has no built-in free chat. */
  chat?: { load(): Promise<PackChat> };
  /** ADR-0104: the guide's picture for the call screen: a painted portrait with a depth map and, optionally, small mouth and blink layers
   *  (a generic kit built by `tools/content-pipeline/py/portrait_kit.py`). The files are hosted outside the app (`portraits/<lang>/…`) and are
   *  fetched when a call opens; the data here is only their names and face boxes. Optional: without it the call shows the drawn `GuidePortrait`. */
  portrait?: { load(): Promise<PackPortrait> };
}

/** ADR-0104. Boxes are fractions of the base picture: `face` = [centre x, centre y, radius x, radius y] (depth boost and head turn),
 *  `mouth` and `eyes` = [left, top, width, height] of the rectangle the layers are drawn into. */
export interface PackPortrait {
  version: 1;
  /** hashed file names under `portraits/<lang>/` */
  files: { base: string; depth: string; mouth1?: string; mouth2?: string; blink?: string };
  /** width and height of the base picture */
  size: [number, number];
  face: [number, number, number, number];
  mouth: [number, number, number, number];
  eyes: [number, number, number, number];
  /** words of a device voice name that fit the guide, best first ("female", a voice's own name); the recorded clips need none */
  voiceHints?: string[];
}

/** A graded retelling "inspired by" a public-domain work (UI_SPEC §3.5 label); visibly unreviewed until checked. */
export interface PackPdText {
  /** `<lang>.pd.<work>.<levelTag>`; sentence ids `<id>.sNN`. */
  id: string;
  workId: string;
  /** Level label of the pack's framework (e.g. a CEFR or JLPT range), shown as is. */
  level: string;
  /** The source work, in the target language (title as commonly known; author when there is one). */
  work: { title: string; author?: string };
  title: StoryText;
  /** Culture note per support language: why the story matters, where people meet it today. */
  note: Record<string, string>;
  sentences: StoryLine[];
  review: 'unreviewed' | 'approved';
}

/** TL text with support-language glosses; `audio` when a clip was rendered (DATA_MODEL §3.1 audio shape). */
export interface StoryText {
  text: string;
  gloss: Record<string, string>;
  audio?: { clipHash: string; durMs: number };
}
/** One story line (episode script or reading scene); ids are stable `<season>.c<n>.e<NN>` / `.r<NN>`. */
export interface StoryLine extends StoryText {
  id: string;
  /** cast id for episode lines; reading lines have none. */
  speaker?: string;
}
/** CONTENT_PIPELINE §5.3 chapter: target units, one cultural beat, one audio episode script, one reading scene,
 * one speaking scene and one curiosity hook. No branching (branchingAudio is parked). */
export interface PackStoryChapter {
  id: string;
  n: number;
  title: StoryText;
  targetUnitIds: string[];
  culturalBeat: StoryText;
  episode: StoryLine[];
  reading: StoryLine[];
  speaking: { prompt: StoryText; model: StoryText };
  hook: StoryText;
}
/** CONTENT_PIPELINE §5.3 season frame: premise and original cast with a voice profile; visibly unreviewed until checked. */
export interface PackStorySeason {
  id: string;
  title: StoryText;
  premise: StoryText;
  cast: { id: string; name: string; role: Record<string, string>; voiceProfile: { register: string; fillers: string[]; avoid: string[] } }[];
  chapters: PackStoryChapter[];
  review: 'unreviewed' | 'approved';
}

/** §3.15 calendar event with its TL name and a short support-language note (no medical, legal or historical claims). */
export interface PackCalendarEvent extends CalendarEvent {
  /** TL name, shown with `lang` set. */
  name: string;
  /** support-language note keyed by language code. */
  note: Record<string, string>;
  /** content state; every event is visibly flagged until reviewed (PRIVACY_AND_LICENSES, CONTENT_PIPELINE §5.5). */
  review: 'unreviewed' | 'approved';
}
export interface PackCalendar {
  /**
   * The language's own region(s) (ISO 3166-1, e.g. ["JP"]): the calendar's default region when the learner has not
   * chosen one (ADR-0057). Each must be in some event's `regionScope`.
   */
  homeRegions: string[];
  events: PackCalendarEvent[];
  /** precomputed date tables (ALGORITHMS §21; none needed when every rule is fixed, weekday or Easter-based). */
  tables: CalendarTables;
}

/** A measurable quest goal: completed sessions of a mode in this pack since the quest was offered. */
export interface QuestGoal {
  kind: 'sessions';
  mode: 'screen' | 'audio';
  /** only sessions planned for at least this many minutes count. */
  minMinutes?: number;
  count: number;
}
/** ALGORITHMS §22 quest template (pack data): addresses one strand deficit; `tl` is a short TL title. */
export interface PackQuestTemplate {
  id: string;
  deficit: 'input' | 'output' | 'language' | 'fluency';
  goal: QuestGoal;
  tl: string;
}
/** §3.16 collectible design: a symbol (no artwork) with a micro-lesson on the back (TL phrase + support gloss). */
export interface PackCollectibleDesign {
  id: string;
  category: CollectibleCategory;
  symbol: string;
  text: string;
  gloss: Record<string, string>;
}
export interface PackFun {
  /** world id (UI_SPEC §4.3), used as the collectible `world`. */
  world: string;
  /** progress metaphor name per UI language; packs with a `world` take it from `world.progressMetaphor` instead. */
  metaphor?: { id: string; label: Record<string, string> };
  /** symbol-only designs for packs without a `world`; with a world, its drawn `progressMetaphor.collectibles` are used. */
  collectibles?: PackCollectibleDesign[];
  quests: PackQuestTemplate[];
}
