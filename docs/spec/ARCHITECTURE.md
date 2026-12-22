# ARCHITECTURE.md — Lingua Worlds (working name)

Status: binding engineering spec, v1.1 (2026-12-02; reconciled with `REVIEW_FABLE.md`, see `CHANGES_AFTER_REVIEW.md`). Audience: Claude Code and a non-developer owner.
Read together with: `CLAUDE.md` (rules), `DATA_MODEL.md`, `ALGORITHMS.md`, `LANGUAGE_PACK_SPEC.md`, `CONTENT_PIPELINE.md`, `PROMPTS.md`, `UI_SPEC.md`, `PRIVACY_AND_LICENSES.md`, `TEST_PLAN.md`, `ROADMAP.md`.
Curriculum content types are defined in `spec/curriculum/schema.ts` (produced in parallel). This document never redefines them; it states only what the engine needs from them (section 6).

Keywords: MUST / MUST NOT / SHOULD / MAY as in RFC 2119.

---

## 1. Product in one paragraph

A static, web-hosted language-learning PWA for anyone (ADR-0097: course content stays on the web and is fetched in small pieces; only the learner's own data and what the current and next lesson need stay on the device; the first design was offline-first) (first user: native-level Chinese, German and English; Japanese N2 to maintain and grow; French early B1 to grow; Spanish as a pilot pack for colleagues, enabled for the owner at most as a `trial` pack that never enters the owner's plan). It is hosted on GitHub Pages, keeps all user data on the device, costs €0 to run, and has paid AI providers as optional drop-in adapters. A Capacitor wrapper comes later. The learning engine schedules units × facets with FSRS-6, enforces "honest mastery", builds sessions from a time × context picker, and guarantees an immersion floor in every session. Each language is a pack (data + small code hooks + a visual world).

## 2. Architectural principles (each one is testable)

| # | Principle | How it is enforced |
|---|---|---|
| A1 | **Language-agnostic core; every feature is generic.** `packages/core` never contains a language code literal, a script rule or a language-specific string. Every feature (story seasons, culture layer and calendar, register/variant groups, native canon and PD readers, worlds/mascots, immersion dial and floor, commute episodes, memory toolkit incl. script-specific aids, transfer/trap tables, inflection engines, placement/frontier probing, exam framework mappings) is either an engine capability in core or a pack-declared capability (LANGUAGE_PACK_SPEC §3, capability matrix §7). There are no JA/FR special cases anywhere in core, providers or `apps/web/src/features`. Spanish is the proof: a capability counts as done only when it works for ES with ES data (ROADMAP, TEST_PLAN §8). | CI lint `pnpm lint:lang-literals`: ESLint `no-restricted-syntax` with selector `Literal[value=/^(ja|fr|es|zh|de|en|ja-JP|fr-FR|es-ES)$/]` and template-literal equivalent, applied to `packages/core/src/**`, `packages/providers/src/**` and `apps/web/src/{features,ui/components,state}/**` (tests and fixtures excluded); plus a grep check for `=== 'ja'`-style comparisons. Dependency-cruiser forbids `core → packs`. Language data lives only in `packages/packs/*` and `packages/language-data`. |
| A2 | **No browser API outside adapters.** Only `packages/providers` may touch `window`, `navigator`, `document`, `indexedDB`, `localStorage`, `fetch`, `caches`, `AudioContext`, `speechSynthesis`, `MediaRecorder`, `crypto.subtle`, `Notification`. `apps/web` may use React DOM and the narrow bootstrap file `apps/web/src/app/bootstrap.ts`. | ESLint `no-restricted-globals` + `no-restricted-properties`; core tsconfig has `"lib": ["ES2022"]` (no DOM types). |
| A3 | **Ports and adapters.** Core defines interfaces (ports). Providers implement them. The web app composes them in one composition root. | dependency-cruiser rules (section 4). |
| A4 | **Pure, deterministic engine.** Every engine function takes an explicit `now: Date` (from `Clock`) and an explicit RNG (`Rng` seeded) so tests are reproducible. | Lint: `Date.now`, `new Date()` without args and `Math.random` are forbidden in core. |
| A5 | **Append-only evidence.** Every learning event is written to the review log first; card state is a cache that can be recomputed by replay. | `ReplayService` test: replaying the log reproduces card state byte-for-byte. |
| A6 | **Honest mastery and immersion floor are invariants**, checked by property tests, not conventions. | `TEST_PLAN.md` §4. |
| A7 | **Privacy by construction.** No analytics, no telemetry, no feedback collection, no automatic outbound calls with user data. Network calls to third parties happen only through a provider the user enabled, and only on a user action. | `Http` port logs every request to a local, user-visible request log; E2E test asserts zero third-party requests with default settings. |
| A8 | **Licence-clean repo.** Only commit-safe data is committed; everything else is runtime-download or link-only. | CI `check:licences` fails when an asset or dataset lacks a ledger row. |
| A9 | **Capacitor-ready** (section 9). | Checklist in CI review template. |

## 3. Module map

### 3.1 Packages

| Package | Kind | Responsibility | May import |
|---|---|---|---|
| `packages/curriculum-schema` | TS types + Zod | Verbatim copy of `spec/curriculum/schema.ts` plus generated Zod validators and JSON Schemas. Single source of curriculum types. | nothing |
| `packages/language-data` | JSON + Zod | Language-neutral registry of **typology metadata for any language a learner may know** (family, branch, scripts, word order, morphology type, tone/pitch system, article/gender/case systems) and **typology-derived default transfer rules** used when no hand-made TransferMap exists. Data only (no code paths per language). | `zod` |
| `packages/core` | Pure TS | Domain model, ports, scheduler wrapper, learning engine, transfer engine, allocator, session builder, register, culture calendar logic, fun-layer logic, backup format/merge, runtime prompt templates + response schemas, default parameters. | `curriculum-schema`, `language-data`, `ts-fsrs`, `zod` |
| `packages/packs/ja`, `/fr`, `/es` | TS + JSON | Pack manifest, capability implementations (normaliser, inflection engine, typography, reading aids, prosody display data, input helpers), world definition (tokens, mascot rig, sound kit, progress metaphor), fixtures and golden tests, built content JSON. | `core` (types and capability interfaces only), `curriculum-schema` |
| `packages/providers` | TS (browser) | The six provider adapters (STT, TTS, LLM, PronunciationScorer, HandwritingRecognizer, Sync) and the platform adapters (storage/Dexie repositories, episode player + Media Session, recorder, wake lock, persistence, file I/O + share, clock, locale/region, HTTP, key vault, pack store). | `core` |
| `apps/web` | React + Vite | Screens, components, tokens CSS, worlds, routing (hash), composition root, service worker config. | `core`, `providers`, `packs/*` (via the pack registry only) |
| `tools/content-pipeline` | Node TS + Python (uv) | Build-time generation with Claude Code, QC, tokenisation, audio pre-generation, PD text ingestion, pack building and sharding. Never shipped to the browser. | `curriculum-schema`, `core` (prompt/zod schemas), `packs/*` (normalisers, inflection engines for QC) |
| `tools/scripts` | Node TS | Licence-ledger check, bundle-size check, i18n key check, pack-manifest check. | any |

### 3.2 Core sub-modules (`packages/core/src/`)

| Folder | Contents (public API names used across all docs) |
|---|---|
| `model/` | `UnitRef`, `FacetCode`, `CardKey`, `Evidence`, `ReviewEvent`, `LearnerCell`, `SessionPlan`, `Block`, ids (`uuidv7`). |
| `ports/` | `STT`, `TTS`, `LLM`, `PronunciationScorer`, `HandwritingRecognizer`, `Sync` (provider ports); `Clock`, `Rng`, `Http`, `KeyVault`, `EpisodePlayer`, `Recorder`, `WakeLock`, `StoragePersistence`, `FilePort`, `LocaleRegion`, `PackStore` (platform ports); `CoreRepo`, `LangRepo` (repository ports). |
| `scheduler/` | `SchedulerService` (ts-fsrs wrapper), `FacetService`, `SiblingService`, `EvidenceService`, `ReplayService`. |
| `engine/` | `LearnerModel`, `FrontierSelector`, `ProbeService`, `CoverageEstimator`, `MasteryService`, `AuditService`, `PlateauDetector`, `BacklogGuard`, `NewItemBudget`, `LapseRescue`, `ErrorBank`, `ContextRotator`, `WhyProbeService`, `IntroService`, `ChallengeService`, `VocabSizeTest`, `WordBlend` **[P]**. |
| `session/` | `Allocator`, `SessionBuilder`, `ImmersionFloor`, `DeepSessionTemplate`, `EpisodePlanner`, `ContextGate`, `DialogueWaves` **[P]**. |
| `transfer/` | `TransferEngine` (resolves the effective transfer map for the learner's `LanguageBackground` × target pack from hand-made pack `TransferMap`s and typology defaults; prior boosting, support-language choice, interference contrast cards, "you already know this from X" notes) — ALGORITHMS §23. |
| `register/` | `RegisterService` (variant groups, production gate, "how natives say it" layer selection). |
| `culture/` | `CalendarEngine` (fixed/weekday/computed dates, region profiles), `CapsuleSelector`. |
| `fun/` | `CollectibleService`, `PracticeTrail`, `QuestBoard`, `StorySeasonService`, `CalmMode`. |
| `backup/` | `BackupBundle` format, `BackupService` (export/import/merge), `MigrationRegistry`. |
| `prompts/` | Runtime prompt templates and Zod response schemas (see `PROMPTS.md`). |
| `config/` | `defaults.ts` (every numeric parameter from `ALGORITHMS.md` §0), `providers.config.ts` (provider ids, model ids, endpoints). |

### 3.3 The six provider ports and their v1 adapters

| Port | Free adapters (v1) | Paid drop-ins (later) | Notes |
|---|---|---|---|
| `STT` | none by default (offline spoken route = typed answer + recorded self-compare, ALGORITHMS §3.1); `GroqWhisperSTT` (user key; the documented default once the learner enables speech), `WebSpeechSTT` (only where `isAvailable()` is true — Android Chrome, desktop; **not available in iPhone Home Screen web apps**, REVIEW C-9; sends audio to Google/Apple, disclosed), `whisper-local` (Whisper base, ~92 MB download on the learner's tap from our own `/packs/speech/`, fully local, ADR-0055) | `DeepgramSTT`, `AzureSTT`, `OpenAITranscribeSTT` | STT never grades pronunciation; it auto-grades only items on the pack's transcript-sensitive list, and those count toward mastery only after the per-pack accuracy check (ADR-0034). |
| `TTS` | `PregeneratedTTS` (pack audio; default for all pack content), `BrowserTTS` (speechSynthesis; fallback for user text and AI replies), `KokoroTTS`/`PiperTTS` (optional WASM) | `AzureTTS`, `ElevenLabsTTS`, `GoogleTTS` | Episodes use only pre-rendered audio. |
| `LLM` | `OnDeviceLLM` (the browser's built-in on-device model where it exists — Chrome's Prompt API; on by default, no key, no network; model download by the browser only on a learner tap; ADR-0066), `MistralLLM`, `GroqLLM` (default chain in this order; user keys; Groq is the provider of the optional guided free-key step), `OpenRouterLLM` (optional), `GeminiLLM` (optional; shows the EEA/CH/UK warning: Google's API terms allow only paid services for apps offered to users there), `LocalLLM` (optional open models downloaded on a tap from Hugging Face, run in a worker; free chat only, never grades; ADR-0095) | `ClaudeLLM`, `OpenAILLM` | Fallback chain per task; Zod-validated JSON; one retry. Each adapter carries `termsUrl` and `termsCheckedOn`; terms are re-read before each release (ADR-0031). |

| `LLM` | `OnDeviceLLM` (the browser's built-in on-device model where it exists — Chrome's Prompt API; on by default, no key, no network; model download by the browser only on a learner tap; ADR-0066), `MistralLLM`, `GroqLLM` (default chain in this order; user keys; Groq is the provider of the optional guided free-key step), `OpenRouterLLM` (optional), `GeminiLLM` (optional; shows the EEA/CH/UK warning: Google's API terms allow only paid services for apps offered to users there), `WebLLM` **[P]** (experimental; ADR-0099 judged own-site pruned Qwen3.5 0.8B and 2B chat models on 22 Dec 2026: not good enough, nothing shipped) | `ClaudeLLM`, `OpenAILLM` | Fallback chain per task; Zod-validated JSON; one retry. Each adapter carries `termsUrl` and `termsCheckedOn`; terms are re-read before each release (ADR-0031). |
| `PronunciationScorer` | `PitchyScorer` (F0 contour vs reference pitch; visual aid only) | `AzurePronScorer` | Score never gates progress. |
| `HandwritingRecognizer` | `KanjiCanvasRecognizer` (an adapter that declares which scripts it supports; currently Japanese kanji; packs without a supported script declare handwriting `none`) | `MLKitHandwriting` (Capacitor plugin) | Capability-gated by pack. |
| `Sync` | `FileSync` (export/import file), `GistSync` **[P]** (private Gist, user PAT) | — | `merge()` is pure and lives in core. |

Interface signatures: section 7.

## 4. Dependency diagram

```mermaid
flowchart TB
  subgraph build["Build time (developer laptop + CI)"]
    CUR["spec/curriculum/*.ts + data\n(curriculum workers)"]
    PIPE["tools/content-pipeline\n(Claude Code prompts, QC, tokeniser,\nVOICEVOX/Piper/Kokoro audio, PD ingestion)"]
    PACKSITE["packs folder of the app's Pages site\n(/packs/ in lingua-worlds; split to\nlingua-worlds-packs only when needed)\nmanifest + JSON shards + audio"]
    CUR --> PIPE --> PACKSITE
  end

  subgraph repo["Monorepo (app)"]
    SCHEMA["packages/curriculum-schema"]
    LDATA["packages/language-data\n(typology registry +\ndefault transfer rules)"]
    CORE["packages/core\n(pure TS: model, ports, scheduler,\nengine, transfer, session, register,\nculture, fun, backup, prompts, config)"]
    LDATA --> CORE
    PJA["packages/packs/ja"]
    PFR["packages/packs/fr"]
    PES["packages/packs/es (pilot)"]
    PROV["packages/providers\n(6 provider adapters +\nplatform adapters + Dexie repos)"]
    WEB["apps/web\n(React UI, worlds, router,\ncomposition root, SW)"]
    SCHEMA --> CORE
    CORE --> PJA & PFR & PES
    CORE --> PROV
    PJA & PFR & PES --> WEB
    PROV --> WEB
    CORE --> WEB
  end

  PIPE -. "uses normalisers +\ninflection engines for QC" .-> PJA & PFR & PES
  PACKSITE -. "runtime fetch (same origin),\ncached by SW" .-> PROV
  PROV -. "only on user action,\nonly enabled providers" .-> EXT["Third-party APIs\n(LLM/STT keys entered by user)"]
```

Forbidden edges (dependency-cruiser, CI fails): `core → providers`, `core → apps`, `core → packs`, `packs → providers`, `packs → apps`, `packs/X → packs/Y`, `providers → apps`, `providers → packs`, anything → `tools`.

## 5. Folder structure (monorepo, pnpm workspaces)

```
lingua-worlds/
├── CLAUDE.md
├── LICENSE                      # code: MIT
├── NOTICE                       # third-party notices summary (generated + hand-edited)
├── CREDITS.md                   # human-readable credits (data, fonts, voices, art)
├── DESIGN_PROVENANCE.md         # who drew what, when, tools, any AI assistance
├── docs/
│   ├── spec/                    # these 12 spec files (copied from /home/claude/spec)
│   ├── curriculum/              # copied from spec/curriculum (schema.ts etc.)
│   ├── decisions/               # ADR-0001-....md (one file per decision)
│   └── known-pitfalls.md        # every platform/build failure and its fix
├── packages/
│   ├── curriculum-schema/       # src/schema.ts (verbatim), src/zod.ts (generated), json/ (generated)
│   ├── language-data/           # typology.json (any known language), default-transfer-rules.json, zod.ts
│   ├── core/
│   │   ├── src/{model,ports,scheduler,engine,session,register,culture,fun,backup,prompts,config}/
│   │   └── test/{unit,property,fixtures}/
│   ├── packs/
│   │   ├── ja/ ├── src/{manifest.ts,capabilities/,world/}  ├── content/ (built JSON, committed)
│   │   │       ├── fixtures/ (golden tests)  └── test/
│   │   ├── fr/  (same layout)
│   │   └── es/  (same layout; manifest.tier = "pilot")
│   └── providers/
│       └── src/{stt,tts,llm,pron,handwriting,sync,platform/{storage,audio,recorder,wakelock,persistence,file,clock,locale,http,keyvault,packstore},registry.ts}
├── apps/
│   └── web/
│       ├── index.html  vite.config.ts  public/{icons,manifest assets}
│       ├── src/app/{bootstrap.ts,compose.ts,router.tsx}
│       ├── src/features/{onboarding,home,session,review,reader,listening,shadowing,dictation,writing,conversation,commute,watch,capture,progress,culture,story,quests,games,settings,about}/
│       ├── src/ui/{components,tokens,worlds,mascots,sfx}/
│       ├── src/state/           # React hooks over core services (no business logic)
│       ├── src/i18n/{en,de,zh}.json
│       └── e2e/                 # Playwright specs
├── tools/
│   ├── content-pipeline/
│   │   ├── prompts/             # build-time prompt templates (*.md with {{vars}})
│   │   ├── src/{generate,qc,ingest,audio,tokenise,build-pack}/   (Node TS)
│   │   ├── py/                  # uv project: fugashi/UniDic tokeniser, readings, accent, readability
│   │   └── provenance/          # generated provenance ledgers
│   └── scripts/{check-licences.ts,check-bundle.ts,check-i18n.ts,check-packs.ts}
├── assets/LICENSES/             # every licence text referenced by the ledger
├── licence-ledger.csv           # one row per committed third-party asset or dataset
└── .github/workflows/{ci.yml,deploy.yml,pack-refresh.yml}
```

Built pack output (`packs-dist/<lang>/<version>/…`) is NOT committed to `main`. One repository serves app and packs: the deploy workflow publishes `packs-dist/` under `/packs/` of the same Pages site (ADR-0015). A second repository `lingua-worlds-packs` (same owner, so the same origin) is created only when the site would exceed ≈ 700 MB of the ≈ 1 GB Pages limit.

## 6. What the engine needs from the curriculum (contract with `spec/curriculum/schema.ts`)

The curriculum (`spec/curriculum/`: `schema.ts`, `SPINE.md`, per-language `grammar.json`, `clusters.json`, `spirals.json`, `register_variants.json`, `culture_strands.json`, `task_types.json`, `vocab_bands.json`, `pronunciation.json`, `script_units.json`, `cando.json`, `manifest.json`, and `shared/` milestones, categories, register model, task taxonomy) is the source of units, clusters, spirals and frontier parameters. Ids follow its scheme (`<lang>.gram.<id>`, `<lang>.cl.<code>`, `<lang>.spiral.<id>`). Its `skills: SkillFacets` (per-skill offsets) map to facets via ALGORITHMS §2.1; its `Register` object maps to `register` + `registerFlags` + `recognitionOnly`; its `VariantGroup.members[].base` marks the base variant. The core consumes curriculum records through one read-only view, `UnitRef`. If a field name in `schema.ts` differs, write a mapping in `packages/core/src/model/fromCurriculum.ts`; never edit `schema.ts` from this repo (raise an ADR instead).

```ts
// packages/core/src/model/unit.ts — engine-facing view; produced by fromCurriculum.ts
export type UnitKind =
  | 'lexeme' | 'chunk' | 'grammar' | 'script' | 'pron' | 'variant'
  | 'culture' | 'pragmatics' | 'proverb' | 'errorCloze' | 'mined';
export interface UnitRef {
  id: string;                 // globally unique, language-prefixed, e.g. "ja.gram.G054", "fr.gram.FF025"
  lang: string;               // BCP-47 primary tag of the pack
  kind: UnitKind;
  difficulty: number;         // 0–100 continuous scale
  prereqs: string[];          // AND-list of unit ids
  spiralOf?: string;          // earlier pass of the same form/function
  clusterId?: string;         // grammar cluster (e.g. "C04", "SJ")
  skills: Skill[];            // CEFR-CV skill list (from schema.ts)
  skillOffsets?: Partial<Record<FacetCode, number>>; // delta added to difficulty per facet
  facetPlan: FacetPlanId;     // see ALGORITHMS.md §2 (derived from kind if absent)
  register?: Register;        // 'formal'|'neutral'|'casual'|'slang'|'vulgar'
  registerFlags?: RegisterFlag[];
  variantGroupId?: string;
  contexts: ContextRef[];     // tracked units 6–10 own contexts; receptive-only lexemes 2–3 own + borrowed; user units ≥ 3 (ALGORITHMS §5)
  lemmaKey?: string;          // lemma+reading+sense key for lexical units (never a token span)
  culture3P?: ('P1'|'P2'|'P3')[];
  recognitionOnly?: boolean;  // e.g. vulgar, dated slang
  hard?: boolean;             // known-hard class → memory aid at first encounter
}
```

## 7. Interface sketches (ports)

```ts
// packages/core/src/ports/providers.ts
export type LangTag = string;   // BCP-47, e.g. "ja-JP", "fr-FR", "es-ES"
export interface ProviderMeta {
  id: string; label: string; kind: 'free' | 'paid'; needsKey: boolean; offline: boolean;
  privacy: 'local' | 'third-party'; trainsOnInput: 'no' | 'yes' | 'unknown'; limits?: string;
  termsUrl: string; termsCheckedOn: string;   // 'YYYY-MM-DD'; ADR-0031; re-checked in M5 and before each release
  regionNotes?: string;                       // e.g. Gemini: "API terms: only paid services for apps offered to users in the EEA, CH or UK"
  corsOk?: boolean;                           // browser calls allowed (checked in M0)
  endpoints: string[];          // every origin the adapter may contact (feeds CSP + request log)
}
export interface Capabilities {
  streaming?: boolean; wordTimings?: boolean; phonemeScores?: boolean; pitchScores?: boolean;
  lowLatency?: boolean; structuredOutput?: boolean; contextTokens?: number;
}
export type ProviderErrorCode = 'rate_limit' | 'auth' | 'offline' | 'unsupported_lang' | 'invalid_output' | 'aborted' | 'unknown';
export class ProviderError extends Error { constructor(public code: ProviderErrorCode, public providerId: string, msg?: string) { super(msg); } }

export interface STT {
  meta: ProviderMeta; caps: Capabilities;
  isAvailable(lang: LangTag): Promise<boolean>;
  start(opts: { lang: LangTag; interim?: boolean; hints?: string[]; signal?: AbortSignal },
        on: { partial?(t: string): void; final(r: SttResult): void; error(e: ProviderError): void }): Promise<SttSession>;
  transcribe?(audio: Blob, opts: { lang: LangTag; prompt?: string }): Promise<SttResult>;
}
export interface SttSession { stop(): Promise<void>; abort(): void }
export interface SttResult { text: string; confidence?: number; autoCorrected?: boolean;
  words?: { text: string; start: number; end: number; confidence?: number }[] }

export interface TtsOpts { lang: LangTag; voiceId?: string; rate?: number; reading?: string; signal?: AbortSignal }
export interface TTS {
  meta: ProviderMeta; caps: Capabilities;
  listVoices(lang: LangTag): Promise<Voice[]>;
  speak(text: string, opts: TtsOpts): Promise<SpeakHandle>;
  render?(text: string, opts: TtsOpts): Promise<Blob>;                 // for caching
  audioFor?(clipId: string): Promise<Blob | null>;                     // PregeneratedTTS: pack clip lookup
  getReferencePitch?(clipId: string): Promise<PitchContour | null>;    // per-mora pitch from pack
}

export interface ChatMsg { role: 'user' | 'assistant'; content: string }
export interface LLM {
  meta: ProviderMeta; caps: Capabilities;
  chat(req: { system: string; messages: ChatMsg[]; maxTokens?: number; temperature?: number;
              signal?: AbortSignal; jsonSchema?: object }): AsyncIterable<{ delta: string }>;
  complete<T>(req: { system: string; user: string; jsonSchema: object; parse: (x: unknown) => T;
                     maxTokens?: number; temperature?: number; signal?: AbortSignal }): Promise<T>;
}

export interface PronunciationScorer {
  meta: ProviderMeta; caps: Capabilities;
  score(input: { audio: Blob; lang: LangTag; referenceText: string; referencePitch?: PitchContour }): Promise<PronScore>;
}
export interface PronScore { overall?: number; words?: { text: string; score: number; issues?: string[] }[];
  pitch?: { expected: number[]; actual: number[]; moraErrors: number[] }; notes?: string[] }

export interface HandwritingRecognizer {
  meta: ProviderMeta;
  recognize(strokes: { x: number; y: number; t: number }[][], opts: { lang: LangTag; maxCandidates?: number }): Promise<string[]>;
}

export interface Sync {
  meta: ProviderMeta;
  status(): Promise<{ connected: boolean; lastSyncAt?: number }>;
  push(bundle: BackupBundle): Promise<void>;
  pull(): Promise<BackupBundle | null>;
}   // merge() is NOT on the adapter: core/backup/merge.ts (pure)

export type ProviderKind = 'stt' | 'tts' | 'llm' | 'pron' | 'handwriting' | 'sync';
export interface ProviderRegistry {
  register<K extends ProviderKind>(kind: K, id: string, factory: (cfg: ProviderConfig) => ProviderOf<K>): void;
  get<K extends ProviderKind>(kind: K, task?: string): ProviderOf<K>;          // first healthy in the chain
  chain<K extends ProviderKind>(kind: K, task?: string): ProviderOf<K>[];       // configured fallback order
}
```

```ts
// packages/core/src/ports/platform.ts
export interface Clock { now(): Date; localDayKey(d: Date): string /* "YYYY-MM-DD" with day start 04:00 */ }
export interface Rng { next(): number; fork(label: string): Rng }          // seeded, deterministic in tests
export interface Http {                                                      // the ONLY network path
  request(req: { url: string; method: 'GET'|'POST'; headers?: Record<string,string>; body?: string|Blob;
                 signal?: AbortSignal; purpose: string; providerId?: string }): Promise<HttpResponse>;
}   // every call appends to the local request log (UI: Settings → Privacy → Network log)
export interface KeyVault {
  get(providerId: string): Promise<string | undefined>;
  set(providerId: string, key: string): Promise<void>;
  remove(providerId: string): Promise<void>;
  lock(): Promise<void>; unlock(passphrase?: string): Promise<boolean>; isPassphraseProtected(): Promise<boolean>;
}
export interface EpisodePlayer {
  load(ep: RenderedEpisode): Promise<void>;
  play(): Promise<void>; pause(): void; seek(sec: number): void;
  onChapterAction(cb: (a: { action: 'next' | 'previous'; chapterIndex: number; atSec: number }) => void): void;
  onPosition(cb: (sec: number) => void): void; onEnded(cb: () => void): void;
  strategy: 'playlist' | 'single-file';                                       // playlist is the MVP default; single-file (client-side encoding) is [P]
}
export interface Recorder { start(opts?: { maxMs?: number }): Promise<void>; stop(): Promise<Blob>; isAvailable(): Promise<boolean> }
export interface WakeLock { acquire(): Promise<void>; release(): Promise<void> }
export interface StoragePersistence { persist(): Promise<boolean>; persisted(): Promise<boolean>; estimate(): Promise<{ usage: number; quota: number }> }
export interface FilePort { saveFile(name: string, data: Blob): Promise<'saved' | 'shared' | 'cancelled'>; pickFile(accept: string[]): Promise<File | null>; share?(data: { text?: string; files?: File[] }): Promise<boolean> }
export interface LocaleRegion { uiLanguages(): string[]; region(): string | undefined /* ISO 3166 from locale/timezone */; timeZone(): string; hemisphere(): 'N' | 'S' }
export interface PackStore {
  manifest(lang: string): Promise<PackManifest | null>;
  installShard(lang: string, shardId: string, onProgress?: (p: number) => void): Promise<void>;
  isInstalled(lang: string, shardId: string): Promise<boolean>;
  getJson<T>(lang: string, path: string): Promise<T>;
  getAudio(lang: string, clipHash: string): Promise<Blob | null>;
}
```

```ts
// packages/core/src/ports/repositories.ts — implemented with Dexie in providers/platform/storage
export interface CoreRepo { /* profiles, settings, providerConfigs, secrets, sessions, collectibles, quests,
                               trail, calendarState, requestLog, appErrors, backupsMeta — see DATA_MODEL.md §2 */ }
export interface LangRepo { /* one instance per language DB: cards, reviewLog, learnerCells, mastery, errorBank,
                               contextsSeen, mnemonics, captures, watchItems, conversations, writings,
                               contentIndex — see DATA_MODEL.md §3 */ }
export interface Repos { core: CoreRepo; lang(lang: string): Promise<LangRepo> /* opens lang-<code> lazily */ }
```

## 8. Data flow

### 8.1 Build time
1. Curriculum workers produce `spec/curriculum/` (schema + item tables) → copied to `docs/curriculum/` and `packages/curriculum-schema/`.
2. `tools/content-pipeline` generates context sentences, dialogues, capsules, retellings, mnemonic candidates (Claude Code, prompt templates), runs QC (`CONTENT_PIPELINE.md` §4), tokenises Japanese, renders audio, and writes `packages/packs/<lang>/content/*.json` (committed, reviewed in PRs) plus `packs-dist/<lang>/<version>/` (manifest, shards, audio).
3. `packs-dist` is uploaded as a build artifact and deployed with the app under `https://lidong-robinhood.github.io/lingua-worlds/packs/` (one repository; split later per ADR-0015).
4. App CI (`ci.yml`): typecheck, lint, dependency-cruiser, unit/golden/property tests, build, Playwright, bundle and licence checks. `deploy.yml`: on `main`, build and deploy `apps/web/dist` to Pages.

### 8.2 Runtime (one session)
```
Home (time × context picker)
  → Allocator.plan(budget, context, profiles, stats)           // which language(s), how many minutes per block
  → SessionBuilder.build(allocation)                           // blocks + items, using FrontierSelector, due queue,
                                                               //   ContextRotator, RegisterService, CalendarEngine
  → ImmersionFloor.enforce(plan)                               // inject missing floor elements; throws if impossible
  → SessionRunner (apps/web) renders blocks with pack renderers
  → learner answers → pack normaliser → Grader → Evidence
  → EvidenceService.toRating(evidence) → SchedulerService.apply → LangRepo (review log first, then card cache)
  → LearnerModel.update, MasteryService.update, ErrorBank.add, LapseRescue.check
  → session end → CollectibleService, PracticeTrail, session log → Progress views
```
Commute: `EpisodePlanner.plan` → `EpisodeRenderer` (providers/audio) stitches pack audio + silences → `EpisodePlayer` with chapters and Media Session → chapter actions → `Evidence` (self-report or exposure) → same pipeline.

### 8.3 Hosting and origins
- App: `https://lidong-robinhood.github.io/lingua-worlds/` (repository `Lidong-RobinHood/lingua-worlds`, Pages source GitHub Actions; hash routing, Vite `base` from env `VITE_BASE` = `/lingua-worlds/`; ADR-0035).
- Packs: `https://lidong-robinhood.github.io/lingua-worlds/packs/` (same origin → no CORS; the SW caches it); after a split `https://lidong-robinhood.github.io/lingua-worlds-packs/` (still the same origin). URL in `providers.config.ts` (`PACKS_BASE_URL`), overridable at build.
- IMPORTANT: all project pages of one GitHub account share one origin (`<owner>.github.io`) and therefore share IndexedDB, Cache Storage and service-worker scope rules. Owner decision (ADR-0035): deploy from the personal account, where the owner's tracker app lives at another path; apply the shared-origin rules (storage prefix `lingua-worlds:`, encrypted keys, SW scope `/lingua-worlds/`) in `PRIVACY_AND_LICENSES.md` §3.4. A custom domain can be added later.

### 8.4 What loads at start-up (ADR-0103)
The start-up chunk holds the shell, the Dexie repositories, the three packs' manifests and the English main catalog; everything an optional capability needs loads on first use. The AI facade is a stand-in (`app/aiLazy.ts`) that answers the provider lists, the throttle and "is the vault unlocked" at once and loads `app/aiCompose.ts` (facade logic, cloud adapters from `@lw/providers/cloud`, key vault, model hosts) on the first call; the AI screens' strings (`useTAi`) and the Reader, word-sheet, dictation and inbox strings (`useTReader`) are catalog parts built by `state/tPart.ts` (English with the chunk, other languages on top). Chunks that are only useful online or after an explicit download (`aiCompose`, `aiRuntime`, Settings → AI, the model list and its strings, the speech adapters, the on-device recogniser's worker) are not precached; the service worker caches them the first time they load (`lingua-worlds-ai`). `pnpm check:initial` fails the build when AI or Reader code or strings reappear in the start-up chunk or in the precache list.

## 9. Capacitor readiness rules (v1 must already satisfy them)

1. Every browser/OS API sits behind a port (A2). Capacitor adds native adapters (`NativeSttAdapter`, `NativeAudioEpisodePlayer`, `KeychainKeyVault`, `LocalNotifications`, `SqliteLangRepo`, `MLKitHandwriting`) without touching core or UI.
2. Relative asset URLs; `base` from env; no absolute `/` paths in code.
3. (ADR-0097) Course sentences are hosted as static pieces on the same origin and read through the `ContentRemote` port; the service worker never caches them. Core functionality MUST NOT depend on the service worker (Capacitor serves from `capacitor://localhost` / `https://localhost`). Packs are read through `PackStore`, which has a SW-cache implementation (web) and a filesystem implementation (native, later).
4. Storage only through `CoreRepo`/`LangRepo`; the Dexie schema is designed to map 1:1 to SQLite tables (flat rows, explicit primary keys, no nested arrays queried by index except multi-entry tag indexes, which map to join tables).
5. All network calls through `Http` (web: fetch; native later: CapacitorHttp).
6. Vite output stays a plain `dist/` with no server rewrites; `npx cap add ios android` + `cap sync` must work.
7. No reliance on `window.open` for core flows; external links go through `FilePort`/`openExternal` in the platform adapter (Capacitor Browser plugin later).
8. Safe areas: CSS uses `env(safe-area-inset-*)` from day 1.
9. Audio playback only via `EpisodePlayer`/`TTS` ports (native background audio session later).
10. Keys only via `KeyVault` (web: IndexedDB + WebCrypto; native: Keychain/Keystore).

## 10. Decisions taken while consolidating research (ADR seeds)

Each line becomes `docs/decisions/ADR-00NN-<slug>.md` in milestone M1 (35 ADRs; 0025–0034 and the amendments to 0001–0005, 0007, 0008, 0014–0017 come from the review reconciliation; 0035 records the hosting decision of 3 Dec 2026).

| ADR | Decision | Reason / conflict resolved |
|---|---|---|
| 0001 | Project codename "Lingua Worlds" (working name); one repository `lingua-worlds` (packs under `/packs/` of its Pages site; `lingua-worlds-packs` only after a split, ADR-0015); DB names exactly `core`, `lang-ja`, `lang-fr`, `lang-es`. | Binding decision; names needed for all docs. Amended after review (one repository, REVIEW D4/D5). |
| 0002 | Grades are derived automatically (correctness × sure/unsure × response time × hints); there is no 4-button self-grade for checkable items and no "again/good" button pair. Self-report exists only as: headset "again", on-screen one-thumb "again / knew it" in the commute player, the 10-second episode recap, and the "matched / not yet" self-compare of a recorded spoken attempt. | W7 sketch showed Again/Hard/Good/Easy; W1 and honest mastery require derived grades. |
| 0003 | Screen sessions 2/5/15/30/60 min; audio episodes 10/15/20/30/45 min (the picker shows the episode set when an audio context is chosen). Time bites are 2–5 min. | Binding; W7 sketch used 2/5/10/20. Amended after review F-21. |
| 0004 | Frontier formula = W16 (guess/slip by format, τ = 7, Elo-style θ update), amended by ADR-0025 (frontier offset δ); production needs K_R ≥ threshold and K_own ≥ 0.40. The recognition threshold value itself is per pack from the curriculum manifest (ADR-0024; fallback 0.60). | W15 used τ = 8 and 0.70; W16 is more complete and skill-aware. Parameters are refit from logs. |
| 0005 | MC only for perception tasks (minimal pairs, pitch type, homophone-by-audio, "tap the words you heard", variety identification by ear). Pragmatics "choose the best line", register "which would you say" and "order a register ladder", "which fits?" mini-scenes, choose-your-path dialogue choices, JLPT ★ ordering and DELF/DELE MC exist only inside Mock-Exam mode, which never feeds FSRS or mastery (learner model weight 0.3). In normal practice these items are answered by production; native options are shown afterwards as feedback. The binding curriculum→format mapping is LANGUAGE_PACK_SPEC §3.13a (ADR-0028). | W19/W18/W9 proposed MC formats; binding honest-mastery rules forbid them as evidence. |
| 0006 | Reviews and grammar items are interleaved across clusters with no header naming the tested point. New vocabulary may be introduced in thematic groups, but two new near-synonyms are never adjacent (min. 3 items apart). | W1: blocking beats interleaving for new words (g = −0.39); binding: mixed clusters. |
| 0007 | Exposure-only events (auto-advance audio, headset skip) never change FSRS state; they update the learner model with weight 0.15. In audio only "again" grades (headset previous = Again); headset next = skip = exposure. "Knew it" exists only on the on-screen one-thumb buttons and in the 10-second recap, maps to FSRS Hard (weight 0.6) and is never mastery evidence. | W4 "low-weight evidence"; ts-fsrs has no weighted reviews. Amended after review F-11. |
| 0008 | Each tracked unit's context pool reserves 1 held-out sentence (2 if pool ≥ 9) used only for transfer probes and weekly audits; receptive-only lexemes reserve a borrowed context; user units need 3 contexts (ADR-0026). This makes transfer evidence possible offline. | Binding mastery rule needs transfer without an LLM. |
| 0009 | W13 "optional buddy" dropped (needs a server; privacy). Weekly card is generated locally and shared only via the user-initiated share sheet. "Hide this item" suspends an item for the learner only; no feedback record is kept and nothing is exported or sent. Pilot feedback is verbal. | Binding: no feedback collection, nothing sent automatically. |
| 0010 | Seasonal calendar region comes from the device (`LocaleRegion`) with a manual override; no hard-coded city. **Amended by ADR-0057:** the default is the language's own region(s) declared by the pack; the device region is a manual choice. | Binding; W19 assumed Vienna. |
| 0011 | Runtime LanguageTool is NOT in v1 (public API forbids automated use, adds a third party). LanguageTool runs only at build time (local Docker server) for QC. | Keeps exactly six provider ports. |
| 0012 | YouTube is a library: items store video id/URL + user labels + timestamps; "Open in YouTube" deep-links to the YouTube app/site. No IFrame embed, no Data API key in v1. | Binding (W8 allowed embeds; not required). |
| 0013 | Story season = 8–12 chapters (default 12 for ja/fr, 8 for the es pilot). | W13 said 12, W7b said 8. |
| 0014 | Default worlds/mascots: ja `ja-sakura` + Kitsu-tan; fr `fr-cafe` + Pigeon; es `es-azulejo` + Lola la Salamanquesa (a gecko; *salamanquesa* is the Spanish word for gecko). One theme and one mascot per world until after the ES pilot; extra themes (`ja-tokyo`, `ja-manga`, `fr-nouveau`, `fr-provence`, `es-verbena`, `es-costa`) and the alternative mascot Mochi are parked. `data-world` uses language codes (`ja|fr|es`), not `jp`. | W7 build order (cheapest originals first); consistency with pack ids. Amended after review F-25, D4. |
| 0015 | Pack content JSON is committed in the app repo; built shards and audio are deployed with the app under `/packs/` of the same Pages site, not committed to `main`. A separate `lingua-worlds-packs` repository under the same owner is created only when the site would exceed ≈ 700 MB. | Same-origin delivery; one repository until audio requires a split (REVIEW D5). |
| 0016 | Commute episodes play as a **playlist** of build-time clips and silence files through one `<audio>` element (MVP default). Client-side single-file rendering (WebCodecs Opus, WAV fallback) is parked and adopted only if the M0 spike or later use shows the playlist strategy failing on a platform. | W4/W5: single `<audio>` element is the reliable path on iOS; REVIEW D4: a playlist does the same job with less code. |
| 0017 | Generic interference rule: when two enabled **study** packs have interference watch ≥ `medium` (ALGORITHMS §23.6, from typology distance and TransferMaps), one session never contains both, a soft `INTERFERENCE_COOLDOWN_HOURS` (4 h) cooldown applies between them, and the pair's contrast module is off by default. Trial packs never trigger it. fr↔es is the first instance; no identifier names a language family. | W17 §2.7b, generalised per the binding "no special cases" rule. |
| 0018 | Spanish default variety es-ES (Castilian, vosotros on); LatAm forms recognition-only with flags. | W7b, W17, W18. |
| 0019 | Content packs never contain NC-licensed or provenance-doubtful data (FLELex, Kanjium accents, BCCWJ lists); these are optional runtime downloads with a manual-file fallback. Japanese accent in packs comes from UniDic (build time) and VOICEVOX `audio_query`. | W3 R2.2. |
| 0020 | Public-domain texts are bundled only if they pass the triple test (EU/FR, JP, US); "PD-B" works are link-only in v1. For Spain the life+80 rule for pre-1987 deaths applies (W19 §3.4); the test is a per-work data field (`pd_basis`), not code. | W14 §0.1, W19 §3.4. |
| 0021 | **Everything is generic; Spanish is the proof.** No feature may be built as a JA/FR special case. Features that research described for one language (kanji reading families, furigana, pitch accent, liaison, faux amis, keigo, goshuin stamp book…) become instances of pack-declared capabilities (`scriptAids`, `readingAids`, `prosody`, `transferMaps`, `register`, `progressMetaphor`). A milestone is done only when its ES acceptance test passes with ES data. | Binding user rule (coordinator message, 2026-12-02). |
| 0022 | **Transfer engine keyed by the learner's whole `LanguageBackground`** (every known language with a level), not a single L1. Pack `TransferMap`s are keyed `source × target`; missing pairs get a typology-derived default map from `packages/language-data`. Positive transfer boosts priors (faster probing) but never grants mastery. Replaces W6/W17 "L1 trap tables". Per W21 §3 (LPM/Scalpel: transfer is property by property, from any prior language), every source × property weight is a low-confidence Beta prior that the learner's own interference errors update (ALGORITHMS §23.9); learned (L2-status) and recently active languages get higher interference priors. | Binding user rule (coordinator message, 2026-12-02). |
| 0023 | W21 additions as generic capabilities: per-item "tips for speakers of X" switcher (TransferMap `tips`), Assimil-style dialogue waves (§24), "tap the words you heard" perception task (near-miss distractors, never mastery), inline culture notes anchored to dialogue lines, bilingual/monolingual episode renders chosen by the immersion dial, branching audio story with headset choices, word blending for pasted known-language text (exposure only). Babbel's fixed review ladder is not adopted (FSRS stays). Dialogue waves, branching audio, dual renders and word blending are on the park list (ADR-0033). | W21 §1.8, §5, §7. |
| 0024 | Frontier parameters, skill offsets and branch flags are read per pack from the curriculum manifest (`spec/curriculum/<id>/manifest.json`); differing values (prereqThreshold ja 0.70 / fr 0.60 / es 0.70) are data, not code, and are harmonised after calibration. Supersedes the single 0.60 in ADR-0004. Curriculum `LearnerItemState`/`LearnerPosition` types are informative; runtime types are those in DATA_MODEL.md. | Curriculum spine (2026-12-02). |
| 0025 | **Frontier offset.** `predict = g + (1−g−slip)·sigmoid((θ − d_eff + δ)/τ)` with δ derived from the target (13.5 at 0.85), so θ = d_eff gives 85 % and θ *is* the frontier; θ runs to a per-pack `THETA_MAX` read from the manifest (`frontier.thetaMax` = 100 + the pack's largest skill offset; validator V21 guarantees d_eff ≤ it); when no unit is in the wide band, the nearest units above θ are offered as stretch and early answers recalibrate θ (ALGORITHMS §6.3a); the ruler shows θ − skill offset. Starting θ comes from the official framework↔CEFR table (JLPT N2 ≈ B1–B2 → 62). Property test: every non-recognition unit is selectable at a reachable θ. | REVIEW F-01, F-23: with δ = 0 and θ ≤ 100 the N1 range was unreachable. Chosen over "θ to 120, display θ − δ" because one scale for θ, difficulty and the ruler is easier to explain. |
| 0026 | **Mastery without dead ends.** (a) S-facet mastery is a separate spoken track and never blocks unit mastery; offline route = typed answer + recorded self-compare (weight 0.6). (b) LLM-verified transfer needs no sure/unsure. (c) Context tiers: tracked units ≥ 6 own contexts; receptive-only lexemes 2–3 own + borrowed (≥ 6 effective); user units ≥ 3 via borrowed/dictionary/AI-on-tap contexts, "learning" until then. (d) First lapse → "needs refresh", restored by one eligible recall on a later day; a second lapse on a later local day (or within 30 d of a refresh, on a later day) or a failed audit revokes; same-day misses such as the in-session re-ask never revoke. | REVIEW F-02. Borrowed contexts reconcile F-02c (pool 6) with the F-03 content tiers (2–3 contexts for receptive-only words) without extra generation. |
| 0027 | **Transit and car.** Transit splits into `transit-audio` (default: episode, glance-only, silent rehearsal, headset "again" only) and `transit-screen`. Car is the commute player's `auto` mode; there is no separate drive mode or route. | REVIEW F-05, F-30. |
| 0028 | **Curriculum task types → `TaskDef.format`** is a binding table (LANGUAGE_PACK_SPEC §3.13a): perception stays `choice`; contrast, connector, form-spotter, idiom and false-friend become typed/spoken; sentence builder becomes typed reordering (never mastery-eligible); exam MC is `mockOnly`; probes are production by default; no tiles anywhere (pack task names may not mention tiles or word banks). | REVIEW F-06, B2–B4. |
| 0029 | **Trial packs.** `profileLangs.role: 'study' \| 'trial'`; trial packs are excluded from allocator, cooldowns, quests, repertoire, Home plan and Progress overview unless opened explicitly. The owner profile enables ja + fr only. | REVIEW F-08. |
| 0030 | **Natural-speed moment.** The floor slot is renamed from "native moment" and has one measurable definition (ALGORITHMS §9.1). €0 real-voice sources: LibriVox passages streamed/cached on the learner's request (public domain in the USA only; link/runtime class), voluntary CC0 recordings by consenting colleagues and friends (recordings, not feedback; ledger row each), and logged Watch Library minutes shown beside the slot. Variant units get a text-based decoding route. | REVIEW F-09, B16–B17. |
| 0031 | **LLM providers and terms.** Default chain Mistral → Groq (bring-your-own-key). Gemini is optional, never default, and shows an EEA/CH/UK warning (its API terms allow only paid services for apps offered to users there). Every provider has `termsUrl` + `termsCheckedOn`; the terms of every enabled-by-default provider are re-read in M5 and before each release. Not legal advice: the owner reads the clauses. | REVIEW F-13, C-19. |
| 0032 | **Content review without feedback files.** Reviewers (colleagues, friends) talk; the owner edits content. Per release and language a risk-weighted sample (natural layer, culture notes, N1/C1 grammar; ≈ 50 items) is reviewed if a reviewer is available; everything not reviewed ships labelled "AI-drafted, unreviewed". No milestone blocks on a reviewer. | REVIEW F-16, F-18. |
| 0033 | **Milestone re-cut and park list.** Real units in M1; engine subset M2a; commute MVP M2b; rest of the engine in M4; ES proof per milestone (lint against language literals per task); park list in ROADMAP; lighter kickoff and commit routine; honest estimate 12–18 months of evenings to the ES pilot. | REVIEW F-04, F-15, D1–D5. |
| 0034 | **Speech grading.** STT auto-grades only items on the pack's transcript-sensitive list; other spoken items use typed confirmation or self-compare (weight 0.6). No browser confidence score is required. STT-graded recalls count toward mastery only after the per-pack accuracy check (M5). | REVIEW F-12, C-9. |
| 0035 | **Hosting on GitHub Pages, personal account, shared origin.** The app and its packs are published by `deploy.yml` (GitHub Actions) from the repository `Lidong-RobinHood/lingua-worlds` to `https://lidong-robinhood.github.io/lingua-worlds/` (Vite `base` = `VITE_BASE` = `/lingua-worlds/`, hash routing, packs under `/packs/`). The owner's tracker app lives at another path of the same account, so the origin is shared and the shared-origin rules apply (PRIVACY §3.4: storage prefix `lingua-worlds:` on every IndexedDB database, cache and `localStorage` key — the logical DB names of ADR-0001 stay `core` / `lang-<id>`; encrypted keys; service-worker scope `/lingua-worlds/`; no third-party code on the account's Pages). Alternatives considered: a separate GitHub organisation (own origin), Cloudflare Pages (own origin) and a custom domain. A custom domain can be added later; data moves over by export/import. | Owner decision (3 Dec 2026): the simplest option, €0, no extra account; the shared-origin risk is contained by the §3.4 rules. |
