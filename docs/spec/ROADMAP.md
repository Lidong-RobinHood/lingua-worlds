# ROADMAP.md — phased milestones (solo builder with Claude Code)

Status: binding plan, v1.1 (re-cut after `REVIEW_FABLE.md` §D, 2026-12-02; ADR-0033). Effort assumes a non-developer owner working ~8–10 hours/week with Claude Code doing the coding. Estimates are ranges, not promises.

**What changed in v1.1 and why.** The first plan gave the owner nothing to study until week 12–17 and sized the engine milestone at a third of its real effort. The re-cut puts **real units at the owner's level into M1**, splits the engine into a daily-usable subset (**M2a**) and the rest (**M4**), adds a **commute MVP (M2b)** right after the subset, runs the **Spanish proof once per milestone** instead of per task, and moves features that no requirement needs before the Spanish pilot to a **park list**.

**Honest estimate.** About **12–18 months of evenings** (≈ 43–69 working weeks at 8–10 h/week, plus holidays, illness and rework) from M0 to the end of the ES pilot (M7). M8 adds 4–8 weeks.

| When the owner can… | Milestone | Approx. week (cumulative) |
|---|---|---|
| review real JA N2 / FR B1 units (plus a hand-checked floor starter set) in 2- and 5-minute sessions | end of M1 | 5–8 |
| use the app daily (frontier, honest mastery, immersion floor, 2/5/15-min screen sessions) | end of M2a | 11–18 |
| study on the commute with earphones, screen locked | end of M2b | 14–23 |
| study 400 real units per language with reader, listening and dictation | end of M3 | 22–35 |
| take placement, jump-ahead challenges, audits, full allocator | end of M4 | 28–45 |
| get AI writing/conversation feedback and speech input | end of M5 | 33–53 |
| enjoy story, culture calendar, quests, mock exams | end of M6 | 39–63 |
| hand the Spanish pilot to colleagues | end of M7 | 43–69 |

Order (binding): **M0 → M1 → M2a → M2b → M3 → M4 → M5 → M6 → M7 → M8.** Generic-first rule (ADR-0021): every capability is built generically and works with the ES fixture pack, which runs in the normal test suite from M1; the full **ES proof** (TEST_PLAN §8) is run and shown to the owner **at the end of each milestone**. Per task the automatic guard is `pnpm lint:lang-literals` plus the ES fixtures in `pnpm test`.

Each milestone ends with: its acceptance list green in CI, the ES proof passed, on-device results in `docs/known-pitfalls.md`, `main` deployed to GitHub Pages.

---

## M0 — Device spike (1–2 weeks, ~8–12 h)
**Goal**: learn what a PWA can do on the owner's iPhone and an Android phone before building on assumptions.
Deliverables:
- `spike/` Vite page (throwaway, not in the monorepo packages) deployed to Pages from the owner's personal account (`https://lidong-robinhood.github.io/lingua-worlds/spike/`, ADR-0035): install to Home Screen, `persist()`, background `<audio>` (**playlist src-swap** first, single long file second), Media Session handlers, Bluetooth/car buttons, Wake Lock, MediaRecorder + playback (the offline spoken route), IME and accent input test, IndexedDB write/read after restart, Web Speech recognition for ja/fr/es (expected **unavailable** in iPhone Home Screen mode, REVIEW C-9 — record it), **CORS preflight** from the page to the Mistral and Groq API endpoints (no key needed; record whether browser calls are allowed).
- `docs/spike-report.md` with a pass/fail table per platform, the confirmation of `EpisodePlayer.strategy = 'playlist'` (ADR-0016), and the STT note (offline route default; Groq Whisper when the learner enables speech).
Acceptance:
- Every item of TEST_PLAN §9 (M0 subset) has a recorded result on both phones.
- **ES proof**: a Spanish clip playlist plays locked with lock-screen controls; Web Speech `es-ES` result (or "unavailable") recorded.

## M1 — Walking skeleton with real units (4–6 weeks)
**Goal**: the monorepo, CI/CD and one thin vertical slice — with **real units at the owner's level**, so the owner starts reviewing at the end of M1.
Deliverables:
- pnpm workspace per ARCHITECTURE §5; TS strict; ESLint rules (no browser globals outside providers; `lint:lang-literals`; no `Date.now`/`Math.random` in core); dependency-cruiser; Vitest; Playwright; GitHub Actions `ci.yml` + `deploy.yml` (Pages, hash routing, `VITE_BASE`, packs under `/packs/`); vite-plugin-pwa with `registerType: 'prompt'`.
- `packages/curriculum-schema` (copied schema + Zod), `packages/language-data` (typology for ja, fr, es, zh, de, en), `core` ports and model types, `SchedulerService` (ALGORITHMS §1), `EvidenceService` (§3 incl. misconception flag), Dexie `core` + `lang-*` DBs with repositories and migration test harness, `Http` with request log, `KeyVault` (device key only), `PackStore` (local files).
- **Seed slices** (LANGUAGE_PACK_SPEC §9.1): `ja-seed` (≈ 100 units: 60 N2 grammar items + 40 lexemes from the hand-curated seed list, `seed: true` in `lexicon_slice.json`) and `fr-seed` (≈ 80 units: 50 B1 pronoun, relative and subjonctif-trigger items + 30 seed lexemes), each tracked unit with 6 contexts, glosses in en/de/zh and pre-rendered audio; `es-fixture` (≈ 30 units). Seed lexemes are taken from `seedList` in priority order with domain balance; `frequencyBand` is never used to pick them (it is a builder estimate until S0 in M3).
- **Floor starter set** per study pack (N-3; LANGUAGE_PACK_SPEC §9.1), so the immersion floor enforced from M2a has real fillers before S5/S11 run: **≈ 20 scene openers** (one TL scene line each, illustration slot may be a plain placeholder until the M3 world art), **≈ 30 natural-speed items** (≈ 20 lines or short passages of 8–20 s and ≈ 10 passages of ≥ 45 s, 1.0× audio, written with the seed slice's vocabulary, each with its build-time `coverageAt` label, ALGORITHMS §9.1), **≈ 30 culture lines** (proverbs, one-sentence capsules, pragmatics notes, calendar facts; no medical, legal or historical claims). Drafted with the seed script, **hand-checked by the owner** (every line read once; doubtful lines deleted, not fixed by guesswork), labelled "AI-drafted, unreviewed", audio rendered with the seed units. The ES fixture gets a minimal set (5 / 8 / 8) for the ES proof. `OUTPUT` needs no extra content: the seed units' production items satisfy it. Produced by a **minimal seed script**: the S1 prompt template run through Claude Code, QC Q1 (schema), Q3 (target present), Q13 (held-out separation), Q14 (duplicates), Q21 (teaching fields, filled in the pack overlay where the curriculum is empty), a minimal `audio:render` (Kokoro/Piper; VOICEVOX if the Docker image runs), and an owner spot-check (10 random items per language plus every floor starter line). Every seed item ships labelled "AI-drafted, unreviewed".
- Minimal normalisers for ja/fr/es (enough for the seed answers: NFKC/NFC, kana folding, lenient accents); full inflection engines come in M3.
- Screens: lighter onboarding (UI language, repertoire, packs with role study/trial, self-rated level), Home picker (2/5 min, screen contexts), recall card with sure/unsure, session end, Settings (export/import, delete all data), About with credits. Sessions in M1 = due reviews first, then new units in curriculum order (the frontier comes in M2a).
- Docs copied into `docs/spec/`; ADR files 0001–0035 created.
Acceptance:
- CI green with all gates; app installable; offline after first load.
- Unit tests: scheduler §1, evidence §3 table, backup round-trip, KeyVault, Http log.
- E2E: E1 (reduced: repertoire + ja/fr enabled, placement skipped), E2, E10, E15.
- The owner has completed at least three real 5-minute sessions on their phone.
- `check:packs ja --tier seed` and `fr --tier seed` pass: seed slice units with 6 contexts and audio, seed lexemes from `seedList` only, floor starter set present in the stated sizes and hand-checked (owner's tick recorded in the pack's `content/floor/CHECKED.md`).
- **ES proof**: a 2-min ES session runs end to end on `es-fixture`, `lang-es` populated, `esTypo` tests green, lint finds no language literals.

## M2a — Core engine, daily-usable (6–10 weeks)
**Goal**: the smallest engine that makes the app worth using every day.
Deliverables (ALGORITHMS sections): §2 facets and unlocking (incl. listening-first entry, spoken track), §3.4 over-confidence check, §4 siblings, §5 context rotation (context tiers, borrowed contexts, user-unit "learning" state) and §26.6 cue rotation, §6.1–§6.3 learner model and frontier **with the δ offset**, incl. the §6.3a nearest-content fallback, the §6.4a **minimal placement probe** (5 minutes, global written-production and reading cells; the full placement stays in M4) and §6.5 seed from self-rated level and ruler, §8 honest mastery (needs refresh, spoken track, self-compare route), §9 session builder + immersion floor for screen contexts (`transit-screen`, `home`, `desk`; 2/5/15 min; text-first fallback; `FloorReport`), §14 lapse rescue (pack pool), §15 new-item budget (cap × intake only; the forecast comes in M4), §16 backlog guard, §26.1 first-encounter sequence (pretest, explanation, notice step), §26.4 misconception flag, §26.5 evening/morning preference. Allocator subset: one language per session, chosen by the learner or by due risk; trial packs excluded. Progress v1 (rulers with "≈ N2 (B1–B2)" ticks, mastered / needs refresh / spoken track).
Acceptance:
- Unit tests of those sections; property suites TEST_PLAN §4.1, §4.2 (screen contexts), §4.3, §4.5 at 200 runs; replay equality.
- **Owner-profile test** (TEST_PLAN §4.5 item 5, real data): self-rated JLPT N2 + CEFR FR B1 with `ja-seed` and `fr-seed` → the first 5- and 15-minute plans of each language contain ≥ 1 new grammar unit and complete floor reports filled from the floor starter set.
- E2E: E2, E3, E4, E5, E11, E16, E17, E19, E20.
- **ES proof**: suites run with ES fixtures; ES frontier respects the `es` manifest parameters; ES session floors complete; an enabled ES trial pack never appears in a plan.

## M2b — Commute MVP (3–5 weeks)
**Goal**: the off-screen experience the owner needs most, built the simple way.
Deliverables: `EpisodePlanner` MVP (ALGORITHMS §12): contexts `transit-audio` (default for transit), `walk`, `gym`, `car` (auto mode), `home` (audio); episode lengths 10/15/20/30/45; **playlist** `EpisodePlayer` (build-time clips + silence files, one `<audio>` element) with Media Session chapters; headset previous = "again", next = skip (exposure); on-screen one-thumb "again / knew it"; 10-second recap; silent rehearsal for transit; cadence; Pimsleur re-asks; one render per episode (cue language by dial); car = auto mode of the same player with the safety line; a minimal episode-script generator for the seed slices (drill cue/answer pairs from existing contexts).
Acceptance:
- Unit tests ALGORITHMS §12 (MVP parts); E2E E6, E7; on-device checklist (audio, lock screen, headset, car Bluetooth) passed on both phones for a 15- and a 30-min episode on the owner's real commute.
- **ES proof**: a 15-min ES `transit-audio` episode plays locked with chapters, "again" and skip.

## M3 — Content pipeline and first real release slices (8–12 weeks)
**Goal**: real content for JA and FR produced by the generic pipeline; the "400 units" are defined (`ja-R1`, `fr-R1`, LANGUAGE_PACK_SPEC §9.1).
Deliverables, in this order:
1. **Curriculum passes** (with the curriculum builder): the **JA prerequisite pass** (item-level prerequisites for d ≥ 63) before `ja-R1` is generated; teaching fields (`meaning`, `examplePattern`, `commonError`) for every unit of `ja-R1` and `fr-R1`.
2. `tools/content-pipeline` stages S0 (frequency lists: ranks computed at build time from an open frequency source, LANGUAGE_PACK_SPEC §9.1; they replace the lexicon's estimated `frequencyBand`), S1–S3, **S5-lite** (proverbs and short capsules only, ≤ 60 s, each through the S5 fact-check and Q15; no pragmatics scenes, no calendar, no word-beauty items: those stay in M6), S7, S9, S10, S11, S12, S14 with QC Q1–Q15, Q17–Q22; Python tokeniser (ja); audio rendering (VOICEVOX ja, Piper/Kokoro fr) within the budget of LANGUAGE_PACK_SPEC §9.3; pack build and publish under `/packs/`.
3. JA and FR pack capabilities: inflection engines + golden tests, full normalisers, typography, reading aids (furigana modes; IPA/liaison), prosody data, input methods, error taxonomies, task catalogues mapped per §3.13a, transfer maps (zh→ja, en→ja, de→fr, en→fr), worlds (ja-sakura + Kitsu-tan + stamp book; fr-cafe + Pigeon + carnet; one theme each) with AA reports.
4. Reader with tap-lookup, coverage badge and capture inbox; listening/dictation/shadowing screens; dictionaries (JMdict subset, Lexique/Wiktextract subset) with credits and refresh job.
5. Human review per ADR-0032: if a reviewer is available, the risk-weighted sample is reviewed in conversation and the owner edits; everything else ships labelled "AI-drafted, unreviewed".
Acceptance:
- `check:packs ja` and `check:packs fr` pass at `full` for `ja-R1` and `fr-R1` (400 units each; tracked units with 6–10 contexts, held-outs, audio, glosses in en/de/zh; receptive-only tier where applicable; floor fillers incl. ≥ 30 culture touches from S5-lite plus the floor starter set).
- Golden tests green; QC reports without blockers; every shipped item is `approved` or visibly "AI-drafted, unreviewed" (**no acceptance item waits for a reviewer**).
- E2E: E3, E4, E8 (without word blending), E12, E13.
- **ES proof**: the same commands produce ≥ 50 ES units with contexts, held-outs, de/en glosses and a blocker-free QC report; ES inflection + accent golden tests green; ES transfer maps (fr→es, de→es, en→es) pass Q17.

## M4 — Engine completion and commute v2 (6–10 weeks)
**Goal**: everything else in ALGORITHMS that is not parked.
Deliverables: §6.4 full probing and placement UI (10/20/40 min; replaces the M2a minimal probe), §26.2 jump-ahead challenge with probation, §26.3 clean run, §26.7 yes/no vocabulary test, §7 coverage, §10 full allocator (all budgets and contexts, interference cooldown between study packs), §11 deep template (30/60-min screen sessions), §13 error bank, §15 workload forecast, §17 audits, §18 plateau detector, §19 why-probes (offline self-compare path), §20 register service (text and audio D routes), §21 calendar engine (5-year tables), §22 practice trail, §23.1–§23.8 transfer engine. Commute v2: S10 episodes for the R1 slices, natural-speed moments and culture chapters in episodes, deep links for Shortcuts/Routines and .ics export, pre-build option.
Acceptance:
- All non-parked ALGORITHMS unit tests; all property suites (TEST_PLAN §4) at 200 runs.
- E2E: E1 (full, with placement), E5, E6 (v2), E18.
- **ES proof**: ES placement (10 min) yields θ per skill; DE-speaker repertoire on ES yields a cognate fast track and contrast cards for false friends; an ES jump-ahead challenge passes into probation; fr+es never in one session when both are study packs.

## M5 — AI adapters, speech and the second slices (5–8 weeks)
**Goal**: free AI providers behind the ports, with consent, minimisation and checked terms; speech input; `ja-R2`/`fr-R2` content.
Deliverables: **passphrase key vault first** (PRIVACY §4: PBKDF2 + AES-GCM, lock after 15 min idle; no provider key can be saved before it exists, because the origin is shared, §3.4); LLM adapters `MistralLLM` and `GroqLLM` (default chain in that order), `OpenRouterLLM` (optional), `GeminiLLM` (optional, never default, EEA/CH/UK warning); fallback chains, rate limiter, test-connection, data-use badges, `termsUrl`/`termsCheckedOn` metadata; prompts `writing-correct`, `conversation-turn`, `conversation-report`, `native-say`, `why-grade`, `transfer-grade`, `more-examples`, `hooks-suggest` with Zod schemas and gold sets; writing coach UI with feedback ladder; conversation UI with personas and report; STT adapters (`GroqWhisperSTT`; `WebSpeechSTT` where available); per-pack transcript-sensitive lists; the STT accuracy check flow (ALGORITHMS §3.1); PitchyScorer overlay in shadowing; KanjiCanvas handwriting (optional capability); `ja-R2` (N1 grammar, after the JA prerequisite pass) and `fr-R2`.
Acceptance:
- Prompt tests (TEST_PLAN §5) green with mocked LLM; one manual live eval per pack recorded.
- **Terms re-check**: the owner has re-read the current API terms of Mistral and Groq (and of any other provider offered by default) and recorded `termsCheckedOn`; a provider whose terms do not fit a bring-your-own-key app used in Austria/the EEA is removed from the default chain.
- STT accuracy check run for ja and fr with the owner's voice; until it passes, STT-graded recalls stay out of mastery.
- E2E E9; privacy E15 still zero requests by default.
- Key vault: a test proves no plaintext key is ever written to IndexedDB, localStorage or the export file.
- **ES proof**: ES writing correction returns ES pack tags; ES persona report has register lines (tú/usted, vosotros); ES why/transfer grading parse and update mastery evidence.

## M6 — Fun and culture layer (6–10 weeks)
**Goal**: engagement without guilt, culture blended in.
Deliverables: pipeline stages S4 (story seasons, no branching), S5 complete (pragmatics scenes, word-beauty items and longer capsules on top of the M3 S5-lite set), S6 (calendar), S8 (PD readers: triple test, retellings), S13 (mock exams — **only for frameworks whose official sample papers the owner has checked manually**); culture shelf, calendar strip and view, inline culture notes, pragmatics by production, poetry corner, proverb of the day, story season screens, quest board, collectibles per world metaphor, mascot reactions and copy, games (word game, speed round, branching visual-novel dialogue on screen with production answers), calm/focus modes complete, Mock-Exam room, Watch Library with pack media seeds and minutes beside the natural-speed slot, LibriVox passages on request, tips switcher.
Acceptance:
- Culture QC (Q15) blocker-free for shipped capsules; calendar golden tests; E2E E8, E12 extended.
- **ES proof**: Reyes and Semana Santa appear in the ES calendar window; an ES capsule passes fact-check; ES mosaic awards collectibles; ES story chapter 1 playable incl. audio; ES PD text (pre-1931, Spain life+80 satisfied) opens in the reader.

## M7 — ES full course + colleague release (ADR-0078; built alongside the JA/FR content stages)
**Goal**: release the Spanish pack as a full course (A1–C1) to colleagues; prove the pack model end to end with outside users.
**Change 10 Dec 2026 (ADR-0078):** Spanish is a full course, not a pilot: `es-full` slice (grammar A1–C1 complete, lexemes ranks 1–4,000, exercises for every grammar point and active word), one shared course with Spain (`es-ES`) and Latin American (`es-419`) Spanish mixed by theme, notes where they differ, both always accepted, voice per variety; content by parallel Opus agents per level band, Fable 5.2 verification before each content commit. The owner's profile still does not study it; ES stays the proof. The original pilot deliverables below remain the minimum:
Deliverables: `es-pilot` slice (LANGUAGE_PACK_SPEC §9.1: grammar d ≤ 62, lexemes ranks 1–1,500; ≥ 300 tracked units, 8-chapter season, ≥ 12 scenes, ≥ 20 natural items, ≥ 15 culture touches, ≥ 80 episode drills), es-azulejo world with Lola la Salamanquesa and the mosaic, ES transfer maps reviewed, pilot badge, onboarding copy for colleagues (UI de/en; colleagues pick ES as a study pack), a short colleague guide. Native-speaking colleagues review the risk-weighted ES sample **in conversation** with the owner, who edits the content; voluntary CC0 recordings are welcome. The app stores no feedback.
Acceptance:
- `check:packs es` passes at `full` (ADR-0078; `pilot` was the original bar); full E2E matrix with ES; 3+ colleagues complete onboarding with their own repertoires and a week of use; verbal feedback collected by the owner and fixes merged.
- **ES proof**: this milestone is the proof.

## M8 — Capacitor wrapper (4–8 weeks)
**Goal**: native shells for what a PWA cannot do.
Deliverables: Capacitor iOS/Android projects from the same `dist/`; native adapters behind existing ports (background audio session `NativeAudioEpisodePlayer`, native STT, Keychain/Keystore `KeyVault`, local notifications for opt-in reminders, filesystem `PackStore`, optional SQLite `LangRepo`, ML Kit handwriting); store-free sideload/TestFlight instructions.
Acceptance:
- Core, packs and UI unchanged except the composition root; all CI gates green; on-device checklist on native builds.
- **ES proof**: ES session and ES episode run in both native builds with background audio and lock-screen controls.

---

## Park list (specified, not built before the ES pilot ends)
Parked items keep their spec text (marked **[P]**) so the design stays coherent; no code paths are added for them. Each needs an owner decision to un-park.
| Item | Spec | Why parked / what covers the need meanwhile |
|---|---|---|
| Transfer beliefs (Beta posteriors per source × property) | ALGORITHMS §23.9 | §23.1–§23.8 already adapt to the repertoire; error tags still raise contrast cards |
| Dialogue waves | ALGORITHMS §24 | story dialogues and reviews cover the content |
| Word blending in paste mode | ALGORITHMS §25 | reader paste mode with tap-lookup |
| Branching audio stories (headset choices) | ALGORITHMS §12 | linear story chapters; branching visual-novel dialogue on screen in M6 |
| Dual bilingual/monolingual episode renders | ALGORITHMS §12 | one render per episode, chosen by the dial |
| Client-side episode rendering (WebCodecs Opus) | ADR-0016 | playlist strategy |
| Gist sync | DATA_MODEL §6.4 | file export/import |
| Key export (passphrase envelope) | PRIVACY §4 | keys are re-entered on a new device; the passphrase vault itself is NOT parked: it ships in M5 before any key can be saved (shared origin, §3.4) |
| Pack upgrades with `idMap` and orphan handling | DATA_MODEL §5.3 | releases only add or edit ids before the pilot |
| Extra themes and second mascots | UI_SPEC §4.3, ADR-0014 | one theme + one mascot per world |
| Separate drive mode | — (dropped) | car = auto mode of the commute player (ADR-0027) |
| Calendar tables to 2040; southern-hemisphere season flips | ALGORITHMS §21 | 5-year tables regenerated per release; region scope |
| Second packs repository | ADR-0015 | packs under `/packs/` until the site nears 700 MB |

(`WebLLM` was un-parked by the owner on 22 Dec 2026 as an optional, downloadable list of open models for free chat only, ADR-0095.) (`WhisperWasmSTT` was un-parked by the owner on 4 Dec 2026 as `whisper-local`, ADR-0055.)
| On-phone FSRS parameter optimisation | ALGORITHMS §26.8 | ts-fsrs defaults (later than M8) |
| JA ranks 7,501–10,000 (`ja-R3`); FR C1 content (`fr-R3`, after the C1 authoring pass) | LANGUAGE_PACK_SPEC §9 | earlier slices |

---

## Risks and mitigations (tracked in `docs/known-pitfalls.md`)
| Risk | Mitigation |
|---|---|
| iOS standalone PWA limits (background audio, no Web Speech, eviction) | M0 spike; playlist player; offline spoken route; backup reminders; Capacitor in M8 |
| Free AI tier churn and terms (e.g. Gemini's EEA clause) | default chain Mistral → Groq; `termsCheckedOn`; terms re-check in M5 and per release; everything works without AI |
| Content quality (LLM errors, fake slang, culture myths) with no reviewer for JA/FR | QC pipeline, critic models, risk-weighted sample when a reviewer exists, visible "AI-drafted, unreviewed" label otherwise |
| Scope and process weight for a solo builder | re-cut milestones; park list; ES proof per milestone; commits on a work branch, owner approves merges to `main` |
| Estimates slip | the owner studies from M1; every milestone leaves `main` usable; dates are ranges |
| Licence mistakes in a public repo | ledger CI, runtime/link classes, ADR for every borderline item |
| Shared GitHub Pages origin (owner chose the personal account, ADR-0035; tracker app at another path) | namespaced storage, encrypted keys, no third-party projects on the account's Pages; custom domain later if needed |
