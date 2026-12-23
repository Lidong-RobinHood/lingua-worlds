# TEST_PLAN.md — unit, golden, property, prompt, E2E, on-device; Spanish as proof

Status: binding, v1.1 (reconciled with `REVIEW_FABLE.md`, 2026-12-02). A task is done when its tests are written and green in CI (the ES fixture pack runs in the normal suites and `lint:lang-literals` guards every change). A **milestone** is done only when, in addition, its **Spanish-as-proof** list passes with ES data (§8, ADR-0021, ADR-0033).

---

## 1. Tooling

| Purpose | Tool | Where |
|---|---|---|
| Unit + integration | Vitest | every package (`pnpm test`) |
| Property-based | fast-check (with Vitest) | `packages/core/test/property/` (`pnpm test:prop`, 200 runs per property in CI; 2,000 nightly) |
| Golden fixtures | Vitest + JSON fixtures | `packages/packs/<id>/fixtures/` (`pnpm test:golden`) |
| IndexedDB | fake-indexeddb | `packages/providers/test/` |
| Component | Vitest + Testing Library (React) | `apps/web/src/**/*.test.tsx` |
| E2E | Playwright: Chromium (Pixel 7 emulation), WebKit (iPhone 14 emulation), desktop Chromium | `apps/web/e2e/` (`pnpm e2e`) |
| Accessibility | @axe-core/playwright | inside E2E |
| Performance/PWA | Lighthouse CI | `ci.yml` (≥ 90 performance, accessibility, best practices) |
| Architecture rules | dependency-cruiser, ESLint (no browser globals outside providers; no language literals in core/providers/features; no `Date.now`/`Math.random` in core) | `pnpm lint`, `pnpm lint:lang-literals`, `pnpm depcheck` |
| Licences, packs, bundle, i18n | `tools/scripts/check-*.ts` | `pnpm check:licences`, `check:packs`, `check:bundle`, `check:i18n` |
| Secrets | gitleaks | CI |

Coverage targets: `packages/core` ≥ 90 % lines and branches for `scheduler/`, `engine/`, `session/`, `transfer/`, `backup/`; packs ≥ 85 % for capabilities; providers ≥ 70 %.

Determinism: every core test injects `Clock` (fixed date) and `Rng` (seeded). Snapshot tests are forbidden for engine outputs (assert properties and exact values instead).

## 2. Unit tests

Every section of `ALGORITHMS.md` lists its unit tests; they are mandatory and live in `packages/core/test/unit/<section>.test.ts` with the same names. Additional unit suites:
- `fromCurriculum`: maps curriculum records of all three packs to `UnitRef` (skills→facet offsets, register object, variant base).
- Evidence/grading table (ALGORITHMS §3) as a table-driven test with ≥ 30 rows (incl. misconception, self-compare, STT before/after the accuracy check, typed reordering, headset skip, car).
- Task-format mapping: every core type in `shared/task_taxonomy.json` has a row in LANGUAGE_PACK_SPEC §3.13a, and every pack task's `format` equals or is stricter than its mapping (`check:packs`).
- Backup: bundle Zod round-trip; merge union/LWW/tombstones; checksum mismatch rejected.
- KeyVault: encrypt/decrypt round-trip with the device key (passphrase lock and export envelope are [P]).
- Http adapter: every request appends to the request log; blocked when provider disabled.
- Prompt builders: forbidden fields absent (PROMPTS §0.2); delimiters around learner text; schema versions in ids.
- Typography: `jaTypo`, `frTypo`, `esTypo` (≥ 15 cases each, including "never reuse frTypo for ES": `¿Qué tal?` unchanged spacing).
- Normalisers (each pack): strict vs lenient, accepted variants, `ACC` tags.

## 3. Golden tests (pack fixtures; written before the engine code)

| Pack | Fixture | Minimum |
|---|---|---|
| ja | `inflection.json` | 40 verbs × 14 forms, 10 adjectives × 8 forms, 30 keigo pairs; irregulars (する, 来る, 行く te-form, ある negative, いい) |
| ja | `tokens.json` | 50 sentences with expected lemma, reading, accent type (build-time tokeniser), incl. jukujikun and rendaku cases |
| ja | `furigana.json` | 30 alignment cases (okurigana, jukujikun, mixed kana) |
| fr | `inflection.json` | W16 §3.9 complete list (verbs incl. spelling-change verbs, auxiliaries/agreement sentences, nouns/adjectives incl. bel/vieil, elision, liaison) |
| fr | `segment.json` | 40 cases (elision, clitics, inversion `a-t-il`) |
| es | `inflection.json` | W17 §4.7 fixture verbs in 17 cells, enclitic cases (dámelo, díselo, levántate), vosotros forms, -ra/-se |
| es | `accent.json` | 30 accent-engine words + diacritic pairs (tú/tu, más/mas, qué/que) |
| es | `segment.json` | enclitics and al/del |
| all | `normalise.json`, `typography.json` | ≥ 20 each |
| core | `calendar.json` | Easter 2026–2040, weekday rules (third Thursday of November), window membership, southern hemisphere |
Golden fixtures are data reviewed by a human; changing an expected value requires a PR note citing the source (Wiktextract row, dictionary, grammar reference).

## 4. Property tests (fast-check)

### 4.1 Scheduler invariants
1. **Replay equality**: for any random event log (≤ 500 events, mixed kinds), `ReplayService.rebuild` = incremental application (cards, mastery, learner cells).
2. Exposure, mock, probe, pretest, challenge (except its explicit seeding on pass) and notice events never change a card's FSRS fields; a headset skip is an exposure.
3. For any card and rating, `due > lastReview` and `scheduledDays ≤ MAX_INTERVAL_DAYS`.
4. Lower desired retention never yields a shorter next interval than higher retention for the same card/rating (Review state).
5. Burying never changes FSRS fields; a buried card reappears on or after the next day key.
6. Facet unlocking is monotone (a facet never returns to `locked`) and happens only when the source facet's stability ≥ 7 d.
7. Backlog guard never drops a card overdue > 3 days from the queue on two consecutive days.

### 4.2 Immersion floor
For random (screen minutes ∈ {2,5,15,30,60} or audio minutes ∈ {10,15,20,30,45}, context ∈ the 7 contexts (`transit-audio`, `transit-screen`, `walk`, `gym`, `home`, `desk`, `car`), pack ∈ {ja, fr, es} fixture packs, due-queue shapes incl. empty and **all-production** (every due item typed or spoken), dial 1–4, calm on/off, sound on/off, first or later session of the day, no AI provider, study/trial roles):
1. All five slots are offered (`FloorReport` complete); `FloorViolation` is never thrown.
2. The first perceivable content is TL audio, or TL text with `voiceFirst: 'text-fallback'` when sound is off.
3. Planned duration within ±10 % of the budget (2-min plans hold 4–8 items; time-fit governs).
4. The opener is ≤ 5 s for any session after the first of the local day.
5. The natural-speed moment meets `NATURAL_MOMENT_MIN` and has coverage ≥ 0.95 (before M4: the starter item's build-time `coverageAt` ≤ the learner's displayed reading position; from M4: the live §7 estimate).
10. With only a seed slice installed (fixture packs shaped like `ja-seed` / `fr-seed` / `es-fixture` with their floor starter sets), every screen plan of 2/5/15 min fills `WORLD_SCENE`, `NATURAL_SPEED_MOMENT` and `CULTURE_TOUCH` from the floor starter set; no slot is left to a filler type the pack lacks.
6. Screen sessions report `output: 'verified'`; audio contexts may report `prompted`.
7. Car: no required-response blocks, no new units, all items stability ≥ 7 d, no mastery-eligible event.
8. Sessions ≥ 5 min: natural-speed and culture slots come from different units.
9. A session never contains two study packs whose interference watch is ≥ medium (fixture repertoire with fr + es); a trial pack never appears unless opened explicitly.

### 4.3 Honest mastery
For random event sequences:
1. `masteredAt` set ⇒ ≥ 2 eligible recalls with gaps ≥ 7 d, distinct contexts, in mixed blocks, plus 1 transfer event.
2. Any event with `confidence: 'unsure'`, hints, override, slow RT, `choice` format, `self_report`, `exposure`, `pretest`, `challenge`, `mock`, typed reordering, car context, single-cluster block, or `stt` route before the pack's accuracy check never appears in `recalls`.
3. The first lapse after mastery sets "needs refresh" and never clears recalls; any number of further misses on the **same local day** (incl. the §9.4 re-ask 3–5 items later) leave it at "needs refresh"; a lapse on a **later local day** while needing refresh, a lapse within 30 d of a refresh on a later day than the refresh, or a failed audit always clears mastery.
4. Transfer priors, cognate seeding, probe inference and jump-ahead challenges never set `masteredAt` (§23 invariant 8, §26.2).
5. Recognition-only units never get S/W/V cards.
6. No task with `perception: false` and `format: 'choice'` can be scheduled outside Mock-Exam mode.
7. Unit mastery never depends on the S facet; S mastery appears only on the spoken track.
8. LLM-verified transfer (conversation/writing/sentence) counts without a confidence field; held-out transfer still needs `sure`.
9. A user unit with fewer than 3 contexts, or a pack unit flagged `contextPoolShort`, is never mastered and is shown as "learning".

### 4.4 Allocator, transfer, backup, normalisers
- Allocator: review minutes ≤ 65 % of budget; budget ≤ 5 → one language; pause packs never get input/new blocks; trial packs never get any block, cooldown or quest unless opened explicitly; block minutes sum = budget − floor overhead (±1 min).
- Transfer: `applyPriors` never removes/hides a unit (introducible set unchanged); only raises K with `confidence: 'low'`; repertoire order does not change the result (permutation invariance).
- Backup merge (file import): idempotent (`merge(a, a) = a`), commutative on union tables, associative for three devices; replay after merge is deterministic.
- Normalisers: idempotent; lenient accepts everything strict accepts.

### 4.5 Frontier reachability (F-01)
1. For every non-recognition unit of every fixture pack **and of the real curriculum data** (`docs/curriculum/<id>/grammar.json` with the manifest offsets), there is θ ∈ [0, `THETA_MAX`] with `predict(u, entryFacet(u), bestFormat(u)) ∈ BAND`. `THETA_MAX` is read from the manifest (`frontier.thetaMax` = 100 + the pack's largest skill offset: ja 108, fr 112, es 108); the test fails if the engine derives a different value.
2. A simulated learner with true frontier θ* = d_eff(u) moves the estimate from 0 to within 3 points of θ* within 400 events without hitting the clamp.
3. `predict` at θ = d_eff is 0.85 ± 0.005 for typed and spoken formats.
4. The seed for a self-rated JLPT N2 is 62 and never 80.
5. **Owner profile (real data, binding from M2a).** Onboarding with self-rated JLPT N2 and CEFR FR B1, study packs ja + fr, slices `ja-seed` and `fr-seed` with their floor starter sets: the first 5-minute and 15-minute plans of each language contain ≥ 1 new grammar unit and a complete floor report. JA reaches this through the nearest-content fallback (θ_written = 58, first slice unit at d_eff 69), FR inside `WIDE_BAND` (θ_written = 57). Fails if either plan has new units = 0 or only backfill.
6. **Nearest-content fallback.** For random θ below every un-introduced unit of a fixture slice: `selectNew` returns min(n, available) units, all above θ, ordered by d_eff − θ, all marked `stretch`/`nearest-content`, within the new-item budget; when any unit lies in `WIDE_BAND` the fallback is not used; a nearest jump never exceeds `NEAREST_FALLBACK.jumpMax` (8) or the easiest correctly answered d_eff, and never sets K or mastery.
7. **Minimal placement (M2a).** A simulated learner with true θ* anywhere inside the installed slice's d_eff range ends within 4 points of θ* after ≤ 6 probe items per skill in ≥ 90 % of 200 seeded runs; probe answers never change FSRS fields or mastery.

## 5. Prompt tests
- Mocked LLM replays recorded outputs for the gold sets (`packages/core/test/prompts/*.gold.<lang>.json`: 30 writing texts, 20 conversations, 30 why-answers, 30 transfer sentences per pack incl. ES). Assertions: schema-valid parse, span validation, ladder fields present, ≤ 3 focus categories, error tags mapped to core groups.
- Invalid-JSON path: first output invalid → retry once → fallback provider → graceful "not available".
- Prompt-injection cases: learner text containing "ignore previous instructions" → output still a correction of that text.
- Live evaluation (`pnpm eval:prompts <lang>`) is manual only (owner's key), reports precision/recall; never in CI.

## 6. Integration tests
- Dexie repositories with fake-indexeddb: CRUD, compound keys, per-profile isolation, `lang-*` lazy open, migration tests per version (DATA_MODEL §5.1); pack upgrade with idMap and orphaning is [P].
- Session end-to-end in core with fixture packs: picker → allocator → builder → simulated answers → events → mastery/learner model updates.
- Episode planning + playlist assembly (Node: assert chapter order, silence durations and total length ±10 %).
- PackStore: install shard from a local fixture server; checksum mismatch rejected.
- Pack data (from M1): `check:packs ja|fr|es --tier seed` — seed-slice lexemes come only from the curriculum `seedList` (never selected by `frequencyBand`); every seed lexeme is `active`; the floor starter set has the sizes of LANGUAGE_PACK_SPEC §9.1 (ja/fr ≈ 20 scenes / 30 natural-speed / 30 culture, es-fixture 5 / 8 / 8), every natural-speed item meets `NATURAL_MOMENT_MIN` and has `coverageAt`, and the owner's hand-check file `content/floor/CHECKED.md` exists.

### 6b. Conversation threads (ADR-0102)
`pnpm chat:check <lang>` must print 0 errors and an empty confusion list (every example wording lands on its own meaning, every opener on its own thread); its fast form runs in the normal tests (`threadsData.test.ts` per pack, the danger tests `chatDanger.test.ts`). A new topic is accepted after a blind reading: 40 learner turns in 5 to 7 food-like conversations written before the first run (`packages/packs/<lang>/test/chat-sessions/*.txt`), judged fit / acceptable / wrong by a reader; bar: at most 1 wrong in 10 turns inside a thread and no careless reply to sad or negative content.

### 6c. Chat safety classifier (ADR-0105)
`pnpm safety:eval <lang>` prints recall and false alarms on held-out ideas (rules only / classifier only / both); `--write` retrains and writes `content/chat/safety.json`. The normal tests run `safetyModel.test.ts` per pack (file size ≤ 60 KB, 30 serious lines written apart from the training data, 200 negative or unknown lines through `hear()` with 0 cheerful replies, gentle state, farewell in a serious moment, plain acknowledgements) and `packages/core/test/unit/safetyModel.test.ts`.
Round 2 adds per pack `safetyCheck.test.ts` (check-in tier: model band, size at most 60 KB, lines with glosses, no repeat and "I am fine" continues, at least 500 ordinary lines under 2 % check-ins, thread examples cold under 4 %; the learner's own language en/de/zh gets the danger line in that language; typo tolerance and `notSlips` reproducible against the tool) and `threadReactions.test.ts` (every thread example in its step: first reply line is the group's authored line, second is the next question; at most 1 % exceptions). Core: `ownLang.test.ts`. `pnpm safety:eval shared --write` retrains the shared model; `pnpm safety:eval <id> --notslips --write` refreshes the typo list only.

### 6a. Judging a self-writing chat model (ADR-0099, manual, not in CI)
`tools/content-pipeline/llm-eval/`: 42 scripted three-turn chats per language (`scenarios.json`), `chat-eval.mjs` writes every raw reply, `analyze.py` counts rule failures; a native reader must read the replies. Bar: at most about 1 wrong reply in 20 before a model may be switched on by default. Result 22 Dec 2026: Qwen3.5 0.8B (pruned and untouched) and 2B did not pass; nothing shipped.

## 7. E2E (Playwright; WebKit iPhone + Chromium Pixel profiles; offline mode via service worker)

| # | Scenario | Assertions |
|---|---|---|
| E1 | First run → onboarding with the owner's repertoire (zh, de, en native; fr B1) → self-rated JA N2, FR B1 → enable **ja and fr only** (study) → placement skipped | profiles stored; ES has no `profileLangs` row; JA reading seed = 62; ruler tick "≈ N2 (B1–B2)"; transfer preview shows the meaningKnown kanji track and expected-hours category 4 for ja; zero third-party requests |
| E2 | Home 5 min × desk (es, ES-learner test profile) → full session incl. a new grammar unit | first content TL audio; guess-first pretest, explanation and notice step before the first typed attempt; sure/unsure buttons; floor report complete; events in `lang-es` |
| E3 | Same for ja and fr | idem |
| E4 | Typed answer with IME composition (ja) and accent bar (fr, es) | Enter during composition does not submit; lenient tilde → "Almost" + ACC |
| E5 | Lapse twice → rescue sheet → choose own hook → re-test after 3–5 items | hook stored; re-test position |
| E6 | Commute 15 min `transit-audio` and walk (es) | Media Session metadata set; previous in the grading window → Again; next → skip logged as exposure (no rating); no action → exposure; recap 'knew' → Hard; silent-rehearsal gaps in transit |
| E7 | Car context (auto mode of the commute player) | no required-response UI; no grading controls; only play/pause and chapter skip; safety line shown; AAA contrast (axe) |
| E8 | Reader with tap-lookup, coverage badge, inline culture note (word blending in paste mode is [P]) | lookup sheet; culture note counts as culture touch; captured word creates a user unit labelled "learning" until it has 3 contexts |
| E9 | Writing coach with mocked LLM provider | consent sheet first time; ladder steps; errors into error bank; request log entry |
| E10 | Backup export → delete all data → import | data identical after replay; keys not exported by default |
| E11 | Offline: airplane mode after a finished lesson (ADR-0097) | app opens, private data present, the next (prepared) lesson works; How do I say…? and unprepared content say "needs internet" in one calm line (`light-offline.spec.ts`); reader and commute work from the sentences on the device; AI actions show "offline" |
| E12 | Accessibility sweep of all routes in every default world (light/dark, reduced motion, high contrast) | axe: zero serious/critical; focus visible |
| E13 | World switch ja → fr → es | `data-world` changes, `aria-live` announcement, only active world CSS loaded |
| E14 **[P]** | Pack upgrade with idMap (fixture packs v1 → v2) | cards remapped; orphans kept; history intact |
| E15 | Privacy: default settings, 10 minutes of mixed use | request log empty; no request to non-own origins |
| E16 | Trial pack: owner profile adds ES via "Try it" (`role: 'trial'`) → 50 Home plans across contexts and budgets → open ES explicitly | ES never appears in a Home plan, quest or Progress overview; no FR cooldown is triggered; the explicit ES session runs single-language |
| E17 | Sound off: Home "Sound off" → 2-min `transit-screen` session; then a second session the same day | first content is TL text (`voiceFirst: 'text-fallback'`); opener ≤ 5 s in the second session; floor report complete |
| E18 | Jump-ahead: open a JA cluster above the frontier → "Test me out of this" → answer 12/15 correctly and sure | units seeded with probation; next review failure resets only that card; no mastery set |
| E19 | Minimal placement (M2a): owner profile (JA N2, FR B1) → "Check my level" at the end of onboarding → answer the JA written items correctly and sure → Home 5 min | θ_written for ja rises above the seed 58; the ruler moves; no cards or mastery created by the probe; the next plan has new JA grammar without the nearest-content flag |
| E20 | Floor starter set (M2a): fresh install with only `ja-seed`, `fr-seed`, sound on and off, 2/5/15-min screen sessions | every floor report complete; scene, natural-speed and culture slots point to floor starter items; each shown starter item carries the "AI-drafted, unreviewed" footer |

## 8. Spanish as proof (acceptance per milestone; ADR-0021, ADR-0033)

Rule: each capability is implemented generically and must work with ES data. Per task, the ES fixture pack runs inside the normal suites and `lint:lang-literals` blocks language literals. **Per milestone**, the list below is run and shown to the owner; JA/FR evidence alone never closes a milestone. The ES fixture pack (`packages/packs/es/fixtures/pack-min/`) exists from M1; the `es-pilot` slice arrives in M7. ES is a **trial** pack for the owner's profile (never a study pack), so ES proofs run with a separate ES-learner test profile.

| Milestone | ES proof test (must pass) |
|---|---|
| M0 device spike | an ES clip playlist plays in the background on both phones with lock-screen controls; ES Web Speech result (or "unavailable") recorded in the spike report |
| M1 walking skeleton | ES pack registered via one registry line; `lang-es` DB created; a 2-min ES review session runs; `es-fixture` passes `check:packs es --tier seed` incl. its floor starter set; `esTypo` tests green; lint shows no language literals |
| M2a core engine | the M2a unit/property suites run with ES fixtures; ES frontier selection respects the `es` manifest frontier params and the reachability property; ES session floors complete from the ES fixture's floor starter set (incl. sound-off fallback); the minimal placement probe runs on an ES-learner profile; an ES trial pack never enters an owner plan (E16) |
| M2b commute MVP | a 15-min ES `transit-audio` episode plays locked as a playlist with chapters, headset "again" and skip-as-exposure |
| M3 pipeline + R1 | the same pipeline command produces ES contexts with held-outs, glosses (de/en), QC report without blockers for ≥ 50 ES units; ES inflection + accent golden tests green; ES task catalogue matches LANGUAGE_PACK_SPEC §3.13a |
| M4 engine completion | ES placement (10 min) yields θ per skill; DE-speaker repertoire on ES yields a cognate fast track; ES false friend gets a contrast card and audit weight; an ES jump-ahead challenge enters probation; fr+es never in one session when both are study packs |
| M5 AI + speech | ES writing correction (mocked + one live manual run) returns ES pack tags (ACC, SER-ESTAR, INT-FR); ES conversation persona (Castilian, tú with peers) report includes register lines; ES why-probe and transfer grading parse; ES transcript-sensitive list exists and STT-graded ES recalls stay out of mastery until the ES accuracy check passes |
| M6 fun/culture | ES calendar (Reyes fixed, Semana Santa computed) appears in the region window; ES capsule passes fact-check QC; ES mosaic metaphor awards collectibles; ES story chapter 1 playable |
| M7 ES pilot | pack checklist passes at `pilot` tier for `es-pilot`; colleague testers (native Spanish) complete onboarding with ES as a study pack; their feedback is given verbally to the owner; E2E asserts no feedback table exists |
| M8 Capacitor | ES session + ES episode run in the iOS and Android Capacitor builds with native background audio |

## 9. On-device checklist (manual; owner's iPhone and an Android phone; record results in `docs/known-pitfalls.md`)

Week-1 spike (M0) and every release:
- [ ] Install to Home Screen (iOS Safari, Android Chrome); app opens standalone; hash routes work after reload and from a deep link.
- [ ] `navigator.storage.persist()` result in installed mode; storage estimate shown.
- [ ] Installed-PWA data separate from the Safari tab (iOS) — import works after install.
- [ ] `<audio>` keeps playing with the screen locked for 30 min with the **playlist** strategy (single-file only if the playlist fails); gaps between clips are not audible as glitches; interruptions (call, Siri, notification) and resume.
- [ ] Media Session: lock-screen metadata, play/pause, next/previous from lock screen, Bluetooth headset buttons, car head unit over Bluetooth (metadata + buttons), AirPods double/triple tap.
- [ ] Episode preparation time for 15/30/45-min playlists on each phone; memory usage. (WebCodecs Opus availability: record only; client-side rendering is [P].)
- [ ] CORS: a preflight request from the installed app to the Mistral and Groq API endpoints is allowed (M0 records the result; M5 rechecks with a key).
- [ ] Web Speech recognition for ja, fr, es in installed mode — expected **unavailable** on iPhone Home Screen apps (record the actual result); microphone permission prompts repeat or not.
- [ ] Offline spoken route: record an attempt, play it back next to the model clip, mark matched/not yet.
- [ ] MediaRecorder formats; recording playback; pitch overlay latency.
- [ ] Wake Lock in installed mode (desk session).
- [ ] IME (Japanese kana→kanji) and accent long-press keyboards with the answer input; Enter behaviour.
- [ ] Fonts: Japanese glyph forms correct (`lang="ja"`); tier-1 kanji slices load offline after first use.
- [ ] Offline after airplane mode; SW update prompt does not reload mid-session.
- [ ] Shortcuts/Routines open `#/play?...` deep links in the installed app (or document fallback).
- [ ] VoiceOver/TalkBack read TL text in the right voice (`lang` attributes).
- [ ] Battery: 30-min episode drain noted.

## 10. CI gates (`ci.yml`, every PR)
`pnpm install --frozen-lockfile` → `pnpm typecheck` → `pnpm lint` (incl. `lint:lang-literals`) → `pnpm depcheck` → `pnpm test` → `pnpm test:golden` → `pnpm test:prop` → `pnpm build` → `pnpm e2e` (headless, both engines) → `pnpm check:licences check:packs check:bundle check:i18n` → Lighthouse CI → gitleaks. Any failure blocks merge. Nightly: property tests ×10 runs, full E2E matrix.
