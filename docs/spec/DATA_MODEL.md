# DATA_MODEL.md — storage, events, backup, versioning

Status: binding, v1.1 (reconciled with `REVIEW_FABLE.md`, 2026-12-02). Storage engine: Dexie 4 on IndexedDB, behind `CoreRepo` / `LangRepo` (ARCHITECTURE §7). Implementation: `packages/providers/src/platform/storage/`.
Curriculum record shapes are owned by `spec/curriculum/schema.ts`; this file stores them opaquely (`json` column) and indexes only the fields in `UnitRef` (ARCHITECTURE §6).

---

## 0. Conventions (apply to every table)

| Rule | Detail |
|---|---|
| Databases | Exactly one `core` DB plus one DB per language pack: `lang-ja`, `lang-fr`, `lang-es`. A new pack `xx` gets `lang-xx`. A language DB is opened lazily the first time the pack is enabled for any profile. |
| Profile scoping | Every user-owned row carries `profileId`. Primary keys that are not UUIDs start with `profileId` (compound keys). Single-profile devices still use this. |
| IDs | User rows: UUIDv7 strings (time-ordered, generated in core via `Rng`+`Clock`). Content rows: pack ids (`ja.gram.G054`). Never auto-increment for synced data. |
| Time | Stored as epoch milliseconds (`number`, UTC). "Day" = local day with start hour `DAY_START_HOUR = 4` (ALGORITHMS §0); stored as `dayKey: "YYYY-MM-DD"`. |
| Mutability | Mutable user rows have `updatedAt` (ms) and optional `deletedAt` (tombstone; rows are never hard-deleted except by "Delete all data"). |
| Append-only | `reviewLog` rows are immutable. Corrections are new events (`kind: 'void'` referencing `voidsEventId`). |
| Content vs user | Tables prefixed `c_` hold read-only pack content and are replaced on pack upgrade. All other tables hold user data and are never touched by a pack upgrade except through the id map (§5.3). |
| JSON columns | `json` holds the full source record; indexed fields are duplicated as top-level columns. |
| Large binaries | Audio, recordings and episodes are NOT stored in IndexedDB rows. Pack audio → Cache Storage via `PackStore`; user recordings → Cache Storage under `user-rec/<uuid>` with a row in `recordings` holding metadata only. **One exception (ADR-0056):** the optional voice note of a journal entry (`journalVoice`, at most `JOURNAL_VOICE` = 30 s / 600 KB) is stored as bytes in its row, because it must travel in the backup file. |

TypeScript row types live in `packages/core/src/model/rows.ts` and are the single source for both Dexie and the backup Zod schemas.

---

## 1. Shared enums

```ts
export type FacetCode =
  | 'R'   // read: TL text → meaning (typed gloss in support language or TL paraphrase)
  | 'L'   // listen: TL audio → meaning / transcription
  | 'S'   // say: produce spoken TL for a cue/situation
  | 'W'   // write: produce typed TL (cloze, transform, translation of a cue)
  | 'D'   // decode: reduced/natural form → careful form (register layer)
  | 'V'   // variant: choose/produce the register variant a situation needs
  | 'A'   // accent/prosody perception (pitch type, stress group, minimal pairs)
  | 'C'   // culture: explain the P3 "why" of a capsule
  | 'P'   // pragmatics: say what you would say in a scene
  | 'H';  // handwriting (optional; only packs whose handwriting capability ≠ 'none')
export type CardStatus =
  | 'locked'     // facet is in the unit's plan but its unlock condition is not met
  | 'ready'      // unlocked, waiting for the new-item budget to introduce it
  | 'active'     // being scheduled by FSRS
  | 'suspended'  // learner action
  | 'parked'     // lapse rescue "park for a week" (parkedUntil)
  | 'orphaned';  // unit removed by a pack upgrade without id mapping
export type FsrsState = 0 | 1 | 2 | 3;     // ts-fsrs State: New, Learning, Review, Relearning
export type Rating = 1 | 2 | 3 | 4;        // Again, Hard, Good, Easy (ts-fsrs Rating)
export type Profile = 'grow' | 'maintain' | 'pause';
export type Register = 'formal' | 'neutral' | 'casual' | 'slang' | 'vulgar';
export type PickerContext = 'transit-audio' | 'transit-screen' | 'walk' | 'gym' | 'home' | 'desk' | 'car';   // transit-audio is the transit default [ADR-0027]
export type Mode = 'screen' | 'audio';      // car = audio with grading 'auto' (no separate drive mode)
export type PackRole = 'study' | 'trial';  // [ADR-0029]
export type EvidenceKind =
  | 'review'       // auto-graded retrieval on screen (full evidence)
  | 'self_report'  // learner's own judgement (headset 'again', on-screen/recap 'knew', override)
  | 'exposure'     // heard/seen without response (auto-advance audio, headset skip, notice step)
  | 'probe'        // frontier/placement probe (learner model only unless it seeds a card)
  | 'pretest'      // guess-first attempt before a unit's explanation (learner model weight 0.3; FSRS untouched; ALGORITHMS §26.1)
  | 'challenge'    // jump-ahead challenge item (learner model; seeds cards on pass; ALGORITHMS §26.2)
  | 'audit'        // weekly honest-mastery audit
  | 'why'          // "why?" probe result
  | 'transfer'     // transfer use (held-out context, conversation, writing)
  | 'mock'         // mock-exam item (learner model only, weight 0.3)
  | 'manual'       // learner action: "I know this", park, suspend, reset
  | 'quiz'         // Practice grammar quiz answer (ADR-0061): Hard / Again at weight 0.5 on the unit's entry card, contextId = quiz item id, never mastery
  | 'void';        // voids an earlier event
```

---

## 2. Database `core` (Dexie schema version 1)

```ts
db.version(1).stores({
  meta:            'key',
  profiles:        'id, updatedAt',
  profileLangs:    '[profileId+lang], profileId, lang, updatedAt',
  settings:        '[profileId+key], profileId, updatedAt',
  providerConfigs: '[profileId+kind+task], profileId, updatedAt',
  secrets:         '[profileId+providerId], profileId',
  deviceKeys:      'id',
  sessions:        'id, profileId, [profileId+startedAt], dayKey',
  minutesLedger:   '[profileId+dayKey+lang+strand+skill+mode], [profileId+dayKey], [profileId+lang]',
  collectibles:    'id, [profileId+world], [profileId+earnedAt]',
  quests:          'id, [profileId+weekKey], status',
  storyProgress:   '[profileId+seasonId], profileId, updatedAt',
  calendarSeen:    '[profileId+eventId+year], profileId',
  packsInstalled:  '[lang+shardId], lang',
  requestLog:      '++seq, ts, providerId',
  appErrors:       '++seq, ts',
  backupsMeta:     'id, ts'
});
```

| Table | Fields (type) | Notes |
|---|---|---|
| `meta` | `key` ('deviceId' \| 'schemaVersion' \| 'firstRunAt' \| 'persistGranted' \| 'lastBackupAt' \| 'activeProfileId'), `value` | `deviceId` = UUIDv7 created on first run. |
| `profiles` | `id`, `displayName`, `repertoire: LanguageBackground` (see below), `uiLang` (the **app language**, ADR-0059: the one language of everything that is not the target language — UI, instructions, glosses, hints, explanations; core v2 folded the former `supportLangs` list into it and dropped it), `goals: string[]` (free text), `contexts: PickerContext[]` (enabled), `defaultMinutes`, `createdAt`, `updatedAt`, `deletedAt?` | Onboarding fills it (UI_SPEC §3.1). |

```ts
// The learner's whole language background (ADR-0022). Every language the learner knows, not one "L1".
export interface LanguageBackground { languages: KnownLanguage[] }
export interface KnownLanguage {
  lang: string;                       // BCP-47 primary tag, any language (need not have a pack)
  level: 'native' | 'C2' | 'C1' | 'B2' | 'B1' | 'A2' | 'A1';
  scripts?: string[];                 // scripts the learner reads in this language (e.g. zh: ["Hans","Hant"])
  skills?: Partial<Record<'reading'|'listening'|'speaking'|'writing', 'native'|'strong'|'medium'|'weak'>>;
  source: 'self' | 'pack';            // 'pack' = derived automatically from the learner's own θ in an enabled pack
  acquisition: 'native' | 'learned';  // L2-status signal for the transfer engine (ALGORITHMS §23.9)
  lastActiveAt?: number;              // last session in that pack (auto) or self-reported use (onboarding: "still use it?")
}
```
A target language the learner studies in this app (`role: 'study'`) is added to `repertoire` automatically (`source: 'pack'`, level from the nearest milestone of the displayed reading position, ALGORITHMS §6.5), so French progress can later inform Spanish. Trial packs are never added.
| `profileLangs` | `profileId`, `lang`, `enabled: boolean`, `role: PackRole` (`'study'` default for packs the learner picked to learn; `'trial'` = opened only on explicit request, excluded from allocator, cooldowns, quests, repertoire, Home plan and Progress overview — ALGORITHMS §10), `profile: Profile`, `selfRatedLevel?: string` (framework label or `'beginner'`/`'unsure'`; seeds θ, ALGORITHMS §6.5), `lexemeEntry: 'read'|'listen'` (default from pack), `targetD: number` (0–100), `targetLabel?` (e.g. "N1", "B2"), `deadline?: ms`, `weeklyMinutesTarget`, `strandTargets: {input, output, language, fluency}` (shares summing to 1), `immersionDial: 1|2|3|4`, `slang: 'off'|'recognition'|'on'`, `furigana: 'always'|'tap'|'never'|'auto-known'`, `accentStrictness: 'strict'|'lenient'`, `worldTheme`, `mascotId`, `calendarRegion?` (override), `contrastModules: string[]` (other target packs whose interference contrast module is switched on; default `[]`), `transferProfile: TransferProfile` (cached output of ALGORITHMS §23, with `computedAt` and `inputsHash`), `placement: 'none'|'running'|'done'`, `startedAt`, `updatedAt` | One row per enabled pack. Pilot packs show a badge from the manifest, not from here. A pilot pack the learner did not pick in onboarding has no row (hidden); "Try it" creates a row with `role: 'trial'`. `transferProfile` is recomputed whenever `repertoire` or the pack version changes. |
| `settings` | `profileId`, `key`, `value: unknown`, `updatedAt` | Keys: `appearance.mode`, `appearance.textScale`, `motion`, `calm`, `focusDefault`, `sfx`, `haptics`, `mascotVisible`, `backupReminderDays` (7), `requestLogEnabled` (true), `audio.cadence` ('slow'\|'standard'\|'fast'), `car.safetyAck`, `timing.eveningNew` (true), `session.soundOff` (false; per-session toggle default), `speech.sttCheck` (`Record<packId, Record<providerId, {date, passed}>>`, ALGORITHMS §3.1), `calibration.explicitUntil?` (over-confidence rule, §3.4), `ai.consent` (`Record<providerId, YYYY-MM-DD>`, PROMPTS §0.1), `ai.onDevice` / `ai.cloud` (booleans, absent = on; ADR-0066). |
| `providerConfigs` | `profileId`, `kind: ProviderKind`, `task: string` ('default' \| 'writing' \| 'conversation' \| 'why' \| 'transfer' \| 'hooks' \| 'contexts'), `chain: string[]` (provider ids in fallback order), `modelOverrides?: Record<providerId,string>`, `enabled: boolean`, `updatedAt` | Default: every LLM/STT chain empty → AI features show "set up a provider". When the learner adds keys, the suggested LLM order is Mistral → Groq (bring-your-own-key); Gemini is never suggested by default (ADR-0031). The suggested STT is Groq Whisper; Web Speech only where `isAvailable` is true (never assumed on iPhone Home Screen apps). |
| `secrets` | `profileId`, `providerId`, `ciphertext: ArrayBuffer`, `iv: Uint8Array`, `keyRef: 'device'|'passphrase'`, `salt?: Uint8Array`, `createdAt` | Encrypted with AES-GCM (PRIVACY §3). Never exported unless the user opts in with a passphrase. |
| `deviceKeys` | `id: 'device'`, `key: CryptoKey` (non-extractable AES-GCM 256) | Created on first run. |
| `sessions` | `id`, `profileId`, `dayKey`, `startedAt`, `endedAt?`, `plannedMinutes`, `actualMinutes`, `context: PickerContext`, `mode: Mode`, `langs: string[]`, `explicitLang?` (learner opened a pack, incl. a trial pack), `soundOff: boolean`, `blocks: BlockSummary[]`, `floor: FloorReport`, `explanation: string[]`, `completed: boolean`, `endedEarly: boolean` | `FloorReport` = `{ slots: Record<FloorSlot, blockId>, voiceFirst: 'audio'\|'text-fallback', naturalSource: 'tts'\|'human'\|'pd-recording'\|'text', output: 'verified'\|'prompted' }` (ALGORITHMS §9). |
| `minutesLedger` | key fields + `minutes: number` | `strand: 'input'|'output'|'language'|'fluency'`, `skill: Skill`, `mode`. Allocator deficits and Practice Trail read this. |
| `collectibles` | `id`, `profileId`, `world`, `category: 'vocab'|'listening'|'reading'|'speaking'|'grammar'|'culture'|'variety'`, `designId`, `earnedAt`, `source: string` | Cumulative, never removed. |
| `quests` | `id`, `profileId`, `weekKey: "YYYY-Www"`, `templateId`, `params`, `status: 'offered'|'accepted'|'done'|'expired'`, `progress: number`, `createdAt`, `updatedAt` | Expired quests leave no trace in UI (no debt). |
| `storyProgress` | `profileId`, `seasonId`, `chapters: {id, state: 'locked'|'open'|'done'|'skipped', doneAt?}[]`, `updatedAt` | |
| `calendarSeen` | `profileId`, `eventId`, `year`, `seenAt` | |
| `packsInstalled` | `lang`, `shardId`, `version`, `contentHash`, `bytes`, `installedAt` | Device-wide (not per profile). |
| `requestLog` | `seq`, `ts`, `providerId?`, `purpose`, `origin`, `method`, `bytesOut`, `status` | Ring buffer, 1,000 rows. Shows the user every outbound third-party request. |
| `appErrors` | `seq`, `ts`, `where`, `message`, `stack?` | Local only, ring buffer 500, user can view/export/clear. |
| `backupsMeta` | `id`, `ts`, `kind: 'file'|'gist'`, `bytes`, `includedSecrets: boolean` | Drives the backup reminder. |

---

## 3. Language databases `lang-<code>` (Dexie schema version 1)

```ts
db.version(1).stores({
  // ---- content (replaced on pack upgrade) ----
  c_meta:      'key',
  c_units:     'id, kind, difficulty, clusterId, variantGroupId, lemmaKey, register',
  c_contexts:  'id, *unitIds, register, heldOut',
  c_texts:     'id, kind, difficulty, seriesId',
  c_dict:      'id, *forms, lemmaKey',
  c_culture:   'id, kind, *strandIds, *calendarEventIds',
  c_calendar:  'id',
  c_media:     'id, kind, difficulty',             // canon + watch-library seeds (links only)
  c_transfer:  'id, sourceLang, kind, *unitIds, *clusterIds',   // pack TransferMap entries (LANGUAGE_PACK_SPEC §8)
  // ---- user state ----
  cards:        '[profileId+unitId+facet], [profileId+due], [profileId+status], [profileId+facet], unitId, updatedAt',
  reviewLog:    'id, [profileId+ts], [profileId+unitId+facet], sessionId, kind, dayKey',
  learnerCells: '[profileId+cellKey], profileId',
  knowledge:    '[profileId+unitId+skill], [profileId+inferred]',
  mastery:      '[profileId+unitId+facet], [profileId+masteredAt], [profileId+lastAuditAt]',
  audits:       'id, [profileId+weekKey], [profileId+status], unitId',   // v2 (M4): [profileId+status]
  errorBank:    'id, [profileId+category], [profileId+tag], unitId, updatedAt',
  contextsSeen: '[profileId+unitId+contextId], [profileId+unitId]',
  mnemonics:    'id, [profileId+unitId], status, updatedAt',
  userUnits:    'id, profileId, kind, lemmaKey, updatedAt',
  captures:     'id, [profileId+status], ts',
  watchItems:   'id, profileId, platform, updatedAt',
  inputLog:     'id, [profileId+dayKey], kind',
  conversations:'id, [profileId+ts]',
  writings:     'id, [profileId+ts]',
  recordings:   'id, [profileId+ts], unitId',
  probeState:   '[profileId+cellKey]',
  plateauState: '[profileId+skill]',
  seen:         '[profileId+contentId], profileId',
  hiddenItems:  'id, [profileId+targetType], ts',
  fsrsParams:   '[profileId+group]',
  transferBeliefs: '[profileId+sourceLang+property], profileId',
  dialogueWaves:   '[profileId+textId], [profileId+wave2DueAt]',
  challenges:      'id, [profileId+scopeKey], ts',
  vocabTests:      'id, [profileId+ts]'
});
```

### 3.1 Content tables (`c_*`)

> **ADR-0097:** `c_contexts` is a *cache*, not a full copy. A hosted pack installs `c_units` and `c_meta` (incl. `shards`, the small unit → piece index and counts) only; a unit's sentences are fetched from the hosted piece when a lesson needs them and kept for the reviews due soon and the next lesson, and pruned at the next start. Ids are stable; any reference in evidence (`contextId`) resolves through its unit and is fetched when missing. No store or index changed (Dexie versions unchanged); bundled packs (tests) still carry all sentences.

| Table | Fields | Notes |
|---|---|---|
| `c_meta` | `packVersion`, `contentHash`, `schemaVersion`, `installedAt`, `idMapApplied: string[]` | |
| `c_units` | `id`, `kind`, `difficulty`, `clusterId?`, `variantGroupId?`, `lemmaKey?`, `register?`, `json` (curriculum record + `UnitRef` extras incl. `tier: 'tracked'\|'receptive'`, `contextPoolShort?`, `sliceId`) | Engine reads `UnitRef` via `fromCurriculum`. |
| `c_contexts` | `id`, `unitIds: string[]` (owner unit first, then units that **borrow** it because the context contains their lemma), `heldOutFor?: string[]` (borrowing units for which this is the reserved held-out), `text` (TL), `tokens?` (ja: pre-tokenised `Token[]`), `natural?` (reduced variant text), `register`, `situation`, `speakerId?`, `medium: 'speech'|'chat'|'email'|'story'|'news'`, `heldOut: boolean`, `audio?: {clipHash, durMs, naturalClipHash?}`, `gloss: Record<supportLang,string>`, `review: 'approved'|'unreviewed'` (unreviewed items show the footer "AI-drafted, unreviewed"), `json` | Tracked units 6–10 own contexts, receptive-only lexemes 2–3 own + borrowed (ALGORITHMS §5); held-out flags per ADR-0008. |
| `c_texts` | `id`, `kind: 'reader'|'dialogue'|'episode-script'|'retelling'|'pd-original'|'poem'`, `difficulty`, `seriesId?`, `lemmaCounts: Record<lemmaKey, number>`, `tokenCount`, `json` | `lemmaCounts` powers the coverage estimator. |
| `c_dict` | `id`, `forms: string[]` (surface + kana + normalised forms), `lemmaKey`, `json` (senses, gloss per support language, pitch/IPA, level) | Dictionary shards; large dictionaries stay in `PackStore` JSON shards and are lazily indexed. |
| `c_culture` | `id`, `kind: 'capsule'|'pragmatics'|'proverb'|'poem'|'word-beauty'`, `strandIds`, `calendarEventIds`, `json` (incl. `claims[]`, `sources[]`, `reviewState`) | Only `reviewState: 'approved'` (or visibly flagged `unreviewed`) ships. |
| `c_calendar` | `id`, `json` (CalendarEvent, CONTENT_PIPELINE §6.3) | |
| `c_media` | `id`, `kind: 'youtube'|'film'|'series'|'book'|'podcast'|'pd-text'`, `difficulty`, `json` (title, link, rung, genre, notes; never copyrighted text) | |
| `c_transfer` | `id`, `sourceLang`, `kind: 'cognate'|'falseFriend'|'sharedScript'|'grammar'|'phonology'|'support'`, `unitIds`, `clusterIds`, `json` (TransferMap entry) | Only maps whose `sourceLang` is in some local profile's repertoire are installed. |

### 3.2 User tables

| Table | Fields | Notes |
|---|---|---|
| `cards` | `profileId`, `unitId`, `facet`, `status: CardStatus`, `state: FsrsState`, `due` (ms), `stability`, `difficulty`, `elapsedDays`, `scheduledDays`, `reps`, `lapses`, `learningSteps`, `lastReview?` (ms), `introducedAt?`, `unlockedAt?`, `buriedUntilDay?: dayKey`, `parkedUntil?` (ms), `seededBy?: 'probe'|'placement'|'transfer'|'challenge'`, `probationUntil?` (ms; ALGORITHMS §26.2), `schedulerVersion`, `paramsGroup`, `lapseRescueOffered: number`, `updatedAt` | Cache of replaying `reviewLog` (principle A5). Cards for all facets in a unit's plan are created when the unit is introduced: entry facets `active`, others `locked` (ALGORITHMS §2). |
| `reviewLog` | see §4 | Append-only. |
| `learnerCells` | `profileId`, `cellKey` (`"skill:<Skill>"` or `"cluster:<clusterId>|<Skill>"`), `theta`, `se`, `n`, `fallbackMode?: boolean` (nearest-content fallback active, ALGORITHMS §6.3a), `updatedAt` | ALGORITHMS §6. Nearest jumps (events with `nearest: true`) and minimal-placement updates (`kind: 'probe'`) are derived from `reviewLog` and replay deterministically. |
| `knowledge` | `profileId`, `unitId`, `skill`, `K: number` (0–1), `source: 'fsrs'|'probe'|'inferred'|'manual'|'transfer'` (`transfer` = prior from ALGORITHMS §23, always `confidence: 'low'` until probed), `inferred: 0|1`, `confidence: 'normal'|'low'`, `updatedAt` | Only for units without an active card in that skill, or when inference differs; FSRS retrievability wins when a card exists. |
| `mastery` | `profileId`, `unitId`, `facet`, `track: 'unit'\|'spoken'` (S facet = spoken track), `recalls: {eventId, ts, contextId, route?: 'typed'\|'typedConfirm'\|'selfCompare'\|'stt'}[]`, `transferEventId?`, `masteredAt?`, `needsRefreshSince?`, `refreshedAt?`, `revokedAt?`, `usedHeldOutIds: string[]`, `lastAuditAt?`, `auditPasses`, `auditFails`, `updatedAt` | ALGORITHMS §8 (needs refresh, spoken track). |
| `audits` | `id`, `profileId`, `weekKey`, `unitId`, `facet`, `status: 'scheduled'|'passed'|'failed'|'skipped'`, `eventId?`, `scheduledAt` | |
| `errorBank` | `id`, `profileId`, `category` (core group: `OR|PU|GR|LX|RG|CD|PR|TK|SP|ACC|INT`), `tag` (pack tag, e.g. `GR-particle`, `AGR-PP`, `INT-FR`), `unitId?`, `source: 'writing'|'conversation'|'review'|'dictation'|'speaking'`, `original`, `corrected`, `explanation` (support language), `errorClozeUnitId?`, `occurrences: number`, `firstSeen`, `lastSeen`, `updatedAt` | ALGORITHMS §13. |
| `contextsSeen` | `profileId`, `unitId`, `contextId`, `facet`, `lastShownAt`, `count`, `lastResult: 'ok'|'fail'` | Context rotation. |
| `mnemonics` | `id`, `profileId`, `unitId`, `type: 'keyword'|'component'|'personal'|'own'|'chant'|'palace'|'image'`, `text`, `status: 'mine'|'suggested'|'accepted'|'retired'`, `source: 'pack'|'llm'|'user'`, `hiddenBehindHint: boolean`, `createdAt`, `updatedAt` | W13 §2. |
| `userUnits` | `id`, `profileId`, `kind: 'errorCloze'|'mined'|'captured'`, `lemmaKey?`, `json` (UnitRef-compatible + contexts inline), `createdAt`, `updatedAt` | Treated like `c_units` by the engine (ids prefixed `u.`). |
| `captures` | `id`, `profileId`, `ts`, `text`, `lemmaKey?`, `source: 'reader'|'watch'|'conversation'|'episode'|'manual'`, `sourceRef?`, `note?`, `status: 'inbox'|'added'|'dismissed'` | One-tap capture inbox. |
| `watchItems` | `id`, `profileId`, `platform: 'youtube'|'other'`, `url`, `videoId?`, `userLabel` (user-typed title), `level?`, `topic?`, `tags: string[]`, `moments: {t: number, note: string}[]`, `minutesLogged`, `createdAt`, `updatedAt` | No API metadata stored (W8 §3.2). |
| `inputLog` | `id`, `profileId`, `dayKey`, `kind: 'read'|'listen'|'watch'`, `workRef?`, `minutes`, `comprehensionSelf?: number`, `coverageEstimate?: number` | Input hours. |
| `conversations` | `id`, `profileId`, `ts`, `personaId`, `scenarioId`, `transcript: {role, text, ts}[]`, `registerReport?`, `corrections?`, `providerIds: string[]` | Local only. |
| `writings` | `id`, `profileId`, `ts`, `taskId`, `text`, `situation`, `feedback?` (PROMPTS §2 output), `ladderStep: 0|1|2|3`, `revisions: {text, ts}[]`, `providerIds` | |
| `recordings` | `id`, `profileId`, `ts`, `unitId?`, `cacheKey` (`user-rec/<id>`), `durMs`, `kind: 'shadow'|'retell'|'speak'|'poem'` | Audio blob in Cache Storage. |
| `probeState` | `profileId`, `cellKey`, `currentUnitId?`, `step`, `history: {unitId, ok}[]`, `done: boolean` | ALGORITHMS §6.4. |
| `plateauState` | `profileId`, `skill`, `status: 'none'|'suspected'|'active'|'cooldown'`, `since?`, `actions: string[]`, `updatedAt` | |
| `seen` | `profileId`, `contentId`, `firstSeenAt`, `count` | Capsules, proverbs, poems, natural-speed moments (floor rotation). |
| `hiddenItems` | `id`, `profileId`, `ts`, `targetType: 'sentence'|'capsule'|'hook'|'audio'|'gloss'`, `targetId` (no reason field; F-28) | Learner control only: the item or context is suspended for this profile. Not feedback; no notes; never exported or transmitted. |
| `transferBeliefs` **[P]** | `profileId`, `sourceLang`, `property` (unitId or clusterId), `a`, `b`, `updatedAt` | Beta posteriors per property (ALGORITHMS §23.9). |
| `dialogueWaves` **[P]** | `profileId`, `textId`, `wave1At`, `wave2DueAt`, `wave2ExpiresAt`, `wave2DoneAt?`, `cueLang` | ALGORITHMS §24. |
| `fsrsParams` **[P]** | `profileId`, `group` (`"<lang>:default"` or `"<lang>:<facet>"`), `w: number[]`, `trainedAt`, `nReviews` | v1 uses ts-fsrs defaults; on-phone optimisation is parked (ALGORITHMS §26.8). |
| `challenges` | `id`, `profileId`, `scopeKey`, `ts`, `itemIds`, `score`, `passed`, `probationUntil?` | ALGORITHMS §26.2 (cooldown per scope). |
| `stamps` | `id` (`stamp:<profileId>:<placeId>:<sessionId>`), `profileId`, `placeId` (pack place id), `sessionId`, `ts`, `dayKey` | ADR-0056 passport: "I was there". **Append-only**: one per finished session at a place, never rewritten, never removed (not by lapses or revoked mastery). Not evidence: no review event, card or mastery row is written with it. Lang DB v3. |
| `journal` | `id` (`journal:<profileId>:<sessionId>`), `profileId`, `placeId`, `sessionId`, `ts`, `dayKey`, `line?` (the session's verified learner output), `lineFormat?: 'typed'\|'pieces'\|'echo'` (`echo` = copy-typed from the scene, used only when nothing was recalled or built; added without a new Dexie version, the field is not indexed), `minutes`, `recalled`, `fresh` | ADR-0056 journal page, written once with the stamp in one transaction. Lang DB v3. |
| `journalVoice` | `entryId` (journal id), `profileId`, `mime`, `durMs`, `bytes`, `data?: ArrayBuffer`, `updatedAt`, `deletedAt?` | ADR-0056 optional voice note (learner opt-in per entry). Removing it keeps a row without `data` (`deletedAt`). In a backup file `data` is base64 text. Lang DB v3. |
| `cornerArticles` | `id` (`<lang>.corner.g.<uuidv7>`), `profileId`, `ts`, `dayKey`, `level` (label sent), `topic?` (what the learner typed, if anything), `title: {text, gloss}`, `paragraphs: {text, gloss}[][]`, `notes: {tl, note}[]`, `questions: {prompt, answer}[]`, `supportLang`, `providerId`, `promptId` | ADR-0058 Library corner: an article the learner's own AI wrote on a tap (PROMPTS §7a). Reading practice only, never evidence. Index `[profileId+ts]`; at most `CORNER.keepMax` (30) per language, oldest dropped after a fetch; the learner can delete each one. In the backup (format 3), merged last-writer-wins by `ts`. Lang DB v4. |
| `vocabTests` | `id`, `profileId`, `ts`, `hit`, `falseAlarm`, `corrected`, `discarded`, `estimate: {from, to}` | ALGORITHMS §26.7. |

---

## 4. Review-log event schema (append-only)

```ts
// packages/core/src/model/events.ts
export interface ReviewEvent {
  id: string;                 // UUIDv7
  profileId: string;
  lang: string;
  ts: number;                 // ms epoch (Clock.now at answer submit)
  dayKey: string;             // local day (DAY_START_HOUR)
  sessionId?: string;
  deviceId: string;
  kind: EvidenceKind;
  origin?: 'revise';          // ADR-0108: answered in Revise (absent on all other and older events). Such events open no city;
                              // one without `rating` and `fsrsAfter` is practice only (no unit state). Travels in backups.
  unitId: string;
  facet: FacetCode;
  // ---- what was shown ----
  taskType: string;           // pack task id, e.g. "T14", "ST05", "FT-cloze"
  contextId?: string;         // c_contexts.id used (rotation + held-out bookkeeping)
  register?: Register;
  heldOut?: boolean;          // true if contextId was a held-out sentence (transfer/audit)
  mode: Mode;
  pickerContext?: PickerContext;
  taskFormat?: 'choice'|'typedShort'|'typedSentence'|'spoken'|'pieces';   // 'pieces' = word-pieces easier step, never mastery-eligible (ADR-0047)
  spokenRoute?: 'stt'|'typedConfirm'|'selfCompare';   // ALGORITHMS §3.1
  reorderTask?: boolean;      // typed reordering (never mastery-eligible)
  nearest?: boolean;          // entry-facet answer on a nearest-content unit (ALGORITHMS §6.3a): learner model uses probe weight and THETA_K.early
  cueLang?: string; cueMode?: 'text'|'paraphrase'|'audio'|'picture';   // ALGORITHMS §26.6
  // ---- what the learner did ----
  response?: { text?: string; choiceId?: string; audioRef?: string; selfReport?: 'knew'|'again'|'unsure'|'skip' };
  correct?: boolean;          // auto-check result after pack normaliser (undefined for exposure)
  partial?: 'register' | 'accent' | 'minor' | null;   // e.g. correct form, wrong register
  confidence?: 'sure' | 'unsure';
  rtMs?: number;              // from prompt fully presented to submit
  hintsUsed?: number;
  replays?: number;
  overridden?: boolean;       // learner pressed "I was right" (becomes self_report weight)
  errorTags?: string[];       // pack error taxonomy tags detected
  // ---- what the engine concluded ----
  rating?: Rating;            // rating applied to FSRS (absent if FSRS untouched)
  evidenceWeight: number;     // 0–1, ALGORITHMS §3
  masteryEligible: boolean;   // could count as a mastery recall (ALGORITHMS §8)
  track?: 'unit' | 'spoken';  // spoken-track evidence (S facet)
  misconception?: boolean;    // wrong answer given as 'sure' (ALGORITHMS §26.4)
  challengeId?: string;       // for kind 'challenge'
  fsrsBefore?: CardSnapshot;  // {state, due, stability, difficulty, reps, lapses}
  fsrsAfter?: CardSnapshot;
  retrievabilityAtReview?: number;
  schedulerVersion: string;   // e.g. "ts-fsrs@5.x:fsrs6:defaults"
  desiredRetention?: number;
  // ---- links ----
  voidsEventId?: string;      // for kind 'void'
  why?: { prompt: string; answer: string; verdict: 'ok'|'partial'|'wrong'|'self' };
  transferSource?: 'heldOut' | 'conversation' | 'writing' | 'sentence';
  providerIds?: string[];     // which AI providers produced any grading
}
export interface CardSnapshot { state: FsrsState; due: number; stability: number; difficulty: number; reps: number; lapses: number }
```

Rules:
1. An event is written (`reviewLog.add`) **before** the card cache is updated, in the same Dexie transaction.
2. `ReplayService.rebuild(profileId, lang)` folds all non-voided events with `rating` in `ts` order (ties by `id`) through `SchedulerService` and must reproduce `cards` exactly (property test). ADR-0108: a `challenge` event of origin `revise` with `fsrsAfter` sets the seeded state (and `seededBy`, `probationUntil`); a failure during probation resets the card as the live path does.
3. `response.text` is stored locally (needed for error bank and review); it is part of the user's own backup and never leaves the device unless the user exports or enables an AI provider for that action.

---

## 5. Migrations

### 5.1 Dexie schema migrations
- Each DB has an integer version. Never edit a released `db.version(n)` block. Add `db.version(n+1).stores({...}).upgrade(async tx => {...})`.
- Every upgrade has a test in `packages/providers/test/migrations/` that: creates a DB at version n with fixture rows (fake-indexeddb), opens it with the new code, asserts the transformed rows.
- Upgrades MUST be idempotent and MUST NOT delete user rows; obsolete fields are left in place until a later cleanup version.
- `core` and each `lang-*` DB version independently. The current versions are recorded in `core.meta.schemaVersion` as `{core: 2, "lang-ja": 3, ...}` for diagnostics and backups.

### 5.2 Upgrade path
| Version | Change | Status |
|---|---|---|
| lang v2 | Add `audits` index `[profileId+status]` (open audits of earlier weeks are closed on plan, ALGORITHMS §17). No row changes. | Done (M4) |
| lang v3 | Add the user tables `stamps`, `journal`, `journalVoice` (ADR-0056 Journey shell). No existing row changes. | Done (ADR-0056, behind the review flag) |
| lang v4 | Add the user table `cornerArticles` (ADR-0058 Library corner). No existing row changes. | Done (ADR-0058 Proposed; migration test `providers/test/migrations/v4.test.ts`) |
| later | Add `[profileId+lastReview]` index for plateau windows if profiling shows a need. | Planned |
| later | Split `knowledge` per cluster if probing tables grow. | Planned |

### 5.3 Pack content upgrades
Until the ES pilot, pack releases **only add or edit** units and never remove or rename ids, so steps 1–2 suffice; the `idMap` path (steps 3–5) is **[P]** and is built before the first release that must rename or remove an id.
1. `PackStore` downloads the new manifest; app shows "Update for 日本語 available (12 MB)". Never automatic on metered connections (`saveData`).
2. In one transaction per table: clear `c_*` tables, bulk-insert new content, write `c_meta`.
3. Apply `idMap` from the manifest (`{ "ja.gram.G054": "ja.gram.G054a" }`) by rewriting `unitId` in `cards`, `mastery`, `knowledge`, `contextsSeen`, `mnemonics` and `errorBank`. `reviewLog` is immutable, so its rows keep the old ids; every reader resolves them through `IdResolver.current(id)`, which applies all recorded id maps in order.
4. Units removed without a mapping: their cards get `status: 'orphaned'` (kept, hidden, exportable). Never delete learning history.
5. Record `idMapApplied` to make the step idempotent.

---

## 6. Export / import format

### 6.1 File
- Name: `lingua-worlds-backup-<YYYY-MM-DD>-<deviceShort>.lwb.json.gz` (gzip via `CompressionStream` in the `FilePort` adapter; plain `.json` if unsupported).
- Saved through `FilePort.saveFile` (File System Access API on Chromium, share sheet on iOS, `<a download>` fallback).

```ts
// packages/core/src/backup/bundle.ts (Zod schema mirrors this)
export interface BackupBundle {
  format: 'lingua-worlds-backup';
  formatVersion: 3;                         // 3 since ADR-0058 (cornerArticles), 2 since ADR-0056 (journal tables); older files are still restored
  appVersion: string;                       // semver of apps/web
  createdAt: number;
  deviceId: string;
  scope: { profileIds: string[]; langs: string[] };
  core: { schemaVersion: number; tables: Partial<Record<CoreTable, unknown[]>> };   // excludes secrets, deviceKeys, requestLog unless opted in
  langs: Record<string, {
    schemaVersion: number; packVersion: string;
    tables: Partial<Record<LangUserTable, unknown[]>>;    // user tables only; c_* never exported
  }>;
  secrets?: { kdf: 'PBKDF2-SHA256'; iterations: 600000; salt: string; iv: string; ciphertext: string };  // [P] only if user opted in + passphrase; until then keys are never exported
  checksums: Record<string, string>;        // sha-256 of each table's canonical JSON
}
```

### 6.2 Import and merge (pure function `core/backup/merge.ts`)
1. Validate with Zod; reject unknown `format`; a `formatVersion` newer than the app's is refused with "made by a newer version"; run `MigrationRegistry.upgrade(bundle)` for older `formatVersion` (1 → 2: no shape change, version 2 only adds the optional `stamps`, `journal`, `journalVoice` language tables; 2 → 3: no shape change, version 3 only adds the optional `cornerArticles` language table, ADR-0058).
2. Show a preview: profiles, languages, event counts, date range, "this device has newer data for …".
3. Merge per table:
   - `reviewLog`, `audits`, `inputLog`, `recordings` (metadata), `collectibles`, `hiddenItems`, `stamps`, `journal` (ADR-0056: a stamp or journal page that exists is never replaced): **union by id**.
   - All other user tables: **last-writer-wins by `updatedAt`**; tombstones (`deletedAt`) win if newer.
   - `minutesLedger`: recomputed from `sessions` + events after merge (never summed twice).
4. After merge, `ReplayService.rebuild` recomputes `cards`, `mastery` and `learnerCells` from the merged log (conflict-free, W5 R2.3).
5. Secrets import only with the correct passphrase; otherwise skipped with a notice.

### 6.3 Other exports
- **Anki-compatible TSV** (per language): `front\tback\ttags` built from the unit's best context and gloss (no FSRS state). M8 scope.
- **Error bank CSV** and **writing portfolio** (Markdown) for the user's own use.
- **.ics reminder file** (user-initiated): recurring events with a deep link `#/play?minutes=15&context=walk`.

### 6.4 Sync (optional `GistSync`) **[P]**
- Pushes the same `BackupBundle` (secrets never included) to a private Gist as `bundle.lwb.json` plus append-only `log-<deviceId>-<YYYY-MM>.ndjson` chunks for `reviewLog`. Pull = fetch all chunks + snapshot → `merge()` → replay.
- Runs only when the user taps "Sync now" or (if enabled) on app open, never in the background.

---

## 7. Versioning (all identifiers in one place)

| Thing | Format | Where stored | Bumped when |
|---|---|---|---|
| App | semver `MAJOR.MINOR.PATCH` | `apps/web/package.json`, shown in About | every deploy (CI tags) |
| DB schemas | integer per DB | Dexie `db.version(n)`; `core.meta.schemaVersion` | any `stores()` change |
| Backup format | integer `formatVersion` (currently 3) | bundle | breaking change in bundle shape, or new tables an older app would reject (ADR-0056: 1 → 2; ADR-0058: 2 → 3) |
| Pack | semver + `contentHash` (sha-256 of canonical content) | pack manifest, `c_meta`, `packsInstalled` | any content change; MAJOR when ids are removed/renamed (idMap required) |
| Curriculum schema | semver from `schema.ts` header | `packages/curriculum-schema/package.json` | schema change (ADR required) |
| Scheduler | `"ts-fsrs@<ver>:fsrs6:<paramsGroup>"` | every `ReviewEvent.schedulerVersion` | ts-fsrs upgrade or params change |
| Engine parameters | `ENGINE_PARAMS_VERSION` integer | `core/config/defaults.ts`; written into sessions | any default in ALGORITHMS §0 changes |
| Prompts | `<promptId>@<int>` | `core/prompts/*`, every AI-graded event's `providerIds` entry suffix | any prompt text change |
| Provider config | date string `YYYY-MM-DD` | `providers.config.ts` | model id or endpoint change |
