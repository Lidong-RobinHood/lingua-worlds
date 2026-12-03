# KICKOFF_PROMPT.md — prompts to paste into Claude Code

Status: v1.1 (lighter kickoff and milestone re-cut after `REVIEW_FABLE.md`, ADR-0033).
How to use: do the "Before you start" steps once, then paste the **kickoff prompt** exactly. After each milestone is accepted, paste the next milestone prompt. Use the **task prompt** for each task inside a milestone, the **fix prompt** when something breaks, and the **end-of-session prompt** before you stop. Text in `<angle brackets>` is filled in by you.

---

## Before you start (owner, once)
Already done: the repository `Lidong-RobinHood/lingua-worlds` exists on your personal GitHub account (public), and its Pages source is set to "GitHub Actions". The app will be published at `https://lidong-robinhood.github.io/lingua-worlds/`. Your tracker app lives at another path of the same account, so both share one web origin; the app applies the shared-origin rules (PRIVACY_AND_LICENSES §3.4, ADR-0035). Packs are published under `/packs/` of the same site; a second repository is only needed much later (ADR-0015).
1. The coordinator pushes the starter files to the repository: `CLAUDE.md` (repo root), the spec files in `docs/spec/`, the curriculum folder in `docs/curriculum/`. Check on github.com that they are there.
2. Open Claude Code on the web (claude.ai/code), connect your GitHub account if asked, and choose the repository `Lidong-RobinHood/lingua-worlds`. Claude Code works in a cloud environment, so you install nothing on your computer.
3. Optional, only if you later want to run things on your own computer: install Node 22 LTS, pnpm, Python 3.12 + uv, and clone the repository. Docker (VOICEVOX voices, LanguageTool) is needed from M1 only if you want VOICEVOX voices for the seed units (otherwise from M3); if the cloud environment cannot run it, Claude Code will tell you and propose an alternative (e.g. Kokoro/Piper voices).
4. Start a new Claude Code session on the repository and paste the kickoff prompt below.

---

## Kickoff prompt (paste exactly)

```
You are building "Lingua Worlds", a static language-learning PWA, from a specification in docs/spec and docs/curriculum.

Read only these files now: CLAUDE.md, docs/spec/ROADMAP.md, and the parts of docs/spec/TEST_PLAN.md §9 and docs/spec/ARCHITECTURE.md §3.3 and §9 that M0 needs. Do not read the other spec files yet; for every later task you will read ROADMAP plus the one or two spec files the task names.

Then:
1. Summarise in at most 10 bullet points: the golden rules in CLAUDE.md, the milestone order and what M0 must deliver. List anything in these files that looks contradictory or unclear (file and section). Do not resolve contradictions silently.
2. Plan milestone M0 (device spike) exactly as ROADMAP.md describes. M0 is a throwaway test page in spike/, NOT the real app. Show me a short plan (files, what each test checks, how I run it on my phones). Wait for my "OK".
3. After my OK, build the spike. Commit on a branch called work/m0 whenever the build is green. Tell me in plain language only when something needs my decision or when the page is ready.
4. When the spike page is ready, give me: the deploy steps for GitHub Pages (via deploy.yml; the spike URL is https://lidong-robinhood.github.io/lingua-worlds/spike/), and a checklist (TEST_PLAN.md §9, M0 items) that I can tick on my iPhone and my Android phone, with one sentence per item explaining what I should see.
5. When I give you my results, write docs/spike-report.md and propose the decisions for ADR-0016 (episode player strategy; the spec expects "playlist") and the speech note (offline route by default, Groq Whisper when I enable speech). Wait for my approval before writing the ADRs.

Decisions already made by me (the owner): no French or Japanese reviewer is available, so every unreviewed item ships labelled "AI-drafted, unreviewed" (CONTENT_PIPELINE review fallback) and no milestone waits for a reviewer; I check doubtful seed and floor lines myself. No exam dates for now (the deadline ramp stays off). Hosting: GitHub Pages at https://lidong-robinhood.github.io/lingua-worlds/ from my personal GitHub account (repository Lidong-RobinHood/lingua-worlds, Pages source GitHub Actions). My tracker app lives at another path of the same account, so the origin is shared: apply the shared-origin rules in PRIVACY_AND_LICENSES §3.4 (ADR-0035).

Rules for the whole project: follow CLAUDE.md. Never add secrets to the repo. Never commit third-party data without a licence-ledger row. Ask me when the spec does not answer a question. Do not build anything on the ROADMAP park list.
```

---

## Task prompt (use for each task)

```
Next task: <one task from the milestone, e.g. "implement ALGORITHMS.md §4 sibling burying">.
1. Read ROADMAP.md (current milestone) and the spec sections <files/sections>. Tell me in 3–5 lines what you will do and which tests you will write.
2. Write the tests first for engine code and pack capabilities (TEST_PLAN.md), run them, show they fail.
3. Implement the smallest code that makes them pass. Respect CLAUDE.md (no language literals in core, no browser APIs outside providers, inject Clock and Rng).
4. Run: pnpm typecheck && pnpm lint && pnpm lint:lang-literals && pnpm test (and test:prop / test:golden / e2e if touched). Fix until green.
5. Commit on the working branch (work/<milestone>). Add one plain-language paragraph to docs/progress.md: what works now and how to try it.
6. Continue with the next step of this task without waiting, unless you need a decision from me. When the task is done, tell me in a few sentences and ask whether to merge to main.
```

## Fix prompt (when something breaks)

```
Something is wrong: <what I did, what I expected, what happened; paste the error or a screenshot description>.
1. Reproduce it with a failing test first (unit or Playwright).
2. Find the root cause; explain it in 2–3 plain sentences.
3. Fix it with the smallest change; run all gates.
4. If the cause is a platform quirk (iOS, Android, Pages, Dexie, service worker), add an entry to docs/known-pitfalls.md.
```

## End-of-session prompt

```
We are stopping for today. Update docs/progress.md with: what is done (with test names), what is in progress, the next 3 small tasks, open questions for me. Make sure everything is committed on the working branch. If main should be updated, show me what a merge would change and wait for my OK.
```

---

## Milestone prompts
Each milestone ends the same way: run the ROADMAP acceptance list **including the ES proof** (TEST_PLAN §8), show it to me as a pass/fail checklist, and merge to main only after my OK.

### M1 — Walking skeleton with real units
```
Start milestone M1 (ROADMAP.md). Read ARCHITECTURE.md §3–§7 and DATA_MODEL.md first. Plan, then work task by task.
Order: (1) pnpm workspace and folders (ARCHITECTURE §5); (2) TypeScript strict, ESLint incl. lint:lang-literals and no-restricted-globals, dependency-cruiser, Vitest, Playwright; (3) ci.yml and deploy.yml (Pages, hash routing, VITE_BASE, packs under /packs/); (4) packages/curriculum-schema (verbatim copy + generated Zod) and packages/language-data typology for ja, fr, es, zh, de, en; (5) core model types and ports; (6) SchedulerService (ALGORITHMS §1) and EvidenceService (§3); (7) Dexie repositories and the migration test harness; (8) Http with request log, KeyVault (device key), PackStore (local files); (9) the seed slices ja-seed and fr-seed and the es-fixture pack (LANGUAGE_PACK_SPEC §9.1) with the minimal seed script described in ROADMAP M1 — take the lexemes only from the curriculum seedList (seed: true), never by frequencyBand; also draft the floor starter set per pack (about 20 scene openers, 30 natural-speed lines and passages with coverageAt labels, 30 culture lines; es-fixture 5 / 8 / 8); show me 10 random seed items per language and the complete floor starter set before rendering audio, delete every line I mark as doubtful, and record my check in content/floor/CHECKED.md; (10) minimal normalisers; (11) onboarding with repertoire, packs (study/trial) and self-rated level, Home (2/5 min), recall card with sure/unsure, session end, Settings export/import/delete, About; (12) docs/decisions/ADR-0001…0035 from ARCHITECTURE.md §10.
```

### M2a — Core engine (daily-usable)
```
Start milestone M2a. Read ALGORITHMS.md §0 and then, one at a time, the sections ROADMAP M2a lists, including §6.3a (nearest-content fallback) and §6.4a (minimal placement probe). For each section: its unit tests first, then the code; then the property suites TEST_PLAN.md §4.1–§4.3 and §4.5, including the owner-profile test (§4.5 item 5: JA N2 + FR B1 with ja-seed and fr-seed must get new grammar in the first plans). Read frontier parameters, thetaMax and skill offsets from the curriculum manifests (ADR-0024), never hard-code or re-derive them per language. Fill the immersion floor from the floor starter sets until the M3/M4 content exists. Build Progress v1 (rulers with official CEFR ranges, mastered / needs refresh / speaking). Do not implement sections marked [P].
```

### M2b — Commute MVP
```
Start milestone M2b. Read ALGORITHMS.md §9.2 and §12, UI_SPEC.md §9 and docs/spike-report.md. Implement the EpisodePlanner MVP and the playlist EpisodePlayer with Media Session chapters, headset "again" and skip, on-screen one-thumb buttons, the 10-second recap, silent rehearsal for transit-audio, car auto mode, and the minimal episode-script generator for the seed slices. Give me an on-device test script for my real commute (15 and 30 minutes) and wait for my results.
```

### M3 — Content pipeline and first release slices
```
Start milestone M3. Read CONTENT_PIPELINE.md and LANGUAGE_PACK_SPEC.md §3, §4, §9. First: the JA prerequisite pass and the teaching fields for ja-R1 and fr-R1 (with me and the curriculum builder). Then build tools/content-pipeline generically: S0 (ranks from an open frequency source; show me its licence page and add the ledger row first), S1–S3, S5-lite (proverbs and short capsules with fact-check), S7, S9, S10, S11, S12, S14, QC Q1–Q15 and Q17–Q22, the owner review page, provenance, pack build/publish under /packs/. Then the Python tokeniser (ja) and audio rendering (VOICEVOX via Docker for ja, Piper/Kokoro for fr) within the audio budget. Before using any voice, dataset or font, show me its licence page summary and add the ledger row; stop if the licence is unclear. Then the JA and FR pack capabilities with golden tests first, worlds (one theme and one mascot each) with AA reports, reader, listening, dictation and shadowing screens. Run the same pipeline for ≥ 50 ES units. Report QC statistics and the risk-weighted review sample; items nobody reviews ship as "AI-drafted, unreviewed".
```

### M4 — Engine completion and commute v2
```
Start milestone M4. Implement the ALGORITHMS sections ROADMAP M4 lists (full placement UI per UI_SPEC §3.4, replacing the M2a minimal probe, jump-ahead, clean run, yes/no test, coverage, full allocator, deep template, error bank, forecast, audits, plateau, why-probes offline, register service, calendar, practice trail, transfer engine §23.1–§23.8), each with its tests first, then commute v2 (S10 episodes for R1, deep links, .ics). Do not implement sections marked [P].
```

### M5 — AI adapters, speech and the second slices
```
Start milestone M5. Read PROMPTS.md, PRIVACY_AND_LICENSES.md §3–§4 and ARCHITECTURE.md §3.3. Implement MistralLLM and GroqLLM (default chain in that order), OpenRouterLLM and GeminiLLM as optional (Gemini with the EEA/CH/UK warning, never default), fallback chain, rate limiter, test-connection, data-use badges and termsUrl/termsCheckedOn; the consent sheet; the prompts with Zod schemas and gold sets (mocked in CI); writing coach; conversation screen; STT adapters (Groq Whisper; Web Speech only where available); transcript-sensitive lists; the STT accuracy check flow; PitchyScorer overlay; optional KanjiCanvas handwriting. Before acceptance, give me the links to the current API terms of each default provider so I can re-read them, and record the date. Never put a key in code or CI. Verify that with default settings the request log stays empty (E15). Then generate ja-R2 and fr-R2.
```

### M6 — Fun and culture
```
Start milestone M6. Pipeline stages S4 (no branching), S5 (with the fact-check pipeline and myth blocklist), S6, S8 (PD triple test), and S13 only for exam frameworks whose official sample papers I have checked; then the culture shelf, calendar, inline culture notes, pragmatics by production, poetry corner, proverb of the day, story seasons, quest board, collectibles, mascot copy, games, calm/focus modes, Mock-Exam room, Watch Library seeds with minutes shown beside the natural-speed slot, LibriVox passages on request, tips switcher. Every culture item must pass Q15 or ship labelled unreviewed.
```

### M7 — ES pilot
```
Start milestone M7. Produce the es-pilot slice (LANGUAGE_PACK_SPEC §9.1) with the existing pipeline, the es-azulejo world with Lola la Salamanquesa and the mosaic, reviewed ES transfer maps, and colleague-facing onboarding copy (UI de/en). Prepare a short guide for colleagues: how to install, what is stored on their phone, and that feedback is given to me in conversation (the app collects none). Also produce the verbal interview guide from research W17 §12. Run check:packs es at pilot tier and the full E2E matrix with ES.
```

### M8 — Capacitor
```
Start milestone M8. Add Capacitor iOS/Android projects using the same dist/. Implement native adapters only behind existing ports (ARCHITECTURE.md §9): background audio episode player, native STT, Keychain/Keystore KeyVault, local notifications (opt-in), filesystem PackStore, optional SQLite LangRepo, ML Kit handwriting. Core, packs and UI must not change except the composition root. Give me step-by-step build/install instructions for my phones and the native on-device checklist.
```
