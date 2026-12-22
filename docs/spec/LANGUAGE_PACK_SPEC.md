# LANGUAGE_PACK_SPEC.md — what a language pack is and must provide

Status: binding, v1.1 (reconciled with `REVIEW_FABLE.md`, 2026-12-02). Packs live in `packages/packs/<id>/`. The core never knows a language (ARCHITECTURE A1); everything language-specific is declared or implemented here.
Ship order: `ja` (full), `fr` (full), `es` (pilot, badge shown). Future packs start as `beta`.

**Binding rule (ADR-0021): everything is generic, Spanish is the proof.** Every feature is an engine capability (core) or a pack-declared capability (this file). Nothing designed "for Japanese" or "for French" may exist as a special case: kanji reading families, furigana, pitch accent, liaison, keigo, faux amis, the goshuin stamp book, story seasons, the culture calendar, PD readers, commute episodes, exam mappings — all are instances of the capabilities below. A capability is done only when the ES pack instantiates it with ES data and its ES acceptance test passes (§7, TEST_PLAN §8).

---

## 1. Concepts

| Term | Meaning |
|---|---|
| **Pack** | One target language (one BCP-47 primary tag, one default variety). Data + small code hooks + a visual world. |
| **Tier** | `full` (all capabilities at `full`), `pilot` (usable end-to-end, content smaller, badge "Pilot" on every pack chip and in Settings), `beta` (Tier A capabilities only; features without capability are hidden, never faked). |
| **Capability level** | Each capability declares `none` / `basic` / `full`. The UI hides features whose capability is `none` (W12 anti-pattern: wide but shallow). |
| **Support language** | Language used for glosses and explanations (`en`, `de`, `zh` first). Chosen per profile; never forced to equal the L1. Fallback order: profile.supportLangs, then `en`. |
| **World** | Visual and sound identity of the pack: tokens, mascot rig, progress metaphor, scenes, sound kit (UI_SPEC §4). |
| **Content** | Built JSON produced by `tools/content-pipeline` from the curriculum (`spec/curriculum/`) and generation/QC; committed under `packages/packs/<id>/content/`. Audio and shards are published to the packs site. |

Capability tiers (W12 §4.3): **Tier A** = lookup, SRS, TTS; **Tier B** = segmentation, inflection, reading aids; **Tier C** = prosody, grammar map, curated content, register layer, culture layer. `full` packs implement A+B+C.

---

## 2. Manifest

```ts
// packages/packs/<id>/src/manifest.ts — validated by Zod in CI (tools/scripts/check-packs.ts)
export interface PackManifest {
  id: string;                               // "ja" | "fr" | "es" — also the DB suffix (lang-<id>) and data-world value
  bcp47: string;                            // "ja-JP" | "fr-FR" | "es-ES"
  displayName: Record<string, string>;      // { ja: "日本語", en: "Japanese", de: "Japanisch", zh: "日语" }
  tier: 'full' | 'pilot' | 'beta';
  version: string;                          // semver
  contentHash: string;                      // sha-256 of canonical content
  minAppVersion: string;
  family: string;                           // informative; interference between packs comes from typology distance + TransferMaps (ALGORITHMS §23.6), not from this string
  scripts: { id: string; name: string; direction: 'ltr' | 'rtl' | 'ttb-optional'; caseSensitive: boolean; normalisation: 'NFC' | 'NFKC' }[];
  defaultVariety: string;                   // "ja-JP-tokyo" | "fr-FR" | "es-ES"
  varieties: { id: string; label: string; production: boolean }[];   // non-default varieties are recognition-only
  frameworks: string[];                     // framework ids from spec/curriculum/schema.ts (e.g. "JLPT", "CEFR", "DELE")
  milestones: { d: number; label: string; framework: string; approximate: true }[];
  immersionDialDefault: 1 | 2 | 3 | 4;      // ja 3, fr 2, es 2
  supportLanguages: string[];               // gloss/explanation languages with ≥ 95 % coverage in content
  grammarFormLang?: string;                 // language of grammar `form` when it is a name, not a TL pattern (fr/es 'en'); equals the Library's formLang
  capabilities: Record<CapabilityId, 'none' | 'basic' | 'full'>;
  voices: { id: string; engine: 'voicevox' | 'piper' | 'kokoro' | 'human' | 'browser'; role: 'narrator' | 'female' | 'male' | 'child' | 'character';
            characterId?: string; licenceId: string; credit: string; prosodyFidelity: 'low' | 'medium' | 'high' }[];
  world: { id: string; mascots: string[]; defaultMascot: string };   // ADR-0048 themes removed (9 Dec 2026)
  shards: { id: string; kind: 'core' | 'content' | 'audio' | 'dict' | 'pd' | 'support-audio'; bytes: number; files: number; required: boolean; levelRange?: [number, number] }[];
  placementOrder: string[];                 // cluster ids in probing order
  taskCatalogue: TaskDef[];                 // §3.13
  idMap?: Record<string, string>;           // renamed unit ids since last MAJOR
  licences: { id: string; name: string; url: string; scope: string; class: 'commit' | 'runtime' | 'link' }[];
  runtimeDatasets?: RuntimeDataset[];       // optional downloads from original hosts (PRIVACY_AND_LICENSES §5.2)
  typology: Typology;                       // §8.1 — drives the transfer engine (ALGORITHMS §23)
  transferMaps: { sourceLang: string; path: string; quality: 'curated' }[];   // §8.2 — keyed sourceLang × this pack
  hoursByCategory: Record<1|2|3|4|5, { label: string; from: number; to: number }[]>;  // FSI-like estimates per milestone
  hoursSource: string;                      // citation shown with estimates
  examFrameworks: ExamMapping[];            // §3.18
  contentCeiling: { label: string; d: number; note: string };   // honest coverage claim shown in pack settings; values per pack in §9.4 (W21 BB11)
  releaseSlices: ReleaseSlice[];            // §9.1: which units ship in which release, anchored on the owner's frontier
  lexemeEntry?: 'read' | 'listen';          // default entry facet for lexemes (ALGORITHMS §2.2); learner may override
  curriculumManifest: string;               // path to the curriculum LanguagePackManifest (spec/curriculum/<id>/manifest.json); frameworks,
                                            // scripts, skillOffsets(+overrides), frontier params and branchFlags are READ from it, never duplicated here
}
export type CapabilityId =
  | 'tokeniser' | 'deinflection' | 'inflection' | 'answerCheck' | 'readingAids' | 'prosody' | 'typography'
  | 'inputMethod' | 'handwriting' | 'frameworks' | 'voices' | 'world' | 'supportGlosses' | 'register'
  | 'culture' | 'calendar' | 'transferMaps' | 'scriptAids' | 'memoryAids' | 'errorTaxonomy' | 'aiProfile'
  | 'pdTexts' | 'mediaCanon' | 'storySeasons' | 'naturalLayer' | 'commute' | 'examFrameworks' | 'placement'
  | 'dialogueWaves' | 'branchingAudio' | 'wordBlend';
```

Example (abridged) for `ja`:
```json
{ "id": "ja", "bcp47": "ja-JP", "tier": "full", "family": "japonic", "immersionDialDefault": 3,
  "scripts": [{ "id": "Jpan", "name": "kana+kanji", "direction": "ttb-optional", "caseSensitive": false, "normalisation": "NFKC" }],
  "defaultVariety": "ja-JP-tokyo",
  "varieties": [{ "id": "ja-JP-tokyo", "label": "標準語", "production": true }, { "id": "ja-JP-kansai", "label": "関西弁", "production": false }],
  "frameworks": ["JLPT", "CEFR", "JFS"],
  "milestones": [{ "d": 24, "label": "N5", "framework": "JLPT", "approximate": true }, { "d": 44, "label": "N4", "framework": "JLPT", "approximate": true },
                 { "d": 62, "label": "N3", "framework": "JLPT", "approximate": true }, { "d": 80, "label": "N2", "framework": "JLPT", "approximate": true },
                 { "d": 97, "label": "N1", "framework": "JLPT", "approximate": true }],
  "capabilities": { "tokeniser": "full", "inflection": "full", "readingAids": "full", "prosody": "full", "handwriting": "basic", "register": "full", "culture": "full" },
  "world": { "id": "ja", "defaultTheme": "ja-sakura", "themes": ["ja-sakura"], "mascots": ["kitsu-tan"], "defaultMascot": "kitsu-tan" },
  "contentCeiling": { "label": "≈ N1 (grammar); vocabulary to rank 10,000", "d": 97, "note": "N2–N1 ordering uses cluster anchors until the prerequisite pass (§9.4)" } }
```
Milestone numbers for each language come from the curriculum (W15/W16/W17 scales); `approximate: true` is mandatory and shown in the UI with the official CEFR range where one exists ("≈ N2 (B1–B2)", ALGORITHMS §6.5). One theme and one mascot per world until after the ES pilot (park list).

---

## 3. Required capabilities (code interface + per-language requirements)

```ts
// packages/core/src/ports/pack.ts — implemented by each pack's src/index.ts
export interface LanguagePack {
  manifest: PackManifest;
  text: TextCapabilities;          // §3.1–3.3, 3.6
  check: AnswerChecker;            // §3.4
  morphology?: Morphology;         // §3.5 (inflection + deinflection)
  readingAids?: ReadingAids;       // §3.7
  prosody?: Prosody;               // §3.8
  input: InputMethod;              // §3.9
  register?: RegisterLexicon;      // §3.10
  transfer: TransferMapsCapability; // §3.11 + §8 (TransferMaps keyed learnerLanguage × this pack)
  scriptAids?: ScriptAids;         // §3.17 (optional; e.g. ja kanji reading families / tracks)
  memoryAids: MemoryAids;          // §3.17
  dialogues?: { load(): Promise<PackDialogues> }; // §3.19 (optional; built-in partner, ADR-0093)
  exams: ExamFrameworks;           // §3.18
  errors: ErrorTaxonomy;           // §3.12
  tasks: TaskRenderers;            // §3.13 (React renderers live in apps/web, keyed by TaskDef.renderer)
  ai: AiProfile;                   // §3.14
  culture?: CultureData;           // §3.15
  world: WorldDefinition;          // §3.16
  speech: SpeechData;              // §3.4: transcript-sensitive list for STT grading
  vocabTest: { pseudowords: string[] };   // §3.18: ≥ 100 non-words for the yes/no test (ALGORITHMS §26.7)
  notice?: NoticeData;             // §3.13: meaning spans for the recognition-in-context step (ALGORITHMS §26.1)
}
```

### 3.1 Tokeniser and segmentation
```ts
export interface Token { surface: string; lemmaKey: string; reading?: string; pos: string; start: number; end: number; accent?: number[] }
export interface TextCapabilities {
  segmentWords(text: string): { start: number; end: number; text: string }[];   // sync; for tap-lookup on any text
  tokenise(text: string): Promise<Token[]>;                                    // async; full analysis for user text
  isLookupWorthy(t: Token): boolean;
  alwaysKnown(lemmaKey: string): boolean;                                      // coverage (ALGORITHMS §7)
  typography: Typography;                                                      // §3.6
}
```
| Pack | Shipped content | User-pasted text (runtime) |
|---|---|---|
| ja | **Pre-tokenised at build time** with fugashi + UniDic (surface, lemma, reading, POS, accent `aType`); stored in `c_contexts.tokens` and text JSON. Readings never come from the LLM. | kuromoji.js (IPADIC) lazy-loaded in a Web Worker on first use (~17 MB, cached); fallback `Intl.Segmenter('ja', {granularity:'word'})` = capability `basic`. |
| fr | Rule-based segmenter: whitespace + punctuation, elision split (`l'`, `qu'`, `j'`, `jusqu'`), hyphenated inversion (`a-t-il`), clitic pronouns; lemma via Lexique-derived form→lemma table. | same (sync, < 1 MB table) |
| es | Whitespace + punctuation, enclitic split (`dámelo` → `da`+`me`+`lo`), contractions `al`/`del`; lemma via Wiktextract/Lexicon-derived form→lemma table + inflection engine reverse lookup. | same |

Rule (W12 lesson): user data is keyed by `lemmaKey` (lemma + reading + sense), never by token span, so re-tokenisation never orphans items.

### 3.2 Deinflection (lookup)
`deinflect(surface): { lemmaKey: string; rule: string; confidence: number }[]` — ja: verb/adjective chains (て/た/ない/ます/potential/passive/causative/たら/ば…) with conditions (Yomitan-style); fr: verb forms, plural/feminine; es: verb forms incl. enclitics, plural/feminine, diminutives (-ito/-ita) as `basic`.

**Word details (ADR-0052, Proposed).** Optional `details: { load(): Promise<WordDetailProvider> }`; `describe({surface, headword, reading?, pos?, parts?})` returns, in the support languages, the part of speech, facts (gender with article, plural, tense and person) and a piece-by-piece breakdown of the tapped form for the word sheet (UI_SPEC §3.5). ja reads the breakdown from the build-time token's morpheme chain; fr/es analyse by ending tables for a known dictionary form plus tables of frequent irregular verbs, es also splits enclitics (dámelo = da + me + lo). No match → no claim. Loaded on the first tap. Optional `script: { load() }` gives per-character notes (readings and example words from the pack's own tokens; §3.17 subset).

### 3.3 Answer normalisation (part of `AnswerChecker`)
| Pack | Normalisation (`normalise(input, {mode: 'strict'|'lenient'})`) |
|---|---|
| ja | NFKC except preserve ー and full-width punctuation in display; collapse spaces; katakana↔hiragana folding for reading answers; accept kana for a kanji target in reading/listening tasks; in writing tasks kana-only for a kanji target → `partial: 'minor'` unless the task allows kana; accept registered orthographic variants (行う/行なう) from pack data; ignore trailing 。 |
| fr | NFC; case-insensitive except proper nouns; apostrophe variants `'`→`’`; optional spaces before `;:!?`; lenient mode accepts missing/wrong accents with `partial: 'accent'` and error tag `ACC`; strict mode rejects. |
| es | NFC; case-insensitive; lenient accepts missing tildes (`partial: 'accent'`, tag `ACC`), `n` for `ñ`, missing `¿¡`; accepts both `-ra`/`-se` subjunctive, leísmo variants, vosotros/ustedes where the prompt allows (W17 §4.6). |

### 3.4 Answer checker
```ts
export interface Expected { forms: string[]; unitId: string; facet: FacetCode; register?: Register; allowKana?: boolean; features?: MorphFeatures }
export interface CheckResult { correct: boolean; partial: null | 'register' | 'accent' | 'minor'; acceptedAs?: string; errorTags: string[]; diff?: DiffSpan[] }
export interface AnswerChecker {
  check(answer: string, expected: Expected, opts: { mode: 'strict' | 'lenient' }): CheckResult;
  diagnose?(answer: string, expected: Expected): string[];      // e.g. wrong conjugation class → "GR-conj"
}
```
The checker uses the inflection engine to recognise "right lemma, wrong form" and tags it (`GR-conj`, `AGR-*`, `ACC`) for the error bank.

**Speech data (F-12, ADR-0034).** `SpeechData = { transcriptSensitive: string[] /* unit ids or task ids */; note: string }`. An item is transcript-sensitive only if a typical learner error changes the words a recogniser would write (wrong verb, wrong particle that is pronounced differently, wrong lexical item). Silent or near-silent differences (French past-participle agreement, many liaison and gender endings, Japanese homophones and pitch-only contrasts, Spanish tilde-only differences) are never on the list. Built at M5 by the pipeline (S9-style candidate generation + owner check); until then the list is empty and spoken items use `typedConfirm` or `selfCompare`.

### 3.5 Inflection engine (Tier B; golden-tested)
```ts
export interface Morphology {
  inflect(lemma: string, features: MorphFeatures): string[];              // all accepted forms
  paradigm?(lemma: string): Record<string, string[]>;
  deinflect(surface: string): { lemma: string; features: MorphFeatures; confidence: number }[];
}
```
| Pack | Scope | Golden fixtures (minimum) |
|---|---|---|
| ja | godan / ichidan / する / 来る / irregular (行く て-form, ある negative, いい); i-adjectives / na-adjectives; polite, negative, past, て, potential, passive, causative, causative-passive, volitional, imperative, conditional ば/たら; keigo pairs (sonkei/kenjō) as data table | 40 verbs × 14 forms + 10 adjectives × 8 forms + 30 keigo pairs, in `packages/packs/ja/fixtures/inflection.json` |
| fr | Data-driven verb engine (W16 §3.2–3.6): groups, stems, auxiliaries, past-participle agreement, gender/number of nouns and adjectives, elision/contraction/liaison for display and TTS text | W16 §3.9 list (verbs, agreement sentences, nouns/adjectives, elision, liaison) |
| es | Rule-table engine (W17 §4.1–4.5): regular endings, stem changes, yo-irregulars, strong preterites, future stems, orthographic changes, accent engine, enclitics; vosotros on; voseo flag off | W17 §4.7 fixture table + 30 accent-engine words + enclitic cases |
Rule: the engine is the only source of forms for cards, answer checking and TTS text; LLM-generated paradigms are never trusted (W5 §9).

### 3.6 Typography (display only; never applied to stored data)
| Pack | `typography.display(text)` |
|---|---|
| ja | full-width punctuation `、。「」！？`; `line-break: strict`; no letter-spacing; `palt` only in headings; `lang="ja"` on every JA node. |
| fr | U+202F before `; ! ?`, U+00A0 before `:` and inside `« »`; typographic apostrophe; `hyphens: auto` in reading view; numbers `1 000`, `3,5`. Function `frTypo`. |
| es | `¿…?` and `¡…!` paired, no inner space; `« »` first-level quotes; dialogue dash `—`; no space before `? !` (do NOT reuse `frTypo`). Function `esTypo`. |
Each typography function has unit tests (UI_SPEC §6).

### 3.7 Reading aids
| Pack | Aids |
|---|---|
| ja | Furigana (ruby) from build-time tokens, kanji-by-kanji alignment; modes `always` / `tap` / `never` / `auto-known` (hide for words with R ≥ 0.9); romaji hidden by default (setting "Show romaji"; when on, a small muted line under each TL line and in the word sheet, never for an open answer — ADR-0052 addendum 4; capability `romanisation { name, bcp47, load }`); hanzi-native branch: shinjitai/simplified/traditional contrast notes and false-friend flags from data. |
| fr | IPA on demand (Wiktextract/Lexique), liaison/enchaînement marks (‿) toggle, silent-letter shading toggle, gender edge colour + shape (never colour alone). |
| es | Stress mark highlighting (stressed syllable underline), syllable split view, IPA on demand. |

**As built (ADR-0052, Proposed).** `ReadingAids.annotate(segment)` returns ruby spans for one word from its build-time token reading; a reading that cannot be aligned with certainty gives no ruby (never a guess). Modes offered: `always`, `auto-known`, `never`; `tap` is not offered. Default by level (ADR-0073, optional `levelDefault`): `always` below N3 (and before any level estimate), `never` from N3 up; the learner's pick wins. `auto-known` hides the reading when the learner has evidence for the word's unit or the word's level lies below the learner's level (words outside the study units have no R). Remembered per language. FR/ES declare no reading aids until licensed data exists.

### 3.8 Prosody
| Pack | Model | Data | Display |
|---|---|---|---|
| ja | pitch accent (mora, downstep) | UniDic `aType`/`aConType` at build time; per-mora pitch from VOICEVOX `audio_query` saved with each clip | optional overline/drop marker (off by default); contour overlay in shadowing (PitchyScorer); minimal-pair sets (橋/箸/端…) after data verification |
| fr | stress group (final syllable), liaison | rule-based from tokens | rhythm-group marks in shadowing |
| es | lexical stress | accent engine (§3.5) | stress underline |

### 3.9 Input method
```ts
export interface InputMethod {
  ime: boolean;                      // true for ja: inputs must ignore Enter while event.isComposing / until compositionend
  accentBar?: string[];              // fr: é è ê ë à â ô û ù ç œ ï î « » ; es: á é í ó ú ü ñ ¿ ¡
  handwriting: 'none' | 'optional';  // ja optional (KanjiCanvas), via HandwritingRecognizer port
  inputAttrs: { lang: string; autocapitalize: 'off'; autocorrect: 'off'; spellcheck: false };
}
```

### 3.10 Register lexicon (Tier C)
- Marker lexicon per register (W18 §5.6): ja (です/ます, plain, contractions ちゃう/てる, kango-heavy stiffness), fr (ne-drop, `on`, `bagnole`, passé simple), es (`pa`, `tío`, `usted` vs `tú`).
- Contraction rule table for the natural layer (てしまう→ちゃう, je ne sais pas→chais pas, para→pa).
- Slang list with `freshness` and `lastReviewed`; yearly review (January) and volatile check (July).

### 3.11 Transfer maps (keyed learnerLanguage × target pack)
Trap tables are no longer "L1 tables": the pack ships `TransferMap`s per **source language** (any language a learner may know, including other target packs) × this pack (§8). The engine merges all maps for the learner's repertoire, weighted by level and distance (ALGORITHMS §23). Pairs without a curated map get a typology default. Examples shipped in v1: zh→ja, en→ja, de→fr, en→fr, fr→es, de→es, en→es (plus es→fr and ja→… as they are written).

### 3.12 Error taxonomy
`errors.tags: Record<string, { group: CoreErrorGroup; label: Record<supportLang, string>; drillHint?: string }>` — ja 32 tags (W9 §7.7) + `SP-*`; fr tags from W10 (AGR, PT, SJ, …); es tags incl. `ACC`, `INT-FR/EN/DE`. Every tag maps to a core group (ALGORITHMS §13).

### 3.13 Task catalogue
```ts
export interface TaskDef {
  id: string;                         // "T14" (ja), "FT-cloze" (fr), "ST05" (es)
  facet: FacetCode;
  format: 'choice' | 'typedShort' | 'typedSentence' | 'spoken' | 'listenOnly' | 'readOnly' | 'free';
  perception: boolean;                // only perception tasks may use 'choice' (ALGORITHMS §8.1)
  reorder?: boolean;                  // typed reordering (from core.grammar.sentence_build): never mastery-eligible
  coreType: string;                   // curriculum core type id; its format comes from §3.13a
  renderer: string;                   // key into apps/web task renderer registry
  contexts: PickerContext[];          // where it can run
  audioOnly: boolean;
  grading: 'auto' | 'llm' | 'stt' | 'self';
  mockOnly?: boolean;                 // e.g. JLPT ★ ordering, DELF MC — Mock-Exam mode only [ADR-0005] (★ ordering also in the Practice grammar quiz, §3.17g, ADR-0061)
}
```
CI rules: a task with `format: 'choice'` and `perception: false` must have `mockOnly: true`. No task may present a word bank or tiles, and no task name or note may mention tiles or a word bank (`check:packs` greps the task catalogue). Every task's `format` must equal the §3.13a mapping of its `coreType` or be a stricter production format (`typedShort` → `typedSentence` → `spoken`/`free`); a pack may never relax a mapping to `choice` unless the task is a perception task.

### 3.13a Curriculum core task type → `TaskDef.format` (binding, ADR-0028)
The curriculum (`shared/task_taxonomy.json`) uses `mcq`, `cloze`, `dictation`, `shadowing`, `summary`, `essay`, `oral_presentation`, `roleplay`, `debate`, `mediation_relay`. Those labels describe the source exercise, not the app format. The app format is this table. "Comprehension rule" = an open question answered with a short typed answer (support language allowed), auto-checked against accepted keywords; LLM-graded when a provider is enabled; otherwise self-compare with the model answer (weight 0.6, not mastery-eligible).

Word pieces (ADR-0047): the engine may offer any typed task on screen as a `pieces` answer (the answer's own tokens from the pack tokeniser, or the hyphen/apostrophe parts of one word — never letter chunks: a word the pack does not split stays typed, ADR-0047 addendum 3 — plus 2–3 near-miss distractors); this is an engine offer, not a catalogue format — `TaskDef.format` stays as mapped here, and `pieces` events are never mastery-eligible.

Grammar quiz (ADR-0061): the Practice grammar quiz (§3.17g) is pack data outside the task catalogue and outside sessions; it may use multiple choice with near-miss options (choose the grammar, which nuance fits, particle / small word), JLPT-style ★ ordering by tapping pieces, and tap-the-mistake. Its events (kind `quiz`) are Hard / Again at weight 0.5 and never mastery-eligible; the session task formats below are unchanged.

| Core type | Curriculum | App format | Notes |
|---|---|---|---|
| `core.script.recognition` | mcq | `typedShort` (glyph → type reading); audio → glyph variant = `choice`, perception | perception variant uses near-miss glyphs (e.g. つ/す/ず) |
| `core.script.typing` | cloze | `typedShort` | |
| `core.script.reading_card` | cloze | `typedShort` or `spoken` | |
| `core.script.component` | mcq | `typedShort` (type the character via IME or handwriting from a component description) | no tiles |
| `core.vocab.recognition` | mcq | `typedShort` (meaning recall: TL → gloss) | R facet |
| `core.vocab.listening` | mcq | `typedShort` (audio → gloss or transcription) | L facet |
| `core.vocab.gender_article` | cloze | `typedShort` | |
| `core.vocab.collocation` | cloze | `typedShort` | |
| `core.vocab.idiom` | mcq | `typedSentence` or `spoken` (complete/produce the expression in context) | |
| `core.vocab.false_friend` | mcq | `typedShort` (produce the right TL word in a context that triggers the false friend) | contrast card at first encounter |
| `core.vocab.loanword` | cloze | `typedShort` | |
| `core.morph.conjugation_typed` | cloze | `typedShort` | |
| `core.morph.conjugation_oral` | cloze | `spoken` (route per ALGORITHMS §3.1) | |
| `core.morph.form_spotter` | mcq | `typedShort` (produce the irregular form) | |
| `core.morph.counter_number` | cloze | `typedShort` | |
| `core.grammar.cloze` | cloze | `typedShort` | |
| `core.grammar.contrast_choice` | mcq | `typedShort` (produce the right member in context; no options shown) | |
| `core.grammar.transform` | cloze | `typedSentence` | |
| `core.grammar.sentence_build` | mcq | `typedSentence`, `reorder: true` (scrambled chunks shown as plain, non-tappable text; the learner types the whole sentence) | moves FSRS, never mastery-eligible |
| `core.grammar.error_fix` | cloze | `typedSentence` | |
| `core.grammar.error_bank` | cloze | `typedShort` | |
| `core.grammar.connector` | cloze | `typedShort` or `typedSentence` (rewrite) | |
| `core.grammar.spiral_linkback` | mcq | `typedShort` (produce the earlier-pass form, then the new one, in two contexts) | bridge retrieval |
| `core.register.rewrite` | essay | `typedSentence` (accepted variants; LLM when enabled) | |
| `core.register.situation_choice` | mcq | `typedSentence` or `spoken` (say what you would say; native options shown afterwards) | MC variant `mockOnly` |
| `core.register.reduced_form_decode` | dictation | `typedShort` — D facet, text route or audio route (ALGORITHMS §20) | audio route only with human recordings |
| `core.pron.minimal_pair` | mcq | `choice`, perception | facet A |
| `core.pron.prosody_card` | mcq | `choice`, perception | facet A |
| `core.pron.contour_production` | shadowing | `spoken`, grading `self` (visual pitch aid only) | never a pronunciation score gate |
| `core.pron.shadowing` | shadowing | `spoken`, grading `self` | exposure + self-report, not eligible |
| `core.pron.accent_variety_id` | mcq | `choice`, perception | |
| `core.listen.dictation` | dictation | `typedSentence` | |
| `core.listen.partial_dictation_native` | dictation | `typedShort` | |
| `core.listen.numbers_audio` | dictation | `typedShort` | |
| `core.listen.quick_response` | mcq | `spoken` or `typedShort` (answer the audio question) | |
| `core.listen.discourse_function` | mcq | `typedShort`, comprehension rule | |
| `core.listen.pragmatic_inference` | mcq | `typedShort`, comprehension rule | |
| `core.listen.gist_detail` | summary | `typedSentence` or `free` | |
| `core.listen.exam_mc` | mcq | `choice`, `mockOnly` | |
| `core.listen.extensive` | mcq | `listenOnly` (+ optional comprehension-rule question) | exposure |
| `core.read.timed` | mcq | `typedShort`, comprehension rule (timer only in Mock-Exam) | |
| `core.read.info_retrieval` | mcq | `typedShort` (find and type the information) | |
| `core.read.integrated` | mcq | `typedSentence`, comprehension rule | |
| `core.read.exam_mc` | mcq | `choice`, `mockOnly` | |
| `core.read.extensive_capture` | mcq | `readOnly` (reader with tap-to-capture) | exposure |
| `core.read.strategy_card` | mcq | `typedShort`, comprehension rule | not eligible |
| `core.speak.prompt_response` | oral_presentation | `free` (spoken) | LLM or self |
| `core.speak.retell` | summary | `free` (spoken) | |
| `core.speak.fluency_432` | oral_presentation | `free` (spoken), grading `self` | fluency, not eligible |
| `core.speak.backchannel_production` | roleplay | `spoken` | |
| `core.speak.roleplay` | roleplay | `free` | LLM |
| `core.speak.oral_exam_mock` | oral_presentation | `free`, `mockOnly` | |
| `core.speak.debate` | debate | `free` | |
| `core.speak.picture_description` | oral_presentation | `free` | |
| `core.speak.data_description` | oral_presentation | `free` | |
| `core.write.email_letter` | essay | `free` (typed) | writing coach |
| `core.write.essay` | essay | `free` (typed) | writing coach |
| `core.write.summary` | summary | `free` (typed) | writing coach |
| `core.write.synthesis` | summary | `free` (typed) | writing coach |
| `core.write.format_conventions` | cloze | `typedShort` | |
| `core.write.dialogue_completion` | cloze | `typedSentence` | |
| `core.write.paraphrase` | cloze | `typedSentence` | |
| `core.write.translation_check` | essay | `typedSentence` | |
| `core.mediation.relay` | mediation_relay | `free` | |
| `core.assess.probe` | mcq | `typedShort` / `typedSentence` / `spoken` (production by default, ALGORITHMS §6.4); `choice` only for perception cells | |
| `core.assess.mock_section` | mcq | `choice`, `mockOnly` | |
| `core.culture.capsule` | mcq | `typedShort`, comprehension rule (C facet: "why?" in a few words) | |
| `core.culture.pragmatics_card` | mcq | `spoken` or `typedSentence` (P facet: say what you would say) | native options afterwards |
| `core.aid.encoding` | mcq | `readOnly` (the aid is shown; the normal recall task follows) | no evidence |
| `core.aid.mnemonic` | mcq | `readOnly` (rescue hook shown; re-test follows) | no evidence |
| `core.aid.personal_sentence` | essay | `typedSentence` (LLM-checked when enabled) | |

The JA task "Sentence builder (word tiles, kana or kanji)" (T58) is therefore a typed-reordering task; the curriculum data must drop the words "word tiles" (request to the curriculum builder, `CHANGES_AFTER_REVIEW.md`). `NoticeData` for the recognition step = per grammar unit the meaning-bearing span in each practice context (`targetSpan` from S1 output).

_Engine offers outside this mapping (ADR-0047 word pieces, ADR-0072 listening): "pick the meaning" of a heard sentence and scene questions are perception tasks with near-miss options from the pack's `listen` capability (`content/listen/listen.json`); weak evidence only (Hard / Again at 0.5), never mastery-eligible._

### 3.14 AI profile (used inside runtime prompts, PROMPTS.md)
`{ tutorNotes: Record<l1, string>; registerDefault: string; forbiddenProduction: string[]; varietyRule: string; personaIds: string[]; correctionExamples: FewShot[] }` — e.g. ja: "default です/ます with strangers; flag kango-stiff casual text for zh natives"; fr: "default vous with strangers; tu among peers"; es: "Castilian forms, vosotros, tú with peers".

### 3.15 Culture data
Calendar events (`c_calendar`), capsules, pragmatics scenes, proverbs, poems (PD with `pd_basis`), strands with 3P tags, myth blocklist ids (CONTENT_PIPELINE §5.5). Only `approved` items ship (or visibly `unreviewed`).

The seasonal calendar capability is `calendar?: { load(): Promise<PackCalendar> }`: it loads on demand, like the Library, glossary and hooks, so calendar data stays out of the start-up bundle (UI_SPEC §10). `PackCalendar.homeRegions: string[]` names the language's own region(s) (ISO 3166-1, e.g. `["JP"]`; several allowed); it is the calendar's default region until the learner picks one, and each must appear in some event's `regionScope` (ADR-0057, amending ADR-0010; the device region stays a manual choice).

### 3.16 World definition (from W7b §6)
Journey places may carry optional `scene.landmarks` (ADR-0100: shape from a closed list, position, optional scale, optional `over`), drawn by the 3D Trip and Me; a pack that sets them for one place sets them for all. Worlds, mascots, progress metaphors (stamp book / carnet / mosaic …), sound kits, scenes and story-season frames are generic slots; a pack fills them.
```ts
export interface WorldDefinition {
  id: string;                         // = pack id, used as data-world
  fonts: { role: 'display' | 'text' | 'script' | 'ui'; family: string; licenceId: string; subset: string }[];
  mascots: { id: string; svg: string; expressions: ['neutral','happy','wow','oops-kind','thinking','sleepy']; voiceSheet: string }[];
  progressMetaphor: { id: 'stamp-book' | 'carnet' | 'mosaic' | string; collectibles: { id: string; category: string; svg: string; backText: Record<string,string> }[] };
  sounds: { cue: 'tap'|'correct'|'retry'|'milestone'|'panel-complete'|'record-start'|'record-stop'|'session-end'; file?: string; synth?: string }[];
  scenes: { id: string; line: string; audioClip: string; illustration?: string; season?: string }[];   // ≥ 24 (immersion floor WORLD_SCENE)
  transition: 'wipe' | 'flip' | 'fade';
  // (ornament sprite, mascot lines and colour themes removed 9 Dec 2026 with the ADR-0048 look; ADR-0056 shows the mascot only where it stands alone)
  culturalReviewNote: string;         // path
}
```

### 3.17 Script aids and memory aids (generic memory toolkit)
```ts
export interface ScriptAids {                     // optional capability; packs whose script the learner may not read
  scripts: string[];                              // e.g. ['Hira','Kana','Hani-ja']
  tracks: Record<'skip' | 'full' | 'meaningKnown', { unitGroups: string[]; facetEmphasis: Partial<Record<FacetCode, number>>; cardTypes: string[] }>;
  applyTrack(script: string, track: 'skip' | 'full' | 'meaningKnown'): void;   // reorders/weights; never removes units
  unitsWithTransferredMeaning(tracks: Record<string, string>): string[];
  families?: { id: string; kind: 'phonetic-component' | 'radical' | 'spelling-pattern'; memberUnitIds: string[]; rule: Record<string,string> }[];
}
export interface MemoryAids {                     // W13 toolkit as data; every pack provides what applies
  hardClasses: string[];                          // unit classes that get Tier-B aids at first encounter (e.g. ja readings, fr gender exceptions, es ser/estar)
  mnemonicPool: { unitId: string; type: 'keyword' | 'component' | 'chant' | 'image'; text: Record<string,string>; status: 'suggested' }[];
  chants?: { id: string; set: string; audioClip: string }[];    // closed paradigms (counters, verb endings, nasals…)
  palaceSets?: { id: string; orderedUnitIds: string[] }[];
}
```
Instances: ja `scriptAids` = kana tracks + kanji tracks (`full` for non-hanzi readers; `meaningKnown` = readings-first with phonetic-component reading families, shinjitai contrasts); fr/es `scriptAids` = none (Latin script → track `skip` for Latin readers; a Cyrillic-only reader would get a `full` Latin track if a pack declared one); `memoryAids.hardClasses` ja: irregular readings/jukujikun/counters; fr: gender exceptions, nasals, faux amis; es: ser/estar, por/para, gender exceptions, stress/tilde.

### 3.17b Dialogue waves, branching audio, word blending (generic capabilities)
`dialogueWaves`, `branchingAudio` and `wordBlend` are on the park list **[P]** (built after the ES pilot); packs declare them `none` until then.
- `dialogueWaves` (W21 §5, Assimil-style): each story/dialogue text marks lines usable for wave 2 (`productionCue: true`) and provides support-language cue text per line; audio for both. Engine: ALGORITHMS §24.
- `branchingAudio` (W21 BB8): story chapters (never drill chapters) may include choice points `{ prompt, cueClip, options: [{label, branchId, button: 'next'|'previous'}] }` with pre-rendered branches (2 options max per choice point so headset buttons can choose) and an audio cue before each choice window. Engine: ALGORITHMS §12.
- `wordBlend` (W21 §7): reverse gloss index `supportLang lemma → target unitId` for blending pasted known-language articles. Engine: ALGORITHMS §25. `basic` = nouns only.
- `inlineCultureNotes`: dialogue lines may carry `cultureNoteIds` (anchored notes shown as a small marker on that line; satisfies CULTURE_TOUCH).
- Perception task "tap the words you heard" (`format: 'choice'`, `perception: true`): the learner hears a sentence and taps the words that occurred from a grid whose distractors are near-misses (minimal-pair neighbours, homophones, reduced vs full forms) generated from the pack phonology/register tables. Evidence goes to facet L at choice weight; never mastery-eligible (ALGORITHMS §8.1).

### 3.17c Memory hooks, session themes and media corner (optional capabilities `hooks`, `themes`; ADR-0053 Proposed)
```ts
hooks?:  { load(): Promise<PackHook[]> };   // content/hooks/hooks.json, loaded on demand
themes?: { load(): Promise<PackThemes> };   // content/hooks/themes.json ({ themes, media }), loaded on demand
interface PackHook { id: string; unitId: string; kind: 'mnemonic' | 'media' | 'culture' | 'contrast' | 'scene';
  text: Record<string, string>; tl?: string; work?: { title: string; medium: string; year?: number };
  factCheck?: 'not-rechecked'; pd?: string; review: 'unreviewed' | 'approved' }
```
- **Hooks** are 1–2 short teaching notes per unit, in every support language: a mnemonic (sound-alike, component story, etymology), a media anchor (a named, widely known work in which learners have met the item), a culture anchor (a custom or set phrase), a contrast (a common confusion pair) or a tiny vivid scene. They are **not evidence**: shown on the new-item card, after a miss or an "almost", and in the Library unit page — never while a recall, pretest, notice or clean-run answer is open (core `hookMoment`; honest mastery, ALGORITHMS §8). Mnemonic and scene hooks also feed the §14 lapse-rescue suggestions when a pack has no `memoryAids.mnemonicPool` (`poolFromHooks`).
- **Themes** ("scene of the day", ALGORITHMS §9.7) name one floor scene and one floor culture item of the pack, a TL title, a one-line through-line and a playful framing of the copy-typed output, optionally a media tip and a callback to one of the pack's own retellings or story chapters.
- **Media corner**: tips `{ id, medium, title, level, note }` — a work to watch, read or listen to next, with a level label of the pack's framework. No links, no automatic outbound call (golden rule 9).
- **Copyright boundary (binding, pipeline blockers):** works, people and media are named and described in our own words; nothing longer than a short title is quoted (`long-quote`: more than 6 words or 14 CJK characters inside quotation marks, unless the hook records a public-domain basis in `pd`); no links (`link`); no dialogue, lyrics, images, logos or audio. Facts from general knowledge carry `factCheck: 'not-rechecked'` and the UI says so. All content ships "AI-drafted, unreviewed" with `content/hooks/PROVENANCE.md` (own content, PRIVACY_AND_LICENSES §5.3).
- Authoring: `tools/content-pipeline/generated/<pack>/hooks.json` → `pnpm content:hooks <pack>` (schema, QC, assembly). `pnpm check:packs <id>` checks shipped hooks and themes in both tiers.

### 3.17g Grammar quiz (optional capability `quiz`; ADR-0061)
`quiz: { load(): Promise<PackQuiz> }` loads `content/quiz/quiz.json` on demand (pack data, not in the install budget): `{ join, items }`, `join` = what glues order pieces and mistake parts (`" "` or `""`). Every item names the grammar `unitId` it tests (the learner sees it only once that unit has an active card), an `explain` text in every app language (en / de / zh) and `review` (`ai-draft` until a native check, then `approved`). Types: `choose` (gap + 3–4 grammar options + one note per option: why it fits / which confusion it is), `nuance` (gap + 2–3 similar points + a `situation` in the app languages; `explain` is the compact comparison), `particle` (gap + 3–4 particles / small words), `order` (4 `pieces` in the right order + the `star` index; right when the ★ piece is right), `mistake` (sentence as whole-token `parts`, the `wrong` index and the `fix`). Wrong options are near misses (plausible confusions); all content is original (only the style of JLPT-prep material is borrowed). Schema and cross-checks: `@lw/core/quiz-schema` (`packQuizSchema`, `checkPackQuiz`); `check:packs` requires ≥ 6 items per type once a pack ships the file, and each pack has checker golden fixtures for every type.

### 3.17f Task cues (optional capability `cues`; ADR-0059)
```ts
cues?: { load(): Promise<PackTaskCues> };   // content/seed/cues.json, loaded on demand
interface PackTaskCues { kind: 'means' | 'shows'; items: Record<unitId, { p: string /* pattern, TL */; m: Record<lang, string> /* plain meaning */; find?: true /* ADR-0092: m describes the grammar — the notice step says "Find: <p>" */ }> }
```
Plain words a session card uses to say what to do, in the app language only: the fill-the-gap "Show the pattern" hint ("Use the pattern 〜に限って — 'just when (unluckily)'") and the notice instruction ("Tap the words that mean …"; `kind: 'shows'` → "Tap the words that show: …" for points described by their form, e.g. fr/es grammar). Every seed grammar unit gets a pattern and a meaning in every support language; AI-drafted, own words, unreviewed (the file says so). Missing → the unit gloss with bracket notes and placeholders removed (core `plainGloss`). Not evidence; the pattern hint counts as a hint (ALGORITHMS §3.3). `pnpm check:packs <id>` checks it in both tiers.

### 3.17d Journey: rail, guide and places (optional capability `journey`; ADR-0056, look accepted 7 Dec 2026, rest Proposed)
```ts
journey?: { load(): Promise<PackJourney> };   // content/journey/journey.json, loaded on demand
interface PackJourney { version: 1;
  rail: { line: JourneyText; service: JourneyText; origin: { city: JourneyText; station: JourneyText } };
  palettes: { day: JourneyUiPalette; night: JourneyUiPalette };            // 18 UI_SPEC §4.2 colours + frame, bar, onBar, onBarMuted, stamp
  scenePalettes: { day: JourneyScenePalette; night: JourneyScenePalette }; // colours of the drawn scenes (decoration)
  reading?: { font: string /* unquoted CSS font list */; lineHeight: number; size: string /* rem */ };  // UI_SPEC §6 reading type
  guide: { id: string; name: JourneyText; role: Record<string, string>; portrait: GuidePortrait;
           greetings: (JourneyText & { id: string; placeId?: string })[] };
  places: { id: string; city: JourneyText; name: JourneyText; station: JourneyText; themeIds: string[];
            scene: PackScene; review: 'unreviewed' | 'approved'; factCheck: 'not-rechecked' | 'checked';
            realLife?: { tips: JourneyText[]; checked: string /* YYYY-MM-DD */ } }[];
  upcoming?: { stops: UpcomingStop[];                                     // after the places, same line
               lines?: { line: JourneyText; origin: UpcomingStop; stops: UpcomingStop[] }[] } }  // separate lines
interface UpcomingStop { id: string /* <lang>.upcoming.<slug> */; city: JourneyText; station?: JourneyText; line?: JourneyText }
interface JourneyText { text: string; gloss: Record<string, string> }       // target language + every support language
```
- **One local guide per language** and at least one **place**. A place is the scene of the normal mixed session (it names the pack's §3.17c session themes that play there); it is not a lesson and owns no items. Place ids (`<lang>.place.<slug>`) are permanent: the learner's passport stamps are keyed by them.
- **Rail feel from data:** line, service and station names and the train's colours come from the pack, so each country's railway looks and reads like itself; the shell contains no language data.
- **Scenes are numbers, not pictures:** a ground grid (`g` green, `r` road, `p` paved, `w` water, `t` track) and parts of the app's isometric kit (house, shop, station, stall, tree, lantern, bridge, train, gate, table, sign, person), the guide standing in it exactly once, plus a distant layer (hills, skyline or coast). The guide's portrait is a list of parts and colours. No image files, so no licence rows.
- **Reading type (optional):** the target language's reading face, line height and size (UI_SPEC §6), set on the root with the palettes in day and night; it replaced the reading type of the removed ADR-0048 colour themes (owner decision 9 Dec 2026). Without it the base type is used.
- **Palettes:** every text pair of the day and night UI palette meets WCAG AA (test `apps/web/src/ui/worlds/journeyAa.test.ts`, reports `docs/worlds/AA-journey-<pack>.md`).
- **Honest labels:** places and guide lines are AI-drafted (`review`), real-world names are not re-checked until someone did (`factCheck`); the Journal shows the note. Provenance: `content/journey/PROVENANCE.md`.
- **Real-life tips (optional, ADR-0056 addendum):** `realLife` gives 1–4 short target-language tips for visiting the real place (each glossed in every support language, at most 120 characters, no links) and the day the facts were checked. The stamp moment shows them as "If you go there — or have been" with the translation on request and "Checked <date> — opening times can change". Sources go in `PROVENANCE.md`, never into the app; a pack without the field shows no card.
- **Upcoming cities (optional, owner decision 9 Dec 2026, ADR-0056 P11):** `upcoming` names cities further along the line (city, station, the train that reaches it — each glossed in every support language, no links) and optional separate `lines` elsewhere, each with its own start. The trip map shows them faded after the places as "Not written yet": never a button, no visits, no lock wording; a stamp never counts for them (core `tripStops` state `unwritten`). A separate line is drawn on its own, never joined to the main line. Ids are `<lang>.upcoming.<slug>` and never equal a place id; when a city becomes a real place it gets a place id and leaves the list. Sources and confidence go in `PROVENANCE.md`, never into the app.
- Checks: shape and cross-checks `@lw/core/journey-schema` in each pack's `test/journey.test.ts`; `pnpm check:packs <id>` in both tiers.

**Story (optional `plot`, ADR-0062).** `plot?: { load(): Promise<PackJourneyPlot> }` reads `content/journey/plot.json`: `{ version: 1, review, title, chapters: { id, stop, goal, clue, visits?, start?, end? }[], threads?: { id, title, line, chapters }[] }`. One chapter per trip stop in trip order (the places, then `upcoming.stops`); a chapter at a place has `visits` (stamps that close it), a `start` and an `end` scene of 3–5 lines; a chapter at an upcoming city has neither and shows as "coming". `threads[i]` follows `upcoming.lines[i]`. Every text is a `JourneyText` with all support languages, no links, ≤ 140 characters per line. Checked by `checkPackPlot` and `check:packs`. A JA pack adds the lines to the tokeniser for tap words and ruby.

### 3.17e Library corner (optional capability `corner`; ADR-0058 Proposed)
```ts
corner?: { sentenceSeparator: string; load(): Promise<PackCorner> };   // content/corner/corner.json, on demand
interface PackCorner { articles: CornerArticle[]; media: CornerMediaCard[] }
interface CornerArticle { id: string /* <lang>.corner.a.<slug> */; level: string; topic: string; title: StoryText;
  paragraphs: StoryLine[][] /* sentence ids <id>.pN.sNN, glossed, clip when rendered */; notes: { tl: string; note: Record<string, string> }[];
  questions: { id: string; prompt: StoryText; answer: StoryText }[]; provenance: 'ai-drafted';
  factCheck: 'not-rechecked' | 'checked'; review: 'unreviewed' | 'approved' }
interface CornerMediaCard { id: string /* <lang>.corner.m.<slug> */; kind: 'youtube' | 'film' | 'series' | 'anime';
  title: { original: string; romanised?: string; translated?: Record<string, string> }; creator: string; level: string;
  description: Record<string, string>; why: Record<string, string>; phrases: { text: string; gloss: Record<string, string> }[];
  url: string /* https only */; linkKind?: 'trailer' | 'official' | 'wikipedia' | 'channel' /* what url opens (ADR-0058 decision 1) */; checked: string /* YYYY-MM-DD */; tipId?: string /* ADR-0053 media tip */;
  factCheck: 'not-rechecked' | 'checked'; review: 'unreviewed' | 'approved' }
```
- **Articles**: our own timeless easy-news-style texts (no publisher text, nothing tied to a date or current event), 2–6 paragraphs; length `CORNER.articleWords` (80–180 words) for scripts with spaces or `CORNER.articleChars` (200–400 characters without punctuation) for scripts without; 3–8 notes that occur in the text; 1–3 open questions with a possible answer (never multiple choice, never graded). At least 6 articles across at least 2 levels.
- **Media cards**: at least 6; a learner channel, film, series or anime named and described in our own words; 3–5 phrases that are our own sentences on the card's theme; one https link — a YouTube card its official channel; a film, series or anime the official trailer on the official channel of the studio, distributor or broadcaster (target language where available), else the work's official page, else its Wikipedia article in the target language (ADR-0058 decision 1, owner 7 Dec 2026); never a shop, stream, affiliate, piracy, fan-upload or aggregator page, no tracking parameters — with `linkKind` saying which, verified on the `checked` date; `tipId` when the card extends an ADR-0053 media tip.
- **Copyright boundary**: as §3.17c (no quotes over 6 words / 14 CJK characters, no links inside any text, no dialogue, lyrics, subtitles, images, logos or thumbnails).
- **Never evidence**: nothing in the corner feeds FSRS, ratings or mastery. Links open only on the learner's tap (`ExternalLinks` port).
- Checks: Zod schema and cross-checks in core (`@lw/core/corner-schema`: ids, every support language, pack levels, lengths, links, quotes, urls, dates, tips) in each pack's `corner.test.ts`; `pnpm check:packs <id>` (both tiers) checks counts, ids, glosses, phrases, urls, labels and `content/corner/PROVENANCE.md`.
- Authoring: `tools/content-pipeline/generated/<pack>/corner.json` (format `corner-content@1`, tuples `[tl, en, de, zh]`) → `pnpm content:corner <pack>`; the corner's TL lines are in the token (ja) and glossary builds and in the audio job list (`pnpm audio:render <pack>` re-assembles the corner with clips).

### 3.19 Dialogues for the built-in partner (optional capability `dialogues`; ADR-0093)
`dialogues: { load(): Promise<PackDialogues> }`, data in `content/dialogue/dialogues.json` (`{ version: 1, dialogues }`; Zod schema `@lw/core/tutor-schema`). A dialogue is a graph of nodes: each node has a `partner` line, an `again` line ("¿Perdón?"), and `intents` (what the learner can say: a meaning per support language, ≥ 6 `accepts` target-language lines, optional `required` word groups of alternatives, a `next` node, and a `model` line with gloss and clip). End nodes have `end: 'goal' | 'close'`. Per pack: ≥ 6 dialogues from the first level up to about B1/N3, set at places of the pack's journey (`placeId`), the longest path 5–8 learner turns, ≥ 2 branch nodes, ≥ 1 `surprise`, every partner / again / model line glossed in every support language, the register right for the place (`register`), `review: 'unreviewed'` until a person approves, `provenance.generator` recorded. A pack with two varieties (Spanish, ADR-0078) accepts both in `accepts`. The pack text capability (`normalise`, optional `segmentWords`, `lemmaCandidates`) is all the engine needs; nothing else is language-specific. Audio: partner, again and model lines are voiced with the pack's voice (same clip hash as every clip); a line without a clip is shown as text. Checks: `dialogueGraph` (reachable, can finish, no cycles, forms match their own intent and no sibling) in the pack's `tutor.test.ts`; `pnpm check:packs <id>` (counts, glosses, forms, review, clips).

### 3.20 Free chat (optional capability `chat`; ADR-0098)
`chat: { load(): Promise<PackChat> }`, data in `content/chat/chat.json` (Zod schema `packChatSchema`, `@lw/core/tutor-schema`), first created from `tools/content-pipeline/chat-src/<pack>.chat.txt` by `node src/chat/build.ts <pack>` and edited by hand from then on: the JSON is the source of truth, the tool refuses to overwrite it (lines are `target // en // de // zh`; every line is a complete, grammatical, reviewed-by-reading sentence; the engine never joins words into a sentence of its own). Slots are only `{name}`, `{place}` and `{word}` (a name or place the learner typed, or one quoted short word); a line with a slot has no clip.
- `persona`: **the pack's story guide** (ADR-0062: `es.guide.carmen`, `fr.guide.margaux`, `ja.guide.haruko`), not a new person. The fact sheet (`about`: name, age, from, live, how, job, like, family, pet, hobby, food, weekend, language) is consistent with the plot (Carmen shops at the market in Valencia, her grandmother Lola's notebook, cousin Lucía in Mexico; Margaux lives in the Croix-Rousse in Lyon, granny Jeanne's notebook; Haruko runs a tea stall in Kyoto, her grandmother's travel diary).
- `cues`: phrase lists the pack author writes in its own language (like, dislike, plan, past, yes, no, greet, thanks, bye, ask, back, feelGood, feelBad, dunno) and regular expressions that capture a `name` and a `place`. Matching uses the pack's own `text.normalise` and `lemmaCandidates`; scripts without spaces match as substrings; a word is matched with a one-letter slip only from 5 letters on (topic words from 7), so short words never match by accident.
- `topics` (12–20, about 15): `words` (≥ 8, the words that open the topic), `open`, `ask` (≥ 2 follow-up questions), `react` by mood (`like`, `dislike`, `mention`, `plan`, `past`), `mine` (what the guide answers to "and you?"), `recall` ("you said you like…"), `tries` (≥ 2 possible replies, used only as help step 3).
- `meanings` (≥ 12): what a learner line *means* (good news, bad news, opinion, agreement, "say it again", "wait", apologising, excited…): `examples` (≥ 4 learner lines, matched with the dialogue `IntentMatcher`) and `react` lines that fit any statement of that kind. More meanings, not more wordings.
- `general`: start, greet, thanks, bye, feelGood/feelBad, yes/no, nameKnown, placeKnown, unclear (the honest "I did not understand"), echo, deflect, dunno, bridge, close, already, ack, tries. About 150–200 distinct partner lines per pack at A1–A2 (some B1); glossed in every support language.
- `review: 'unreviewed'` until the owner approves; `provenance` records the generator.
- Completeness (`pnpm check:packs <id>`, `check-packs-chat.mjs`, and the pack's `chat.test.ts` with `checkChat`): persona is the story guide; every pool filled (no unreachable line); every topic word is read as its topic and every `try`, `ask` phrase and `meaning` example is understood; no duplicate id or text; slots only the three; lines that end a turn are questions (no dead end); glosses everywhere; clips are a warning, not a failure (a line without a clip is shown as text).
- The engine (`ChatEngine`, `@lw/core/tutor`) is deterministic (`Rng`), has no language literal, and never repeats a line. It does not follow long or complex sentences, understands no grammar, finds topics by keywords, and cannot answer open questions: it says so honestly.

### 3.20a Call portrait (optional capability `portrait`; ADR-0104)
`portrait: { load(): Promise<PackPortrait> }`, data in `portrait/portrait.json` next to the picture files, all made by `tools/content-pipeline/py/portrait_kit.py`: `files` (hashed WebP names of the base picture, the depth map and, optionally, the mouth "slightly open", mouth "open" and blink layers), `size`, the face boxes `face` (centre and radius, fractions of the picture), `mouth` and `eyes` (rectangles), and optional `voiceHints` (words of a device voice name that fit the guide, best first). The files are hosted at `portraits/<lang>/<file>`, outside the install precache; the call screen fetches them when a call opens. The picture is the pack's story guide (the chat `persona`), an illustration, never a photo and never a real person. Optional: without it the call shows the drawn `GuidePortrait`. A pack lists its pictures in `DESIGN_PROVENANCE.md` and `licence-ledger.csv`.

### 3.18 Exam frameworks and placement
```ts
export interface ExamMapping { framework: string; receptionOnly?: boolean /* e.g. JLPT */; levels: { code: string; d: [number, number]; cefrApprox: string[] /* official range, e.g. N2 ['B1','B2'] */; confidence: 'official'|'approximate'|'informal' }[]; mockTaskIds: string[] }
export interface ExamFrameworks { mappings: ExamMapping[]; mockExamSets: { id: string; framework: string; level: string; taskIds: string[] }[] }
```
Instances: ja JLPT N5–N1 (+ JFS can-dos), `receptionOnly: true`, `cefrApprox` from the Japan Foundation table (N1 B2–C1, N2 B1–B2, N3 A2–B1, N4 A2, N5 A1; confidence `official`); fr DELF/DALF A1–C2; es DELE/SIELE A1–C2. The self-rated level seeds θ from `cefrApprox` (ALGORITHMS §6.5). Placement (frontier probing, ALGORITHMS §6.4) needs only `placementOrder`, spiral threads (from the curriculum) and production task formats — the same for every pack.
**Mock exams (F-34):** pipeline stage S13 and `mockExamSets` for a framework are built only after the owner has manually checked that framework's official sample papers (format, sections, timing) and recorded the check (date, URL) in the pack's `examFrameworks` data. DELF/DELE formats are unverified until then (REVIEW C-17).
**Yes/no vocabulary test:** `vocabTest.pseudowords` ≥ 100 phonotactically legal non-words, generated by a script from pack rules and rejected if found in any pack dictionary (CONTENT_PIPELINE S14).

---

## 4. Pack completeness checklist (CI: `pnpm check:packs <id>`)

A pack fails CI unless every applicable line passes. `pilot` packs may mark lines with † as `basic`. The **`seed` tier** (M1–M2b, seed slices only) checks identity, the content lines for the seed slice's units, the seed-lexeme rule of §9.1 and the floor starter set of §9.1 instead of the immersion-floor, calendar and commute lines.

**Identity and manifest**
- [ ] Manifest validates (Zod); `id` matches folder; tier set; milestones marked approximate.
- [ ] Every `licences[]` entry has a row in `licence-ledger.csv` and a licence text in `assets/LICENSES/`.

**Content (from curriculum + pipeline)**
- [ ] Every unit has `difficulty`, `prereqs` (ids resolve, acyclic, no prereq with higher difficulty), `facetPlan`.
- [ ] Every unit in the release slice has a non-empty `meaning`, `examplePattern` and `commonError` (teaching fields; QC Q21) — the context generator needs them.
- [ ] Tracked units (grammar, chunks, active lexemes) have 6–10 own contexts with audio, ≥ 1 held-out (≥ 2 when ≥ 9). Receptive-only lexemes have 2–3 own text contexts + 1 clip and an effective pool (own + borrowed) ≥ 6 with a reserved borrowed held-out, or are flagged `contextPoolShort` (ALGORITHMS §5).
- [ ] Reachability: the manifest states `frontier.thetaMax` = 100 + the pack's largest skill offset (incl. overrides and unit offsets), and for every non-recognition unit and mastery facet `d + offset ≤ thetaMax` (curriculum validator V21; ALGORITHMS §6.1 reads this value and has no formula of its own); the frontier property test passes on the pack data.
- [ ] Context sentences cover ≥ 3 registers or situations for production units (where the unit is register-neutral).
- [ ] Every context of a tracked unit has a TL audio clip (or is flagged `noAudio` with reason) and glosses in every `supportLanguages` entry; receptive-only lexemes have one clip.
- [ ] Every shipped item is either `approved` or carries the visible label "AI-drafted, unreviewed" (CONTENT_PIPELINE §4.1).
- [ ] `contentCeiling` stated (§9.4) and `releaseSlices` defined (§9.1).
- [ ] ja: every context has build-time tokens + readings + accent; no LLM-supplied reading survives QC.
- [ ] QC report attached (`tools/content-pipeline/reports/<id>-<version>.json`) with zero `blocker` findings.
- [ ] Immersion-floor fillers: ≥ 24 world scenes, ≥ 50 natural-layer items, ≥ 30 natural-speed passages meeting ALGORITHMS §9.1 (`NATURAL_MOMENT_MIN`, coverage at the slice's level), ≥ 30 culture touches (capsules/proverbs/calendar), output prompts for every context type (†: ≥ 12 scenes, ≥ 20 natural, ≥ 15 culture).
- [ ] Speech: `speech.transcriptSensitive` present (may be empty before M5); `vocabTest.pseudowords` ≥ 100.
- [ ] Seasonal calendar: ≥ 20 events with date rules and region scope (†: ≥ 10); `homeRegions` names the language's own region(s), each with events.
- [ ] Commute: ≥ 200 audio drills with answer clips and loudness-normalised audio (†: ≥ 80).

**Transfer and typology**
- [ ] `typology` complete (§8.1); `hoursByCategory` for categories 1–5 with a source.
- [ ] Curated TransferMaps for every source language in the pack's `supportLanguages` (§8.2), each with ≥ 30 cognates (if the pair has cognates), ≥ 20 false friends (if any), grammar-cluster effects for every cluster with a known contrast, and phonology entries.
- [ ] `computeTransferProfile` fixture tests pass for at least 3 synthetic repertoires (one close, one medium, one distant).

**Code capabilities**
- [ ] `tokeniser`, `answerCheck`, `typography`, `inputMethod`, `errorTaxonomy`, `voices`, `world`, `supportGlosses` ≥ `basic`.
- [ ] `inflection` = `full` with golden tests green (†: `basic` with ≥ 80 % of fixtures).
- [ ] Typography unit tests green. Normaliser property tests green (idempotent: `normalise(normalise(x)) === normalise(x)`).
- [ ] Task catalogue: no non-perception `choice` task outside `mockOnly`; every task's format matches §3.13a; no task name/note mentions tiles or a word bank; every renderer key exists in `apps/web`.

**World**
- [ ] Light + dark tokens for the default theme with an AA contrast report (all text pairs ≥ 4.5:1, UI ≥ 3:1).
- [ ] 3 font roles with licence files and the glyph test string rendered (W7b §2.1 for es; full-width + kanji sample for ja; French accents + œ for fr).
- [ ] Mascot rig with the 6 mandatory expressions, ≤ 10 KB; reverse-image/originality check logged in `DESIGN_PROVENANCE.md`.
- [ ] Progress metaphor with ≥ 12 collectibles; 8 sound cues (synthesised or CC0), ≤ 150 KB.
- [ ] Cultural-review note present.

**Budgets**
- [ ] Core shard ≤ 5 MB; each audio shard ≤ 25 MB; fonts on first load ≤ 150 KB.

---

## 5. How to add a new language (step by step, for Claude Code)

1. **ADR**: write `docs/decisions/ADR-00NN-add-<id>.md` (variety, support languages, frameworks, licence sources, tier = beta).
2. **Scaffold**: `pnpm pack:new <id>` copies `packages/packs/_template/` (manifest, capability stubs returning `none`, empty world).
3. **Tier A first**: manifest identity; `segmentWords` (Intl.Segmenter fallback); `normalise`; `alwaysKnown` list; browser TTS voice check; a dictionary source with a commit-safe or runtime licence; error taxonomy mapped to core groups. Run `pnpm check:packs <id>` — beta passes with Tier A.
4. **Curriculum**: produce `spec/curriculum/<id>/` with the shared schema (continuous difficulty, prereqs, spiral). Never invent a new schema field without an ADR.
5. **Tier B**: inflection engine from rule tables + golden fixtures (write fixtures FIRST, then code until green); deinflection; reading aids.
6. **Content**: run the pipeline (`CONTENT_PIPELINE.md`): contexts with held-outs, glosses, QC, audio pre-generation with a licence-checked voice.
7. **World**: journey palettes (day/night + AA report, §3.17d) and reading type, fonts with glyph test, mascot rig (original; provenance entry), progress metaphor, sound kit, scenes, transition style, cultural-review note.
8. **Tier C**: prosody, register lexicon + natural layer, culture data with fact-check pipeline, AI profile, typology + curated TransferMaps for the source languages you support (others fall back to typology defaults), script/memory aids, exam mappings, story season, PD readers/media canon.
9. **Licences**: ledger rows, NOTICE/CREDITS entries, runtime datasets declared with CORS-tested URLs.
10. **Promote**: when the checklist passes for the target tier, set `tier` to `pilot` (badge) or `full`; publish the pack to the packs site; register the pack in `apps/web/src/app/packRegistry.ts` (one line).

---

## 6. Built pack layout (packs site)

```
lingua-worlds/packs/<id>/<version>/        (after a split: lingua-worlds-packs/<id>/<version>/, same origin)
  manifest.json
  core/units.json  core/contexts-000.json …       # required shard (≤ 5 MB)
  content/texts-<range>.json  content/culture.json  content/calendar.json  content/media.json
  dict/<prefix>.json                               # lazily loaded dictionary shards (by first kana / letter)
  pd/<workId>.json                                 # public-domain originals + retellings (with provenance)
  audio/manifest-<shard>.json                      # clipHash → {durMs, loudnessLUFS, voiceId, pitch?: number[]}
  audio/<hash[0:2]>/<hash>.opus                    # Opus mono 24–32 kbps, −16 LUFS integrated
  support-audio/<lang>/<hash[0:2]>/<hash>.opus     # optional cue audio in support languages
  transfer/<sourceLang>.json                       # curated TransferMaps (installed only for languages in a local repertoire)
  LICENSES/ CREDITS.md
```
The app downloads `core` on enable; other shards on demand ("Download for offline" with size shown). Clip ids are content hashes of `(voiceId, text, rate, engineVersion)`, so regenerating unchanged text reuses files.

---

## 7. Capability matrix (how each pack instantiates each generic capability)

Every row is a generic capability. "ES proof" = the acceptance check that must pass with ES data before the capability counts as done (TEST_PLAN §8).

| Capability (engine or pack) | JA (full) | FR (full) | ES (pilot) — proof |
|---|---|---|---|
| Identity / variety | ja-JP, Tokyo standard; Kansai etc. recognition-only | fr-FR; Québec/Belgian recognition-only | es-ES Castilian, vosotros on; LatAm recognition-only — manifest validates, LatAm items never produced |
| Typology (§8.1) | Japonic, SOV, agglutinative, pitch accent, no gender, grammaticalised honorifics, kanji borrowed from Hani | Romance, SVO, fusional, stress-final, m/f, T–V | Romance, SVO (flexible), fusional, stress, m/f, T–V with vosotros — `computeTransferProfile` fixtures pass |
| Tokeniser / segmentation | build-time fugashi+UniDic; runtime kuromoji (lazy) | rule segmenter (elision, clitics) | rule segmenter (enclitics, al/del) — `segmentWords('dámelo')` = da+me+lo |
| Deinflection (lookup) | verb/adj chains | verb forms, agreement | verb forms + enclitics + diminutives — lookup of `pidieron` → pedir |
| Inflection engine (golden) | godan/ichidan/irregular, keigo pairs | data-driven groups, aux, PP agreement (W16 §3.9) | rule tables + accent engine (W17 §4.7) — all ES fixtures green |
| Answer check / normaliser | kana/kanji acceptance, width folding, IME | accent strict/lenient, apostrophes | tilde/ñ/¿¡ lenient, -ra/-se, leísmo — `ACC` tag on missing tilde |
| Typography | `jaTypo` | `frTypo` (NNBSP) | `esTypo` (¿¡, no space) — unit tests green |
| Reading aids | furigana modes | IPA, liaison marks, gender edge | stress underline, syllables, IPA — shown in reader |
| Prosody | pitch accent (UniDic + VOICEVOX mora pitch), contour overlay | stress group, liaison | lexical stress (accent engine) — stress drill renders |
| Input method | IME-safe, optional handwriting | accent bar | accent bar (á é í ó ú ü ñ ¿ ¡) — typing test passes |
| Script aids (§3.17) | kana + kanji tracks; `meaningKnown` readings-first with phonetic families | none (Latin `skip`) | none (Latin `skip`); proof = track `skip` for Latin readers, `full` would apply for a non-Latin reader |
| Memory aids | readings mnemonics, counters chants, rendaku card | gender exceptions, nasal chants, faux-ami trap stories | ser/estar scenes, por/para, stress chants, false-friend trap stories — rescue flow offers ES hooks |
| Transfer maps (§8.2) | zh→ja, en→ja (+ typology default for others) | de→fr, en→fr | fr→es, de→es, en→es — DE speaker gets cognate fast track |
| Register / variant groups / natural layer | です/ます↔plain, contractions (ちゃう), keigo | ne-drop, on, familier/soutenu | pa/para, -ao, tío/usted, vosotros — "how natives say it" toggle swaps ES text+audio |
| Slang freshness | list + yearly review | list | list (en plan, flipar…) — dated items recognition-only |
| Culture strands + capsules (3Ps) | ~25 strands | ~25 strands | ~25 strands (≥ 8 at pilot) — capsule passes fact-check QC |
| Seasonal calendar (default region = pack `homeRegions`, ADR-0057) | 節分, お盆, 二十四節気 table | Chandeleur, 14 juillet, Beaujolais (weekday rule) | Reyes, Fallas, Semana Santa (Easter rule), regional profiles — Easter-computed event appears in window |
| Pragmatics scenes | decline a senior's invitation | tu/vous with a colleague | ask for the bill, tú/usted — answered by production |
| Story season | 12 chapters | 12 chapters | 8 chapters ("Un verano…") — chapter 1 playable incl. audio episode |
| PD readers | Aozora PD-A works + retellings | Wikisource/Gutenberg + LibriVox links | Wikisource/BVMC (Bécquer, Machado pre-1931 etc., Spain life+80 rule) — one PD text passes triple test and opens in reader |
| Media canon / Watch Library seeds | links only | links only | links only — seed list loads, opens externally |
| World / mascot / metaphor | ja-sakura, Kitsu-tan, stamp book | fr-cafe, Pigeon, carnet | es-azulejo, Lola la Salamanquesa (a gecko), mosaic — AA report + 6 expressions + 12 collectibles |
| Immersion dial default | 3 | 2 | 2 — dial 1–4 changes ES instruction language |
| Immersion floor fillers | scenes, natural items, capsules, prompts | same | same — every ES session satisfies the floor (property test with ES fixture) |
| Commute episodes | VOICEVOX clips, mora-pitch metadata | Piper/Kokoro clips | Piper/Kokoro clips (voice licence verified) — 15-min ES walk episode plays as a playlist with chapters and headset "again" |
| Exam frameworks | JLPT N5–N1, JFS | DELF/DALF | DELE/SIELE — milestones show "≈ B1" from ES θ |
| Placement / frontier probing | clusters C01–C30, spiral threads | FF/W10 clusters | ES clusters — 10-min ES placement produces θ per skill |
| Error taxonomy | 32 tags + SP | AGR, PT, SJ… | ACC, SER, INT-FR/EN/DE… — ES errors map to core groups |
| AI profile | です/ます default, stiff-kango flag | vous default | tú with peers, Castilian, vosotros — writing prompt includes ES profile |
| Voices | VOICEVOX characters (licence per character) | Piper siwis (CC BY) / Kokoro ff_siwis | Piper/Kokoro es voices — licence row in ledger |
| Tips for speakers of X (§8.4) | zh/en tips | de/en tips | fr/de/en tips — switcher shows de and en tips for an ES false friend |
| Dialogue waves (ALGORITHMS §24) **[P]** | story dialogues, wave 2 from support-language cues | same | same — wave 2 of an ES dialogue is offered ≥ 4 days after wave 1 with de/en cues |
| Branching audio story **[P]** | season chapter with choice points | same | same — headset `next/previous` selects an ES branch, screen off, after the choice cue |
| Word blending (ALGORITHMS §25) **[P]** | en/de/zh article → ja words | en/de article → fr words | en/de/fr article → es words — blended words logged as exposure only |
| Inline culture notes | anchored to dialogue lines | same | same — a note on an ES dialogue line satisfies CULTURE_TOUCH |
| Memory hooks (§3.17c, ADR-0053 Proposed) | 54 hooks on 40 seed units (kanji stories, keigo contrasts, set phrases) | 65 hooks on 42 seed units (false friends, liaison, register) | 82 hooks on 68 seed units — an ES grammar point and an ES word show their hooks in the Library, on the new-item card and after a miss, never beside an open recall (e2e `hooks.spec.ts`) |
| Journey: rail, guide, places (§3.17d, ADR-0056) | Tōkaidō Shinkansen from Tōkyō; guide Haruko; Nishiki market, Kyōto | LGV Sud-Est (Paris – Lyon high-speed line) from Paris Gare de Lyon; guide Margaux; la Croix-Rousse, Lyon | Madrid – Valencia high-speed line from Madrid Puerta de Atocha; guide Carmen; Mercado Central, Valencia — an ES session at the place ends with the stamp and the journal page (e2e `journey.spec.ts`) |
| Session themes and media corner (§3.17c, ALGORITHMS §9.7) | 9 themes, 8 media tips (N4–N2) | 9 themes, 7 media tips (B1–B2) | 9 themes, 6 media tips (A1–B1) — the first ES session of the day opens with the theme scene; the property test keeps every floor rule with a theme |
| Library corner (§3.17e, ADR-0058 Proposed) | 6 articles (N4–N2, 200–221 characters), 8 media cards (3 YouTube, 1 film, 1 series, 3 anime), all sentences voiced (VOICEVOX) | 6 articles (A2–B1, 90–114 words), 7 media cards (3 YouTube, 3 films, 1 series), voiced (Kokoro) | 6 articles (A2–B1, 93–115 words), 7 media cards (3 YouTube, 2 films, 2 series), voiced (Kokoro) — Library → Corner in ES: open an article, tap a word, open a media card; no request until "Open"; fetch without a key sends nothing (e2e `corner.spec.ts`) |
| Grammar quiz (§3.17g, ADR-0061) | 30 items (6 per type) on N2 units (はずがない/わけがない, に限って, をめぐって …) | 30 items (6 per type) on B1–B1+ units (imparfait/passé composé, y/en, subjonctif …) | 30 items (6 per type) on A1–B1 units (ser/estar, por/para, a/en …) — Practice → Grammar quiz in ES: 8 mixed questions over met units, explanation in the app language, a right answer moves the card a little (Hard 0.5), mastery untouched (e2e `quiz.spec.ts`) |
| Content ceiling (§9.4) | ≈ N1 grammar, vocabulary to rank 10,000 | ≈ B2 now; C1 after the French C1 authoring pass | ≈ B1 (pilot slice A1–B1; B2 skeleton only) — shown honestly in pack settings |
| Trial role (ADR-0029) | — | — | a profile that did not pick ES never sees it; "Try it" adds it as `trial`, which never enters the plan — E2E E16 |

---

## 8. Typology and TransferMaps

### 8.1 Typology (in every pack manifest, and in `packages/language-data/typology.json` for any language a learner may know)
```ts
export interface Typology {
  lang: string;                         // BCP-47 primary tag
  family: string; branch?: string;      // "Indo-European" / "Romance"; "Japonic"; "Sino-Tibetan" / "Sinitic"
  scripts: { id: string; name: string }[];                       // ISO 15924 where possible ("Latn", "Jpan", "Hira", "Kana", "Hani", "Hans", "Hant")
  borrowedScripts: { targetScript: string; sourceScript: string; transfers: ('meaning' | 'form' | 'reading')[]; note: string }[];
  wordOrder: 'SVO' | 'SOV' | 'VSO' | 'V2' | 'free';
  morphology: 'isolating' | 'agglutinative' | 'fusional' | 'polysynthetic';
  prosody: ('tone' | 'pitch-accent' | 'stress' | 'syllable-timed' | 'stress-timed' | 'mora-timed')[];
  gender: 'none' | 'm-f' | 'm-f-n' | 'noun-classes';
  honorifics: 'none' | 'T-V' | 'grammaticalised';
  articles: 'none' | 'definite' | 'def+indef';
  caseMarking: 'none' | 'particles' | 'inflectional';
  proDrop: boolean;
  cognateFamilies: string[];            // lexical stock shared for cognate detection: "Latin", "Greek", "Sino-xenic", "Germanic", "English-loans"
}
```
Examples:
```json
{ "lang": "ja", "family": "Japonic", "scripts": [{"id":"Hira","name":"hiragana"},{"id":"Kana","name":"katakana"},{"id":"Hani","name":"kanji"}],
  "borrowedScripts": [{ "targetScript": "Hani", "sourceScript": "Hani", "transfers": ["meaning","form"], "note": "readings (on/kun) do not transfer; shinjitai vs simplified forms differ" }],
  "wordOrder": "SOV", "morphology": "agglutinative", "prosody": ["pitch-accent","mora-timed"], "gender": "none", "honorifics": "grammaticalised",
  "articles": "none", "caseMarking": "particles", "proDrop": true, "cognateFamilies": ["Sino-xenic","English-loans"] }
{ "lang": "fr", "family": "Indo-European", "branch": "Romance", "scripts": [{"id":"Latn","name":"Latin"}], "borrowedScripts": [],
  "wordOrder": "SVO", "morphology": "fusional", "prosody": ["stress","syllable-timed"], "gender": "m-f", "honorifics": "T-V",
  "articles": "def+indef", "caseMarking": "none", "proDrop": false, "cognateFamilies": ["Latin","Greek","Germanic"] }
{ "lang": "es", "family": "Indo-European", "branch": "Romance", "scripts": [{"id":"Latn","name":"Latin"}], "borrowedScripts": [],
  "wordOrder": "SVO", "morphology": "fusional", "prosody": ["stress","syllable-timed"], "gender": "m-f", "honorifics": "T-V",
  "articles": "def+indef", "caseMarking": "none", "proDrop": true, "cognateFamilies": ["Latin","Greek","Arabic"] }
{ "lang": "zh", "family": "Sino-Tibetan", "branch": "Sinitic", "scripts": [{"id":"Hans","name":"simplified"},{"id":"Hant","name":"traditional"}], "borrowedScripts": [],
  "wordOrder": "SVO", "morphology": "isolating", "prosody": ["tone","syllable-timed"], "gender": "none", "honorifics": "none",
  "articles": "none", "caseMarking": "none", "proDrop": true, "cognateFamilies": ["Sino-xenic"] }
{ "lang": "de", "family": "Indo-European", "branch": "Germanic", "scripts": [{"id":"Latn","name":"Latin"}], "borrowedScripts": [],
  "wordOrder": "V2", "morphology": "fusional", "prosody": ["stress","stress-timed"], "gender": "m-f-n", "honorifics": "T-V",
  "articles": "def+indef", "caseMarking": "inflectional", "proDrop": false, "cognateFamilies": ["Germanic","Latin","Greek"] }
{ "lang": "en", "family": "Indo-European", "branch": "Germanic", "scripts": [{"id":"Latn","name":"Latin"}], "borrowedScripts": [],
  "wordOrder": "SVO", "morphology": "fusional", "prosody": ["stress","stress-timed"], "gender": "none", "honorifics": "none",
  "articles": "def+indef", "caseMarking": "none", "proDrop": false, "cognateFamilies": ["Germanic","Latin","Greek"] }
```
Note: `readsScript` for the shared-script relation treats `Hans`/`Hant` as readers of `Hani` (configured in `language-data`), so a Chinese reader gets the `meaningKnown` kanji track.

### 8.2 TransferMap format (pack content: `packages/packs/<target>/content/transfer/<source>.json`)
```ts
export interface TransferMap {
  sourceLang: string; targetLang: string; version: string; quality: 'curated';
  reviewState: 'draft' | 'auto-verified' | 'approved';          // same states as culture QC (CONTENT_PIPELINE §5.5)
  interference: 'none' | 'medium' | 'high';                     // overrides typology-derived watch level if set
  cognates: { unitId: string; sourceForm: string; confidence: number /* 0–1 */; pattern?: string /* e.g. "-tion → -ción" */; note?: string }[];
  cognatePatterns?: { pattern: string; example: [string, string]; reliability: number }[];
  falseFriends: { unitId: string; sourceForm: string; sourceMeaning: string; targetMeaning: string; severity: 'high' | 'medium' }[];
  sharedScript?: { targetScript: string; sourceScript: string; transfers: ('meaning'|'form'|'reading')[];
                   exceptions: { unitId: string; kind: 'meaningDiffers' | 'formDiffers' | 'notInSource' }[] };
  grammar: { clusterId: string; unitIds?: string[] /* property-level effect (preferred); absent = whole cluster */;
             effect: 'skip' | 'accelerate' | 'contrast' | 'warn'; sourceStructure: string; note: Record<string, string> }[];
  tips: { unitId: string; text: Record<string /* support language */, string>; kind: 'helps' | 'interferes' | 'neutral' }[];   // "tips for speakers of <sourceLang>" (§8.4)
  phonology: { pronUnitId?: string; sound: string; difficulty: 'easy' | 'hard' | 'interference'; helper?: string; note: Record<string, string> }[];
  supportRecommendation: Partial<Record<'gloss'|'grammar'|'pronunciation'|'falseFriend'|'culture'|'register'|'scriptNote', 'source' | 'avoid'>>;
  sources: string[];                                            // references used; every entry verified by the QC pipeline
}
```
Ids follow the curriculum id style (`<lang>.cl.<code>` clusters, `<lang>.gram.<id>` items; `spec/curriculum/<lang>/clusters.json`). Rules: ids must resolve against the pack curriculum (CI); `skip` never hides content (it only raises the prior and moves the cluster earlier in probing); every false friend gets a contrast card and audit weight (ALGORITHMS §23.5); entries are generated at build time and verified (dictionary check for both sides, CONTENT_PIPELINE §4). The example entries below are illustrative and must pass that verification before shipping; ids are placeholders in the curriculum's id style.

### 8.3 Example maps (abridged)

**zh → ja** (shared script, distant grammar)
```json
{ "sourceLang": "zh", "targetLang": "ja", "interference": "medium",
  "sharedScript": { "targetScript": "Hani", "sourceScript": "Hani", "transfers": ["meaning"],
    "exceptions": [ { "unitId": "ja.lex.tegami", "kind": "meaningDiffers" }, { "unitId": "ja.lex.benkyou", "kind": "meaningDiffers" },
                    { "unitId": "ja.kanji.働", "kind": "notInSource" }, { "unitId": "ja.kanji.駅", "kind": "formDiffers" } ] },
  "cognates": [ { "unitId": "ja.lex.keizai", "sourceForm": "经济", "confidence": 0.9, "note": "same meaning; reading けいざい ≠ jīngjì" },
                { "unitId": "ja.lex.gakusei", "sourceForm": "学生", "confidence": 0.9 } ],
  "falseFriends": [ { "unitId": "ja.lex.tegami", "sourceForm": "手纸", "sourceMeaning": "toilet paper", "targetMeaning": "letter", "severity": "high" },
                    { "unitId": "ja.lex.musume", "sourceForm": "娘", "sourceMeaning": "mother (regional)/girl", "targetMeaning": "daughter", "severity": "medium" },
                    { "unitId": "ja.lex.hashiru", "sourceForm": "走", "sourceMeaning": "walk", "targetMeaning": "run", "severity": "medium" } ],
  "grammar": [ { "clusterId": "ja.cl.C23", "effect": "contrast", "sourceStructure": "SVO, no case particles", "note": { "en": "Japanese marks roles with particles and puts the verb last." } },
               { "clusterId": "ja.cl.C30", "effect": "accelerate", "sourceStructure": "measure words (量词)", "note": { "en": "Counters work like Chinese measure words, with different readings." } } ],
  "phonology": [ { "pronUnitId": "ja.pron.PA-F1", "sound": "pitch accent", "difficulty": "interference", "note": { "en": "Lexical tones help you hear pitch, but Japanese pitch is a word-level drop, not a tone per syllable." } },
                 { "pronUnitId": "ja.pron.voicing", "sound": "k/g, t/d voicing", "difficulty": "hard", "note": { "en": "Japanese contrasts voicing, not aspiration." } },
                 { "pronUnitId": "ja.pron.length", "sound": "long vowels, geminates", "difficulty": "hard", "note": {} } ],
  "supportRecommendation": { "scriptNote": "source", "falseFriend": "source", "grammar": "avoid" } }
```

**de → fr**
```json
{ "sourceLang": "de", "targetLang": "fr", "interference": "none",
  "cognates": [ { "unitId": "fr.lex.information", "sourceForm": "Information", "confidence": 0.95, "pattern": "-tion" },
                { "unitId": "fr.lex.etage", "sourceForm": "Etage", "confidence": 0.85 } ],
  "falseFriends": [ { "unitId": "fr.lex.chance", "sourceForm": "Chance", "sourceMeaning": "opportunity", "targetMeaning": "luck", "severity": "high" },
                    { "unitId": "fr.lex.gymnase", "sourceForm": "Gymnasium", "sourceMeaning": "secondary school", "targetMeaning": "sports hall", "severity": "high" },
                    { "unitId": "fr.lex.promotion", "sourceForm": "Promotion", "sourceMeaning": "doctorate", "targetMeaning": "special offer / year group", "severity": "medium" } ],
  "grammar": [ { "clusterId": "fr.cl.AR", "effect": "warn", "sourceStructure": "3 genders", "note": { "de": "Genus stimmt oft nicht überein (der Tisch → la table)." } },
               { "clusterId": "fr.cl.RG", "effect": "accelerate", "sourceStructure": "du/Sie", "note": { "de": "tu/vous funktioniert ähnlich wie du/Sie." } },
               { "clusterId": "fr.cl.PT", "effect": "contrast", "sourceStructure": "Perfekt for spoken past", "note": { "de": "Imparfait vs. passé composé hat kein deutsches Gegenstück." } } ],
  "phonology": [ { "sound": "/y/", "difficulty": "easy", "helper": "ü", "note": { "de": "Wie ü in 'über'." } },
                 { "sound": "nasal vowels", "difficulty": "hard", "note": {} } ],
  "supportRecommendation": { "pronunciation": "source", "falseFriend": "source" } }
```

**en → fr**
```json
{ "sourceLang": "en", "targetLang": "fr", "interference": "none",
  "cognatePatterns": [ { "pattern": "-tion → -tion", "example": ["nation", "nation"], "reliability": 0.9 } ],
  "falseFriends": [ { "unitId": "fr.lex.actuellement", "sourceForm": "actually", "sourceMeaning": "in fact", "targetMeaning": "currently", "severity": "high" },
                    { "unitId": "fr.lex.librairie", "sourceForm": "library", "sourceMeaning": "library", "targetMeaning": "bookshop", "severity": "high" },
                    { "unitId": "fr.lex.eventuellement", "sourceForm": "eventually", "sourceMeaning": "in the end", "targetMeaning": "possibly", "severity": "high" } ],
  "grammar": [ { "clusterId": "fr.cl.AR", "effect": "contrast", "sourceStructure": "no grammatical gender", "note": { "en": "Learn every noun with its article." } },
               { "clusterId": "fr.cl.PT", "effect": "warn", "sourceStructure": "progressive be + -ing", "note": { "en": "French uses the simple present for 'I am eating'." } } ],
  "phonology": [ { "sound": "/y/ vs /u/", "difficulty": "hard", "note": {} }, { "sound": "uvular /ʁ/", "difficulty": "hard", "note": {} } ],
  "supportRecommendation": { "falseFriend": "source" } }
```

**fr → es** (close; interference high)
```json
{ "sourceLang": "fr", "targetLang": "es", "interference": "high",
  "cognatePatterns": [ { "pattern": "-té → -dad", "example": ["liberté", "libertad"], "reliability": 0.85 },
                       { "pattern": "-tion → -ción", "example": ["nation", "nación"], "reliability": 0.9 } ],
  "falseFriends": [ { "unitId": "es.lex.salir", "sourceForm": "salir", "sourceMeaning": "to make dirty", "targetMeaning": "to go out", "severity": "high" },
                    { "unitId": "es.lex.quitar", "sourceForm": "quitter", "sourceMeaning": "to leave", "targetMeaning": "to remove", "severity": "high" },
                    { "unitId": "es.lex.restar", "sourceForm": "rester", "sourceMeaning": "to stay", "targetMeaning": "to subtract", "severity": "medium" },
                    { "unitId": "es.lex.constipado", "sourceForm": "constipé", "sourceMeaning": "constipated", "targetMeaning": "having a cold", "severity": "high" } ],
  "grammar": [ { "clusterId": "es.cl.SJ", "effect": "accelerate", "sourceStructure": "subjonctif", "note": { "en": "Same idea as the French subjunctive, used more widely (e.g. cuando + subjunctive)." } },
               { "clusterId": "es.cl.VB", "unitIds": ["es.gram.ES033", "es.gram.ES036"], "effect": "contrast", "sourceStructure": "être", "note": { "en": "French être splits into ser and estar." } },
               { "clusterId": "es.cl.PR", "effect": "contrast", "sourceStructure": "obligatory subject pronoun", "note": {} },
               { "clusterId": "es.cl.NO", "effect": "warn", "sourceStructure": "m/f mostly matching", "note": { "en": "Mostly the same gender, with traps (la mer → el mar)." } } ],
  "phonology": [ { "sound": "vowels", "difficulty": "interference", "note": { "en": "No nasal vowels in Spanish; keep five pure vowels." } },
                 { "sound": "rr trill", "difficulty": "hard", "note": {} } ],
  "supportRecommendation": { "falseFriend": "source", "grammar": "source" } }
```

**de → es**
```json
{ "sourceLang": "de", "targetLang": "es", "interference": "none",
  "cognatePatterns": [ { "pattern": "-tion → -ción", "example": ["Nation", "nación"], "reliability": 0.85 } ],
  "falseFriends": [ { "unitId": "es.lex.alto", "sourceForm": "alt", "sourceMeaning": "old", "targetMeaning": "tall/high", "severity": "medium" } ],
  "grammar": [ { "clusterId": "es.cl.VB", "unitIds": ["es.gram.ES033", "es.gram.ES036"], "effect": "contrast", "sourceStructure": "sein", "note": { "de": "'sein' entspricht zwei Verben: ser und estar." } },
               { "clusterId": "es.cl.RG", "effect": "accelerate", "sourceStructure": "du/Sie", "note": { "de": "tú/usted wie du/Sie; dazu vosotros." } },
               { "clusterId": "es.cl.NO", "effect": "warn", "sourceStructure": "3 genders", "note": { "de": "das Salz → la sal." } } ],
  "phonology": [ { "sound": "/x/ (jota)", "difficulty": "easy", "helper": "ch in 'Bach'", "note": {} },
                 { "sound": "tap/trill r", "difficulty": "hard", "note": {} } ],
  "supportRecommendation": { "pronunciation": "source" } }
```

**en → es**
```json
{ "sourceLang": "en", "targetLang": "es", "interference": "none",
  "cognatePatterns": [ { "pattern": "-tion → -ción", "example": ["nation", "nación"], "reliability": 0.9 } ],
  "falseFriends": [ { "unitId": "es.lex.embarazada", "sourceForm": "embarrassed", "sourceMeaning": "ashamed", "targetMeaning": "pregnant", "severity": "high" },
                    { "unitId": "es.lex.exito", "sourceForm": "exit", "sourceMeaning": "way out", "targetMeaning": "success", "severity": "high" },
                    { "unitId": "es.lex.actualmente", "sourceForm": "actually", "sourceMeaning": "in fact", "targetMeaning": "currently", "severity": "high" } ],
  "grammar": [ { "clusterId": "es.cl.VB", "unitIds": ["es.gram.ES033", "es.gram.ES036"], "effect": "contrast", "sourceStructure": "be", "note": {} },
               { "clusterId": "es.cl.PR", "effect": "contrast", "sourceStructure": "I like X", "note": { "en": "X pleases me: the verb agrees with X." } },
               { "clusterId": "es.cl.NO", "effect": "contrast", "sourceStructure": "no grammatical gender", "note": {} } ],
  "phonology": [ { "sound": "unstressed vowels", "difficulty": "interference", "note": { "en": "Don't reduce vowels to 'uh'." } },
                 { "sound": "p/t/k aspiration", "difficulty": "interference", "note": {} } ],
  "supportRecommendation": { "falseFriend": "source" } }
```

### 8.4 "Tips for speakers of X" (per-item, switchable)
Each TransferMap may carry per-unit `tips` (Babbel-style per-source authoring, W21 BB1). The UI shows at most one tip chip per item: by default the tip from the source language chosen by `TransferEngine.tipSource(unit)` (ALGORITHMS §23.9: strongest posterior relevance), with a **"Tips for speakers of: [de ▾]"** switcher listing every known language that has a tip for this unit. Tips are worded "X may help / may interfere here", never "you will transfer from X". Seen tips are saved (`seen` table) and are not repeated unless the learner opens the switcher.

---

## 9. Release slices, content tiers, audio budget and content ceilings (F-03, F-17)

V1 does **not** ship A1–C1 for every pack. The curriculum spine covers A1–C1 as a skeleton; content (contexts, audio, glosses) is produced in **release slices** anchored on the owner's frontier, so the first slices are the ones the owner studies. A slice is data in the manifest:
```ts
export interface ReleaseSlice {
  id: string;                                   // "ja-seed", "ja-R1", …
  milestone: 'M1' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7';
  grammar: { dFrom: number; dTo: number; clusters?: string[] } | { unitIds: string[] };
  lexemes: { seedList: true; count: number }                   // first `count` lexemes of lexicon `seedList`, domain-balanced (before S0 ranks exist)
         | { rankFrom: number; rankTo: number; activeOnly?: boolean; seedFirst?: boolean }   // only after S0 (M3) has written ranks
         | null;
  floorStarter?: { scenes: number; natural: number; culture: number };   // seed slices: floor starter set sizes (§9.1)
  maxUnits?: number;                            // cut in frontier order (cluster-continuous threads first, then difficulty)
}
```

### 9.1 Slices (binding for the first releases)
| Pack | Slice | Milestone | Grammar | Lexemes | Units (≈) |
|---|---|---|---|---|---|
| ja | `ja-seed` | M1 | 60 items, d 63–80 (N2), cluster-continuous threads first | 40 seed lexemes (`seedList`) | 100 |
| fr | `fr-seed` | M1 | 50 items, d 45–62: object and adverbial pronouns (y, en, double pronouns), relatives (qui, que, dont, où, lequel), subjonctif présent triggers | 30 seed lexemes (`seedList`) | 80 |
| es | `es-fixture` | M1 | ≈ 30 fixture units (any level) | — | 30 |
| ja | `ja-R1` — **the "400 units" of M3** | M3 | every grammar item with 63 ≤ d ≤ 80 (≈ 159 incl. the seed) | the remaining seed lexemes first (`seedFirst`), then active lexemes by S0 rank from 5,001 upward until the slice holds 400 units | 400 |
| fr | `fr-R1` — **the "400 units" of M3** | M3 | every grammar item with 45 ≤ d ≤ 73 (≈ 170 incl. the seed) | the remaining seed lexemes first, then active lexemes by S0 rank from 2,001 upward until 400 units | 400 |
| ja | `ja-R2` | M5 | 81 ≤ d ≤ 97 (N1, ≈ 133), **after the JA prerequisite pass** | ranks 5,001–7,500 incl. receptive-only | ≈ 2,400 |
| fr | `fr-R2` | M5 | 74 ≤ d ≤ 80 (B2+) | ranks 2,001–4,000 incl. receptive-only | ≈ 2,000 |
| ja | `ja-R3` | after M7 | — | ranks 7,501–10,000 | ≈ 2,500 |
| fr | `fr-R3` | after M7 | d ≥ 81 only **after the French C1 authoring pass** | ranks 4,001–6,000 | ≈ 2,000 |
| es | `es-pilot` | M7 | every item with d ≤ 62 (A1–B1, ≈ 127) | ranks 1–1,500 incl. receptive-only | ≈ 1,600 (≥ 300 tracked units) |
| es | `es-full` (ADR-0078, replaces `es-pilot` as the release target) | M7 | every grammar item A1–C1 (incl. the authored B2+/C1 items) | ranks 1–4,000 incl. receptive-only (≈ 40 % active) | ≈ 4,300 |

Owner target slices in one line: **JA N2–N1 grammar + lexeme ranks 5,000–10,000; FR B1–B2; ES pilot A1–B1.**

**How lexemes are chosen without corpus ranks (binding; REVIEW_FABLE_CONFIRMATION N-5).** No licensed rank list exists before M3, and the lexicon's `frequencyBand` is a builder estimate (the JA draft placed 会議 in ranks 5,001–6,000), so **no slice selects lexemes by `frequencyBand`**. Instead:
1. **`active` flag** (per lexicon entry, curriculum `lexicon_slice.json`): `true` = tracked tier (6–10 contexts, productive facets, §9.2); `false` = receptive-only. Set by the curriculum builder's rule (`build_lexicon.is_active`): seed ⇒ active; literary, written-only, slang and recognition-only domains ⇒ receptive; above a per-pack band line that keeps about 40 % of a rank range tracked (matching the audio budget of §9.3) only business words stay active. The owner may flip a flag in the pack overlay.
2. **Hand-curated seed list** (`seed: true`, ordered by the file-level `seedList`): about **300 lexemes per study pack** (ja, fr), chosen by judgement for the owner's level (JA: bands B05–B08 after the band correction; FR: B04–B07) and domains (procurement, logistics, production, quality, food and tea, office mail, economy news, argument vocabulary). Source: `build/data/<lang>_seed.txt`. `ja-seed` / `fr-seed` take the first 40 / 30 in list order with domain balance (`lexemes: { seedList: true, count }`); the owner may swap entries at the M1 spot-check; the remaining seed lexemes open `ja-R1` / `fr-R1`. ES (pilot pack, not a study pack) has no seed list.
3. **Frequency at build time (M3).** Stage S0 (`pnpm content:freq <id>`) computes lemma ranks from an **open frequency source**: candidate `wordfreq` data (CC BY-SA 4.0, ja/fr/es; licence to be verified and added to the ledger before download, PRIVACY_AND_LICENSES §5.3), with Lexique 4.15 film and book frequencies as the French cross-check. S0 writes `rank` into the pack's lexicon and replaces `frequencyBand`; rank-based slice definitions (`rankFrom`/`rankTo`) are valid only from then on. Lemmas the source does not rank keep their band estimate and are flagged `rankMissing`.

**Floor starter set (seed slices, N-3).** The immersion floor is enforced from M2a, but S11 (world scenes) runs in M3 and S5 (culture) in M3 as S5-lite and in M6 in full. Each seed slice therefore ships a small floor starter set in `packages/packs/<id>/content/floor/`: ≈ 20 scene openers (`world.scenes[]`), ≈ 30 natural-speed items (≈ 20 lines or passages of 8–20 s, ≈ 10 passages ≥ 45 s; 1.0× audio; each with a build-time `coverageAt` label, ALGORITHMS §9.1) and ≈ 30 culture lines (proverbs, one-sentence capsules, pragmatics notes, calendar facts). All are AI-drafted with the seed script, **hand-checked by the owner**, and labelled "AI-drafted, unreviewed". `es-fixture` carries 5 / 8 / 8. `OUTPUT` needs no starter content.

### 9.2 Content tiers
| Tier | Units | Own contexts | Audio | Mastery |
|---|---|---|---|---|
| Tracked | grammar, chunks, active lexemes | 6 (up to 10), ≥ 1 held-out | every context | full (ALGORITHMS §8) |
| Receptive-only | lexemes without `active` | 2–3 text contexts | 1 clip (citation form in one context) | "mastered for reading/listening" via meaning recall; held-out = a borrowed context |
| User | captured, mined, error cloze | 1 at creation, ≥ 3 on demand | TTS on device or none | after 3 contexts |

### 9.3 Audio budget (reconciled with the tiers)
Opus mono 24 kbps ≈ 3 KB/s; a context clip averages ≈ 3.5 s ≈ 10.5 KB. `audioMB ≈ clips × 10.5 KB / 1,000`.
| Pack (all slices above) | Clips | ≈ MB |
|---|---|---|
| ja: 292 grammar × 6 + 2,000 active × 6 + 3,000 receptive × 1 + ≈ 3,000 extras (slow variants for episode drills, natural layer, scenes, culture, openers) | ≈ 20,000 | ≈ 210 |
| fr: 200 grammar × 6 + 1,600 active × 6 + 2,400 receptive × 1 + ≈ 2,000 extras | ≈ 15,000 | ≈ 160 |
| es pilot: 127 grammar × 6 + 600 active × 6 + 900 receptive × 1 + ≈ 800 extras | ≈ 6,000 | ≈ 65 |
Each pack stays under the ≤ 300 MB pack budget (CONTENT_PIPELINE §7); the whole Pages site (app + packs ≈ 440 MB) stays under the 700 MB split threshold (ADR-0015). Receptive-only lexemes are what make this fit: giving them 6 audio contexts each would add ≈ 15,000 clips (≈ 160 MB) for ja alone. Any slice that would push a pack over 300 MB must first move rarely used shards to on-demand download or reduce extras.

### 9.4 Content ceilings (shown in pack settings, `manifest.contentCeiling`)
| Pack | Ceiling now | Why | Raised by |
|---|---|---|---|
| ja | ≈ N1 grammar (d 97); vocabulary to rank 10,000 after `ja-R3` | 548 grammar items to C1; but N2–N1 prerequisites are mostly cluster anchors (SPINE §9.4) | **JA prerequisite pass** (item-level prerequisites for d ≥ 63) — scheduled as the first curriculum task of M3, before `ja-R1` is generated |
| fr | ≈ B2 (d 80) | only 16 C1 items, hardest item d 89; 8 of 23 clusters continuous A1–C1 | **French C1 authoring pass** (full C1 inventory, continuous clusters) — scheduled before any FR content with d ≥ 81 is generated (`fr-R3`) |
| es | ≈ B1 (pilot) | 4 B2+ and 13 C1 items; pilot scope | not planned before the pilot ends |

### 9.5 Teaching fields before generation
The context generator (CONTENT_PIPELINE S1) needs `meaning`, `examplePattern` and `commonError` for every grammar unit of a slice. Where the curriculum data is empty or a slug (REVIEW F-03 table: JA `examplePattern`/`commonError` empty in all 548 items, FR `meaning` unusable in all 319, ES empty in all 160), they are filled **before** the slice is generated: either in the curriculum data by the curriculum builder, or as a pack overlay `packages/packs/<id>/content/teaching.json` keyed by unit id (owner-checked, labelled AI-drafted if generated). QC Q21 blocks S1 for a unit without them.

**Addendum (ADR-0076, owner 10 Dec 2026): food stops.** Optional capability `food: { load(): Promise<PlaceFood[]> }` — one local dish per journey place (dish, kind, five lines banded 2 beginner / 2 intermediate / 1 advanced, four words, a culture card with its note in every app language; readings where the script needs them). Built with `pnpm content:food <pack>` (QC blocks unknown places, wrong bands, missing languages). Shown on the place screen; the culture card is the culture touch of a lesson at that place.

## 10. Chat threads: authoring guide (ADR-0102)

Writers work **file by file**: one file = one topic slice of three to four threads, at most 60 KB compact (in practice 12 to 20 KB
pretty-printed). Files live in `packages/packs/<lang>/content/threads/<topic>.<n>.json` (`food.1.json`, `food.2.json` …; a file
starting with `_` is ignored). A language is written natively by its own writer, never translated from another language: the same
thread idea may exist in several languages, but the lines, the examples and the cultural detail are the language's own. Run
`pnpm chat:check <lang>` after every file (about five seconds) and `pnpm chat:try <lang> <file>` to play a conversation through it.

### 10.1 File format (compact; the build expands it, ids are generated)
```
{ "version": 1, "topic": "food", "review": "unreviewed",
  "threads": [ { "id": "market-saturday", "level": "A1",
     "title": ["<target>", "<en>", "<de>", "<zh>"],
     "opener": { "examples": [ >= 5 ways a learner opens it ], "keys": [["word","word"], ["word"]]?, "react": [[line]],
                 "reactNeg": [[line]]?,         // when the opening is negated ("I do not cook much"): refers to the "not", never cheerful
                 "negNext": "s1"?,              // only for a thread that is negative by nature ("I do not like …"); otherwise a negated opening ends without the thread
                 "next": "s1" },
     "when": "past"|"plan"|"habit"|"any"?,       // tense of the opening statement; a thread never starts from a line of another tense
     "start": [[line]]?,                       // only a thread the partner may begin by itself: one statement, no question
     "first": "s1",
     "other": [[line]],                         // >= 3 "anything else" lines for every step without its own
     "steps": [ { "id": "s1", "say": [[line]], "again": [[line]],       // the question, and the same question worded differently
        "takes": ["thing","person"],                // REQUIRED: what the question takes: thing | person | place | time | amount | reason | feeling | yesno | any
        "then": "s2"?,                              // where a plain taken answer goes on (default: the first meaning's `next`)
        "taken": [[line]]?,                         // own reactions for a plain answer (default: the pack's `takes.taken` lines for the kind)
        "expects": [ { "id": "fruit", "examples": [ >= 3 wordings ], "react": [[line]], "next": "s2",
                       "answer": "yes"|"no"?, "facts": ["fact-id"]? } ],
        "back": [[line]] } ],                    // REQUIRED: the partner's own answer to "and you?" (a statement, her real answer to this question);
                                                // the engine adds the step question again in other words; the step stays
     "recall": [ ["fact-id", target, en, de, zh] ]? } ] }
line = [target, en, de, zh]        next = "<step id>" | "@end" | "@thread:<id>"
```
- 3 to 6 exchanges on the longest path (the learner's opening statement counts as the first); 2 to 5 steps; 2 to 4 expected meanings
  per step; the last step of every path ends (`@end`) or links to a neighbouring thread.
- `examples` are what real learners write: full sentences, one word, a short answer, with a mistake, without accents, spoken short
  forms, kana and kanji, a typo in a long word; plus **yes/no and short answers** (`answer: "yes"|"no"` makes "sí", "non", "はい" land
  on that meaning, resolved against the question just asked) and **answers with a question back** (use `back`).
- **An open question takes any plausible answer** (ADR-0102 round 2). A step lists the specific meanings you can react to (`expects`), but
  when none of them matches and the line is still a plausible answer (a short line in the language, or one of the `takes` kinds recognised
  by the pack's word lists), the engine reacts with a neutral `taken` line and **goes on** (`then`). Never quote or comment on
  something you do not know. "I did not understand" is only for really unreadable lines. So do not try to list every answer: write
  the common specific ones with their own reaction, and make sure `takes` names the kinds the question invites. A negated line
  ("no cocino mucho") never gets a cheerful reaction (`reactNeg`), a story with death, violence or illness never gets a cheerful one.
- **"And you?" in any form** ("et toi tu manges quoi ?", "y tú, ¿qué cocinas?", "春子さんは何を食べますか") gets the step's `back` line, then the
  step question again. Every step needs one.
- **A new wish or plan inside a thread** ("quiero aprender a…", "来週すしを作りたいです") may open another thread; a plain statement that goes on
  with the current step is never taken by another thread. Openers carry `when` so "voy a cenar" (plan) never starts "ayer cené".
- Pack data in `content/chat/chat.json` (`takes`): `words` per kind (food, family, place, time words, reason markers, evaluation words),
  `taken` lines per kind (3 or more, glossed), `samples` (at least 8 short generic answers per kind) and `frames` that wrap each sample
  ("{}", "pues {}", "{}, la verdad"); the validator runs every sample in every frame through every step.
- `keys` (opener): word groups that must all be in the line; they let a free wording of the same thing land on the thread. Give
  them to every opener whose topic has a plain noun or verb; keep them specific ("paella", not "cook").
- `facts`: when the answer teaches the partner something ("pastry for my mother"), name it; add a `recall` line that asks about it
  later. Facts are only remembered for the chat; nothing is stored.
- Slots: `{word}` (one quoted word of the learner's line) only in `other` lines, where the grammar allows quoting.

### 10.2 Style (the guide is a person with her own life)
Short, warm, curious, concrete. She has her own small life, consistent with her story and fact sheet (Carmen: Valencia, her
grandmother's notebook; Margaux: Lyon; Haruko: Kyoto), and says one thing about it now and then, never a lecture. No flattery
("Great answer!"), no formula openings ("Interesting!", "I see", "なるほど", "そうですか" as the first words), no list of options, **one
question at a time**, and the reaction picks up the *content* of the learner's answer ("an omelette smells of the kitchen"), not its
form. Register is fixed per guide: Carmen tú and Spain Spanish (understands Latin American Spanish; never marks it wrong);
Margaux tu; Haruko です/ます. Length per level: A1 about 10 words / 24 characters, A2 16 / 34, B1 24 / 48. No prices, opening times,
dates of events or any fact that changes; tips are about lasting things of the guide's own city (a quarter, a river, a dish). Sad,
dangerous or medical wording never appears in a thread: care and danger answer it before any thread (ADR-0098); keep it out of the
`examples` too (the checker refuses it). A negative answer ("I do not like it") is acknowledged, never cheered at.

| Bad | Good | Why |
|---|---|---|
| "Great! What do you eat? And where? And with whom?" | "What did you order?" | one question |
| "Interesting! You cook." | "Cooking takes practice and patience." | no formula, a thought of her own |
| "Mmm, paella is the best dish in the world!" | "Valencia makes it over a wood fire." | concrete, her own life, no superlative |
| "I understand you." (after a line she cannot read) | "You said «{word}», but I am not sure I understood it." | never pretends |
| "Do you like it too? Or do you prefer fish?" | "Do you make it with meat or with seafood?" | one question, no list |

### 10.3 Topics and thread ideas (about 25 topics; write 8 to 10 threads each, 3 to 4 per file; **food is done**, it is the model)
1. **food** (done: Sunday dish, eating out, breakfast, cooking at home, what I dislike, the market, dinner with friends, eating healthier, a dish from home, baking).
2. **drinks**: coffee or tea in the morning; a favourite café; water and thirst; the first coffee; a drink from home; tea time; fruit juice; a drink with friends; a hot-chocolate evening.
3. **home**: my flat; my room; the kitchen; a neighbour; moving; the balcony or garden; tidying; a favourite object; noise at night; the view from the window.
4. **family**: a sister or brother; grandparents; a family meal; cousins; a family photo; a visit; the family's favourite dish; who I look like; a family tradition.
5. **friends**: a friend I call often; meeting a new person; a best friend; a birthday with friends; a disagreement settled; a friend far away; shared hobby; a surprise; going out.
6. **pets**: my dog; my cat; no pet; a pet as a child; names for pets; a walk with a dog; a neighbour's cat; the pet I would like; animals at the zoo.
7. **work**: my job; a day at work; colleagues; the way to work; a boss; lunch at work; working from home; a project; a day off.
8. **study**: what I study; a teacher; a class I like; exams; homework; the library; learning a language; a group project; a new school year.
9. **hobbies**: reading; drawing; gardening; collecting; games; handicrafts; photography; a new hobby; a hobby I stopped.
10. **music**: a favourite song; an instrument; a concert; music while working; singing; a band; learning an instrument; music from my country; a playlist.
11. **films and books**: a film I saw; a book I am reading; a series; a favourite character; the cinema; a book from childhood; a film with friends; a story that stayed with me.
12. **sport**: running; football; swimming; the gym; walking; a match; cycling; a sport I tried; watching sport.
13. **weather and seasons**: today's weather; a favourite season; rain; snow; summer heat; what I wear; a storm; the weather at home; the first warm day.
14. **travel**: a trip I made; a trip I plan; a city I like; the train; luggage; a hotel; a beach; the mountains; getting lost; a souvenir.
15. **city and transport**: the way I get around; the bus or tram; cycling in town; a quiet street; a market square; a park; the station; a late train; a taxi.
16. **weekend**: Saturday plans; Sunday rest; a walk; seeing friends; a lazy morning; chores; a trip out; the evening; Monday coming.
17. **daily routine**: waking up; the first hour; the commute; lunch; the evening; bedtime; an early bird or a night owl; a busy day; a quiet day.
18. **shopping**: clothes; a gift; a market stall; the supermarket list; a thing I wanted; shoes; a bargain without numbers; online or in a shop; returning something.
19. **clothes and style**: a favourite jacket; what I wear to work; a colour; a hat; shoes; a traditional costume; packing; fashion; a present I wore.
20. **body and rest (light, never medical)**: sleep; a walk after a long day; drinking enough water; stretching; a good night; a tired morning; a haircut; a healthy day; a quiet evening with tea.
21. **holidays and festivals**: a birthday; New Year; a festival of my country; a family holiday; a gift; decorations; fireworks; a day off; a tradition I like.
22. **languages**: why I learn this language; a word I like; a mistake that made us laugh; a word I cannot say; my first language; a film in the language; a friend who speaks it; my next goal.
23. **technology**: my phone; a photo; messages with friends; a video call; a game on the phone; a broken charger; a new device; being offline for a day.
24. **nature and walks**: a park; a river; the sea; a forest; birds; a mountain walk; a garden; flowers; a picnic.
25. **memories and plans**: my childhood home; my first school day; a summer from the past; a dream for next year; a place I want to see; a skill I want to learn; what I would tell my younger self; the next week.

### 10.4 Checks a file must pass (all by `pnpm chat:check <lang>`)
Schema; every step reachable and no dead end; links exist; 3 to 6 exchanges; four glosses everywhere; one question per line and only in
`say` / `again` / `back` / `recall`; length per level; no formula openings, no repeated openings, no (near) duplicate partner lines
(`dice ≥ 0.9` error, `≥ 0.8` warning); register (`threadRules` in `content/chat/chat.json`); no changing facts; no care-sensitive
example; **every step has `takes` and a `back` line; a plain generic answer of every kind it takes (30 per kind: 10 samples × 3 frames) is taken by every step and never ends in "not understood"**; **every example wording lands on its own meaning in its step and every opener on its own thread** (the confusion list shows
the line, the wanted and the taken meaning, and the confidence); partner-begun threads have a `start` line. After a topic is done,
write 5 to 7 conversations of about 40 learner turns (TEST_PLAN §6b) **before** running them and judge the replies by reading.
