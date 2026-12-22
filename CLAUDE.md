# CLAUDE.md — instructions for Claude Code (repo root)

## Project in one paragraph
Lingua Worlds is a static language-learning PWA for anyone (ADR-0097, owner 22 Dec 2026: course content stays on the web and is fetched in small same-origin pieces; the phone keeps the learner's own data and what the current and next lesson need; this amends the earlier offline-first default). It is hosted on GitHub Pages, keeps all user data on the device, costs €0 to run and has paid AI providers as optional drop-in adapters; a Capacitor wrapper comes later. First packs: Japanese (full), French (full), Spanish (full A1–C1 since ADR-0078: one shared course, Spain and Latin American Spanish mixed by theme with notes where they differ, both always accepted; it is also the **proof** that every feature is generic; the owner's profile does not study it — at most a `trial` pack). The owner is not a developer: explain changes in plain language, work in small verified steps, and never guess when the spec is silent — ask. The owner studies with the app from M1 on (real units at their level), so keep `main` usable.

Specification (source of truth; read `ROADMAP.md` and the one or two spec files the task names — not everything — before each task): `docs/spec/ARCHITECTURE.md`, `DATA_MODEL.md`, `ALGORITHMS.md`, `LANGUAGE_PACK_SPEC.md`, `CONTENT_PIPELINE.md`, `PROMPTS.md`, `UI_SPEC.md`, `PRIVACY_AND_LICENSES.md`, `TEST_PLAN.md`, `ROADMAP.md`, `KICKOFF_PROMPT.md`. Curriculum: `docs/curriculum/schema.ts`, `SPINE.md`, `<lang>/*.json`, `shared/*.json`. Decisions: `docs/decisions/ADR-*.md`. Platform quirks: `docs/known-pitfalls.md`. Progress: `docs/progress.md`.

Stack (binding): Vite + TypeScript strict + React + vite-plugin-pwa (Workbox, `registerType: 'prompt'`), ts-fsrs (FSRS-6), Dexie (one DB `core` + one DB per pack `lang-<id>`), repository layer, hash routing, GitHub Actions → Pages, pnpm workspaces, Vitest, fast-check, Playwright, Node 22 LTS; Python (uv) only in `tools/content-pipeline/py`.

---

## Golden rules (CI enforces most of them; violating one = task not done)

1. **Language-agnostic core, everything generic.** `packages/core`, `packages/providers` and `apps/web/src/{features,ui/components,state}` never contain language literals (`'ja'`, `'fr'`, `'es'`, `'zh'`, `'de'`, `'en'`, `'ja-JP'`…) or per-language branches. Every feature is an engine capability or a pack-declared capability (LANGUAGE_PACK_SPEC §3, matrix §7). Language data lives only in `packages/packs/*` and `packages/language-data`. `pnpm lint:lang-literals` must pass.
2. **Spanish is the proof — per milestone.** Every capability must be built so it works for ES with ES data (both varieties, `es-ES` and `es-419`, ADR-0078); the ES acceptance list (TEST_PLAN §8) runs at the end of each milestone, and a milestone never closes on JA/FR evidence alone. Per task, the cheap automatic guard is enough: `pnpm lint:lang-literals` and the ES fixture pack in the normal test run.
3. **No browser API outside adapters.** Only `packages/providers` touches `window`, `navigator`, `document`, `fetch`, `indexedDB`, `localStorage`, `caches`, audio/speech/media/crypto APIs. Core has no DOM types. All network goes through the `Http` port (request log). All storage through repositories. All audio through `TTS`/`EpisodePlayer`.
4. **Deterministic core.** Inject `Clock` and `Rng`; no `Date.now()`, argument-less `new Date()` or `Math.random()` in core.
5. **Append-only evidence.** Write the `ReviewEvent` before updating the card cache, in one transaction. Card state must be reproducible by replay.
6. **Honest mastery (invariant).** No tiles or word banks, except the ADR-0047 "word pieces" easier step (screen only, offered for new/fragile items, correct = Hard at weight 0.5, never mastery-eligible); MC only for perception tasks with near-miss distractors (other MC only in Mock-Exam mode, never feeding FSRS/mastery, except the ADR-0061 Practice grammar quiz: near-miss options, correct = Hard / miss = Again at weight 0.5, never mastery-eligible, never a lapse for mastery); every curriculum task type uses the format in LANGUAGE_PACK_SPEC §3.13a; ratings are derived (correctness × sure/unsure × RT × hints), never 4-button self-grades for checkable items; in audio only "again" grades; correct-but-unsure is weak, sure-but-wrong is a misconception; mastery = 2 eligible recalls ≥ 7 days apart in different contexts inside mixed blocks + 1 transfer use; the first lapse sets "needs refresh", a second lapse on a later local day or a failed audit revokes (a same-day re-ask miss never does); speaking is a separate track that never blocks unit mastery; transfer priors, probes and challenges never grant mastery (ALGORITHMS §3, §8, §17, §19, §23, §26).
7. **Immersion floor (invariant).** Every session plan, any length or context, offers: TL voice first (TL text first when sound is off), a world scene, a natural-speed moment (one measurable definition, ALGORITHMS §9.1), a culture touch, and one learner output (`verified` on screen, `prompted` in audio). `ImmersionFloor.enforce` guarantees it and the `FloorReport` records how each slot was delivered; the property test must never find a violation (ALGORITHMS §9).
8. **Car is passive.** Car context = the commute player's auto mode (no separate drive mode): auto-advance episode only, no required responses, no new items, only stability ≥ 7 d items, never mastery-eligible.
9. **Privacy.** No analytics, telemetry, feedback collection or automatic outbound calls. Third-party calls only for providers the user enabled and only on a user action, with minimised data (PROMPTS §0). Keys only via `KeyVault`, never in code, repo, CI or logs. No feedback records are stored (reviewers talk to the owner; nothing is filed); "hide this item" only suspends the item and stores no reason. Trial packs stay out of the learner's plan (ADR-0029).
10. **Licences.** Commit only commit-safe data (PRIVACY_AND_LICENSES §5). Every third-party file needs a `licence-ledger.csv` row and a licence text in `assets/LICENSES/`. NC or unclear data → runtime download or link only. Public-domain texts must pass the triple test. Update NOTICE/CREDITS; new art gets a `DESIGN_PROVENANCE.md` entry. If a licence is unclear: stop and ask.
11. **No guilt UI.** No hearts, streak-loss copy, red error colour, overdue counts or nagging (UI_SPEC §1, §11).
12. **Schema ownership.** Never edit `docs/curriculum/schema.ts` or `packages/curriculum-schema/src/schema.ts` from app work; map differences in `core/model/fromCurriculum.ts` and raise an ADR.
13. **Parameters live in `packages/core/src/config/defaults.ts`** (or the curriculum manifest when ADR-0024 says so). Changing a default bumps `ENGINE_PARAMS_VERSION` and updates ALGORITHMS §0.
14. **Capacitor-ready.** Relative URLs, `base` from env, no reliance on the service worker for core function (ARCHITECTURE §9).

---

## Commands

```
pnpm install                 # install workspace
pnpm dev                     # run the web app locally (apps/web)
pnpm build                   # production build (apps/web/dist)
pnpm preview                 # serve the build locally (test the PWA/offline)
pnpm typecheck               # tsc --noEmit for all packages
pnpm lint                    # ESLint incl. browser-global and determinism rules
pnpm lint:lang-literals      # no language literals outside packs/language-data
pnpm depcheck                # dependency-cruiser architecture rules
pnpm test                    # Vitest unit + integration
pnpm test:golden             # pack golden fixtures (inflection, typography, tokens, calendar)
pnpm test:prop               # fast-check property suites
pnpm e2e                     # Playwright (WebKit iPhone + Chromium Pixel profiles)
pnpm check:licences          # ledger completeness, no NC commits
pnpm check:packs <id>        # pack completeness checklist
pnpm check:bundle            # performance budgets
pnpm check:i18n              # UI string keys
pnpm pack:new <id>           # scaffold a new pack from packages/packs/_template
pnpm content:freq <id> | content:gen <id> <stage> [--slice <s>] | content:qc <id> | content:review <id> | content:calendar <id> | content:pseudo <id>
pnpm content:pd <id> <workId> | content:transfer <target> <source> | content:episodes <id>
pnpm audio:render <id>       # VOICEVOX / Piper / Kokoro rendering (Docker for VOICEVOX)
pnpm pack:build <id> && pnpm pack:publish <id>   # publishes under /packs/ of the same Pages site
pnpm eval:prompts <id>       # manual live prompt evaluation with the owner's key (never in CI)
```

---

## Folder map (details: ARCHITECTURE §5)
```
packages/curriculum-schema   verbatim curriculum schema + generated Zod
packages/language-data       typology registry (any language) + default transfer rules
packages/core                pure TS: model, ports, scheduler, engine, transfer, session, register, culture, fun, backup, prompts, config
packages/packs/{ja,fr,es}    manifest, capabilities, world, content JSON, fixtures, tests (_template for new packs)
packages/providers           6 provider adapters + platform adapters + Dexie repositories
apps/web                     React UI, routes, worlds/tokens, task renderers, composition root, SW, e2e/
tools/content-pipeline       build-time generation (Claude Code), QC, tokeniser (py), audio, PD ingestion, pack build
tools/scripts                licence/pack/bundle/i18n checks
docs/                        spec, curriculum, decisions (ADRs), known-pitfalls, progress, spike-report
```

---

## Testing requirements
- Write tests **first** for engine code (unit lists in each ALGORITHMS section) and pack capabilities (golden fixtures). Property suites in TEST_PLAN §4 must exist for the scheduler, immersion floor, honest mastery, allocator, transfer, backup and normalisers.
- Coverage: core engine folders ≥ 90 %, pack capabilities ≥ 85 %, providers ≥ 70 %.
- Every DB schema change: new Dexie version + migration test with fixture data.
- Every prompt change: bump the prompt version; gold-set tests with the mocked LLM.
- Every UI change: Playwright scenario (if a flow changes) + axe check; no new serious/critical violations.
- Never use snapshot tests for engine outputs.

## Definition of done (every task)
- [ ] Spec sections named in the task re-read; behaviour matches them (or an ADR records a deliberate change approved by the owner).
- [ ] Tests written first for engine code and pack capabilities; CI gates green (`pnpm typecheck && pnpm lint && pnpm lint:lang-literals && pnpm depcheck && pnpm test`, plus `test:golden`, `test:prop`, `e2e` when touched).
- [ ] No language literals, no browser APIs outside providers, no secrets, no unlicensed data.
- [ ] Privacy: no new outbound call without a provider, consent and request-log entry.
- [ ] Docs: ADR if a decision was made; `known-pitfalls.md` if a platform quirk was found; spec only if behaviour was clarified.
- [ ] One-paragraph plain-language note in `docs/progress.md` (what changed, how to try it).
- [ ] Committed on the working branch (`work/<milestone>`) once all gates are green (message: `<area>: <what> (<spec ref>)`). The owner approves **merges to `main`** (which deploy), normally once per session or per finished feature — not every commit.

## Definition of done (every milestone)
- [ ] ROADMAP acceptance list passed and shown to the owner as a pass/fail checklist, **including the ES proof** (TEST_PLAN §8).
- [ ] On-device checks for the milestone recorded in `docs/known-pitfalls.md`.
- [ ] `docs/progress.md` updated; `main` deployed.

## How to work (small verified steps)
1. Restate the task in 3–5 lines with the spec references; list the tests you will write. If anything is unclear or contradictory, ask before coding.
2. Tests first (engine and pack capabilities) → see them fail → smallest implementation → all gates green (the ES fixture pack runs in the normal test suite; the full ES proof runs at milestone end).
3. Keep each step under ~300 changed lines where possible; split larger work.
4. After each step: commit on the working branch when green; stop and summarise only when the owner asked to review, when a decision is needed, or at the end of a feature.
5. Never refactor unrelated code in the same step. Never add a dependency without stating its size, licence and why; prefer none.
6. When a platform behaves unexpectedly (iOS PWA, Pages, service worker, Dexie), reproduce with a test or a spike, then document in `docs/known-pitfalls.md`.
7. Before ending a session, update `docs/progress.md` (done / in progress / next 3 tasks / open questions).

## Known traps (read before touching these areas)
- GitHub Pages (ADR-0035): the app is `https://lidong-robinhood.github.io/lingua-worlds/`, base path `/lingua-worlds/` (`VITE_BASE`); no custom headers (CSP via meta); hash routing; one origin per account: the app shares `lidong-robinhood.github.io` with the owner's tracker app (another path), so prefix all storage with `lingua-worlds:` and always encrypt keys (PRIVACY_AND_LICENSES §3.4); packs are served from `/packs/` of the same site.
- iOS: installed PWA storage is separate from Safari; background audio only via a single `<audio>` element started by a tap; `speechSynthesis` stops when locked; **Web Speech recognition is not available in Home Screen web apps** — treat it as absent on iPhone (offline spoken route or Groq Whisper).
- Service worker: `registerType: 'prompt'`; never reload mid-session.
- Japanese input: ignore Enter while `isComposing`; always set `lang` on TL nodes.
- Typography functions run on display strings only, never on stored data; do not reuse `frTypo` for Spanish.
- Spanish varieties (ADR-0078): every ES item carries its variety; never mark a learner wrong for the other variety's form; no `es-ES`/`es-419` literal outside packs.
- STT autocorrects learner errors: never use it to judge pronunciation; auto-grade only the pack's transcript-sensitive items, and count them for mastery only after the per-pack accuracy check (ADR-0034).
- Parked features (ROADMAP park list, `[P]` in ALGORITHMS) are not built before the ES pilot; do not add code paths for them.
