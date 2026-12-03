/**
 * Curriculum spine schema (v1.0, 2026-12-02).
 * Extends W11 §7.1 (language-agnostic schema) with the continuous-scale model:
 * difficulty 0-100, prerequisite graph, spiralOf, clusters + shared categories, per-skill facets,
 * register model (W18 §2), culture links (W19), can-do links, framework labels with confidence,
 * provenance and verification status.
 *
 * Binding rule: every language pack uses exactly these shapes (validate.py V13 checks key sets
 * across ja / fr / es). Fields that do not apply are present with value null (or []).
 * IDs are namespaced:  <lang>.<kind>.<code>   e.g. ja.gram.GF001, fr.task.T05, es.cl.SJ, shared ids "cat.*", "core.*".
 */

// ------------------------------------------------------------------ primitives
export type LangCode = "ja" | "fr" | "es" | (string & {});
export type Id = string;
/** Integer 0-100 on the ONE shared scale; see shared/milestones.json. */
export type Difficulty = number;

export type CEFR = "Pre-A1" | "A1" | "A2" | "A2+" | "B1" | "B1+" | "B2" | "B2+" | "C1" | "C2";
export type MainCEFR = "A1" | "A2" | "B1" | "B2" | "C1";

/** CEFR Companion Volume activity list (W11 §7.1): the eight skill dimensions. */
export type Skill =
  | "listening" | "reading"
  | "spoken_interaction" | "spoken_production"
  | "written_interaction" | "written_production"
  | "mediation" | "online_interaction";

export type VerificationStatus =
  | "unverified"          // content from model knowledge in the research files (the default today)
  | "partially-verified"  // some fields checked against a fetched source
  | "verified"            // checked against a named source or native review
  | "proposed"            // patch item added by the spine builder from a gap diff; needs review
  | "ai-drafted"          // fields authored by the curriculum-data builder (model knowledge); see fieldSources; needs native review
  | "stub";               // placeholder only

export interface Verification {
  status: VerificationStatus;
  basis: string;            // why this status
  reviewedBy?: string;      // role, e.g. "native reviewer"
  reviewedOn?: string;      // ISO date
}

/** Provenance: where a record (or a field of it) came from. */
export interface SourceRef {
  file: string;             // research file, e.g. "W15_japanese_foundation.md"
  section?: string;         // e.g. "§4.2 C21"
  row?: string;             // the source's own row id, e.g. "GF231"
  url?: string;
}

/** Where a difficulty value came from and how it was transformed onto the shared scale. */
export interface DifficultySource {
  value: number | [number, number] | null;  // the value on the source scale (null if computed)
  scale: "W15" | "W9-derived" | "W16" | "W17" | "W18" | "builder";
  method: string;                            // human-readable derivation, incl. rescale + monotonicity raises
}

// ------------------------------------------------------------------ framework labels
export type FrameworkId = "CEFR" | "JLPT" | "DELF_DALF" | "DELE" | "ACTFL" | "W9-stage" | (string & {});
export type LabelConfidence =
  | "official"                    // published by the framework owner for this item
  | "official-alignment"          // exam designed on CEFR (DELF/DALF, DELE)
  | "community-list-approximate"  // JLPT pattern lists since 2010 are unofficial
  | "derived-from-difficulty"     // label read off the shared scale
  | "approximate" | "informal";

export interface FrameworkLabel {
  framework: FrameworkId;
  label: string;                  // "B1+", "N2", "B2" ...
  confidence: LabelConfidence;
  cefrRange?: CEFR[];             // JLPT: official JPF range, e.g. N2 -> ["B1", "B2"]
}

// ------------------------------------------------------------------ milestones (shared/milestones.json)
export interface MilestoneBand { label: CEFR; from: Difficulty; to: Difficulty; reserved: boolean }
export interface MainMilestone { label: "Pre-A1" | MainCEFR; point: Difficulty; meaning: string }
export interface FrameworkScale {
  id: FrameworkId;
  langs: LangCode[];
  labels: { code: string; point: Difficulty; cefr?: string; cefrRange?: CEFR[] }[];
  receptionOnly?: boolean;        // JLPT tests reading and listening only
  confidence: LabelConfidence;
  note?: string;
}
export interface SourceTransform { knots: [number, number][]; note: string }
export interface MilestoneMapping {
  id: "shared.milestones";
  version: string;
  built: string;
  scale: { min: 0; max: 100; integer: true };
  bands: MilestoneBand[];                 // Pre-A1 0-7, A1 8-24, A2 25-36, A2+ 37-44, B1 45-55, B1+ 56-62, B2 63-73, B2+ 74-80, C1 81-97, C2 98-100
  mainMilestones: MainMilestone[];        // attainment points A1 24, A2 44, B1 62, B2 80, C1 97 (identical for every pack)
  continuityBands: { label: MainCEFR; from: Difficulty; to: Difficulty }[];
  checkpointRule: string;
  frameworks: FrameworkScale[];
  sourceTransforms: Record<string, SourceTransform>;  // W15, W9-derived, W16, W17, W18
}

// ------------------------------------------------------------------ per-skill facets
/** Offset added to the base difficulty when the item is practised in that skill (W15 1.4, W16 6.2, W17 A.2).
 *  A missing skill = no facet (e.g. recognition-only items have no production facets). */
export type SkillFacets = Partial<Record<Skill, { offset: number }>>;

// ------------------------------------------------------------------ register (W18 §2)
export type RegisterValue = "formal" | "neutral" | "casual" | "slang" | "vulgar";
export type RegisterFlag =
  | "written" | "spoken" | "literary" | "business"
  | "youth" | "regional" | "gender_coded" | "age_coded" | "online_only" | "dated";
export interface Register {
  value: RegisterValue;
  rank: 0 | 1 | 2 | 3 | 4;        // formal 0 ... vulgar 4 (casualness axis; slang/vulgar also carry flags)
  flags: RegisterFlag[];
  medium: "spoken" | "written" | "both";
  recognitionOnly: boolean;        // true for vulgar, literary/rare C-items, recognition-only forms
  fit?: string[];                  // situations where appropriate, e.g. "friends chat", "formal email"
}
export interface VariantGroup {
  id: Id;                          // e.g. "ja.vg.teiru"
  lang: LangCode;
  meaning: string;
  members: { itemId: Id; register: RegisterValue; base: boolean }[];  // exactly one base; base must be an ancestor of every other member
}

// ------------------------------------------------------------------ graph items
export type ItemKind = "grammar" | "module";

/** A grammar point (or a larger teaching module such as the JA keigo sub-modules). */
export interface GrammarItem {
  id: Id;                          // "ja.gram.GF231", "fr.gram.SJ06", "es.gram.ES078", patch items "ja.gram.GP01"
  lang: LangCode;
  kind: ItemKind;
  clusterId: Id;                   // "ja.cl.C21"
  form: string;                    // pattern / point
  meaning: string;                 // concise English gloss; never equal to form (validator V18)
  glosses: Glosses;                // en (= meaning), de, zh (ja only)
  examplePattern: string | null;   // one short original example sentence in the target language (validator V17: non-empty)
  exampleTranslation: string | null;  // English translation of examplePattern
  commonError: string | null;      // L1-tagged error note, e.g. "[ZH] … ; [EN/DE] …" (validator V17: non-empty)
  contrastNote: string | null;     // optional cross-language contrast (ES: FR<->ES module, default off)
  confusedWith: string | null;     // source text of confusable forms (contrast cards)
  priority: "A" | "B" | "C" | null;
  listedLevel: string | null;      // the source's own label ("N2", "B1+", "N5/A1")
  difficulty: Difficulty;
  difficultySource: DifficultySource;
  prereqs: Id[];                   // AND-list; always includes spiralOf
  spiralOf: Id | null;             // earlier, shallower pass of the same form/function
  skills: SkillFacets;
  register: Register;
  variety: string;                 // "ja-JP (Tokyo standard)", "fr-FR", "es-ES", "both"
  variantGroup: Id | null;
  cultureRefs: Id[];               // CultureStrand ids
  canDoRefs: Id[];                 // CanDo ids that require this item
  taskTypes: Id[];                 // >= 1, pack TaskType ids
  frameworkLabels: FrameworkLabel[];  // CEFR (always) + JLPT / DELF_DALF / DELE
  source: "W15" | "W9" | "W9-keigo" | "W16" | "W10" | "W17" | "proposed";
  sources: SourceRef[];
  verification: Verification;
  overlapWith: Id | null;          // JA: W9 row restating a W15 row (merge decision open)
  gapRef: string | null;           // proposed items: which gap they patch
  fieldSources: Record<string, string>;  // per-field provenance: "ai-drafted" or "<research file> <section> <row>"
}
export interface Glosses { en: string; de: string; zh?: string }

export interface ScriptUnit {
  id: Id;                          // "ja.script.SC-H1", "fr.script.DIACRITICS"
  lang: LangCode;
  system: "kana" | "kanji" | "hanzi" | "hangul" | "latin" | "cyrillic" | (string & {});
  label: string;
  difficulty: Difficulty;
  prereqs: Id[];
  spiralOf: Id | null;
  taughtVia: Id | null;            // Latin packs teach script through an orthography grammar item
  note: string | null;
  skills: SkillFacets;
  taskTypes: Id[];
  frameworkLabels: FrameworkLabel[];
  cultureRefs: Id[];
  sources: SourceRef[];
  verification: Verification;
  // generated per-glyph units (e.g. KF-<kanji>) add: glyph, readings, components, strokeCount, levelTags, freqRank, hanziBranch
}

export type PronKind = "phoneme" | "pitch_accent" | "tone" | "liaison" | "prosody" | "syllable_block" | "stress";
export interface PronunciationTarget {
  id: Id;                          // "ja.pron.PA-F4", "fr.pron.FP12", "es.pron.P3"
  lang: LangCode;
  kind: PronKind;
  label: string;
  method: string | null;
  difficulty: Difficulty;
  difficultySource: DifficultySource | null;
  prereqs: Id[];
  spiralOf: Id | null;
  continuesTo: string | null;      // later pass in another file (e.g. W9 P-stage)
  skills: SkillFacets;
  taskTypes: Id[];
  frameworkLabels: FrameworkLabel[];
  cultureRefs: Id[];
  sources: SourceRef[];
  verification: Verification;
  minimalPairs?: string[][];
}

export interface VocabBand {
  id: Id;                          // "<lang>.vocab.Bnn", numbered from the most frequent band in every pack
  lang: LangCode;
  legacyIds: string[];             // "W15:B1", "W9:B6", "W16:V-1", "W10:V0", "W17:S2"
  rankFrom: number;                // lemma/word frequency rank, inclusive, contiguous across bands
  rankTo: number;
  difficultyWindow: [Difficulty, Difficulty];
  difficulty: Difficulty;          // entry point (= window start)
  exitLabel: CEFR;                 // label at the window end
  approxSize: number;
  coverage: string | null;
  notes: string | null;
  difficultySource: DifficultySource | null;
  prereqs: Id[];                   // previous band
  spiralOf: Id | null;
  taskTypes: Id[];
  frameworkLabels: FrameworkLabel[];
  cultureRefs: Id[];
  sources: SourceRef[];
  verification: Verification;
}
/** Starter word inventory entry (<lang>/lexicon_slice.json; first release slice, not the full lexicon). */
export type TransferFlag = "cognate" | "false-friend" | "partial" | "none";
export interface LexiconEntry {
  id: Id;                          // "ja.lexeme.調達", "fr.lexeme.livraison" ("~pos" suffix for homographs)
  lang: LangCode;
  lemma: string;
  reading: string | null;          // ja: kana only; null for fr/es
  ipa: string | null;              // fr: broad IPA; null for ja/es (es spelling is phonemic)
  pitchAccent: null;               // never invented: null until filled from an accent source
  pos: string;                     // ja: n, vs, v1, v5, adj-i, adj-na, adv, exp ...; fr/es: nm, nf, v, adj, adv, prep, conj, pron, exp
  glosses: Glosses;                // en, de (+ zh for ja)
  domain: string;
  frequencyBand: { bandId: Id; rankRange: [number, number]; basis: string };  // builder estimate; never used to select units (S0 ranks replace it, M3)
  register: { value: RegisterValue; flags: RegisterFlag[] };
  l1Transfer: { en: TransferFlag; de: TransferFlag; zh: TransferFlag };
  active: boolean;                 // tracked tier (6-10 contexts, productive facets); false = receptive-only (LANGUAGE_PACK_SPEC §9.2)
  seed: boolean;                   // on the hand-curated seed list (study packs); seed => active; priority order = file-level seedList
  difficulty: Difficulty;          // shared 0-100 scale (band midpoint)
  cefr: CEFR;                      // derived from difficulty
  sources: SourceRef[];
  verification: Verification;
}
export interface LexicalSet {      // curated sets (idioms, mimetics, proverbs ...) that sit beside the bands
  id: Id; lang: LangCode; name: string; difficultyWindow: [Difficulty, Difficulty];
  status: "source" | "proposed"; gapRef: string | null; cultureRefs: Id[]; taskTypes: Id[];
  sources: SourceRef[]; verification: Verification;
}

// ------------------------------------------------------------------ clusters, categories, spirals
export type CategoryId =
  | "cat.verb_morphology" | "cat.argument_marking" | "cat.reference" | "cat.noun_phrase" | "cat.numbers_time"
  | "cat.tense_aspect_narration" | "cat.future_intention" | "cat.hypotheticals" | "cat.mood_modality" | "cat.negation"
  | "cat.cause_purpose" | "cat.concession_contrast" | "cat.addition_focus" | "cat.time_sequence" | "cat.clause_linking"
  | "cat.voice_valency" | "cat.reported_speech" | "cat.comparison_degree" | "cat.politeness_register"
  | "cat.orthography_script" | "cat.topic_viewpoint" | "cat.discourse_cohesion" | "cat.interrogation" | "cat.word_formation";

/** Shared cross-language category (shared/cluster_categories.json); a new pack maps its clusters onto these. */
export interface ClusterCategory {
  id: CategoryId;
  name: string;
  languages: Record<LangCode, { clusters: Id[]; primaryOf: Id[]; bandsCovered: MainCEFR[] }>;
}

export type ContinuityFlagKind = "intentional" | "open-gap" | "UNFLAGGED";
export interface Cluster {
  id: Id;                          // "ja.cl.C03", "fr.cl.SJ", "es.cl.PAST"
  lang: LangCode;
  code: string;                    // the source's own cluster code
  name: string;
  foundationOnly: boolean;         // clusters whose forms recur implicitly in every later cluster
  sources: SourceRef[];
  categoryIds: CategoryId[];       // >= 1; first = primary
  itemCount: number;
  difficultySpan: [Difficulty, Difficulty] | null;
  bands: Record<MainCEFR, Id[]>;   // items per continuity band
  thread: Id[];                    // all items by difficulty: the cluster's A1 -> C1 thread
  continuity: {
    status: "continuous" | "flagged";
    missingBands: MainCEFR[];
    flags: { band: MainCEFR; kind: ContinuityFlagKind; reason: string }[];  // validator rejects UNFLAGGED / empty reason
  };
}

export interface SpiralPass { itemId: Id; difficulty: Difficulty; label: CEFR; spiralOf?: Id | null }
export interface SpiralThread {
  id: Id;                          // "ja.spiral.S05" (curated from the sources) / "ja.spiral.D012" (derived from spiralOf trees)
  lang: LangCode;
  name: string;
  origin: string;                  // "curated:<file> <section>" | "derived:spiralOf-tree"
  root?: Id;                       // derived threads
  passes: SpiralPass[];            // sorted by difficulty
  span: [CEFR, CEFR];
  clusters: Id[];
}

// ------------------------------------------------------------------ can-dos
export interface CanDo {
  id: Id;                          // "<lang>.cando.<SKILL>.<label>.<n>"  (SKILL: LIS REA SPI SPP WRI WRP MED ONL), or .FN.<nn> for functions
  lang: LangCode;
  framework: "CEFR" | "W9-stage" | "W9-function" | "W10-function" | "W17-function" | (string & {});
  level: string;
  cefrPivot: CEFR;
  skill: Skill;
  text: Record<string, string>;    // translations; "en" always present
  checkpoint: string | null;       // app-run performance task
  difficulty: Difficulty;          // checkpoint at the upper bound of its label's (sub)band
  difficultySource: DifficultySource | null;
  requires: { grammar?: Id[]; vocabBands?: Id[]; script?: Id[]; pron?: Id[]; clusters?: Id[] };
  sources: SourceRef[];
  verification: Verification;
  // learner state (not in pack data): status not_started | practising | can_do_with_support | can_do, evidence[], lastChecked, due
}

// ------------------------------------------------------------------ culture (W19)
export interface CultureStrand {
  id: Id;                          // "ja.culture.S05"
  lang: LangCode;
  name: string;
  threePs: ("P1" | "P2" | "P3")[];  // products, practices, perspectives
  bandLabel: string;               // W19's raw label ("N3+", "A2+")
  opensAt: Difficulty;             // capsule may appear from here (learner theta >= opensAt)
  hook: string;
  sensitive: boolean;              // (S) strands: human review mandatory
  review: "draft" | "auto-verified" | "needs_review" | "approved" | "retired";
  sources: SourceRef[];
  verification: Verification;
}

// ------------------------------------------------------------------ task types
/** Binding answer format = TaskDef.format (LANGUAGE_PACK_SPEC §3.13/§3.13a, ADR-0028; REVIEW_FABLE F-06).
 *  No tile or word-bank format exists. 'choice' requires perception=true or mockOnly=true. */
export type AnswerFormat = "choice" | "typedShort" | "typedSentence" | "spoken" | "listenOnly" | "readOnly" | "free";
/** W11 exercise shape, kept for traceability only. */
export type TaskFormat =
  | "mcq" | "cloze" | "dictation" | "shadowing" | "roleplay" | "essay" | "summary"
  | "mediation_relay" | "debate" | "oral_presentation";
export interface CoreTaskType {    // shared/task_taxonomy.json
  id: string;                      // "core.grammar.cloze"
  name: string;
  format: AnswerFormat;            // binding default from LANGUAGE_PACK_SPEC §3.13a
  formatAlternatives: AnswerFormat[];  // other formats §3.13a lists for this core type
  perception: boolean;             // true only for perception core types (minimal pair, prosody, accent id)
  reorder: boolean;                // typed reordering (sentence_build): never mastery-eligible
  mockOnly: boolean;               // exam MC / mock sections: Mock-Exam mode only (ADR-0005)
  w11Shape: TaskFormat;            // the W11 shape this core type had before F-06
  formatNote: string | null;
  defaultSkills: Skill[];
}
export interface TaskExtension { id: string; covers: string }   // "ja.ext.pitch", "es.ext.tilde"
export interface TaskType {
  id: Id;                          // "ja.task.T14", "fr.task.T05", "es.task.ST09", "ja.task.K3"
  code: string;                    // the source's own code
  lang: LangCode;
  name: string;
  coreType: string;                // CoreTaskType id
  extension: string | null;        // TaskExtension id
  format: AnswerFormat;            // core mapping, a listed alternative, or a stricter production format (logged)
  perception: boolean;
  reorder: boolean;
  mockOnly: boolean;
  formatNote: string | null;
  skillsRaw: string | null;        // source skill tags (R/L/S/W)
  modality: string | null;         // screen | audio-only | paper
  session: string | null;          // micro | deep | both
  autoGrade: string | null;        // yes | partial | no
  notes: string | null;
  optional: boolean;               // e.g. ES FR<->ES contrast module
  gapRef: string | null;
  sources: SourceRef[];
  verification: Verification;
}

// ------------------------------------------------------------------ units (themes) — unchanged from W11 apart from the graph fields
export interface Unit {
  id: Id; lang: LangCode; theme: string; difficultyWindow: [Difficulty, Difficulty];
  canDoIds: Id[]; grammarIds: Id[]; vocabBandIds: Id[]; scriptIds?: Id[]; pronIds?: Id[]; taskIds: Id[];
  prereqUnits: Id[]; estHours: number; sources: SourceRef[]; verification: Verification;
  // units never lock: open when >= 60 % of listed nodes are near the frontier (W15 §7, W16 §5)
}

// ------------------------------------------------------------------ pack manifest
export interface LanguagePackManifest {
  id: Id;                          // "ja.pack"
  lang: LangCode;
  name: string;
  version: string;
  built: string;
  status: string;
  milestones: string;              // "../shared/milestones.json"  (identical for every pack)
  taskTaxonomy: string;
  registerModel: string;
  scaleTransform: { source: string; knots: Record<string, [number, number][]> };
  frameworks: FrameworkId[];
  scripts: string[];
  branchFlags: Record<string, string[]>;   // ja scriptBranch; es variety, frContrastModule
  skillOffsets: Partial<Record<Skill, number>>;
  skillOffsetOverrides: Record<string, Partial<Record<Skill, number>>>;  // fr: orthography-heavy clusters
  frontier: { targetSuccess: number; band: [number, number]; widenTo: [number, number]; prereqThreshold: number;
              delta: number;                // FRONTIER_DELTA (13.5): θ = d_eff predicts targetSuccess
              thetaMax: number;             // 100 + largest skill offset in the pack (frontier reachability, V21)
              note: string };
  contentCeiling: { label: string; d: number; note: string };   // LANGUAGE_PACK_SPEC §9.4
  immersionFloor: { minTargetLanguageShare: string; source: string };
  files: string[];                 // same file set in every pack
  sourceFiles: string[];
  counts: Record<string, unknown>;
  verification: Verification;
}

// ------------------------------------------------------------------ learner state (runtime; not part of pack data)
export interface LearnerPosition { lang: LangCode; skill: Skill; theta: number; se: number; updated: string }
export interface LearnerItemState {
  itemId: Id;
  facet: Skill | "R" | "L" | "P" | "V" | "culture" | "pragmatics";
  status: "unknown" | "inferred" | "learning" | "mastered";
  K: number;                       // P(known)
  inferred: boolean;               // seeded by frontier probing; verified by spot checks
  stability?: number; due?: string; selfRating?: 0 | 1 | 2 | 3; sure?: boolean;  // sure/unsure on every answer
  contextsSeen: string[];          // context rotation incl. register (honest mastery)
  evidence: { kind: string; ref: string; at: string }[];
}
/** Honest-mastery rule (principle 4): "mastered" requires production in >= 2 rotated contexts,
 *  a mixed-cluster success, a "sure" answer and one transfer task; recognition alone never masters. */
