# ALGORITHMS.md — learning engine, sessions, honest mastery

Status: binding, v1.1 (reconciled with `REVIEW_FABLE.md`, 2026-12-02; change log in `CHANGES_AFTER_REVIEW.md`). All code lives in `packages/core` (pure TS, no DOM, explicit `now` and `rng`).
Notation: pseudo-code is TypeScript-like. `R(card, now)` = FSRS retrievability. `DR` = desired retention. "Day" = local day starting at `DAY_START_HOUR`. All numbers below are defaults in `packages/core/src/config/defaults.ts`; changing one bumps `ENGINE_PARAMS_VERSION`.
Where research disagreed, the choice is marked **[Decision]** with the ADR number from ARCHITECTURE §10.
**Build order.** Sections are built in the milestone named in ROADMAP. Sections or parameters marked **[P]** are on the ROADMAP **park list**: they are specified here so the design stays coherent, but they are built only after the ES pilot (M7). Code must not depend on a parked section.

---

## 0. Parameters (single source: `defaults.ts`)

| Name | Default | Used in |
|---|---|---|
| `DAY_START_HOUR` | 4 | day keys, burying, budgets |
| `RETENTION` | `{grow: 0.90, maintain: 0.85, pause: 0.80}` | §1 |
| `RETENTION_FLOOR` | 0.80 | §1, §16 |
| `CULTURE_RETENTION_DELTA` | −0.05 | §1 (facet C) |
| `MAX_INTERVAL_DAYS` | 365 | §1 |
| `ENABLE_FUZZ` / `ENABLE_SHORT_TERM` | true / true | §1 |
| `FACET_UNLOCK_STABILITY_DAYS` | 7 | §2 |
| `UNLOCKED_FACET_NEW_COST` | 0.5 | §2, §15 |
| `EST_SEC` | `{R:8, L:10, W:20, S:15, D:10, V:15, A:6, C:25, P:30, H:25}` (+ user median when n ≥ 50) | §10, §15, §16 |
| `COLD_RT_MEDIAN_MS` | `{choice: 4000, typedShort: 9000, typedSentence: 20000, spoken: 12000}` | §3 |
| `ABS_SLOW_MS` | `{choice: 15000, typedShort: 30000, typedSentence: 90000, spoken: 40000}` | §3 |
| `RT_WINDOW` | 200 correct responses per (lang, facet, taskFormat) | §3 |
| `RT_FAST_Q` / `RT_SLOW_Q` | 0.25 / 0.90 | §3 |
| `RT_LENGTH_FACTOR_PER_CHAR` | 0.04 (beyond 6 chars) | §3 |
| `EVIDENCE_WEIGHT` | `{review: 1.0, audit: 1.0, transfer: 1.0, probe: 1.0, challenge: 1.0, self_report: 0.6, selfCompare: 0.6, pretest: 0.3, exposure: 0.15, mock: 0.3, slowCorrect: 0.7}` (`pretest` and `exposure` never touch FSRS) | §3, §6, §26 |
| `ROTATION_RECENT_K` | 3 | §5 |
| `PRODUCTION_ADJACENT_AFTER` | 2 successes in own register | §5, §20 |
| `REGISTER_TRAP_PROB` | 0.05 | §5 |
| `FRONTIER_TARGET` / `BAND` / `WIDE_BAND` | from curriculum manifest `frontier` (all packs today: 0.85 / [0.80, 0.90] / [0.70, 0.95]) | §6 |
| `FRONTIER_TAU` | 7 | §6 |
| `GUESS` | `{mc4: 0.25, mc2: 0.5, typed: 0.02, spoken: 0.02}`; `SLIP` 0.03 | §6 |
| `FRONTIER_DELTA` | derived, not set: `τ · logit((FRONTIER_TARGET − GUESS.typed) / (1 − GUESS.typed − SLIP))` = **13.5** at the defaults (0.85, 0.02, 0.03, τ 7) **[ADR-0025]** | §6 |
| `THETA_MAX` | per pack, **read from the curriculum manifest** `frontier.thetaMax` = 100 + the pack's largest skill offset (incl. `skillOffsetOverrides` and unit `skills[].offset`): ja 108, fr 112, es 108 today. One formula, owned by the manifest; the engine does not derive its own (N-1). Validator V21 fails the pack build if a non-recognition unit has d + offset > `thetaMax` | §6 |
| `THETA_SEED` | from the self-rated level via the official framework↔CEFR table (§6.5); JLPT N2 → 62, N3 → 44, N1 → 80; `RECEPTION_ONLY_PRODUCTIVE_DISCOUNT` 10 | §6.5 |
| `THETA_K` | 4 (n < 10), 2 after, floor 1.5 | §6 |
| `SKILL_OFFSET` | per pack from the curriculum manifest `skillOffsets` (+ `skillOffsetOverrides` per cluster), mapped facet→skill (§2.1); fallback `{R: 0, L: 4, W: 6, S: 8, D: 4, V: 6, A: 2, C: 0, P: 8, H: 10}`; the unit's own `skills[skill].offset` wins | §6 |
| `PREREQ_K_RECOG` / `PREREQ_K_OWN` / `STRETCH_LOW` | curriculum manifest `frontier.prereqThreshold` (currently ja 0.70, fr 0.60, es 0.70; harmonised after calibration) else 0.60 / 0.40 / 0.40 | §6 |
| `STRETCH_MAX_SHARE` | 0.10 | §6 |
| `SPOT_CHECK_SHARE` | 0.125 | §6.4 |
| `NEAREST_FALLBACK` | `{jumpEvery: 3, jumpMinCorrect: 2, jumpMax: 8}`: nearest-content fallback when the wide band is empty (N-2) | §6.3 |
| `MINI_PLACEMENT` | `{minutes: 5, itemsPerSkill: 6, skills: ['written_production', 'reading']}`: minimal placement probe of M2a | §6.4a |
| `MAX_CLUSTER_RUN` | 3 | §6, §9 |
| `NEW_SYNONYM_MIN_GAP` | 3 | §6 **[Decision ADR-0006]** |
| `REGISTER_VARIANT_NEW_SHARE` / `SLANG_PER_SESSION` | 0.15 / 2 | §6, §20 |
| `COVERAGE_KNOWN_R` | 0.90 | §7 |
| `COVERAGE_BANDS` | comfort ≥ 0.98, standard 0.95–0.98, intensive 0.90–0.95 | §7 |
| `MASTERY_RECALLS` / `MASTERY_MIN_GAP_DAYS` / `MASTERY_TRANSFERS` | 2 / 7 / 1 | §8 |
| `MASTERY_RELAPSE_WINDOW_DAYS` | 30 (a lapse within 30 d after a refresh, on a later local day than the refresh, counts as the second lapse) | §8.2 |
| `MIN_CONTEXTS` | `{tracked: 6, receptiveOwn: 2, user: 3}` (tracked = grammar, chunks, active lexemes; receptiveOwn = own contexts of receptive-only lexemes, effective pool incl. borrowed contexts ≥ 6) **[ADR-0026]** | §5, §8 |
| `PERCEPTION_MASTERY` | 2 sessions ≥ 7 d apart, ≥ 10 trials each, accuracy ≥ 0.90, ≥ 2 talkers | §8 |
| `REVIEW_SHARE_CAP` | 0.65 (allowed range 0.60–0.70) | §10, §15 |
| `MIN_BLOCK_MINUTES` | 5 (2 when budget ≤ 5) | §10 |
| `SESSION_MINUTES` / `EPISODE_MINUTES` | screen sessions 2/5/15/30/60; audio episodes 10/15/20/30/45 **[ADR-0003]** | §9, §10, §12 |
| `MAX_BLOCKS` | `{2:1, 5:1, 10:1, 15:2, 20:2, 30:2, 45:3, 60:3}` | §10 |
| `FLOOR_OVERHEAD_MIN` | `{2: 0.4, 5: 0.8, 10: 1, 15: 1.2, 20: 1.5, 30: 2, 45: 2.5, 60: 3}` | §10 |
| `OPENER_SEC` | first session of the local day: one scene, the one closest to 10–20 (`ENGINE_PARAMS_VERSION` 12, ADR-0068: never a second scene to fill the time); later sessions ≤ 5 | §9 |
| `NATURAL_MOMENT_MIN` | audio seconds `{≤5 min: 8 (2 min) / 15 (5 min), ≥10 min: 45}`; text tokens `{2 min: 25, 5 min: 50, ≥10 min: 150}`; coverage ≥ 0.95 | §9.1 |
| `RAMP_START_WEEKS` / `RAMP_MAX` | 10 / 1.0 | §10 |
| `INTERFERENCE_COOLDOWN_HOURS` | 4 (soft) | §10, §23 **[ADR-0017]** |
| `PRETEST` | grammar and chunk units: always at first encounter on screen; lexemes: off (pack may enable) | §26.1 |
| `NOTICE_ITEMS` | 2 recognition-in-context items before the first typed attempt on new grammar | §26.1 |
| `JUMP_AHEAD` | `{items: 10–15, pass: 0.80, probationDays: 14, seedStabilityDays: 10, cooldownDays: 7}` | §26.2 |
| `CLEAN_RUN` | `{seconds: 120, items: 4–6, postponeDays: 2}` | §26.3 |
| `OVERCONFIDENCE` | `{window: 100 sure answers, alertRate: 0.15, explicitAnswers: 50}` | §3.4 |
| `EVENING` | `{eveningFromHour: 17, morningUntilHour: 12, newWeight: 1.2, morningFirstReviewBonus: 0.3}` (soft) | §26.5 |
| `CUE_ROTATION_BONUS` | 0.3 | §5, §26.6 |
| `YESNO_TEST` | `{real: 48, pseudo: 12, offerEveryDays: 28–35, maxFalseAlarm: 0.25, priorK: 0.6}` | §26.7 |
| `STT_CHECK` | `{utterances: 40 (20 correct, 20 with a deliberate error), acceptCorrect ≥ 0.95, rejectWrong ≥ 0.90}` | §3.1, §8 |
| `TRANSFER_PRIOR_K` | `{cognateHigh: 0.70, cognateMed: 0.55, sharedScriptMeaning: 0.75, grammarSkip: 0.65, grammarAccelerate: 0.50}` (all `confidence: 'low'`) | §23 |
| `TRANSFER_SEED_STABILITY_DAYS` | `{cognateHigh: 4, sharedScriptMeaning: 6}` | §23 |
| `TRANSFER_THETA_BOOST_MAX` | 15 points per skill | §23 |
| `FALSE_FRIEND_AUDIT_WEIGHT` | 2.0 | §17, §23 |
| `RECENCY_INTERFERENCE` **[P]** | `{active: 1.0, recent: 0.6, dormant: 0.2}` (active = studied in last 14 d, recent = last 180 d) | §23.9 |
| `TRANSFER_POSTERIOR_PRIOR_N` **[P]** | 4 pseudo-observations | §23.9 |
| `WAVE2_MIN_DAYS` / `WAVE2_MAX_DAYS` **[P]** | 4 / 21 | §24 |
| `WORDBLEND_MAX_SHARE` **[P]** | 0.08 of tokens (dial-scaled 0.03–0.12) | §25 |
| `NEW_CAP` | `{grow: 20, maintain: 6, pause: 0}` unit-facet introductions/day/language | §15 |
| `FORECAST_HORIZON_DAYS` | 30 | §15 |
| `BACKLOG_MILD` / `BACKLOG_SEVERE` | ratio 1.0 / 2.0 | §16 |
| `BACKLOG_RETENTION_DROP` | 0.03 | §16 |
| `OVERDUE_GUARANTEE_DAYS` | 3 | §16 |
| `RESCUE_AT_LAPSES` / `LEECH_AT_LAPSES` | 2 / 3 (leech options only after a rescue was offered) | §14 |
| `RESCUE_PER_SESSION` / `RESCUE_PER_DAY` | 3 / 5 | §14 |
| `PARK_DAYS` | 7 | §14 |
| `HINT_FADE_REVIEWS` | 2 correct reviews with interval > 7 d | §14 |
| `AUDIT_SHARE` / `AUDIT_MIN` / `AUDIT_MAX` / `AUDIT_PER_SESSION` | 0.05 / 3 / 10 / 2 | §17 |
| `PLATEAU_WINDOW_DAYS` / `PLATEAU_THETA_SLOPE` | 28 / 1.0 | §18 |
| `PLATEAU_COOLDOWN_DAYS` | 14 | §18 |
| `WHY_PROB` / `WHY_MAX_PER_SESSION` / `WHY_UNIT_COOLDOWN_DAYS` | 0.15 / 2 / 14 | §19 |
| `CAR_MIN_STABILITY_DAYS` | 7 | §9, §12 |
| `IMMERSION_DIAL_DEFAULT` | from pack manifest (ja 3, fr 2, es 2) | §9 |
| `CULTURE_NEW_PER_SESSION` / `PER_DAY` | 1 / 3 | §9 |
| *Added in M4 (`ENGINE_PARAMS_VERSION` 2; values from the section texts unless marked ADR-0039)* | | |
| `COVERAGE_KNOWN_R` / `COVERAGE_BANDS` / `COVERAGE_GRAMMAR_K` / `COVERAGE_GRAMMAR_SLACK` | 0.90 / `{comfort: 0.98, standard: 0.95, intensive: 0.90}` / 0.6 / 0.05 | §7 |
| `ERROR_FOCUS_WINDOW_DAYS` / `ERROR_FOCUS_TOP` / `ERROR_RECURRENCE_PIECES` / `ERROR_FEEDBACK_MAX_CATEGORIES` | 28 / 3 / 3 / 3 | §13 |
| `FORECAST_HORIZON_DAYS` / `FORECAST_PEAK_DAYS` / `FORECAST_PEAK_FACTOR` / `NEW_CARD_INTRO_REVIEWS` / `NEW_CARD_AGAIN_DEPTH` | 30 / 7 / 1.5 / 2 / 3 | §15 |
| `AUDIT_SHARE` / `AUDIT_MIN` / `AUDIT_MAX` / `AUDIT_PER_SESSION` / `FALSE_FRIEND_AUDIT_WEIGHT` | 0.05 / 3 / 10 / 2 / 2.0 | §17 |
| `AUDIT_AGE_DAYS` / `AUDIT_FRESH_CONTEXT_DAYS` / `AUDIT_RATE_WEEKS` | 30 / 30 / 12 | §17 |
| `PLATEAU` | `{practisingShare 0.7, tagMinCount 3, topTags 3, masteredMinB 10, masteredDropShare 0.5, maxActions 2, stretchTarget 0.8, stretchDays 7}` | §18 |
| `WHY_UNIT_KINDS` / `WHY_LEARNER_WEIGHT` | grammar, variant, pragmatics, chunk / `{self 0.3, ok/partial/wrong 1.0}` (ADR-0039) | §19 |
| `PLACEMENT` | `{minutes [10,20,40], cellBudgetItems 4 (6 for global skill cells, ADR-0039), ancestorNearDist 3, ancestorKNear 0.85, ancestorKFar 0.75, seedStabilityDays 10, descendantKCap 0.3, spotCheckFailures 2, knowThisK 0.85, reprobeEveryDays [28,42]}` | §6.4 |
| `JUMP_AHEAD` / `CLEAN_RUN` / `YESNO_TEST` | `{items 10–15, pass 0.8, probationDays 14, cooldownDays 7}` / `{seconds 120, items 4–6, postponeDays 2}` / `{real 48, pseudo 12, every 28–35 d, maxFalseAlarm 0.25}` | §26 |
| `EPISODE_MINUTES` / `MAX_BLOCKS` / `FLOOR_OVERHEAD_MIN` / `MIN_BLOCK_MINUTES` / `INTERFERENCE_COOLDOWN_HOURS` | `[10,15,20,30,45]` / per budget / per budget / 5 (2 in micro) / 4 | §10, §12 |
| `ALLOCATOR_SCORE` / `PROFILE_WEIGHT` / `LANG_SWITCH_BUFFER_SEC` / `DEEP_*` | see `defaults.ts`; deep 30-min scaling in ADR-0039 | §10, §11 |
| `REGISTER_VARIANT_NEW_SHARE` / `SLANG_PER_SESSION` / `REGISTER_GATE_D_STABILITY_DAYS` | 0.15 / 2 / 7 | §20 |
| `CALENDAR_WINDOW_DAYS` / `TRAIL_RUN` / `QUESTS_PER_WEEK` | `{before 7, after 3}` / `{windowDays 7, minDays 5}` / 3 | §21, §22 |
| `TRANSFER_*` | see `defaults.ts`; `TRANSFER_MORPH_DIST` and `TRANSFER_PRON_WEIGHT` steps chosen in ADR-0039 | §23 |
| *Added for word pieces (`ENGINE_PARAMS_VERSION` 3, ADR-0047)* | | |
| `EVIDENCE_WEIGHT.pieces` | 0.5 (a correct `pieces` answer: Hard, never mastery-eligible) | §3.3, §8.1 |
| `PIECES_MAX_STABILITY_DAYS` | 21 (reviews below this stability start with pieces on screen; was 2 until `ENGINE_PARAMS_VERSION` 17, ADR-0047 addendum 4) | §8.1 |
| `PIECES_DISTRACTORS` | `{min: 2, max: 3}` (2 for answers of ≤ 2 pieces) | §8.1 |
| `PIECES_MAX_NEEDED` | 8 (answers needing more pieces stay typed: learner comfort, ADR-0047 addendum) | §8.1 |
| `COLD_RT_MEDIAN_MS.pieces` / `ABS_SLOW_MS.pieces` | 9000 / 30000 (recorded only; a pieces rating ignores RT) | §3 |
| *Added for the daily goal ring (`ENGINE_PARAMS_VERSION` 4, ADR-0048)* | | |
| `DAILY_GOAL_DEFAULT_MIN` | 10 (daily minutes when the learner chose none; one value, never a sum of weekly targets) | UI_SPEC §3.2 |
| `COVERAGE_LEVEL_PRIOR` | `{enabled: true, marginD: 0}` (no card and no K cell: a unit with difficulty < self-rated level d0 − marginD counts as known) | §7 |
| *Added for memory hooks (`ENGINE_PARAMS_VERSION` 5, ADR-0053 Proposed)* | | |
| `MEMORY_HOOKS_SHOWN` | 2 (pack memory hooks shown per unit on the new-item card, after a miss and in the Library) | §9.7, LANGUAGE_PACK_SPEC §3.17c |
| *Added for word pieces without letter fragments (`ENGINE_PARAMS_VERSION` 6, ADR-0047 addendum 2)* | | |
| ~~`PIECES_WHOLE_WORD_MAX`~~ | removed in `ENGINE_PARAMS_VERSION` 8 (no single word is cut into letter chunks at any length; ADR-0047 addendum 3) | §8.1 |
| `SAY_IT` | `{maxMs: 8000, maxTokens: 24}` (the optional "Say it" moment is offered only on a line with a model clip up to 8 s and up to 24 tokens; ADR-0055 addendum) | §9.5a |
| *Added for the Journey shell (`ENGINE_PARAMS_VERSION` 7, ADR-0056)* | | |
| `JOURNAL_VOICE` | `{maxMs: 30000, maxBytes: 600000}` (the optional voice note of a journal entry: at most 30 s and 600 KB, kept in the language database and in backups; no effect on scheduling, ratings or mastery) | DATA_MODEL §0, §3.2; UI_SPEC §3.2 |
| *Added for bounded re-asks and whole-word pieces (`ENGINE_PARAMS_VERSION` 8, learner check 7 Dec 2026)* | | |
| `REASK_MAX_PER_SESSION` | 1 (a missed item is re-asked at most once per session, 3–5 items later inside the same practice stretch; a re-ask that does not fit is dropped and a re-ask missed again goes to FSRS — the session never grows past its plan + one re-ask per item) | §9.4, §26.4 |
| `PIECES_MAX_PARTS` | 6 (one word is cut only at hyphens/apostrophes, into at most 6 parts; replaces `PIECES_CHUNK`, ADR-0047 addendum 3) | §8.1 |
| *Added for the Library corner (`ENGINE_PARAMS_VERSION` 9, ADR-0058 Proposed)* | | |
| `CORNER` | `{articleWords: [80, 180], articleChars: [200, 400], phrases: [3, 5], fetchCount: 3, topicMaxChars: 60, keepMax: 30, generatedSentenceMaxChars: 220, generatedMaxSentences: 16}` (shipped article length in words / characters, phrases per media card, articles per "Fetch new articles" tap, learner topic length, own articles kept per language, clean-up caps for AI-written sentences; reading practice only — no effect on scheduling, ratings or mastery) | UI_SPEC §3.17b, LANGUAGE_PACK_SPEC §3.17e, PROMPTS §7 |
| `PROMPT_TEMPERATURE.corner` | 0.7 (corner-article@1) | PROMPTS §7 |
| *Added for the grammar quiz (`ENGINE_PARAMS_VERSION` 10, ADR-0061)* | | |
| `EVIDENCE_WEIGHT.quiz` / `EVIDENCE_WEIGHT.quizMiss` | 0.5 / 0.5 (a right quiz answer is Hard, a miss is Again, on the grammar unit's entry card; never mastery-eligible, never a recall, transfer or lapse for mastery) | §3.3, §8.1, §8.2 |
| `QUIZ` | `{items: 8}` (questions per Practice quiz round, the five types mixed, met grammar units only, one question per unit while units last) | §3.3, UI_SPEC §3.19 |
| *Added for "Your mistakes" and Library level practice (`ENGINE_PARAMS_VERSION` 11, ADR-0064)* | | |
| `DRILL` | `{items: 8}` (items per "Practise these" round over recent mistakes and per Library level round over met units; normal grading, eligible for mastery only when the round mixes ≥ 2 clusters) | §13a, UI_SPEC §3.19, §3.17a |
| *Added for typo tolerance (`ENGINE_PARAMS_VERSION` 13, ADR-0070)* | | |
| `TYPO` | `{minLen: 4, maxEdits: 1}` (a typed TL answer of ≥ 4 letters one letter away — wrong, missing, extra or two neighbours swapped, accents folded — is correct with `partial: 'minor'`, tag `TYPO`: Hard, never mastery-eligible; not when a differing word is itself in the pack's word list; lenient accent mode only) | §3.1 |
| *Added for listening exercises (`ENGINE_PARAMS_VERSION` 14, ADR-0072)* | | |
| `LISTEN` | `{minMinutes: 5, estSec: 25}` (one listening item — pick the meaning of a heard sentence of a met unit, or a question about another heard scene — in lessons of ≥ 5 min with sound on, after half the learning items; a meaning answer is a `quiz`-kind event: Hard / Again at 0.5, never mastery-eligible; with sound on the opener asks one question about its scene before showing the text) | §9 |
| `FOOD_BAND` | `{intermediateFrom: 35, advancedFrom: 62}` (ADR-0076: the food stop at a trip place shows its beginner lines to everyone, intermediate lines from reading position 35, advanced from 62; the place's food culture card is the culture touch of a lesson at that place) | §9 |
| `SCRIPT_COURSE` | `{passShare: 0.8}` (ADR-0077: a script-course group — e.g. one kana row — counts as practised at 80 % right first answers in its practice; the course writes no review evidence) | §26 |
| *Added for rewards without guilt (`ENGINE_PARAMS_VERSION` 18, ADR-0081, owner decision 16 Dec 2026)* | | |
| `MILESTONES_KNOWN` | `[10, 25, 50, 100, 250, 500, 1000, 2000, 4000]` (celebrated once per profile and pack when the honestly mastered count — productive + reading/listening, §8, never "needs refresh" — reaches one; read-only, no effect on scheduling, ratings or mastery) | §8; UI_SPEC §3.2, §3.11 |
| `MILESTONES_MET` | `[10, 50]` (gentler first steps: units met at all — learning, mastered or needs refresh — labelled "met", never "known") | UI_SPEC §3.2, §3.11 |
| `WEEKLY_GOAL_DAYS` | `{min: 2, max: 7, default: 4}` ("practise N days a week": local days with ≥ 1 finished study-language session in the local week from Monday, `DAY_START_HOUR`; resets quietly, past weeks never shown) | UI_SPEC §3.2, §3.16 |
| *Added for moment rewards (`ENGINE_PARAMS_VERSION` 19, ADR-0080)* | | |
| `REWARDS` | `{comboFirst: 3, comboEvery: 5, longTermStabilityDays: 21, praiseWords: 8, barEndowed: 0.08}`: presentation only — the combo is shown at 3 right answers in a row, then at 5, 10, 15 …; the finish screen counts an item as "now in long-term memory" when its FSRS stability crossed 21 days in the session; 8 praise words rotate; the lesson bar starts 8 % filled (endowed progress, visual only — the count and aria values stay honest); never read by ratings, FSRS or mastery | UI_SPEC §3.3, §8 |
| *Added for Revise (`ENGINE_PARAMS_VERSION` 23, ADR-0096)* | | |
| `REVISE` | `{items: 5, mistakes: 2, strongAt: 0.95}` (units per Revise round; at most this many open mistakes mixed in; a unit with recall chance ≥ `strongAt` and no open mistake is not drilled; never mastery-eligible) | §13a, UI_SPEC §3.19a |
| *Added for revising a level (`ENGINE_PARAMS_VERSION` 24, ADR-0108)* | | |
| `REVISE_LEVEL` | `{fresh: 2, spare: 5, spreadDays: 21}` (places of a level round kept for never-asked units while there are any; further candidates whose sentences come in the same request batch; a card seeded by Revise falls due 0–20 days, fixed by unit id, after the §26.2 seed, its probation moved alike) | §13a, §26.2 |
| *Added for the beginner on-ramp (`ENGINE_PARAMS_VERSION` 20, ADR-0088)* | | |
| `ONRAMP` | `{units: 30, maxDifficulty: 35, maxTokens: 8, charsPerToken: 2, scanUnits: 60, clauseMinTokens: 4, optionChars: 24}`: seed 0, no placement, fewer than 30 units met → new units easiest first, never above the top of the first level band (the second level's d0, else 35), units with a practice sentence of ≤ 8 tokens first; sentences shown cut to ≤ 8 tokens when the unit has one; pieces on every recall, one-word answers as whole-word pieces. `ENGINE_PARAMS_VERSION` 21 (ADR-0088 addendum, owner 18 Dec 2026): the pack's `firstUnits` lead; the echo line is the short opener scene, else the shortest short sentence the lesson showed, else the scene's first clause (a part between ; : or commas with ≥ 4 tokens); a listening item fits with a sentence of ≤ 8 tokens and options of ≤ 24 characters | §6.3b, §5 |
| *Added for cities that open after a fixed count (`ENGINE_PARAMS_VERSION` 22, ADR-0094)* | | |
| `CITY_OPEN_COUNT` | 30: the k-th city of a line that is not open from the start opens after 30 × k course words and patterns met since the start (units with evidence; the ticket reads "Tarragona · 12 of 30") | §22a |
| `CITY_RULE_FROM` | 22 Dec 2026 (UTC ms): evidence before this day, and the first placement, are the learner's *start* (what their level opened then stays open; nothing is counted twice) | §22a |

---

## 1. Scheduler wrapper (`scheduler/SchedulerService.ts`)

ts-fsrs (FSRS-6, MIT) is the only memory model. One FSRS state per card = (unit, facet). Verify the exact ts-fsrs function names against the installed version and pin the version in `package.json`.

```ts
class SchedulerService {
  private byRetention = new Map<number, FSRS>();
  constructor(private p: { maxIntervalDays: number; fuzz: boolean; shortTerm: boolean; weights?: number[] }) {}

  private fsrsFor(dr: number): FSRS {
    const key = Math.round(dr * 100) / 100;
    if (!this.byRetention.has(key))
      this.byRetention.set(key, fsrs(generatorParameters({
        request_retention: key, maximum_interval: this.p.maxIntervalDays,
        enable_fuzz: this.p.fuzz, enable_short_term: this.p.shortTerm, w: this.p.weights })));
    return this.byRetention.get(key)!;
  }

  retentionFor(pl: ProfileLang, facet: FacetCode, guard: BacklogLevel): number {
    let dr = RETENTION[pl.profile];
    if (guard === 'severe') dr -= BACKLOG_RETENTION_DROP;
    if (facet === 'C') dr += CULTURE_RETENTION_DELTA;
    return Math.max(RETENTION_FLOOR, round2(dr));
  }

  apply(card: CardRow, rating: Rating, now: Date, dr: number): { next: CardRow; before: CardSnapshot; after: CardSnapshot; r: number } {
    const f = this.fsrsFor(dr);
    const r = card.state === 0 ? 0 : f.get_retrievability(toFsrsCard(card), now, false);
    const { card: c } = f.next(toFsrsCard(card), now, rating);
    const next = { ...card, ...fromFsrsCard(c), lastReview: now.getTime(), updatedAt: now.getTime() };
    return { next, before: snap(card), after: snap(next), r };
  }

  retrievability(card: CardRow, now: Date): number   // 0 for New; never cached (time-dependent)
  previewGood(card: CardRow, now: Date, dr: number): CardRow  // used only by the forecast (§15)
}
```

Due queue (`DueQueue.build(lang, profileId, now)`): cards with `status === 'active'`, `due ≤ endOfLocalDay(now)`, `buriedUntilDay ≤ todayKey` (or unset), not parked; ordered by `priority` (§16). Learning/relearning steps (short-term) are due by exact time inside a session.

Determinism: ts-fsrs fuzz is seeded from card fields and review time, so `ReplayService` reproduces states. If a ts-fsrs upgrade changes fuzz, `schedulerVersion` changes and replay uses the version recorded per event (old events are not rescheduled).

Unit tests:
1. New card + Good at DR 0.90 gives `state` Learning/Review and `due > now`.
2. Same card at DR 0.80 has `due` ≥ due at DR 0.90 after a Review-state Good (lower retention → longer interval).
3. `retentionFor(maintain, 'C', 'ok')` = 0.80; `(grow, 'W', 'severe')` = 0.87.
4. `scheduledDays ≤ 365` for 50 consecutive Easy ratings.
5. Replay of a 500-event random log equals incremental application (property, TEST_PLAN §4.1).

---

## 2. Facets (`scheduler/FacetService.ts`)

### 2.1 Facet → skill
`R→reading, L→listening, S→spoken_production (spoken_interaction inside conversation), W→written_production, D→listening, V→spoken_interaction, A→listening, C→reading, P→spoken_interaction, H→written_production`.

### 2.2 Facet plans by unit kind

| Kind | Entry facets (`active` at introduction) | Unlock edges (source ≥ 7 d stability → targets) | Mastery facets |
|---|---|---|---|
| `lexeme` | R, or L when listening-first entry applies (below) | R → L (or L → R); R → W *if active*; W → S | R (+W if active); S → spoken track |
| `chunk` | R | R → L, W; W → S | R, W; S → spoken track |
| `grammar` | W, after the first-encounter sequence of §26.1 (guess-first pretest → 1-screen explanation → 2 notice items, none mastery-eligible) | W → L, S | W; S → spoken track |
| `grammar` with `recognitionOnly` | R | R → L | R |
| `script` (glyph/character readings, per pack `scriptAids`) | R | R → H *if the pack's handwriting capability is enabled* | R |
| `pron` | A | A → S | A (perception rule §8.3) |
| `variant` | D, R (D has a **text route** — read the written natural form, type the careful form — and an audio route; §20) | D → V; V → S — **production gate** §20 | D (+V if production allowed); S → spoken track |
| `culture` | C | — | C |
| `pragmatics` | P | — | P |
| `proverb` | R | R → W *if learner tapped "keep"* | R |
| `errorCloze` | W | — | W |
| `mined` / `captured` | R | R → L; R → W *if active* | R |

"Active" for lexemes = pack flag `active: true` (verbs, nouns with collocates, connectives; target ≈ 40 % of lexemes) OR learner flagged OR the lexeme appeared in the error bank.
`recognitionOnly` units (vulgar, dated slang, literary forms) never get S/W/V facets.
**Listening-first entry** (F-14): a lexeme enters through L instead of R when the pack declares `lexemeEntry: 'listen'` for the unit's class or the learner sets "Learn new words by ear first" for this pack (`profileLangs.lexemeEntry`); the unlock edge becomes L → R. Grammar entry stays W.
**Spoken track** (F-02a, **[ADR-0026]**): the S facet (and spoken V/P use) is scheduled like every facet, but its mastery is reported as a separate "speaking" track and is **not** part of unit mastery (§8.4). This keeps units masterable on devices without speech recognition (iPhone Home Screen web apps have no Web Speech API, REVIEW C-9).

### 2.3 Introduction and unlocking
```ts
introduceUnit(unit, profileId, now): CardRow[] {
  const plan = facetPlan(unit, profileFlags);
  return plan.allFacets.map(f => ({ profileId, unitId: unit.id, facet: f,
    status: plan.entry.includes(f) ? 'active' : 'locked', state: 0, due: now, introducedAt: plan.entry.includes(f) ? now : undefined, ... }));
}

onCardApplied(card: CardRow, now): CardRow[] {          // called after every FSRS apply
  if (card.stability < FACET_UNLOCK_STABILITY_DAYS) return [];
  const changed = [];
  for (const target of facetPlan(unit(card)).unlocks[card.facet] ?? []) {
    const t = getCard(card.unitId, target);
    if (t.status === 'locked' && unlockConditionsMet(unit(card), target, now)) {   // §20 gate for V/S of variants
      changed.push({ ...t, status: 'ready', unlockedAt: now });
    }
  }
  return changed;
}
```
`ready` cards are introduced by the session builder within the new-item budget at cost `UNLOCKED_FACET_NEW_COST` each (§15). Unlocking is a pure function of the event log, so replay reproduces it.

Unit tests:
1. Lexeme (active) with R stability 6.9 d → no unlock; 7.0 d → L and W become `ready`, S stays `locked`.
2. Variant with base unit not mastered → V stays `locked` even when D stability ≥ 7 d.
3. `recognitionOnly` grammar never creates W/S cards.
4. Introducing a lexeme creates exactly 1 active card (R) and 3 locked (L, W, S) when active, 1 locked (L) when not.
5. With `lexemeEntry: 'listen'` the active card is L and R is locked behind L.
6. A unit whose only unmastered facet is S counts as mastered (S appears on the spoken track only).

---

## 3. Evidence, grading and ratings (`scheduler/EvidenceService.ts`)

**[Decision ADR-0002]** Ratings are derived, never chosen with four buttons.

### 3.1 Inputs
`Grade = { kind, facet, taskFormat: 'choice'|'typedShort'|'typedSentence'|'spoken'|'pieces', spokenRoute?: 'stt'|'typedConfirm'|'selfCompare', reorderTask?, correct?, partial?, confidence?, rtMs?, hintsUsed, replays, overridden, mode, pickerContext, selfReport? }`.
Correctness comes from the pack's answer checker (`normalise` + accepted variants + inflection engine; one slipped letter counts as correct but weak, `TYPO`, ADR-0070), or the LLM grader for free production (PROMPTS §3, §5), or — for spoken recall — one of three routes **[ADR-0034]**:
- `stt`: only for items on the pack's **transcript-sensitive list** (`LanguagePack.speech.transcriptSensitive`, LANGUAGE_PACK_SPEC §3.4: items where a learner error would change the words in the transcript, e.g. a wrong verb or particle, not silent agreement or a homophone). Correct = exact normalised target present in the transcript. No browser confidence score is required or used. Speech-graded recalls are **not mastery-eligible** until the per-pack accuracy check (`STT_CHECK`, run by the owner in M5 with their own voice and provider; result stored locally per pack × provider) has passed.
- `typedConfirm`: the learner says the answer aloud, then types the key form; the typed part is auto-checked. Weight 1.0, eligible like a typed recall of the S facet.
- `selfCompare` (offline default): the learner types the answer (auto-checked) **and** records a spoken attempt, then plays it against the model clip and marks "matched" / "not yet". Weight `EVIDENCE_WEIGHT.selfCompare` (0.6); eligible for the **spoken track** only (§8.4), never as a pronunciation judgement.

Confidence: the answer screen has two submit buttons, **Check (sure)** and **Check (unsure)** (UI_SPEC §5.2). There is no default; the keyboard shortcut Enter = sure, Shift+Enter = unsure (suspended while the over-confidence rule of §3.4 is active).

### 3.2 Response-time class
```ts
rtClass(g: Grade, stats: RtStats, answerChars: number): 'fast'|'normal'|'slow'|'na' {
  if (g.mode !== 'screen' || g.rtMs == null) return 'na';
  const lf = 1 + RT_LENGTH_FACTOR_PER_CHAR * Math.max(0, answerChars - 6);
  const med = stats.n >= 30 ? stats.median : COLD_RT_MEDIAN_MS[g.taskFormat];
  const q25 = stats.n >= 30 ? stats.q25 : 0.6 * med;
  const q90 = stats.n >= 30 ? stats.q90 : 2.0 * med;
  if (g.rtMs >= Math.min(q90 * lf, ABS_SLOW_MS[g.taskFormat])) return 'slow';
  if (g.rtMs <= q25 * lf) return 'fast';
  return 'normal';
}
```
`RtStats` are computed over the last `RT_WINDOW` correct responses for (lang, facet, taskFormat), on log(RT).

### 3.3 Rating, weight and mastery eligibility
```ts
evaluate(g: Grade, rt: RtClass): { rating?: Rating; weight: number; masteryEligible: boolean } {
  switch (g.kind) {
    case 'exposure': return { weight: EVIDENCE_WEIGHT.exposure, masteryEligible: false };          // FSRS untouched [ADR-0007]
    case 'mock':     return { weight: EVIDENCE_WEIGHT.mock, masteryEligible: false };              // FSRS untouched [ADR-0005]
    case 'probe':    return { weight: 1.0, masteryEligible: false };                                // seeds via §6.4 only
    case 'pretest':  return { weight: EVIDENCE_WEIGHT.pretest, masteryEligible: false };            // FSRS untouched (§26.1)
    case 'challenge': return { weight: 1.0, masteryEligible: false };                               // seeds via §26.2 only
    case 'quiz':      return g.correct ? { rating: 2, weight: EVIDENCE_WEIGHT.quiz, masteryEligible: false }  // ADR-0061 grammar quiz:
                             : { rating: 1, weight: EVIDENCE_WEIGHT.quizMiss, masteryEligible: false };  // counts a little, never mastery
    case 'self_report':
      if (g.selfReport === 'again') return { rating: 1, weight: 1.0, masteryEligible: false };       // failure is trustworthy
      return { rating: 2, weight: EVIDENCE_WEIGHT.self_report, masteryEligible: false };             // 'knew' (screen buttons / recap only) → Hard
  }
  // review | audit | transfer
  if (!g.correct) return { rating: 1, weight: 1.0, masteryEligible: false,
                           misconception: g.confidence === 'sure' };                               // sure + wrong = misconception (§26.4)
  if (g.taskFormat === 'pieces') return { rating: 2, weight: EVIDENCE_WEIGHT.pieces, masteryEligible: false }; // ADR-0047
  const weak = g.confidence !== 'sure' || g.hintsUsed > 0 || g.overridden || g.partial != null;
  if (weak) return { rating: 2, weight: g.overridden ? EVIDENCE_WEIGHT.self_report : 1.0, masteryEligible: false };
  if (rt === 'slow') return { rating: 2, weight: EVIDENCE_WEIGHT.slowCorrect, masteryEligible: false };
  const rating = rt === 'fast' ? 4 : 3;
  if (g.taskFormat === 'spoken' && g.spokenRoute === 'selfCompare')
    return { rating: g.selfReport === 'again' ? 2 : 3, weight: EVIDENCE_WEIGHT.selfCompare,
             masteryEligible: g.facet === 'S' && g.selfReport !== 'again', track: 'spoken' };      // spoken track only
  const sttOk = g.spokenRoute !== 'stt' || sttCheckPassed(pack, provider);                        // F-12
  const eligible = RECALL_FORMATS.has(g.taskFormat) && isRecallFacet(g.facet) && g.pickerContext !== 'car'
                   && !g.reorderTask && sttOk;
  return { rating, weight: 1.0, masteryEligible: eligible };
}
```
- `RECALL_FORMATS = {typedShort, typedSentence, spoken}`; `choice` is never mastery-eligible except under the perception rule (§8.3). `isRecallFacet(f) = f !== 'A'` (facet A uses §8.3).
- Correct-but-unsure counts as weak (Hard) and never as a mastery recall (binding).
- "I was right" override: the learner may override an auto-check; the event gets `overridden: true`, rating Hard, weight 0.6, never eligible. It is not offered when the answer shares no letter or character with any accepted answer after normalisation (clearly unrelated input such as "zzz"; `session/overrideOffer.ts`, learner verification 3 Dec 2026).
- A `why?` probe (§19) may downgrade the rating before it is applied.
- `quiz` (ADR-0061): the Practice grammar quiz (choose the grammar, which nuance fits, sentence order ★, particle / small word, spot the mistake) — multiple choice with near-miss options outside sessions. A right answer is Hard at `EVIDENCE_WEIGHT.quiz` (0.5), a miss Again at `EVIDENCE_WEIGHT.quizMiss` (0.5), both on the unit's entry card (W, or R for recognition-only), regardless of RT; no sure/unsure, so never a misconception. FSRS moves like any rated event (it has no partial ratings; the weight acts on the level estimate of §6.1 with the `mc4` guess rate). Never mastery-eligible; §8.2 ignores quiz events (no recall, transfer, needs-refresh or revoke), although like any rating they count as the unit's latest rating for the 7-day gap.
- `reorderTask` = typed reordering tasks (curriculum `core.grammar.sentence_build`, LANGUAGE_PACK_SPEC §3.13a): they train word order and move FSRS, but all words are given, so they are never mastery recalls.
- Headset buttons can only produce `self_report: 'again'` (Again) or a skip (exposure); "knew" exists only on on-screen buttons and in the 10-second recap (§12) **[ADR-0007]**.

### 3.4 Over-confidence check (F-31)
"Enter = sure" makes *sure* the path of least resistance. The engine keeps a rolling calibration over the last `OVERCONFIDENCE.window` (100) answers given as *sure*: `sureWrongRate = wrong / n`. Progress shows it as "When you say *sure*, you are right 93 % of the time" (with n). If `sureWrongRate > 0.15`, the next `OVERCONFIDENCE.explicitAnswers` (50) answers need an explicit choice (Enter alone does nothing; keys 1 = sure, 2 = not sure; on touch both buttons stay as they are) and a one-line tip explains why. No penalty, no colour.

Unit tests (table-driven): (correct, sure, normal) → Good/eligible; (correct, unsure) → Hard/not eligible; (correct, sure, slow) → Hard/weight 0.7; (correct, sure, fast) → Easy; (wrong, unsure) → Again, no misconception; (wrong, sure) → Again + `misconception: true`; (choice format, correct, sure) → Good/not eligible; exposure, pretest → no rating; screen/recap 'knew' → Hard/0.6; headset next-track → exposure, no rating; override → Hard/0.6; spoken selfCompare matched → Good/0.6/eligible on the spoken track only; spoken `stt` before the accuracy check → Good/not eligible; typed reordering correct → Good/not eligible; car context → never eligible; RT cold start: typedShort 3000 ms → fast (≤ 5400), 20000 ms → normal, 30000 → slow; over-confidence rule triggers at 16 wrong of 100 sure answers.

---

## 4. Sibling burying (`scheduler/SiblingService.ts`)

```ts
siblings(card): CardKey[] =
  otherFacetsOf(card.unitId)                                   // same unit
  ∪ facetsOfUnitsIn(unit.variantGroupId)                       // register variants
  ∪ errorClozeUnitsFromSameOriginal(card.unitId)
  ∪ leakage(card)                                              // units whose answer surface appears in this card's shown context

afterReview(card, now):
  for s of siblings(card):
    if s.status === 'active' && s.due <= endOfLocalDay(now) && !reviewedToday(s):
      s.buriedUntilDay = nextDayKey(now)                        // FSRS state unchanged
```
Exceptions: (a) same-session relearning of the failed card itself is not burying; (b) cards overdue by more than `OVERDUE_GUARANTEE_DAYS` are buried at most once (next day they are exempt). Leakage burying applies to the rest of the session only.

Unit tests: R reviewed → W of same unit due today becomes buried until tomorrow; variant-group member buried; an overdue (4 d) sibling buried today is not buried again tomorrow; leakage: context of unit A contains answer of unit B → B not shown later in the same session.

---

## 5. Context rotation (`engine/ContextRotator.ts`)

Context tiers **[ADR-0026]** (F-02c, F-03):
- **Tracked units** (grammar, chunks, active lexemes): 6–10 own context sentences (`c_contexts`) with audio, tagged with register, situation, speaker, medium; 1 (pool ≥ 6) or 2 (pool ≥ 9) are `heldOut` **[ADR-0008]**. Pool ≥ `MIN_CONTEXTS.tracked` (6) is a pack-build blocker.
- **Receptive-only lexemes** (not active, mastery facet R/L only): 2–3 own text contexts + 1 audio clip, plus **borrowed contexts** = other units' contexts and reader sentences that contain the lemma (by `lemmaKey`, computed at pack build into `c_contexts.unitIds`). Own + borrowed must reach 6; the held-out sentence is always a borrowed one that has never been shown for this unit. Units that cannot reach 6 are built with `contextPoolShort: true` and shown as "learning" (never silently blocked).
- **User units** (`captured`, `mined`, `errorCloze`): start with 1 context. Extra contexts on demand, in this order: borrowed pack contexts containing the lemma, the pack's dictionary examples (commit-safe sources only, e.g. the Tatoeba CC0 subset), then — only if an LLM provider is enabled and the learner taps "More examples" — 2 AI-generated sentences (PROMPTS §5 schema reused, labelled "AI-drafted"). Until the pool reaches `MIN_CONTEXTS.user` (3, one of them held out) the unit is labelled "learning" and is not mastery-eligible.

```ts
pickContext(unit, facet, purpose: 'practice'|'transfer'|'audit', pl: ProfileLang, rng): Context | null {
  let pool = contexts(unit).filter(c => purpose === 'practice' ? !c.heldOut : c.heldOut);
  if (purpose !== 'practice' && pool.length === 0) return null;          // caller uses another transfer route
  const production = ['S','W','V','P'].includes(facet);
  pool = pool.filter(c => !(production && c.register === 'vulgar'));
  // slang setting: 'on' = slang contexts allowed everywhere; 'recognition' = slang contexts only in R/L/D;
  // 'off' = slang contexts never used for non-slang units (slang units themselves stay recognition-only)
  if (pl.slang !== 'on') pool = pool.filter(c => !(production && c.register === 'slang'));
  if (pl.slang === 'off' && unit.register !== 'slang') pool = pool.filter(c => c.register !== 'slang');
  if (production) {
    const okOwn = successesInRegister(unit, facet, unit.register);
    pool = pool.filter(c => okOwn < PRODUCTION_ADJACENT_AFTER
      ? c.register === unit.register
      : Math.abs(rank(c.register) - rank(unit.register)) <= 1);
  }
  const recent = lastShown(unit, ROTATION_RECENT_K);                     // any facet
  let cand = pool.filter(c => !recent.includes(c.id));
  if (cand.length === 0) cand = pool;                                     // relax recency
  if (cand.length === 0) return null;
  if (production && facetActive(unit,'V') && rng.next() < REGISTER_TRAP_PROB) {
    const trap = cand.find(c => c.situation === 'ambiguous'); if (trap) return trap;
  }
  const last = lastShownContext(unit);
  const score = (c) => 1 + (c.register !== last?.register && !production ? 0.5 : 0)
                         + (c.medium !== last?.medium ? 0.3 : 0) + (c.speakerId !== last?.speakerId ? 0.2 : 0)
                         - 0.2 * timesShown(unit, c.id);
  return argmaxWithRngTieBreak(cand, score, rng);
}
// heldOut for a borrowed context is per unit: heldOutFor(unit, c) = c is the borrowed context reserved for this unit at pack build.
// The cue shown with the context (support-language gloss, TL paraphrase, audio cue, situation image) is chosen by §26.6.
```
`rank`: formal 0, neutral 1, casual 2, slang 3, vulgar 4.
Prompts never contain a header naming the tested point (binding); the context sentence and the situation line are the only cue.

Unit tests: practice never returns held-out; transfer returns only held-out or null; production with 1 own-register success → only own register; with 2 → adjacent allowed; slang 'recognition' allows slang contexts only for R/L/D; slang 'off' never picks a slang context for a non-slang unit; recency: last 3 shown contexts excluded when alternatives exist; vulgar never in production; a receptive-only lexeme with 2 own + 4 borrowed contexts has a held-out borrowed context; a captured unit with 1 context is "learning" and not eligible, with 3 contexts it is eligible.

---

## 6. Learner model, frontier selection and probing (`engine/LearnerModel.ts`, `FrontierSelector.ts`, `ProbeService.ts`)

**[Decision ADR-0004, amended by ADR-0025]** Formula from W16 §6.2 with a frontier offset δ so that **θ is the learner's frontier**: an item whose effective difficulty equals θ is predicted at `FRONTIER_TARGET` (85 %) for typed or spoken formats. Before the amendment θ = d meant ≈ 50 %, so 85 % needed θ ≈ d + 13.5 and, with θ capped at 100, the top of the scale (the N1 range) was unreachable (REVIEW F-01).

### 6.1 Learner model
Cells: `skill:<s>` and `cluster:<c>|<s>` with `theta` (0–`THETA_MAX`), `se`, `n`. θ lives on the **effective-difficulty scale** of its skill (`d_eff = d + skill offset`); the position shown on the ruler is `θ − offset(skill)` on the shared 0–100 scale (§6.5).
```ts
const DELTA = FRONTIER_TAU * logit((FRONTIER_TARGET - GUESS.typed) / (1 - GUESS.typed - SLIP));   // 13.5 at defaults
predict(unit, facet, format): number {
  const s = skillOf(facet); const c = unit.clusterId;
  const theta = c ? cell(`cluster:${c}|${s}`)?.theta ?? cell(`skill:${s}`).theta : cell(`skill:${s}`).theta;
  const dEff = unit.difficulty + (unit.skillOffsets?.[facet] ?? SKILL_OFFSET[facet]);
  const g = GUESS[guessKey(format)];
  return g + (1 - g - SLIP) * sigmoid((theta - dEff + DELTA) / FRONTIER_TAU);
}
update(unit, facet, format, outcome: 0|1, weight: number) {
  for (const key of cellKeys(unit, facet)) {             // cluster cell (if any) then global skill cell recomputed
    const cl = cell(key); const p = predict(unit, facet, format);
    const k = cl.n < 10 ? THETA_K.early : Math.max(THETA_K.floor, THETA_K.late);
    cl.theta = clamp(cl.theta + k * weight * (outcome - p), 0, THETA_MAX(pack));
    cl.n += 1; cl.se = Math.max(2, 12 / Math.sqrt(1 + cl.n));
  }
  globalSkill(s).theta = weightedMeanByN(clusterCellsOf(s));   // if no cluster cells, update directly
}
```
**Band constants re-derived** (typed/spoken, g = 0.02, slip = 0.03, τ = 7, δ = 13.5). An item is in a band when its `d_eff` lies in this window around θ:

| Band | p range | `d_eff − θ` window | Meaning |
|---|---|---|---|
| target | 0.85 | 0 | θ is the frontier |
| `BAND` | [0.80, 0.90] | [−4.2, +2.9] | normal selection |
| `WIDE_BAND` | [0.70, 0.95] | [−13.4, +7.0] | fallback when the normal band has < n candidates |
| probe target | 0.50 | +13.4 | §6.4 information-maximising item |

For perception (`choice`, g = 0.25 or 0.5) the same θ gives p ≈ 0.88 / 0.91 at `d_eff = θ`; only perception tasks use these guess rates.
**Reachability (binding):** `THETA_MAX(pack)` is the manifest value `frontier.thetaMax` = **100 + the pack's largest skill offset** (ja 108, fr 112, es 108; LANGUAGE_PACK_SPEC §4, validator V21). The pack build fails if a non-recognition unit has `d + offset > thetaMax`, so every such unit has a reachable θ (θ = its d_eff ≤ `THETA_MAX`) at which it sits in `BAND`. On today's data the hardest units keep at least 3 points of headroom (largest d_eff: ja 105, fr ≤ 95, es 99), so the reachability property test below never touches the clamp. (The earlier engine-side formula `max(100, max d_eff) + 5` is withdrawn; there is one formula and the manifest owns it, N-1.)
```ts
K(unitId, skill, now): number = activeCard(unitId, facetFor(skill)) ? R(card, now) : knowledge(unitId, skill)?.K ?? 0;
```
Every event with a weight updates the model (exposure 0.15, pretest 0.3, self-report and self-compare 0.6, mock 0.3, slow-correct 0.7). Outcome for exposure = 1 (heard); this deliberately small push lets heavy listening move θ_L slowly without faking recall.

### 6.2 Prerequisite status
```ts
prereqStatus(unit, facet): 'ok'|'stretch'|'blocked' {
  let stretch = 0;
  for (const p of unit.prereqs) {
    const kr = K(p, 'reading'|'listening' per facet channel, now);
    const own = K(p, skillOf(facet), now);
    const need = isProduction(facet) ? (kr >= PREREQ_K_RECOG && own >= PREREQ_K_OWN) : kr >= PREREQ_K_RECOG;
    if (need) continue;
    if (kr >= STRETCH_LOW) { stretch++; continue; }
    return 'blocked';
  }
  return stretch === 0 ? 'ok' : stretch === 1 ? 'stretch' : 'blocked';
}
```
`blocked` is never shown as a lock: the UI lets the learner open any unit; opening a blocked unit inserts a 1-minute bridge card for the weakest prerequisite.

### 6.3 Frontier selection (new units)
```ts
selectNew(lang, n, cons: { facetsAllowed: FacetCode[]; formatsAllowed: Format[]; theme?: string; sessionUnits: UnitRef[] }, rng): UnitRef[] {
  const target = plateauStretch(lang) ? 0.80 : FRONTIER_TARGET;
  let F = notIntroduced(lang).filter(u => cons.facetsAllowed.includes(entryFacet(u)) && prereqStatus(u, entryFacet(u)) !== 'blocked');
  const scored = F.map(u => ({ u, p: predict(u, entryFacet(u), bestFormat(u, cons)), st: prereqStatus(u, entryFacet(u)) }));
  let C = scored.filter(x => inBand(x.p, BAND));
  if (C.length < n) C = scored.filter(x => inBand(x.p, WIDE_BAND));
  const w = (x) => Math.exp(-(((x.p - target) / 0.04) ** 2))
                 * (spiralReady(x.u) ? 1.3 : 1) * (1 + 0.5 * clusterGapRank(x.u)) * (x.u.theme === cons.theme ? 1.2 : 1);
  const picked = [];
  while (picked.length < n && C.length) {
    const x = weightedSample(C, w, rng); C = C.filter(y => y !== x);
    if (x.st === 'stretch' && stretchCount(picked) >= Math.floor(STRETCH_MAX_SHARE * n + 0.5)) continue;
    if (violatesDose(picked, x.u)) continue;          // variant ≤ 15 %, slang ≤ 2, culture ≤ 1 per session
    picked.push(x);
  }
  if (picked.length < n && !scored.some(x => inBand(x.p, WIDE_BAND))) {             // §6.3a nearest-content fallback (N-2)
    const above = scored.filter(x => hasContent(x.u) && dEff(x.u) > thetaOf(x.u))    // only units ABOVE θ; content below θ
                        .sort((a, b) => (dEff(a.u) - thetaOf(a.u)) - (dEff(b.u) - thetaOf(b.u)) || a.u.id.localeCompare(b.u.id));
    for (const x of above) {                                                         // smallest |d_eff − θ| first
      if (picked.length >= n) break;
      if (violatesDose(picked, x.u)) continue;
      picked.push({ ...x, st: 'stretch', reason: 'nearest-content' });               // exempt from STRETCH_MAX_SHARE, still ≤ n
    }
  }
  if (picked.length < n) picked.push(...consolidationBackfill(lang, n - picked.length));  // weakest prerequisites as reviews
  return orderForSession(picked, cons.sessionUnits);  // ≤ MAX_CLUSTER_RUN same cluster in a row; near-synonyms ≥ NEW_SYNONYM_MIN_GAP apart
}
```
**§6.3a Nearest-content fallback (REVIEW_FABLE_CONFIRMATION N-2).** When **no** un-introduced unit of the installed slices lies in `WIDE_BAND` (e.g. a self-rated N2 seeds written production at θ = 58 while `ja-seed` grammar starts at d_eff 69), `selectNew` does not fall back to reviews only: it takes the units with the **smallest d_eff − θ above θ** (cell θ as in `predict`; ties by id) that have content (`hasContent`: contexts and audio installed), up to the session's new-unit budget `n`, and marks them `stretch` with `reason: 'nearest-content'`. These units are exempt from `STRETCH_MAX_SHARE` (the cap exists to limit prerequisite gaps, not distance) but still obey `violatesDose`, `MAX_CLUSTER_RUN` and the new-item budget (§15), and they always run the full first-encounter sequence (§26.1). Units below the wide band are never introduced by this fallback; the placement probe (§6.4a) or the "I know this" challenge marks them known instead. In the owner's real data this yields d_eff 69 at θ 58, predicted p ≈ 0.58: hard but learnable.
**Early recalibration.** While a cell is in fallback mode, the entry-facet answers on nearest-content units keep their normal event kind but carry `nearest: true` (DATA_MODEL §4); the learner model updates them with the probe weight 1.0 and `THETA_K.early` while n < 10, so θ moves at probe speed rather than +0.3 per correct answer. In addition, after every `NEAREST_FALLBACK.jumpEvery` (3) such answers, if ≥ `jumpMinCorrect` (2) were correct **and** sure, the cell's θ is raised to `min(d_eff of the easiest correctly answered nearest unit, θ + jumpMax (8))` (logged `source: 'nearest-jump'`, replayable). Two or more misses in a block of 3 → no jump; the units stay in the session as normal stretch items. Fallback mode ends as soon as `WIDE_BAND` holds ≥ 1 candidate. Neither the flag nor the jump sets K or mastery for any unit (cross-skill separation holds).
**§6.3b Beginner on-ramp (ADR-0088, `session/OnRamp.ts`).** `onRampActive` = seed d0 = 0 (no self-rated level), no `probe` event, fewer than `ONRAMP.units` units met; never for a Library level round. Then new units skip the sampler above and come from `onRampPick`: not met, difficulty ≤ `onRampCeiling(levels)` (the second level's d0, else `ONRAMP.maxDifficulty`), register not slang/vulgar, every installed prerequisite met; sorted by "has a practice sentence of ≤ `ONRAMP.maxTokens` tokens" (first `ONRAMP.scanUnits` eligible units looked up; a W entry counts only sentences in the unit's own register), then difficulty, curriculum order, id; at most the new-item budget (§15). `sentenceTokens` counts the pack segmenter's word tokens, else words (spaced text), else letters ÷ `charsPerToken`. On the on-ramp `rotateContext` (§5) keeps sentences of ≤ `maxTokens` tokens when the pool has one (else the shortest), word pieces are offered on every recall and its guess-first card, and a one-word answer gets whole-word pieces (ADR-0047 grading unchanged: Hard, weight 0.5, never mastery-eligible). Deterministic (no `Rng`). Unit tests: activity, ceiling, token counts, order, prerequisites, n; property (`onRamp.prop.test.ts`): never above the ceiling, short units first while any is left, easiest first; the shown sentence is ≤ `maxTokens` whenever the unit has one. Real data (`apps/web/src/app/beginnerOnRamp.test.ts`): first three lessons of a "New to it" learner in ES, JA, FR.
*Addendum (ADR-0088 addendum, owner 18 Dec 2026, second walk-through).* (a) The pack manifest may declare `firstUnits` (greetings, courtesy, yes/no); `onRampPick` puts the eligible ones first in that order (prerequisites still apply). (b) Listening on the on-ramp (§9 ADR-0072): the opener question is always options; the lesson's listening item is options only, asked in the app language (no typed answer, no target-language question), and the easier kind wins — an item *fits* with a sentence of ≤ `maxTokens` tokens and options of ≤ `ONRAMP.optionChars` characters; fitting items first, then the shortest options, then the shortest sentence; every met unit's listening sentence is looked at. (c) Opener: the theme scene still leads; the theme ring prefers the visited place's themes — with no place given (the first lesson), the open trip places' themes — ordered by scene length (shortest first); without a theme scene the opener takes the shortest scene. (d) The echo line (§9 output) is the opener scene when it has ≤ `maxTokens` tokens, else the shortest sentence of ≤ `maxTokens` tokens the lesson showed before the echo, else the scene's first clause (`onRampLine`). The floor slots are unchanged (property test runs with and without the on-ramp). (e) Reading aids (§3.7 pack capability, ADR-0073 mode) go over recall and guess-first prompts and "Find it" words too — never over the recall target.
`spiralReady(u)` = `u.spiralOf` mastered (or K ≥ 0.6) for more than 3 days. A deeper spiral pass is preceded by the 2-minute **clean run** (§26.3) and starts with a 1-item bridge retrieval of the earlier pass in the new context. New units of a pack with `role: 'trial'` are never selected unless the learner opened that pack explicitly (§10).

### 6.4 Probing (cold start, placement and spot checks)
```ts
ProbeService.runCell(cellKey, budgetItems = 4):
  thread = spiralThread(cluster) sorted by difficulty
  pick item with predict() closest to 0.5 (information-maximising); production formats by default
  after each response: correctRun ≥ 2 → step up the thread; any error → step down; stop at budgetItems or when bracketed
  on success at item i: for a in ancestors(i): setKnowledge(a, skill, K = dist(a,i) <= 3 ? 0.85 : 0.75, inferred, source 'probe')
                        and seed the probed facet card of i: state Review, stability 10 d, difficulty 5, seededBy 'probe'
  on failure at item i: for d in descendants(i): K(d) = min(K(d), 0.3)
  LearnerModel.update(..., weight 1.0) for every probe answer
Spot checks: SPOT_CHECK_SHARE of frontier slots go to the inferred ancestor with the lowest predicted p.
  2 failures → K = 0, source 'probe', reopen its subtree (descendants' K ≤ 0.3), queue a 3–5 minute remedial block next session.
Learner buttons: "I know this" → a one-item challenge (§26.2): correct and sure → K = 0.85, confidence 'low', card seeded on probation; "Show me easier" → θ_skill −= 5 (logged 'manual').
Placement at onboarding: user picks 10 / 20 / 40 minutes; cells ordered by `TransferProfile.probeOrder` (pack `placementOrder` re-weighted by §23: cells with boosted priors are probed first and with harder starting items, so wrong transfer assumptions are found early); optional yes/no vocabulary check with pseudo-words (§26.7) updates only priors (weight 0.5, false-alarm correction).
Starting θ per skill = `THETA_SEED` from the self-rated level (§6.5) + skill offset + `TransferProfile.thetaBoost[skill]` (§23.3). Probing overwrites it.
Re-probe: a 10-minute mini-probe is offered every 4–6 weeks (never forced).
"Test me out of this" (jump-ahead challenge): §26.2.
```
Cross-skill separation: success in reading never sets K for listening, speaking or writing.

### 6.4a Minimal placement probe (M2a)
The full placement above (10/20/40 min, transfer-ordered cells, ancestor inference, spot checks) is built in M4. **M2a ships a minimal probe** so a learner whose self-rating is off is not stuck until M4 (N-2):
- Offered once at the end of onboarding ("Check my level, about 5 minutes") and any time from Settings → Languages; skippable; never forced.
- Per study pack, for the skills in `MINI_PLACEMENT.skills` (written production, reading) and only on the **global skill cell**: `ProbeService.runCell(skill, budgetItems = MINI_PLACEMENT.itemsPerSkill)` over the units of the installed slices that have content, ordered by d_eff; first item = the unit whose predicted p is closest to 0.5 at the seed θ; production formats for written production, typed meaning recall for reading; after 2 correct-and-sure answers step up to the next unit at least 4 points harder (d_eff), after an error step down to the next unit at least 4 points easier; stop at the budget or when bracketed (a correct-and-sure unit and a failed unit ≤ 8 points apart).
- Every answer updates θ with weight 1.0 (`LearnerModel.update`). On a bracket, θ is set to the d_eff of the hardest unit answered correctly and sure. If the learner answers the easiest installed unit wrong, θ stays at the seed and §6.3a applies.
- *Amended by ADR-0037 (accepted): items are chosen by bisection between the hardest correct-and-sure unit and the easiest miss above it (miss = not correct-and-sure, confirmed once), and when nothing is correct-and-sure after ≥ 2 misses θ := min(θ, easiest miss − 4) instead of staying at the seed. The step rule above reached ≈ 37 % on the simulation target.*
- Not in the minimal probe: ancestor inference, card seeding, spot checks, cluster cells, transfer probe order, listening and speaking cells. Probe answers never change FSRS fields or mastery (TEST_PLAN §4.1 item 2).

### 6.5 Starting position and ruler display (F-01, F-23)
- **Self-rated level → seed.** Onboarding offers the pack's framework labels (e.g. JLPT N5–N1, CEFR A1–C1) plus "beginner" and "not sure". The seed `d0` is the midpoint, on the shared continuity bands (`shared/milestones.json`: A1 0–24, A2 25–44, B1 45–62, B2 63–80, C1 81–97), of the **official CEFR range** of that label from the pack's `ExamMapping.levels[].cefrApprox` (LANGUAGE_PACK_SPEC §3.18). For JLPT the official Japan Foundation table (score reports since Dec 2025) gives N1 ≈ B2–C1, N2 ≈ B1–B2, N3 ≈ A2–B1, N4 ≈ A2, N5 ≈ A1, so `d0` = N1 80, **N2 62**, **N3 44**, N4 35, N5 12. A CEFR self-rating X gives the midpoint of X's band (e.g. B1 → 53). "Beginner" = 0; "not sure" = 0 with placement recommended. A self-reported N2 never seeds θ = 80.
- **Per skill.** `θ_s = d0 + offset(s) + thetaBoost[s]`. Frameworks that test reception only (`ExamMapping.receptionOnly: true`, e.g. JLPT) lower the spoken and written seeds by `RECEPTION_ONLY_PRODUCTIVE_DISCOUNT` (10).
- **Ruler.** The Progress ruler shows `θ_s − offset(s)` on the 0–100 scale with milestone ticks. Ticks carry the official range, never a single optimistic label: "≈ N2 (B1–B2)", "≈ N3 (A2–B1)". A learner shown at 80 is being served new items near d_eff = θ, i.e. at the N2 checkpoint itself.
- All θ thresholds elsewhere in this file (e.g. §20 "θ_listening < 20") refer to this displayed position.

Unit tests: predict() at θ = d_eff (typed) → 0.85 ± 0.005; predict() at θ = d_eff − 13.4 → ≈ 0.50; band windows match the table above (±0.2); θ update moves toward outcome and shrinks k after 10 responses; θ never exceeds `THETA_MAX`; prereq 'stretch' with exactly one prereq in [0.40, 0.60); selectNew returns only items with p in band when enough exist; stretch share ≤ 10 %; no 4 consecutive same-cluster items; two new near-synonyms are ≥ 3 apart; probe success raises ancestors to 0.85/0.75 and seeds stability 10; two spot-check failures reopen the subtree; seed for self-rated JLPT N2 = 62 (reading), 62 + offset − 10 for written production; ruler label for N2 tick = "≈ N2 (B1–B2)"; **nearest-content fallback (§6.3a)**: with θ = 58 and only units at d_eff ≥ 69 not yet introduced, selectNew returns min(n, available) units marked `stretch`/`nearest-content`, smallest d_eff first, none below θ, none beyond the new-item budget, and none when the wide band holds a candidate; 3 nearest answers with 2 correct and sure raise θ by at most 8 and to no more than the easiest correctly answered d_eff; 2 misses → no jump; **minimal placement (§6.4a)**: a simulated learner with true θ* = 75 on written production ends within 4 points of 75 after ≤ 6 items over the `ja-seed` units in ≥ 90 % of 200 seeded runs; probe answers never change cards; **owner profile (binding, real data)**: onboarding with self-rated JLPT N2 and CEFR FR B1, study packs ja + fr, slices `ja-seed` and `fr-seed` installed → the first 5-minute and 15-minute plans for each language contain ≥ 1 new grammar unit (JA via §6.3a at θ_written = 58; FR inside `WIDE_BAND` at θ_written = 57) and complete floor reports.
Property test (TEST_PLAN §4.5): **every non-recognition unit of every fixture pack and of the real curriculum data is selectable** — for each unit u there is a θ ∈ [0, THETA_MAX] with `predict(u, entryFacet(u), bestFormat(u)) ∈ BAND`, and that θ is reachable: a simulated learner whose true frontier θ* = d_eff(u) (answers drawn from `predict` evaluated at θ*) moves the estimate from θ = 0 to within 3 points of θ* within 400 events, without hitting the clamp.

---

## 7. Known-word coverage (`engine/CoverageEstimator.ts`)

```ts
isKnown(lemmaKey, channel: 'read'|'listen', now): boolean {
  if (pack.alwaysKnown(lemmaKey)) return true;                      // punctuation, numbers, names, closed-class words per pack list
  const unit = unitByLemma(lemmaKey); if (!unit) return false;
  const facet = channel === 'read' ? 'R' : 'L';
  const card = activeCard(unit.id, facet);
  if (card) return R(card, now) >= COVERAGE_KNOWN_R;
  const k = knowledge(unit.id, channel === 'read' ? 'reading' : 'listening');
  if (k && k.K >= COVERAGE_KNOWN_R) return true;
  if (!k && levelPrior(unit)) return true;                          // v4: no evidence yet and unit.difficulty < d0(self-rated level) − COVERAGE_LEVEL_PRIOR.marginD
  if (TransferEngine.meaningKnownViaTransfer(unit.id, channel)) return true;   // §23: e.g. shared-script meaning (hanzi→kanji) for reading, strong cognates
  return false;
}
coverage(text, channel, now): { lexical: number; grammar: number; newPer100: number; band } {
  const total = sum(text.lemmaCounts); if (total === 0) return { lexical: 1, grammar: 1, newPer100: 0, band: 'comfort' };
  const known = sum over (lemma, count) of count * (isKnown(lemma, channel, now) ? 1 : 0);
  const lexical = known / total;
  const g = text.grammarIds ?? []; const grammar = g.length ? mean(g.map(id => K(id, skillFor(channel), now) >= 0.6 ? 1 : 0)) : 1;
  const eff = Math.min(lexical, grammar + 0.05);
  return { lexical, grammar, newPer100: 100 * (1 - lexical), band: eff >= 0.98 ? 'comfort' : eff >= 0.95 ? 'standard' : eff >= 0.90 ? 'intensive' : 'challenging' };
}
```
Use: input blocks pick `standard`; fluency blocks and car/gym episodes pick `comfort`; desk intensive reading may pick `intensive`; `challenging` appears only when the learner chooses it. Results are cached per (text, channel, dayKey).

Level prior (ENGINE_PARAMS_VERSION 4, learner verification): a learner who rated themselves at a level has, before any evidence, a prior for units below that level, so beginner texts are not shown as "challenging" to an upper-level learner. Any card or K cell overrides it; the lowest level gives no prior; no self-rated level → no prior. A graded text whose level label lies entirely below the self-rated level also counts the lemmas the pack has no unit for as known (they were graded for that level). Placement writes K cells, which then decide.

Unit tests: empty text → 1; 100 tokens with 95 known → 0.95 standard; the level prior counts only without evidence; an unknown lemma with K_inferred 0.92 counts; listening ignores reading-only transfer (`TransferEngine.meaningKnownViaTransfer(_, 'listen')` is false for shared-script meaning); grammar coverage caps the band.

---

## 8. Honest mastery (`engine/MasteryService.ts`)

### 8.1 Rules (binding)
1. **No tiles, no word banks.** Production tasks are typed or spoken. Exception (ADR-0047): the `pieces` easier step — screen only, offered for a new item's first typed attempt, the re-ask after a miss and reviews with stability < `PIECES_MAX_STABILITY_DAYS`, profile setting "Offer word pieces"; never for a single word that the pack does not split (tokeniser, hyphen or apostrophe), whatever its length — it stays typed, no letter chunks (ADR-0047 addenda 2 and 3); distractors are whole words or tokens of other answers; a correct build is Hard at `EVIDENCE_WEIGHT.pieces` and never a mastery recall or transfer.
2. **MC only for perception** (facet A and audio-discrimination formats), always with ≥ 1 near-miss distractor (differs by one feature: pitch pattern, vowel length, nasal quality, voicing, homophone kanji). Other MC exists only in Mock-Exam mode **[ADR-0005]** and in the Practice grammar quiz (ADR-0061: near-miss options only; Hard / Again at weight 0.5; never mastery-eligible; never a recall, transfer or lapse for mastery).
3. **Context rotation** over the unit's context pool including register (§5; tiers: 6–10 own contexts for tracked units, own + borrowed for receptive-only lexemes, ≥ 3 for user units).
4. **Mixed clusters, no revealing headers** (§6.3, §9).
5. **Sure/unsure**: correct-but-unsure is weak (§3); sure-and-wrong is a misconception (§26.4).
6. **Mastery of a facet** = 2 eligible recalls + 1 transfer, defined below. This is the only definition; the "≥ 75 %" figure used on the grammar map is a colour threshold for K, not mastery (F-19, UI_SPEC §3.11). An eligible recall must occur inside a **mixed block** (a block containing items from ≥ 2 clusters, no revealing header); events from single-cluster blocks (contrast lab, remedial block, wave-2 dialogue drill) are never mastery-eligible. This implements the curriculum schema's "mixed-cluster success" requirement.
6b. **Recognition alone never masters** (curriculum schema). MC/perception events are never recalls. Units whose mastery facets are receptive only (non-active lexemes, recognition-only items) master through typed **meaning recall** (R/L facets), which is retrieval, and are shown as "mastered for reading/listening", counted separately from productive mastery.
7. **Weekly audits** (§17). **RT-weighted evidence** (§3). **"Why?" probes** (§19).

### 8.2 Recall facets
```ts
onEvent(e: ReviewEvent) {
  const m = mastery(e.unitId, e.facet);
  if (e.kind === 'quiz') return;                                                      // ADR-0061: quiz answers never touch mastery
  if (e.kind === 'audit' && e.correct === false) return revoke(m, e);                // failed audit revokes
  if (e.rating === 1 && m.masteredAt) {                                               // lapse on a mastered facet
    if (m.needsRefreshSince != null) {                                                // already "needs refresh"
      if (localDay(e.ts) !== localDay(m.needsRefreshSince)) return revoke(m, e);      // second lapse on a LATER day revokes
      return;                                                                         // same-day miss (e.g. the §9.4 re-ask
    }                                                                                 // 3–5 items later): stays "needs refresh"
    const relapse = m.refreshedAt != null && daysBetween(m.refreshedAt, e.ts) < MASTERY_RELAPSE_WINDOW_DAYS
                 && localDay(e.ts) !== localDay(m.refreshedAt);
    if (relapse) return revoke(m, e);                                                 // lapse within 30 d of a refresh, later day
    m.needsRefreshSince = e.ts; return;                                               // first lapse → "needs refresh"
  }
  if (m.needsRefreshSince != null && e.masteryEligible && e.ts > m.needsRefreshSince
      && localDay(e.ts) !== localDay(m.needsRefreshSince)) {                          // one eligible recall on a later day
    m.needsRefreshSince = undefined; m.refreshedAt = e.ts; return;                    // restored, recalls kept
  }
  if (e.masteryEligible && (e.kind === 'review' || e.kind === 'audit')) {
    const prevReview = previousRatedEventTs(e.unitId, e.facet, before: e.ts);
    const gapOk = prevReview != null && daysBetween(prevReview, e.ts) >= MASTERY_MIN_GAP_DAYS;
    const last = m.recalls.at(-1);
    const spacedFromLast = !last || daysBetween(last.ts, e.ts) >= MASTERY_MIN_GAP_DAYS;
    const newContext = !m.recalls.some(r => r.contextId === e.contextId);
    if (gapOk && spacedFromLast && newContext) m.recalls.push({ eventId: e.id, ts: e.ts, contextId: e.contextId });
  }
  if (isTransfer(e)) m.transferEventId ??= e.id;
  if (m.recalls.length >= MASTERY_RECALLS && m.transferEventId && !m.masteredAt) m.masteredAt = e.ts;
}
isTransfer(e) = e.correct && !e.hintsUsed && !e.overridden &&
  ( (e.kind === 'transfer' || e.kind === 'review' || e.kind === 'audit') && e.heldOut === true
        && e.confidence === 'sure'                                                       // held-out context: sure required
  || e.kind === 'transfer' && ['conversation','writing','sentence'].includes(e.transferSource) );  // LLM-verified novel use:
                                                                                          // no sure/unsure exists there (F-02b)
revoke(m, e) { m.revokedAt = e.ts; m.masteredAt = undefined; m.needsRefreshSince = undefined; m.refreshedAt = undefined;
               m.recalls = []; m.transferEventId = undefined; m.usedHeldOutIds.push(...heldOutIdsOf(m)); }
```
- For receptive facets (R, L, D, C) transfer = correct comprehension of a held-out context. For productive facets (W, S, V, P) transfer = correct production for a held-out prompt, or LLM-verified correct use in the learner's own writing/conversation/sentence (PROMPTS §5).
- A transfer event may occur at any time (before or after the recalls).
- **Needs refresh** **[ADR-0026]** (F-02d): with retention targets of 0.85–0.90 a lapse on a mastered item is expected now and then, so the first lapse does not wipe mastery. The facet shows "needs refresh" (not counted in the mastered total, shown beside it); one eligible recall on a later local day restores it. A failed audit, a lapse while "needs refresh" **on a later local day than the first lapse**, or a lapse within `MASTERY_RELAPSE_WINDOW_DAYS` (30) after a refresh (on a later local day than the refresh) revokes mastery. A miss on the same local day, typically the same-session re-ask of §9.4, never counts as the second lapse (N-4); FSRS still records it as a normal rating.
- After revocation, mastery must be re-earned from scratch; the transfer must use a held-out context not used for an earlier transfer of this facet (`usedHeldOutIds`), a borrowed context, or an LLM-verified novel use.

### 8.3 Perception facet (A)
`masteredA` when there are 2 identification sessions ≥ 7 days apart, each with ≥ 10 trials on the unit's contrast, accuracy ≥ 0.90, at least 2 talkers; transfer = ≥ 0.80 accuracy on a held-out word set or a talker not used in practice.

### 8.4 Unit mastery and display
Unit mastered ⇔ every mastery facet in the table of §2.2 is mastered; the **S facet is not part of unit mastery** (spoken track). UI states: `new` → `learning` → `known (unverified)` (inferred by probing or R ≥ 0.9 without mastery evidence) → `mastered` → (first lapse) `needs refresh` → (eligible recall on a later day) `mastered`, or (failed audit / second lapse on a later day) `learning`. Counters on Progress use only `mastered`; "needs refresh" is shown beside them.
**Spoken track** (Progress: "speaking"): S-facet mastery uses the same rules (2 eligible recalls ≥ 7 d apart, different contexts, mixed blocks, 1 transfer). Eligible S recalls come from `typedConfirm`, from `selfCompare` (weight 0.6, labelled "self-checked"), or from `stt` once the pack's STT accuracy check has passed ("verified"). The spoken total shows both labels.
**User units** below `MIN_CONTEXTS.user` and pack units with `contextPoolShort` are shown as "learning" with the reason ("needs more example sentences").

Unit tests: two eligible recalls 3 days apart → no mastery; 7 d apart, same context → second not counted; different contexts + transfer → mastered; unsure recall → not counted; first lapse after mastery → "needs refresh", recalls kept; eligible recall on a later day → mastered again; failed same-session re-ask 4 items after the first lapse → still "needs refresh", recalls kept; a second miss later the same local day → still "needs refresh"; second lapse on a later day while "needs refresh" → revoked and recalls cleared; lapse 10 days after a refresh → revoked; lapse 40 days after a refresh → "needs refresh"; failed audit → revoked; transfer via non-held-out review → not transfer; LLM-verified writing use without a confidence field → transfer; perception: 2 sessions 6 days apart → not mastered; a grammar unit with W mastered and S unmastered → unit mastered, spoken track not.

---

## 9. Session builder with immersion-floor enforcement (`session/SessionBuilder.ts`, `ImmersionFloor.ts`)

### 9.1 Floor slots (binding: every session plan of every length and context **offers** all five; the `FloorReport` records how each was delivered)
| Slot | Satisfied by |
|---|---|
| `VOICE_FIRST` | The first content the learner perceives is target-language audio (pre-generated clip), played before any support-language text or audio. UI chrome (buttons) may be in the UI language. **Text-first fallback**: when the learner has switched sound off for this session ("Sound off" toggle on Home or in the session) or chose `transit-screen` without headphones, the first content is the TL scene line as text with audio on tap; the report records `voiceFirst: 'text-fallback'`. Opener length: `OPENER_SEC` (first session of the local day: **one** scene, the one closest to 10–20 s — the theme scene when there is one; ≤ 5 s afterwards; ADR-0068). |
| `WORLD_SCENE` | A world scene: one TL scene line (pack `world.scenes[]`) with its illustration slot on screen, or narrated in audio. |
| `NATURAL_SPEED_MOMENT` | **One measurable definition [ADR-0030]**: continuous TL input at natural speed — audio played at 1.0× from a full-sentence (or longer) recording or render, no slow variant, no inserted pauses, total ≥ `NATURAL_MOMENT_MIN.audio` (8 s in a 2-min session, 15 s in 5 min, 45 s in ≥ 10 min); or, in text-first fallback, TL text without glosses shown of ≥ `NATURAL_MOMENT_MIN.text` tokens (25 / 50 / 150) — with lexical coverage for this learner ≥ 0.95 (§7: `comfort` or `standard` band). Sources: natural-layer variants, PD passages, poem lines, story lines, human CC0 recordings, LibriVox passages the learner cached. The report records `naturalSource: 'tts' \| 'human' \| 'pd-recording' \| 'text'`. Logged Watch Library minutes are shown beside the slot on Progress; they never satisfy it. (Replaces the earlier name "native moment" and the curriculum manifest's "above the comfort zone" wording.) |
| `CULTURE_TOUCH` | A culture capsule (≤ 60 s), calendar strip item, proverb, pragmatics scene, or a culture-facet review. |
| `OUTPUT` | At least one learner TL production. The report records `output: 'verified'` (a graded typed/spoken production event) or `output: 'prompted'` (a say-aloud or silent-rehearsal gap in audio contexts, logged as exposure). Screen sessions must reach `verified`. |

Each block declares `satisfies: FloorSlot[]`.
**Before M3/M4 (seed slices, N-3).** From M2a the floor is filled from the pack's **floor starter set** (ROADMAP M1, LANGUAGE_PACK_SPEC §9.1): scene openers for `VOICE_FIRST` + `WORLD_SCENE`, natural-speed lines and passages for `NATURAL_SPEED_MOMENT`, culture lines for `CULTURE_TOUCH`; `OUTPUT` comes from the seed units' own production items. Until the coverage estimator (§7) is built in M4, the coverage condition of `NATURAL_SPEED_MOMENT` is met by a **build-time label**: each starter passage carries `coverageAt: d` (the lowest learner position at which its vocabulary is covered ≥ 0.95, computed against the lexicon slice and the seed lexemes) and is eligible when the learner's displayed reading position ≥ `coverageAt`. From M4 the live §7 check replaces the label.

### 9.2 Context gate (`session/ContextGate.ts`)
| Context | Mode | Allowed formats | New units | Required responses | Notes |
|---|---|---|---|---|---|
| `transit-audio` (**default for transit**) | audio | episode (graded or auto), silent rehearsal gaps, listening | only via episode "first listen" (exposure) | no | earphones; screen optional and glance-only; headset grading = "again" only; on-screen one-thumb buttons (§12) |
| `transit-screen` | screen | typed, choice (perception), reading, listening with headphones | yes | yes | no speaking aloud; text-first fallback without headphones |
| `walk` | audio | episode (graded or auto), spoken drills, shadowing | only via episode "first listen" (exposure) | no | headset grading = "again" only |
| `gym` | audio | auto-advance episode, shadowing | no | no | no precise taps |
| `home` | screen or audio | spoken drills, narration, listening, light screen tasks | yes | optional | |
| `desk` | screen | everything (writing, AI, reading, deep session) | yes | yes | wake lock in long sessions |
| `car` (secondary) | audio, `grading: 'auto'` (the commute player's auto mode; no separate drive mode **[ADR-0027]**) | auto-advance passive episode only | no | **never** | items with stability ≥ `CAR_MIN_STABILITY_DAYS`, comfort-band content, low load, start before driving; never mastery-eligible |

### 9.3 Recipes by time budget (single language block unless the allocator splits)
Screen sessions use `SESSION_MINUTES` 2/5/15/30/60; audio contexts (`transit-audio`, `walk`, `gym`, `car`, `home` with audio) use `EPISODE_MINUTES` 10/15/20/30/45 and always produce an episode (§12) **[ADR-0003]**.
| Minutes | Recipe (in order) |
|---|---|
| 2 (screen) | VoiceOpener (`OPENER_SEC`: ≤ 5 s unless first session of the day; `VOICE_FIRST`, `WORLD_SCENE`) → due-run of **4–8 items** incl. ≥ 1 production (`OUTPUT`); **time-fit governs**: items are added by `EST_SEC` until the plan is within ±10 % of 120 s, so an all-production queue gets 4–5 items and a recognition queue up to 8 → NaturalFlip ≥ 8 s (`NATURAL_SPEED_MOMENT`) → CultureLine 5–10 s (`CULTURE_TOUCH`). No new units (one new unit when nothing is due, ADR-0036). |
| 5 (screen) | VoiceOpener → warm-up 2–3 easy due items → core retrieval 12–20 (mixed formats, ≤ 2 new) → micro-input ≥ 15 s audio / 50 tokens (`NATURAL_SPEED_MOMENT`) → culture touch → cool-down (failed items once more). Time-fit governs item counts. |
| 15 (screen) | VoiceOpener → 5 min due (lang X) → 8 min input or output (X or Y by allocator) → culture touch → 2 min cool-down. |
| 30 (screen) | Two blocks (growth language ~20 min, other ~10 min) or one 30-min deep block (deadline ramp) = §11 template shortened (no fluency block, input 10 min). |
| 60 (screen) | §11 deep template (45 min) + a second input block or a 15-min second-language block (allocator). |
| 10/15/20/30/45 (audio) | One episode of that length (§12); 45 is the longest audio budget. |

### 9.4 Build
```ts
build(alloc: Allocation, ctx: PickerContext, now, rng): SessionPlan {
  const gate = ContextGate.for(ctx);
  const blocks: Block[] = [];
  for (const lb of alloc.blocks) {
    const reviews = DueQueue.build(lb.lang, now).filter(c => gate.allows(c)).slice(0, capacity(lb.reviewMinutes));
    const newUnits = gate.newAllowed ? FrontierSelector.selectNew(lb.lang, NewItemBudget.remainingToday(lb.lang), gate.cons, rng) : [];
    const readyFacets = gate.newAllowed ? readyCards(lb.lang).slice(0, budgetFor(readyFacets)) : [];
    const audits = AuditService.forSession(lb.lang, gate, AUDIT_PER_SESSION);
    blocks.push(...recipe(lb, mix(reviews, newUnits, readyFacets, audits, rng)), ...contentBlocks(lb, gate));   // input/output/fluency via CoverageEstimator
  }
  return ImmersionFloor.enforce({ blocks, ctx, minutes: alloc.minutes, explanation: alloc.explanation }, rng);
}
mix(...): Item[]   // reviews and new interleaved; first new item after ≥ 2 reviews; ≤ MAX_CLUSTER_RUN same cluster;
                   // failed items re-asked after 3–5 other items; no header naming a grammar point.
                   // at most REASK_MAX_PER_SESSION (1) re-ask per item and session; one that cannot come ≥ 3 items later
                   // before the natural/culture close is dropped (never back to back); the re-ask offers "I don't know" (= Again).
```

### 9.5 Enforcement
```ts
enforce(plan, rng): SessionPlan {
  if (!firstBlockIsVoiceFirst(plan)) plan.blocks.unshift(VoiceOpener(plan.lang, {             // VOICE_FIRST + WORLD_SCENE
      seconds: isFirstSessionOfDay(plan) ? [10, 20] : [0, 5], textFirst: plan.ctx.soundOff })); // text-first fallback when sound is off
  for (const slot of FLOOR_SLOTS) {
    if (satisfied(plan, slot)) continue;
    const filler = cheapestFiller(slot, plan.ctx, plan.lang, rng);                           // durations: scene 10 s, natural-speed 20–40 s,
    if (!shrinkLargestFlexibleBlock(plan, filler.seconds)) {                                  //   culture 10–60 s, output 20–60 s
      const combo = multiSlotFiller(missingSlots(plan), plan.ctx);                            // e.g. "hear natural variant, say it aloud"
      replaceSmallestOptionalBlock(plan, combo);
    } else insertBeforeCoolDown(plan, filler);
  }
  if (plan.minutes >= 5 && sameUnit(naturalSource(plan), cultureSource(plan))) swapCultureFiller(plan);
  if (!FLOOR_SLOTS.every(s => satisfied(plan, s))) throw new FloorViolation(plan);            // a bug: property test must never hit this
  plan.floor = floorReport(plan);   // { slot → blockId, voiceFirst: 'audio'|'text-fallback', naturalSource, output: 'verified'|'prompted' }
  return plan;
}
// After the session the runner completes the report: output stays 'prompted' unless a graded production event occurred.
```
Fillers come from the pack: `world.scenes`, `natural` layers of known units, PD lines, capsules, proverbs, calendar events (current week first), output prompts. If the pack lacks a filler type, the pack is incomplete (LANGUAGE_PACK_SPEC §4 fails CI).

### 9.5a Optional "Say it" moment and resumed lessons (ADR-0055 addendum, ADR-0048 addendum 2)
- **Say it** (`session/SayIt.ts`, `sayItOffer`): at most once per screen session the learner is offered to say aloud a line they have just heard — the first natural-speed line that fits `SAY_IT` and has a model clip the device can play, else the opening scene line. Only in `home` and `desk` (§9.2: no speaking aloud on transit), only with sound on, only when the device has a way to speak (ADR-0055 route other than `none`). It is an offer on an existing screen, **not a plan item and not a floor slot**: it takes no planned time, the `FloorReport` is unchanged and the screen `OUTPUT` slot stays a checked, typed production (`verified`, §9.1). It writes **no evidence**: no `ReviewEvent`, no FSRS change, no mastery or spoken-track credit (the spoken track is fed only by S-facet recalls through the routes of §3.1). Recognition, where switched on, only shows what was heard (ADR-0034).
- **Resumed lesson** (`ScreenPlanInput.resumed`): a plan that continues a lesson left earlier the same day keeps every floor slot — it still opens with a TL scene, voice first — but the opener takes the short later-in-the-day form (`OPENER_SEC.later`) and avoids the scenes that lesson already showed when the pack has another one; the theme scene does not lead again when it was the one shown.

Unit tests: Say it is offered on the natural line, else the opener; not for lines over `SAY_IT`, without a clip, or with an unplayable clip; never with sound off, without a microphone, or outside home/desk; one offer per plan. Resumed plan: opener present, one scene, ≤ `OPENER_SEC.later`, a different scene when one exists, the seen scene when it is the only one.

### 9.5b "Can't listen now" / "Can't speak now" inside a lesson (ADR-0084)
- `cantListen(items, at)` re-maps the plan item the learner is on and every later one to its sound-off version (the
  text-first fallback of §9.1): opener → TL scene text (its listening question dropped), natural-speed moment → TL text of
  ≥ `NATURAL_MOMENT_MIN.textTokens` (the plan stores this text delivery as `textAlt` when it picks an audio moment; it is
  the same lines when they reach the minimum, else the pick a sound-off plan makes from the same order — no extra random
  draw, so the plan is unchanged), listening exercise → `read` (sentence shown, same options), deep input → text first,
  fluency → `reread-timed`, spoken output → written. Earlier items are untouched; ids, order and count stay.
- `floorAfterSwitch` updates the `FloorReport`: a slot still ahead reports its sound-off delivery (`voiceFirst:
  'text-fallback'`, `naturalSource: 'text'`), a slot already delivered keeps its report; `soundOffAt` / `speakingOffAt`
  name the plan item of the switch. All five slots stay in the plan; `output` stays `verified`.
- `cantSpeak(items, at)`: no speaking step from there on (spoken output → written, shadowing → `relisten-faster`).
- Neither switch writes evidence (no event, rating, lapse or miss); replacement items are graded by their own rules (the
  reading version of a meaning exercise is the existing no-audio fallback: `quiz`, weight 0.5, never mastery-eligible).
  Offered only in screen contexts with sound on (`quietSwitchOffered`), never in audio-only contexts or the car.

Unit tests: every sound step from the tap on becomes its sound-off version, earlier steps stay; natural moment as text
meets the token minimum; opener drops its question; idempotent; deep plans (input, fluency, written output); can't speak
removes speaking steps only; report per slot before/after the tap; offered contexts. Property: a switch at any step of
1,000 random 2/5/15-min plans keeps every slot, leaves no step that needs sound or speaking, and the natural moment ahead
meets the text minimum.

### 9.6 Immersion dial (per language, 1–4)
| Dial | Instructions | Feedback | Explanations | Support-language glosses |
|---|---|---|---|---|
| 1 | support language | support language | support language | always shown |
| 2 (fr, es default) | short TL phrases + support gloss | TL praise + support explanation | support language | on tap |
| 3 (ja default) | TL | TL | simple TL, support on tap | on tap |
| 4 | TL | TL | TL | only on explicit request |
The dial never relaxes the floor; at dial ≥ 3 audio cues in episodes are TL-only.

Unit tests: 2-min screen plan and 10-min walk episode satisfy all 5 slots; a plan missing culture gets a filler and remains within budget ±10 %; first block always TL audio, or TL text when sound is off (`voiceFirst: 'text-fallback'`); opener ≤ 5 s for the second session of the day; 2-min plan with an all-production due queue has 4–5 items and stays within ±10 %; car plan has no required-response blocks and no new units; walk episode reports `output: 'prompted'`, a screen session `verified`; 5-min plan has distinct natural-speed and culture units; natural-speed moment meets `NATURAL_MOMENT_MIN` and coverage ≥ 0.95; FloorViolation never thrown for 1,000 random inputs (property).

---

### 9.7 Theme of the day and memory hooks (`memory/MemoryHooks.ts`; ADR-0053 Proposed)
A pack may ship session themes (LANGUAGE_PACK_SPEC §3.17c). `themeOfDay(themes, localDay)` picks one per local day (day number modulo the list length: stable within a day, the next theme the next day; deterministic, no `Rng`). The session builder receives it as an optional input and uses it **only inside the floor rules**:
- **Opener:** the theme's scene leads when the opener rules allow it — text-first: always; audio: the scene has a clip; a later session of the day: only if the scene is ≤ `OPENER_SEC.later`. Otherwise the opener is chosen as before.
- **Culture touch:** the theme's culture item replaces the random pick when it exists in the floor content.
- **Output:** unchanged. When the echo output copies the theme scene, the plan item carries the theme's playful framing as the prompt text; the check, the `verified` report and the evidence rules are the same.
- The plan records `theme: { id, scene, culture }` (which parts were really used); the UI shows the theme note only with `scene` — together with the scene text, so never before the TL voice (§9.1) — and the media tip only with `culture`. Without themes, or with an unknown scene or culture id, plans are exactly as before. The deep template passes the theme to its floor builder; commute episodes ignore it.
- **No scene twice a day (ADR-0088).** The theme is chosen per lesson: `lessonTheme(themes, localDay, { seenScenes, preferIds })` = the theme of the day while its scene was not shown today, else the next theme in pack order (wrapping) whose scene was not shown today, the visited place's themes first; none when every theme scene was shown. `buildScreenPlan` takes `seenToday` (the scenes lessons opened with today, recorded by the lesson runner with `noteOpeners`) and its opener avoids them while another usable scene exists; the opener's listening question (ADR-0072 addendum) is attached only to a scene new today. The media tip under the culture touch is shown only when its level starts at most one level above the learner's (`tipFits`, `learnerLevelOf`).

Memory hooks are teaching notes, not evidence: `hookMoment` allows them on the introduction, in the Library and in feedback after a miss or a partial ("almost") answer, and nowhere else. A hook shown in feedback changes no rating, weight or mastery flag (the answer is already recorded). `hooksFor` shows at most `MEMORY_HOOKS_SHOWN` per unit, in the learner's first support language that has a text.

Unit tests: `hooksFor` order, language fallback and cap; `hookMoment` for every phase; `poolFromHooks` (mnemonic → keyword, scene → image); `themeOfDay` stable per day and cycling; themed plan uses the scene and culture item when allowed and falls back when not (later session with a long scene, unknown ids); echo prompt only when the line is the theme scene. Property: the pack floor suites (TEST_PLAN §4.2) run with and without a theme.

---

## 10. Allocator (`session/Allocator.ts`)

```ts
plan(budgetMin: 2|5|10|15|20|30|45|60, ctx, now, langs: LangState[]): Allocation {
  // LangState: role, profile, retention, dueLoadMin (Σ EST_SEC of due cards / 60), risk (Σ (1 − R) over due),
  //            weekTargets[strand], weekAchieved[strand], deadline?, lastSessionAt, contrastModules, interferenceWatch (from TransferProfile)
  if (ctx.explicitLang) return singleLanguagePlan(ctx.explicitLang, budgetMin, ctx);        // learner opened a pack (incl. a trial pack)
  const eligible = langs.filter(l => l.enabled && l.role === 'study'                         // trial packs never allocated [ADR-0029]
                                  && (l.profile !== 'pause' || l.dueLoadMin > 0));
  const dw = (l) => l.deadline ? 1 + RAMP_MAX * smoothstep(clamp((RAMP_START_WEEKS - weeksUntil(l.deadline, now)) / RAMP_START_WEEKS, 0, 1)) : 1;
  const pw = { grow: 1.0, maintain: 0.5, pause: 0.25 };
  const deficit = (l, s) => Math.max(0, l.weekTargets[s] * weekFraction(now) - l.weekAchieved[s]);
  const score = (l) => 0.5 * norm(l.risk) + 0.3 * norm(Σ_s deficit(l, s)) * pw[l.profile] + 0.2 * norm(dw(l))
                       - (interferenceCooldownActive(l, eligible, now) ? 0.3 : 0);            // only study packs count (§23.6)
  const maxBlocks = MAX_BLOCKS[budgetMin];
  const chosen = topByScore(eligible, maxBlocks, { neverTogether: (a, b) => TransferEngine.interferenceWatch(a.lang, b.lang) !== 'none' });
  const guard = BacklogGuard.level(chosen);
  const reviewMin = Math.min(Σ chosen.dueLoadMin, REVIEW_SHARE_CAP * budgetMin);       // due-first ≤ 65 %
  const reviewSplit = proportional(chosen, l => l.risk * (l.profile === 'pause' ? 0.5 : 1), reviewMin);
  let rest = budgetMin - reviewMin - FLOOR_OVERHEAD_MIN[budgetMin];                       // §0 FLOOR_OVERHEAD_MIN
  const cells = chosen.filter(l => l.profile !== 'pause')
                      .flatMap(l => ContextGate.strands(ctx).map(s => ({ l, s, w: deficit(l, s) * dw(l) * pw[l.profile] })));
  const assign = greedyChunks(cells.sort(byWDesc), rest, budgetMin <= 5 ? 2 : MIN_BLOCK_MINUTES);
  const blocks = groupByLanguage(reviewSplit, assign);                                      // one language per block
  orderBlocks(blocks);                                                                      // highest deficit first; 30 s buffer between languages
  return { minutes: budgetMin, blocks, explanation: explain(chosen, reviewSplit, assign, guard) };
}
```
- Budgets ≤ 5 min → exactly one language (highest score).
- **Profiles**: Grow = full allocator weight; Maintain = half weight, lower retention, lower new cap; Pause = reviews only at DR 0.80 with half review weight, no new units, no input targets.
- **Deadline ramp**: smooth increase starting 10 weeks before the deadline, max ×2 weight; after the deadline weight returns to 1.
- **Blocking by language**: blocks never mix languages; two **study** packs with interference watch ≥ `medium` (§23.6) are never in the same session and get the soft `INTERFERENCE_COOLDOWN_HOURS` cooldown (ADR-0017). FR↔ES is the first instance; nothing in the code names them.
- **Trial packs** (`profileLangs.role: 'trial'`, **[ADR-0029]**): excluded from the allocator, interference cooldowns, quests, the auto-added repertoire entry, Home's plan and Progress overview. They run only when the learner opens them explicitly (Home → language override "Trial packs", or the pack's own page); such a session is single-language and does not start or extend a cooldown for study packs.
- **Explain**: returns 1–3 short sentences ("Japanese reviews first: 18 cards are fading. French writing is behind this week.") shown on Home; the learner can swap language or skill with one tap (`override` stored in the session row).

Unit tests: budget 2 → 1 language; review minutes ≤ 65 % of budget; zero due → all minutes go to deficits; pause language gets no input block; deadline 5 weeks away weights 1.5; fr and es never both chosen when both are study packs; an enabled trial pack is never chosen in 1,000 random plans and never triggers a cooldown on a study pack; an explicit open of a trial pack gives a single-language plan; context `car` produces only an episode block with listening strand; audio budgets 10/20/45 are accepted.

---

## 11. Deep-session template (45-min core, used by 30- and 60-min screen sessions) (`session/DeepSessionTemplate.ts`)

| Min | Block | Content | Floor slots |
|---|---|---|---|
| 0–1 | VoiceOpener | TL greeting + scene | VOICE_FIRST, WORLD_SCENE |
| 1–5 | Warm-up retrieval | due items, previously failed first, spoken where possible | OUTPUT |
| 5–20 | Meaning-focused input | one text/audio in `standard` coverage band, tap-to-capture, 1–3 comprehension questions (typed) | NATURAL_SPEED_MOMENT (if it meets §9.1) |
| 20–30 | Language-focused | grammar/vocab/kanji new items (frontier), contrast drills, why-probes | — |
| 30–40 | Meaning-focused output | write 120–200 words or speak 3–4 min (record); feedback ladder (PROMPTS §2); rewrite worst 2 sentences | OUTPUT |
| 40–44 | Fluency | re-listen first clip faster or shadow it; 4/3/2 on known topic | — |
| 44–45 | Close | culture touch, captured items into queue, one-line "today I can…" | CULTURE_TOUCH |

30 min: drop fluency and shorten input to 10 min. 60 min: add a second input block (different genre) or a 15-min second-language block. Soft break prompt at 25 min (dismissible). Without an LLM provider, the output block uses self-review against a model answer and error-bank cloze.

---

## 12. Commute episode planner (`session/EpisodePlanner.ts`)

```ts
planEpisode(minutes: 10|15|20|30|45, ctx: 'transit-audio'|'walk'|'gym'|'car'|'home', lang, grading: 'graded'|'auto', cadence): EpisodePlan {
  const items = DueQueue.build(lang, now)
     .filter(c => ['L','S','D','A','C'].includes(c.facet) || hasAudioPrompt(c))
     .filter(c => ctx !== 'car' || c.stability >= CAR_MIN_STABILITY_DAYS);
  const chapters = [];
  chapters.push(opener(lang));                                     // TL greeting + scene line (VOICE_FIRST, WORLD_SCENE)
  for (const it of fit(items, minutes)) {
    chapters.push(drill(it, cadence));                             // [cue][gap][TL answer][0.8 s][slow repeat?]
    scheduleReask(it, [rand(20,60) s, rand(180,300) s]);           // Pimsleur-style graduated re-asks for weak/new items
  }
  insertAtFraction(chapters, 0.4, naturalSpeedMoment(lang, 'comfort'));   // meets NATURAL_MOMENT_MIN (§9.1)
  insertAtFraction(chapters, 0.7, cultureChapter(lang));           // 20–60 s capsule
  if (seasonActive(lang) && minutes >= 15) insertAtFraction(chapters, 0.5, storySegment(lang, { branching: false }));  // branching [P]
  ensureRehearsalGaps(chapters, min 1, ctx === 'transit-audio' ? 'silent' : 'aloud');   // OUTPUT 'prompted'
  chapters.push(closer(lang));                                     // recap + curiosity hook
  return { chapters, grading: ctx === 'car' || ctx === 'gym' ? 'auto' : grading };
}
gap(answerMs, cadence) = clamp((cadence === 'slow' ? 1.5 : cadence === 'fast' ? 1.2 : 1.35) * answerMs + 1000, 2000, 9000);
cue(it, dial, supportAudioAvailable) = dial <= 2 && supportAudioAvailable ? supportLanguageClip : tlOnlyFormat(it);  // listen→repeat, TL question→TL answer, cloze-with-tone
```
**Commute MVP (M2b) vs later.** The MVP plays a **playlist** of build-time clips and silence files through one `<audio>` element (ADR-0016 `playlist` strategy), one render per episode (cue language chosen by the dial), no branching. Client-side single-file encoding (WebCodecs), dual bilingual/monolingual renders and branching stories are **[P]**.

Chapter actions (Media Session, via `EpisodePlayer.onChapterAction`) **[ADR-0007]** (F-11):
- Headset/lock-screen buttons, during a drill chapter's grading window (answer start to chapter end): `previoustrack` → self_report `'again'` (Again, weight 1.0) and the chapter replays. This is the **only grade** given in audio.
- `nexttrack` → **skip**: jump to the next chapter; logged as **exposure** (FSRS untouched), never as "knew".
- No action → exposure event at chapter end.
- `play/pause` = pause only. Car and gym force `auto` (no grading semantics; buttons only navigate).
- "Knew it" exists only (a) on the commute player's on-screen one-thumb buttons during the grading window (self_report `'knew'` → Hard, weight 0.6) and (b) in the **10-second recap** at the next screen use: the episode's drilled items are listed with two toggles "knew / not yet" (default: nothing selected, no event).
- `transit-audio` uses **silent rehearsal**: gaps say "answer in your head", never "say it aloud"; logged as `output: 'prompted'`.
- **Branching audio story [P]** (screen off): choice points occur only in story chapters, never inside drill chapters; each choice window is preceded by a distinct audio cue (world sound `choice` + one TL line "choose: …"); during the window `previoustrack` = option A, `nexttrack` = option B; no press within 8 s → default branch. Choices are logged as exposure (no grading). Not offered in car.
- **Bilingual vs monolingual renders [P]**: in the MVP each episode has one render (dial 1–2: support-language cues; dial 3–4: TL-only). Later both renders exist and the learner can switch per episode.
Episode length must be within ±10 % of the chosen minutes. Rendering: `EpisodeRenderer` (providers) assembles pack clips and silence ([ADR-0016]); loudness-normalised clips come from the pipeline.

Unit tests: car episode contains no item with stability < 7 d and no new unit; every episode starts with a TL opener; re-asks occur 20–60 s and 3–5 min later; gap formula bounds; previoustrack in window → 'again'; nexttrack in window → exposure and skip, no rating; no action → exposure; recap 'knew' → Hard/0.6, untouched toggles → no event; transit-audio gaps are silent-rehearsal; no choice point inside a drill chapter; length tolerance for 10/15/20/30/45.

---

## 13. Error bank (`engine/ErrorBank.ts`)

Core groups (language-agnostic): `OR` orthography, `PU` punctuation, `GR` grammar, `LX` lexis, `RG` register, `CD` cohesion/discourse, `PR` pragmatics, `TK` task, `SP` speech/pronunciation, `ACC` diacritics/accents, `INT` cross-language interference. Each pack maps its tags to a group (e.g. ja `GR-particle` → GR; fr `AGR-PP` → GR; es `INT-FR` → INT).

```ts
add(err: { tag, original, corrected, explanation, source, unitId? }, now) {
  const key = (err.tag, normalise(err.original));
  const row = find(key) ?? create(err);
  row.occurrences++; row.lastSeen = now;
  if (['writing','conversation','speaking'].includes(err.source) && !row.errorClozeUnitId) {
    row.errorClozeUnitId = createUserUnit({ kind: 'errorCloze', cloze: clozeAt(err.corrected, diffSpan(err.original, err.corrected)),
                                           contexts: [learnerSentenceCorrected], facetPlan: 'W' });
  }
}
focusCategories(lang, now): string[]   // top 3 tags by occurrences in last 28 days → writing/conversation prompts focus on these
recurrenceAlert(tag): boolean = piecesWithTag(tag, 28 d) > 3       // → targeted drill block + plateau signal s2
```
Feedback shows at most 3 categories per piece (W1 principle 5).
Unit tests: duplicate errors increment one row; error cloze created once; focus = top 3; recurrence threshold.

### 13a. "Your mistakes" and focused rounds (`engine/Mistakes.ts`, `session/DrillService.ts`; ADR-0064)
A read-only view over the review log; nothing new is stored (no reason, no row; the §13 bank keeps its writers).
```ts
deriveMistakes(events, now, windowDays = ERROR_FOCUS_WINDOW_DAYS): MistakeGroup[]
  // miss = kind review | audit | transfer, correct === false, typed text non-empty, not voided ("I was right"), ts in window
  // fixed = a later event, same unit + facet, correct, no hint, not pieces, not overridden, in ANOTHER context
  // one row per (facet, context, normalised answer), newest kept; groups per unit, newest first
mistakeRoundPlan(groups, max = DRILL.items): { unitId, facet, avoid: contextIds[] }[]   // open groups only
isMixedBlock(items) = distinct(clusterId ?? unitId) >= 2                                   // §8.1 rule 6
```
- "Practise these" asks each open unit again on the facet of its newest miss, in a practice context (§5) that is **not**
  any context it was missed in (and not one with the same sentence); a unit without such a context is left out. A
  missed item is not re-asked inside the round (it is already in the list); §14 rescue offers apply as in sessions.
- Library level rounds ask up to `DRILL.items` **met** units of one level (active card; weakest retrievability first)
  in the part asked (grammar units or words); units not met yet start through a normal lesson limited to that level
  (frontier and §26.1 unchanged) or the level test (§26.2, never mastery).
- Both rounds are normal reviews (§3.3 grading, FSRS, §26.4 misconception, §14). A round is a **block**: its events
  are mastery-eligible only when `isMixedBlock` holds; a single-cluster round is like the remedial block (never eligible).
  The §8.2 gap and context rules apply unchanged, so a same-day repeat never adds a recall.
- Rounds sit outside the session plan, like the grammar quiz and the jump-ahead challenge (no immersion-floor slots).
Unit tests: miss/fix rules (hint, pieces, override, other facet, quiz never fix; void removes); window and dedupe;
round avoids every missed context; mixed-block rule; level rounds draw only that level's units. Property: the list is
the same for any order of the events and for a JSON copy (replayable).

**Revise (ADR-0096, `engine/Revise.ts`, `DrillService.reviseRound`).** One quick round over everything the learner has
met, whatever the level, words and grammar together:
```ts
planRevise(cands: { unitId, facet, r, open, avoid }[], max = REVISE.items, mistakes = REVISE.mistakes, strongAt = REVISE.strongAt)
  // candidates = units with an ACTIVE card on their entry facet (a unit never met is never a candidate); r = SchedulerService.retrievability(card, now)
  // one per unit (its weakest); useful = open mistake || r < strongAt; take up to `mistakes` open ones, fill with the weakest useful; show weakest first
fromMemory(answer) = correct && hintsUsed == 0 && format == 'typed' && confidence == 'sure'   // else "It comes back soon"
reviseFact(results) = the from-memory result whose stability grew most (≥ 1 day): its recall chance before, the days it now holds
```
- Each unit is asked on a practice context that is not one it was missed in (§13a, as "Practise these"). `useful` counts
  the units worth revising; at 0 the round is empty and the UI says so and offers the next lesson (no strong item is drilled).
- Answers go through `SeedRunner.submit` exactly like the other drills (grading §3.3, FSRS, §26.4, §14; kind `review`;
  the §8.2 gap and context rules apply). **Mastery:** the spec left Revise open (a round mixes clusters, so §13a would make
  it eligible); ADR-0096 takes the strictest reading: `neverEligible` (an event with `masteryEligible = false`, FSRS still
  moves). Word pieces (ADR-0047) use the existing rule (screen; reviews below `PIECES_MAX_STABILITY_DAYS`; a re-ask always):
  a correct pieces answer is Hard at weight 0.5, never eligible. "I don't know" is an empty answer, as in lessons.
- A missed item returns **once** later in the round (`DrillService.reviseRetry`: 3 items later, another sentence; none if the
  unit has no other sentence). It is a normal re-ask: its events are written like any, and the first lapse / second lapse on a
  later day rules of §8 are untouched (a same-day re-ask miss never revokes).
- Nothing is stored beyond review events; the card cache replays from the log. No streak, no count of what is owed.
Tests: unit (`revise.test.ts`), property (`revise.prop.test.ts`: once per unit, only met units, size, strong only with an
open mistake, weakest first, order-independent), ES integration (`providers/test/revise.integration.test.ts`: only met
units, mixed kinds, open mistakes in another sentence, never eligible, pieces Hard at 0.5, replay equals the card cache).

**A round of one level (ADR-0108, `DrillService.levelReviseRound` / `reviseAnswer`).** Words and grammar of one Library level
(`libraryLevelOf`), also units no lesson has taught; lessons, prerequisites and the learner's own level do not limit it.
```ts
askable(u) = entry facet W || u has glosses                               // total; learned = those the Library counts (isLearned)
planLevelRevise: open mistakes (≤ REVISE.mistakes) → returning (oldest first) → met units with r < strongAt (weakest first)
  // returning = no card, asked here on an EARLIER local day; fresh = no card, never asked here (seeded random order)
  // ≥ REVISE_LEVEL.fresh places go to fresh while there are any; ≤ REVISE.items; a unit once; shown in a seeded order
  // an unmet unit asked today is not offered again today; step.unmet = true
reviseAnswer(met unit)   = SeedRunner.submit({ neverEligible, origin: 'revise' })
reviseAnswer(unmet unit): practice = re-ask || an earlier answer of this round or day (the solution was shown)
  known = !correct ? 'no' : !practice && (typed && sure && no hint && no partial, or the previous answer was a right one on an earlier day) ? 'yes' : 'almost'
```
- **Unmet evidence.** One event, `origin: 'revise'`, no rating, never eligible: kind `challenge` (weight 1.0; word pieces 0.5), or
  `exposure` with weight 0 when it is practice (the learner model does not move). `known = 'yes'` seeds the entry card as the
  one-item §26.2 "I know this" (`challengeOutcome` with this unit as scope: Review, `JUMP_AHEAD.seedStabilityDays`, probation,
  K writes; other facets locked; no `introducedAt`, so the day's new units are untouched) with the extra wait of
  `REVISE_LEVEL.spreadDays`. That event carries the seeded state in `fsrsAfter`; event and card are one transaction, and
  `ReplayService` rebuilds the card from it (and applies the §26.2 probation reset as the live path does).
- **What an unmet answer is not.** An event with `origin: 'revise'`, no rating and no `fsrsAfter` puts no unit into the course
  (unit states, Library "learned"), is not in "Your mistakes" and starts no challenge cooldown. An event of origin `revise`
  never counts toward the next city (§ADR-0094 `unitsMet`); a lesson's answer of the same unit does.
- **Load on lessons (measured, 23 Dec 2026, simulation, 10-minute lessons).** 100 units known in one evening, ES pack, 21 days:
  new words 305 against 308 without revising, reviews 722 against 667. Without the spread the seeded cards fell due together and
  new words stopped for a week (196). In the small ja and fr courses the revising learner has fewer new units only because the
  100 units are no longer there to teach (same count as with the 100 units removed without any reviews).

---

## 14. Lapse rescue and leeches (`engine/LapseRescue.ts`)

```ts
afterRating(card, rating, session, ctx) {
  if (rating !== 1) return;
  const sessionFails = session.failsOf(card);
  const trigger = card.lapses >= RESCUE_AT_LAPSES || sessionFails >= 2;
  if (trigger && card.lapseRescueOffered === 0 && !neverOffer(card) && session.rescues < RESCUE_PER_SESSION && today.rescues < RESCUE_PER_DAY) {
    if (ctx.mode !== 'screen') return queueForNextScreenSession(card);
    offerRescue(card);    // "This one keeps escaping. Want a memory hook?" — never "you failed"
    card.lapseRescueOffered = 1;
  } else if (card.lapses >= LEECH_AT_LAPSES && card.lapseRescueOffered >= 1) {
    offerLeechOptions(card);   // split (if pack supports), simpler context, park PARK_DAYS, keep as is
  }
}
offerRescue(card): options = [
  mnemonic: 3 suggestions (pack pool first; LLM PROMPTS §6 if a provider is enabled), learner picks/edits,
  personal sentence: learner writes a sentence about own life (LLM-checked if available; else saved as 'mine' unchecked),
  own hook: free text or voice note (20 s)]
after choice: save mnemonic(status 'mine'), re-test the card after 3–5 other items in the same session (not immediately).
fade: mnemonic.hiddenBehindHint = true after HINT_FADE_REVIEWS correct reviews with interval > 7 d.
```
Parking = `manual` event; the card returns with its FSRS state intact after `PARK_DAYS`.
Leech rule (binding, F-20): leech options appear at `LEECH_AT_LAPSES` = 3 lapses and only after a rescue was offered for the card; there is no other leech threshold.
Unit tests: rescue offered on 2nd lapse once; queued (not shown) in audio mode; caps per session/day; leech options after 3rd lapse post-rescue; re-test position 3–5; hook fades after 2 long-interval successes.

---

## 15. New-item budget from the workload forecast (`engine/NewItemBudget.ts`)

```ts
dailyBudget(lang, today): number {
  const pl = profileLang(lang); const cap = NEW_CAP[pl.profile]; if (cap === 0) return 0;
  const reviewBudgetMin = REVIEW_SHARE_CAP * pl.weeklyMinutesTarget / 7;
  const H = FORECAST_HORIZON_DAYS; const dr = retention(pl);
  const existing = forecastExisting(lang, today, H, dr);            // seconds/day for current active cards (below)
  const perNew = newCardProfile(dr, H);                              // expected reviews of ONE new card on day k (precomputed, memoised by dr)
  for (let N = cap; N >= 0; N--) {
    const load = range(1, H).map(d => existing[d] + N * sum(range(0, d - 1).map(j => perNew[d - j])) * avgEstSec(lang));
    if (mean(load) / 60 <= reviewBudgetMin && max(load.slice(0, 7)) / 60 <= 1.5 * reviewBudgetMin)
      return applyGuard(N, BacklogGuard.level(lang));              // mild ×0.5, severe 0
  }
  return 0;
}
forecastExisting(lang, today, H, dr): number[] {
  // For each active card: first due day d0 (≥ today). Expected load: add EST_SEC[facet] × 1.0 on d0;
  // continue along the Good path (scheduler.previewGood) with weight dr^k, and add (1 − dr) weight on d0 + 1 (relearn).
  // Stop at day H. Deterministic; O(cards × reviews in horizon).
}
newCardProfile(dr, H): number[]   // simulate a New card: day 0 = introduction (counted as 2 reviews for learning steps),
                                  // then Good path with weight dr^k and Again branch (1 − dr) once per step, depth ≤ 3.
remainingToday(lang) = dailyBudget(lang, today) − introducedToday(lang)  // unlocked facets count UNLOCKED_FACET_NEW_COST
```
Unit tests: zero existing load and generous minutes → cap; huge existing load → 0; maintain cap ≤ 6; guard halves; unlocked facets cost 0.5; forecast deterministic.

---

## 16. Backlog guard (`engine/BacklogGuard.ts`)

```ts
level(lang, today): 'ok'|'mild'|'severe' {
  const ratio = dueMinutes(lang, today) / reviewBudgetMinPerDay(lang);
  return ratio > BACKLOG_SEVERE ? 'severe' : ratio > BACKLOG_MILD ? 'mild' : 'ok';
}
priority(card, now): number =
  (1 - R(card, now))
  * (isProductionFacet(card.facet) ? 1.5 : 1)
  * (1 + Math.min(2, overdueDays(card, now) / Math.max(1, card.stability)))
  * (1 + 0.2 * Math.min(card.lapses, 5))
  + (overdueDays(card, now) > OVERDUE_GUARANTEE_DAYS ? 0.5 : 0);
```
Effects: `mild` → new budget × 0.5; due queue ordered by priority and cut to the day's review minutes (the rest simply stays due; FSRS state untouched). `severe` → new budget 0, DR −0.03 for newly scheduled intervals (floor 0.80, recorded per event), culture facet C and maintain-language recognition facets moved to the end. Exit after 3 consecutive days with ratio ≤ 1.0. Copy: "Today's plan fits 15 minutes." Never show an overdue count.
*Amended by ADR-0038 (accepted): under a guard, cards overdue > `OVERDUE_GUARANTEE_DAYS` are ordered first (oldest first), the rest by `priority`, so the 2-day guarantee below holds whenever those cards fit into the cut.*
Unit tests: ratio thresholds; overdue > 3 d always within the first 2 days' cut; ordering; DR floor; exit rule.

---

## 17. Weekly audit sampling (`engine/AuditService.ts`)

```ts
scheduleWeek(lang, weekKey, rng) {
  if (exists(audits, weekKey)) return;
  const M = masteredFacets(lang);                       // masteredAt set, not revoked
  const n = M.length < AUDIT_MIN ? M.length : clamp(Math.round(AUDIT_SHARE * M.length), AUDIT_MIN, AUDIT_MAX);
  const strata = groupBy(M, m => unit(m).kind);
  for (const [kind, ms] of strata) {
    const k = Math.round(n * ms.length / M.length);
    sampleWithoutReplacement(ms, k, m => (1 + daysSince(m.lastAuditAt ?? m.masteredAt) / 30) * (1 + 1 / (1 + m.auditPasses))
                                         * (TransferEngine.isInterferenceItem(m.unitId) ? FALSE_FRIEND_AUDIT_WEIGHT : 1), rng)
      .forEach(m => insertAudit(m, weekKey));
  }
}
forSession(lang, gate, max = AUDIT_PER_SESSION): Item[]   // screen contexts only; uses pickContext(..., 'audit'); no "audit" label shown
onAuditEvent(e) { pass → auditPasses++, lastAuditAt = e.ts; fail → MasteryService.revoke; FSRS applies the derived rating normally }
honestMasteryRate(lang) = passes / (passes + fails) over last 12 weeks   // shown on Progress with n
```
Units without held-out contexts are audited with a borrowed or fresh rotation context not shown in the last 30 days. Unfinished audits become `skipped` at week end (no penalty). Audits sample mastered facets including those marked "needs refresh"; the spoken track is audited only through `typedConfirm`, `selfCompare` or (after the STT check) `stt`.
Unit tests: n bounds; stratification proportional; audits never in audio contexts (`transit-audio`, walk, gym, car); fail revokes mastery (also from "needs refresh"); rate computation.

---

## 18. Plateau detector (`engine/PlateauDetector.ts`)

```ts
weekly(lang, skill, now) {
  const A = window(now - 28 d, now), B = window(now - 56 d, now - 28 d);
  const practising = minutes(A, lang, skill) >= 0.7 * target(A, lang, skill);
  const s1 = thetaAt(A.end) - thetaAt(A.start) < PLATEAU_THETA_SLOPE;
  const s2 = topTags(A, 3).some(t => count(A, t) >= 3 && count(A, t) >= count(B, t));
  const s3 = masteredIn(B) >= 10 && masteredIn(A) < 0.5 * masteredIn(B);
  const s4 = ['reading','listening'].includes(skill) && medianCoverageAtTheta(A) <= medianCoverageAtTheta(B);
  const signal = practising && s1 && (s2 || s3 || s4);
  state = transition(state, signal);   // none → suspected (1 week) → active (2nd consecutive week) → cooldown (14 d)
  if (state becomes 'active') chooseActions(≤ 2, rotate): stretch week (FRONTIER_TARGET 0.80 for 7 d), new genre/register input,
                                 targeted error-cluster drill, mode change (shadowing/4-3-2 or dictation), offer a mini re-probe.
}
```
Not practising is not a plateau (no message). The message is positive ("Time for a new challenge?") and the learner can dismiss it.
Unit tests: no signal when minutes < 70 % target; two consecutive weeks → active; actions ≤ 2; cooldown blocks re-trigger.

---

## 19. "Why?" probes (`engine/WhyProbeService.ts`)

```ts
shouldAsk(unit, grade, session, ctx, rng) =
  ['grammar','variant','pragmatics','chunk'].includes(unit.kind) && grade.correct && grade.confidence === 'sure'
  && ctx.mode === 'screen' && session.whyCount < WHY_MAX_PER_SESSION && daysSinceWhy(unit) >= WHY_UNIT_COOLDOWN_DAYS
  && rng.next() < WHY_PROB;
flow: answer checked → (rating NOT yet applied) → "Why this form here?" → learner types or says a short reason (any language)
grading: LLM (PROMPTS §4) → 'ok' | 'partial' | 'wrong'; offline: show reference explanation, learner self-compares → 'self'
effect: 'wrong' → rating = min(rating, Hard), masteryEligible = false; 'partial' → masteryEligible = false; 'ok'/'self' → unchanged
log: a 'why' event (weight 0.3 for 'self', 1.0 otherwise) updates LearnerModel on the unit's cluster
```
Unit tests: never in audio; cap per session; cooldown; 'wrong' downgrades Good → Hard and clears eligibility before FSRS apply.

---

## 20. Register service (`register/RegisterService.ts`)

- Production gate for a variant's V/S facets: base variant (the group's `neutral` or textbook member) **mastered**, D stability ≥ 7 d, ≥ 2 successful context rotations, `slang` setting allows (`on` for slang production), and not `recognitionOnly`/`vulgar`.
- **Two D routes** (F-09): the **text route** (read the natural/reduced form as written in chat, subtitle or manga-style dialogue → type the careful form; `typedShort`) is always available, so the register ladder never depends on recordings; the **audio route** (hear the reduced form → type the careful form) uses only human recordings (`naturalClipHash` with `voice.engine: 'human'`), because TTS cannot produce authentic reduced speech (CONTENT_PIPELINE §5.2). D stability from either route opens the gate.
- "How natives say it" default layer by the learner's displayed listening position (§6.5) for that language: < 20 → textbook first, natural on tap; 20–50 → natural first, textbook on tap; > 50 → natural only (textbook on tap). The toggle swaps text and audio together.
- Dose: register-variant new items ≤ 15 % of new items; slang ≤ 2 per session; vulgar only as recognition in story contexts with a mute option.
- Production grading: correctness and register fit are separate; correct form + wrong register → `partial: 'register'` → Hard, re-queued in the same session with a situation hint.
- Freshness: slang units carry `freshness` (`current`, `volatile`, `dated`, `regional`, `online_only`); `dated` and `volatile` are recognition-only.
Unit tests: gate conditions; gate opens from text-route D stability alone; audio-route D tasks never use a TTS clip; layer default by θ; partial register → Hard and re-queue; dated slang never produces S/W cards.

---

## 21. Culture calendar (`culture/CalendarEngine.ts`)

- Event date kinds: `fixed` (month/day), `weekday` (nth weekday of month; last weekday), `computed` (Easter-based via the anonymous Gregorian algorithm; lunar/solar-term dates from a precomputed pack table covering the next 5 years, regenerated at each pack release; a table to 2040 is **[P]**).
- Region = `profileLang.calendarRegion` (the learner's remembered choice) `??` the pack's own regions `PackCalendar.homeRegions` `??` `LocaleRegion.region()` **[ADR-0010, amended by ADR-0057]**; with several regions an event matches when it matches any of them; southern-hemisphere season flips for LatAm/Oceania are **[P]** (until then seasonal events carry their region scope and northern-hemisphere seasons).
- `activeEvents(lang, now)` = events whose window `[start − 7 d, start + 3 d]` contains today and whose `regionScope` matches; ordered by proximity. Drives the Home strip, culture fillers and weekly theme rotation (never changes FSRS scheduling). Missed events stay in an archive; nothing is date-locked.
Unit tests: Easter 2027 = 28 March; "third Thursday of November 2026" = 19 November; window membership; region filter; (with [P]) southern hemisphere season flip.

---

## 22. Practice trail, collectibles, quests (`fun/`)

- **Practice trail**: `totalDays` (days with ≥ 1 completed session) never decreases; `currentRun` counts days in a rolling week where ≥ 5 of 7 days are practised; up to 2 rest days per week are automatic. A miss shows "Welcome back" and starts a new run silently; no loss copy.
- **Collectibles**: awarded for variety and real milestones (first listening session, 100 mastered words, first 10-min conversation, a lapsed item re-mastered), never for raw volume or streak length; never removed.
- **Quest board**: max 3 optional quests per week, chosen from templates that map to deficits of **study** packs only (trial packs never get quests); expire silently.
- **Calm mode**: hides surprise rewards, wardrobe, quests; keeps story and skill map.
Unit tests: trail never decreases `totalDays`; 5-of-7 rule; collectibles idempotent per trigger; quests ≤ 3/week.

### 22a. Journey rail (`journey/Rail.ts`, `journey/Journey.ts`, `journey/Opening.ts`, ADR-0083, ADR-0091, ADR-0094)
- **Next stop** (`nextStopOf`): the story chapter's place while it has visits to make (step start/visit, place open),
  else today's place among the open places (`todayPlace`).
- **What opens a city (ADR-0094, owner 22 Dec 2026; replaces the level gate of ADR-0062 §5 / ADR-0091).** `PlaceOpening =
  {startLevel, progress, unit}`. Per line (the main line = places without `line`): the places up to the last one whose
  `opensAt` the **start level** reaches (the first place of the pack always) are open from the start (leg 0); each place
  after it has leg k = 1, 2, … in line order and opens when `progress ≥ CITY_OPEN_COUNT × k` (`placeLegs`, `openPlaceIds`).
  A place with a stamp stays open. A pack without `opensAt` is all leg 0 (no opening is read). A side line follows the
  same rule along its own line (its first city is leg 1 when the start level reaches none of its cities); both lines
  share one `progress`. After the start nothing a level estimate does can open or close a place.
- **Reading the opening from the log (`SeedRunner.cityOpening`, `startEvents`, `unitsMet`; nothing stored).** The *start
  events* are those before `CITY_RULE_FROM` (an existing tester keeps what their level estimate of that day opened) plus the
  probes of the first placement session. `startLevel` = the reading position (§6.5, the displayed level) over the start
  events with the self-rated seed. `progress` = course units with any non-correction event in the whole log minus those in
  the start events (a corrected answer still counts, so it only grows). `unit` = words / patterns / mixed by the course
  kinds. The stamp moment's "before" leaves one session's events out (`beforeSession`).
- **Token** (`railView`, stop units: k = at stop k, k + f = share f toward stop k + 1): the story's position `base` is the
  highest of (a) the visit approach, `(visit − 1) / need` of the way to the current chapter's stop and (b) the furthest
  stop reached (a closed chapter; without a story a visited stop); the count's drive (c) puts it at the furthest city the
  count has opened, and, on the way to the first city not open yet, at `base + min(RAIL_GATE_CAP, met-in-leg / 30) ×
  (stop(city) − base)` (`RAIL_GATE_CAP` 0.95). So it is never behind the story, short of a closed city and at it exactly
  when the count opens it, and a lesson that adds words moves it on. The view also carries `toward = {placeId, learned
  (0…29), total 30, fraction}` for the ticket and the chapter card. Highest over a
  replay of the last `RAIL_REPLAY` (40) visits, so it never moves back as stamps are added; derived, never stored. The
  stamp moment's hop is `railHop` (never backwards on screen).
- **Copy.** A closed city shows `placeLeft` = `30 × k − progress` ("18 more words & patterns"; the Trip's later rows are
  cumulative), the ticket "Tarragona · 12 of 30 words & patterns"; no level, no "locked".
Unit tests (`rail.test.ts`, `placeOpening.test.ts`, `opening.test.ts`): legs per line, the start level, fresh 0 for an
advanced starter, the exact 30 × k boundary, share and cap, arrival at the opening, count as a floor under the visit
approach, placement/legacy/lesson split of the log. Property (`rail.prop.test.ts`, `placeOpening.prop.test.ts`): for any
order of evidence, visits and level changes open places never close, the count never falls, the Journal's and the stamp
moment's token never move back, short of a closed city and at it once the count opens it; the k-th leg opens at exactly
30 × k. Integration (`seedRunner.integration.test.ts`): `cityOpening` with a placement, lessons, a bad lesson, a legacy
tester and `beforeSession`.

---

## 23. Transfer engine and transfer profile (`transfer/TransferEngine.ts`) **[ADR-0022]**

Purpose: adapt the learning path to the learner's **whole repertoire** (every known language with its level) and to the **distance** between those languages and the target. European and Asian targets differ, and so do learners. The profile only changes weights, initial FSRS/learner-model states and aid selection. It **never removes content** and never grants mastery; placement/frontier probing (§6.4) corrects every wrong assumption.

Inputs:
- `repertoire: KnownLanguage[]` (DATA_MODEL §2; includes target packs the learner studies here with `role: 'study'`, `source: 'pack'`; trial packs are never added).
- `packTypology: Typology` (pack manifest, LANGUAGE_PACK_SPEC §2/§8.1) and `typologyOf(lang)` for any known language (`packages/language-data/typology.json`).
- `maps: TransferMap[]` — hand-made pack maps keyed `sourceLang × targetLang` (LANGUAGE_PACK_SPEC §8); missing pairs → `defaultMapFromTypology(source, target)`.

### 23.1 Weights and distance
```ts
LEVEL_WEIGHT = { native: 1.0, C2: 1.0, C1: 0.9, B2: 0.75, B1: 0.55, A2: 0.35, A1: 0.2 };
distance(a: Typology, b: Typology): number {          // 0 = same language, 1 = maximally distant; weights sum to 1
  return 0.30 * familyDist(a, b)                      // same branch 0, same family 0.4, unrelated 1
       + 0.20 * scriptDist(a, b)                      // same script 0; borrowed relation with meaning transfer 0.3; unrelated 1
       + 0.15 * (a.wordOrder === b.wordOrder ? 0 : 1)
       + 0.10 * morphDist(a.morphology, b.morphology) // isolating/agglutinative/fusional/polysynthetic matrix
       + 0.10 * (sameSet(a.prosody, b.prosody) ? 0 : 1)     // tone / pitch-accent / stress
       + 0.05 * (a.gender === b.gender ? 0 : 1)
       + 0.05 * (a.honorifics === b.honorifics ? 0 : 1)
       + 0.05 * (a.articles === b.articles ? 0 : 1);
}
closeness(d) = d <= 0.35 ? 'close' : d <= 0.65 ? 'medium' : 'distant';
sources(rep, target) = rep.filter(k => k.lang !== target.id).map(k => ({
  lang: k.lang, w: LEVEL_WEIGHT[k.level], d: distance(typologyOf(k.lang), target),
  map: curatedMap(k.lang, target.id) ?? defaultMapFromTypology(k.lang, target.id), quality: curatedMap(...) ? 'curated' : 'typology' }));
```
`defaultMapFromTypology` produces only structural entries (grammar-cluster effects from shared features such as word order or articles, phonology difficulties from inventory differences, script relation) — never word-level cognates, which require curated data.

### 23.2 `computeTransferProfile`
```ts
interface TransferProfile {
  sources: { lang: string; weight: number; distance: number; quality: 'curated' | 'typology' }[];
  scriptTracks: Record<string /* target script id */, 'skip' | 'full' | 'meaningKnown'>;
  cognateFastTrack: { unitId: string; fromLang: string; confidence: number }[];
  falseFriends: { unitId: string; fromLang: string; severity: 'high' | 'medium' }[];
  grammarOrdering: 'contrastiveFirst' | 'foundationsFirst' | 'mixed';
  clusterEffects: Record<string /* clusterId */, { effect: 'skip' | 'accelerate' | 'contrast' | 'warn'; fromLang: string }>;
  pronunciationTargets: { unitId: string; weight: number; reason: string }[];   // weight > 1 = emphasise, < 1 = de-emphasise (never 0)
  supportPolicy: Record<ExplanationType, string[]>;   // ordered support languages per explanation type (§23.4)
  expectedHours: { category: 1 | 2 | 3 | 4 | 5; perMilestone: { label: string; from: number; to: number }[]; source: string };
  interferenceWatch: Record<string /* other lang */, 'none' | 'medium' | 'high'>;
  intakeMultiplier: number;                            // multiplies NEW_CAP; 0.85–1.25
  thetaBoost: Partial<Record<Skill, number>>;          // starting-θ boost per skill, ≤ TRANSFER_THETA_BOOST_MAX
  probeOrder: string[];                                // cluster×skill cells, boosted cells first
  notes: Record<string /* unitId */, { fromLang: string; text: Record<string,string> }>;   // "you already know this from X"
  computedAt: number; inputsHash: string;
}

computeTransferProfile(rep: KnownLanguage[], target: Typology, maps: TransferMap[]): TransferProfile {
  const S = sources(rep, target);
  const strongest = maxBy(S, s => s.w * (1 - s.d));                     // closest well-known language

  // 1. Script tracks (generic; tracks are declared by the pack's scriptAids capability)
  const scriptTracks = {};
  for (const ts of target.scripts) {
    if (S.some(s => readsScript(rep, s.lang, ts.id) && s.w >= LEVEL_WEIGHT.B1)) scriptTracks[ts.id] = 'skip';
    else if (target.borrowedScripts.some(r => r.targetScript === ts.id && r.transfers.includes('meaning')
             && S.some(s => readsScript(rep, s.lang, r.sourceScript) && s.w >= LEVEL_WEIGHT.B1))) scriptTracks[ts.id] = 'meaningKnown';
    else scriptTracks[ts.id] = 'full';
  }

  // 2. Cognates and false friends from curated maps (weighted by the source's level)
  const cognateFastTrack = S.flatMap(s => s.map.cognates
      .map(c => ({ unitId: c.unitId, fromLang: s.lang, confidence: c.confidence * s.w }))
      .filter(c => c.confidence >= 0.5));
  const falseFriends = S.flatMap(s => s.map.falseFriends.filter(f => s.w >= LEVEL_WEIGHT.A2)
      .map(f => ({ unitId: f.unitId, fromLang: s.lang, severity: f.severity })));

  // 3. Grammar ordering and cluster effects (closest source wins per cluster; 'contrast'/'warn' beat 'skip')
  const grammarOrdering = closeness(strongest.d) === 'close' ? 'contrastiveFirst'
                        : closeness(strongest.d) === 'distant' ? 'foundationsFirst' : 'mixed';
  const clusterEffects = mergeClusterEffects(S.flatMap(s => s.map.grammar.map(g => ({ ...g, w: s.w * (1 - s.d), fromLang: s.lang }))));

  // 4. Pronunciation targets: phonology entries raise weight for hard contrasts, lower for sounds already in the repertoire
  const pronunciationTargets = target.pronUnits.map(u => ({ unitId: u, weight: clamp(phonologyWeight(u, S), 0.5, 2.0), reason: phonologyReason(u, S) }));

  // 5. Support-language policy (§23.4)
  const supportPolicy = buildSupportPolicy(rep, S, target);

  // 6. Expected hours: FSI-like category from the closest source with weight ≥ 0.75
  const dMin = Math.min(...S.filter(s => s.w >= 0.75).map(s => s.d), 1);
  let category = dMin <= 0.25 ? 1 : dMin <= 0.40 ? 2 : dMin <= 0.55 ? 3 : dMin <= 0.70 ? 4 : 5;
  if (Object.values(scriptTracks).includes('meaningKnown')) category = Math.max(1, category - 1);   // F-24: e.g. zh→ja (d ≈ 0.76)
                                                       // drops from 5 to 4: the script advantage shortens the whole path, not only the script track
  const expectedHours = { category, perMilestone: target.hoursByCategory[category], source: target.hoursSource };   // ranges, shown as estimates

  // 7. Interference watch with other known/studied languages that are close to the target
  const interferenceWatch = Object.fromEntries(S.map(s => [s.lang,
      s.d <= 0.25 && sharesScript(typologyOf(s.lang), target) ? 'high' : s.d <= 0.40 ? 'medium' : 'none']));

  // 8. Intake speed
  const intakeMultiplier = { close: 1.25, medium: 1.0, distant: 0.85 }[closeness(strongest.d)]
                         * (cognateFastTrack.length > 500 ? 1.1 : 1);   // capped to [0.85, 1.25]

  // 9. Starting θ boosts (reading/listening only from cognates and shared script; never speaking/writing beyond half)
  const thetaBoost = {
    reading:   Math.min(TRANSFER_THETA_BOOST_MAX, 10 * coverageShare(cognateFastTrack, target) + (Object.values(scriptTracks).includes('meaningKnown') ? 8 : 0)),
    listening: Math.min(TRANSFER_THETA_BOOST_MAX, 6 * coverageShare(cognateFastTrack, target)),
    written_production: Math.min(TRANSFER_THETA_BOOST_MAX / 2, 4 * coverageShare(cognateFastTrack, target)),
  };

  return { sources: S.map(pick), scriptTracks, cognateFastTrack, falseFriends, grammarOrdering, clusterEffects,
           pronunciationTargets, supportPolicy, expectedHours, interferenceWatch,
           intakeMultiplier: clamp(intakeMultiplier, 0.85, 1.25), thetaBoost,
           probeOrder: orderProbeCells(target.placementOrder, clusterEffects, cognateFastTrack),
           notes: buildNotes(cognateFastTrack, clusterEffects, S), computedAt: now, inputsHash: hash(rep, target.version, maps) };
}
```

### 23.3 Prior boosting (applied once at onboarding and whenever the profile is recomputed; never lowers an existing K)
```ts
applyPriors(tp: TransferProfile, now) {
  // a) script track: the pack maps each track to unit sets and facet emphasis (LANGUAGE_PACK_SPEC §3.17 scriptAids)
  for (const [script, track] of entries(tp.scriptTracks)) pack.scriptAids.applyTrack(script, track);  // e.g. reorder, choose card types

  // b) cognates: low-confidence knowledge + "quick-check" seeding (the first review IS the verification)
  for (const c of tp.cognateFastTrack) {
    const kind = c.confidence >= 0.8 ? 'cognateHigh' : 'cognateMed';
    setKnowledgeIfHigher(c.unitId, 'reading', TRANSFER_PRIOR_K[kind], { source: 'transfer', confidence: 'low' });
    if (kind === 'cognateHigh' && !hasCard(c.unitId)) {
      introduceUnit(c.unitId, { seededBy: 'transfer', facet: 'R', state: 'Review', stability: TRANSFER_SEED_STABILITY_DAYS.cognateHigh,
                                difficulty: 4, due: now, taskVariant: 'quickCheck' });   // due immediately as a quick check
    }
  }
  // shared script with meaning transfer: meaning priors for script units; readings stay unknown (generic: relation.transfers)
  for (const u of pack.scriptAids.unitsWithTransferredMeaning(tp.scriptTracks))
    setKnowledgeIfHigher(u, 'reading-meaning', TRANSFER_PRIOR_K.sharedScriptMeaning, { source: 'transfer', confidence: 'low' });

  // c) grammar cluster effects
  for (const [cluster, e] of entries(tp.clusterEffects)) {
    if (e.effect === 'skip')       boostClusterPrior(cluster, TRANSFER_PRIOR_K.grammarSkip);        // probed early, not assumed known
    if (e.effect === 'accelerate') boostClusterPrior(cluster, TRANSFER_PRIOR_K.grammarAccelerate);
    if (e.effect === 'contrast' || e.effect === 'warn') markContrastCardAtFirstEncounter(cluster, e.fromLang);
  }
  // d) starting θ
  for (const [skill, b] of entries(tp.thetaBoost)) cell(`skill:${skill}`).theta += b;
  // e) false friends: higher frontier weight once their prerequisites are met + contrast card + audit weight (§17)
  for (const f of tp.falseFriends) markInterferenceItem(f.unitId, f.fromLang, f.severity);
}
quickCheck result (the quick-check card is a normal typed recall, not MC): correct & sure → keep seeded state (event kind 'review', normal rating; NOT mastery-eligible unless the
  §8 gap rules hold later); wrong or unsure → reset card to New, K = 0.3, note "looked familiar, but differs".
```
Invariants: transfer never writes `mastery`, never deletes or hides units, never skips a unit's introduction screen for false friends, and every boosted cell is probed (spot-check share applies).

### 23.4 Support-language choice
```ts
type ExplanationType = 'gloss' | 'grammar' | 'pronunciation' | 'falseFriend' | 'culture' | 'register' | 'scriptNote';
chooseSupport(type: ExplanationType, unit: UnitRef, tp: TransferProfile, profile): string {
  // 1. item-specific: the language the item relates to (the false friend's source language, the cognate's source,
  //    the language whose grammar this cluster contrasts with), if the learner reads it at ≥ B2
  const rel = relatedSource(unit, tp);                            // from map entry or clusterEffects
  if (rel && levelOf(profile.repertoire, rel) >= 'B2' && (type === 'falseFriend' || type === 'grammar' || type === 'pronunciation')) return rel;
  // 2. pack map recommendation for this explanation type (TransferMap.supportRecommendation), filtered to known ≥ B2
  const rec = firstKnown(tp.supportPolicy[type], profile.repertoire, 'B2');
  if (rec) return rec;
  // 3. learner's ordered supportLangs, then the closest known language with level ≥ B2, then 'en' if available, then UI language
  return firstAvailable(profile.supportLangs, closestKnown(tp.sources, 'B2'), profile.uiLang);
}
buildSupportPolicy(rep, S, target): per type, sort known languages (≥ B2) by
  score = 0.6 * (1 - distance(lang, target)) + 0.3 * LEVEL_WEIGHT[level] + 0.1 * (lang in profile.supportLangs ? 1 : 0),
  with type overrides from curated maps (e.g. pronunciation explanations prefer the language whose phoneme inventory contains the sound).
Glosses always exist in the pack's `supportLanguages`; if the chosen language is not covered, fall back to the next one.
```

### 23.5 Interference items and contrast cards
- An interference item = a false friend, a look-alike structure (cluster effect `contrast`/`warn`), or a unit with error tag group `INT` from the learner's error bank.
- At first encounter: a contrast card (target form vs. the source-language look-alike, in the support language chosen by §23.4, with one example each), then the normal entry task.
- Scheduling: interference items get frontier weight ×1.3 once prerequisites hold, audit weight `FALSE_FRIEND_AUDIT_WEIGHT`, and one extra held-out transfer probe before mastery can be set.
- Error bank: `INT-<SRC>` tags (source language from the map) create error clozes and raise the item's audit weight.

### 23.6 Interference watch between close languages
`interferenceWatch(a, b)` is symmetric and computed from typology + curated maps between target packs and known languages. Session separation and cooldowns apply only between packs with `role: 'study'`; a trial pack never imposes them. `high`: never in the same session (any length), cooldown `INTERFERENCE_COOLDOWN_HOURS`, contrast module offered (off by default), separate TTS voices enforced, a 1-minute vowel/sound warm-up before audio blocks of the second language if the pack defines one. `medium`: never in the same micro session (≤ 5 min); cooldown applies only to micro sessions. Metric shown to the learner: `INT-<lang>` errors per 100 productions; above 8/100 → new contrastive items paused and the contrast lab offered.

### 23.7 "You already know this from X" note
Shown once on the unit's first encounter if `tp.notes[unitId]` exists: a one-line note in the chosen support language, e.g. "Like German *Information* — same meaning" or "Same character as 学 in Chinese; the Japanese readings are がく / まな(ぶ)". For false friends the note is a warning ("Looks like English *actual*, but means *current*"). Notes are informational; they never replace the retrieval task.

### 23.8 Unit tests (all with pack fixture data; the ES cases are the "Spanish as proof" tests)
1. **DE speaker (native) on ES** → `cognateFastTrack` non-empty from the curated DE→ES map; high-confidence cognates seeded as quick-check cards (stability 4 d, `seededBy: 'transfer'`); `grammarOrdering` = `mixed` or `contrastiveFirst` per distance; ser/estar cluster gets `contrast`; no unit removed.
2. **EN speaker (no CJK) on JA** → `scriptTracks` for the kanji script = `full`, kana = `full`; no meaning priors on kanji units; `expectedHours.category` = 5; intake multiplier 0.85.
3. **ZH speaker (native, reads Hans/Hant) on JA** → kanji script track = `meaningKnown` (readings-first); kanji units get meaning prior 0.75 (low confidence) and readings K stays 0; false-friend kanji words (e.g. 手紙) marked interference; kana track = `full`; `expectedHours.category` = 4 (one below the EN speaker).
4. **Owner repertoire (zh, de, en native-level; fr B1) on ES** → `interferenceWatch.fr` = `high`; FR and ES never in one session when both are study packs; support language for a false friend shared with French = `fr` only if level ≥ B2, else `en`/`de`; DE→ES and EN→ES cognates merged with the higher confidence.
5. **EN speaker on FR** → faux amis from the EN→FR map flagged; `actuel`-type items get contrast cards and audit weight 2.0.
6. **Unmapped pair** (e.g. KO→JA, no curated map) → typology default map: word order SOV match gives `accelerate` on the pack's word-order foundation cluster; `quality: 'typology'`; no cognates.
7. **Correction by probing**: a cognate quick-check answered wrong → card reset to New, K = 0.3; a boosted grammar cluster failing 2 spot checks → K = 0 and subtree reopened (§6.4).
8. **Honest mastery invariant**: after `applyPriors`, `mastery` table is unchanged (property test over random repertoires).
9. **Never removes content**: set of introducible units before and after `applyPriors` is identical (property test).
10. `chooseSupport('pronunciation', …)` for a ZH+DE+EN learner on FR /y/ prefers `de` (map: /y/ ≈ German ü).

### 23.9 Recency, L2 status and error-driven override (property by property) **[P]**
Parked until after the ES pilot (REVIEW D4). Until then §23.1–§23.8 use the static map/typology weights, and `INT-<SRC>` errors act only through §23.5 (contrast cards, audit weight).
Research note (W21 §3): L3-transfer models disagree (L2 Status Factor, Typological Primacy, Cumulative Enhancement, Linguistic Proximity, Scalpel). They converge only on "more than one prior language can be a source, and it varies by property". Therefore the profile's typology/map weights are **priors with low confidence**, and the learner's own errors override them per property. Claims shown to the learner are small: "X may help or interfere here".

Inputs added to `KnownLanguage` (DATA_MODEL §2): `acquisition: 'native' | 'learned'` and `lastActiveAt?` (last session in that pack or self-reported use). `recency = active | recent | dormant` (`RECENCY_INTERFERENCE`).

```ts
// Per (sourceLang, property) where property = a unitId with a map entry, else its clusterId.
interface TransferBelief { a: number; b: number }        // Beta: a = evidence the source influences this property, b = against
priorBelief(src, prop): TransferBelief {
  const base = mapEntryStrength(src, prop) ?? typologyDefault(src, prop);    // 0..1
  const l2 = src.acquisition === 'learned' ? 1.2 : 1.0;                       // L2-status: learned languages intrude more
  const rec = RECENCY_INTERFERENCE[src.recency];
  const m = clamp(base * l2 * rec, 0.05, 0.95);
  return { a: m * TRANSFER_POSTERIOR_PRIOR_N, b: (1 - m) * TRANSFER_POSTERIOR_PRIOR_N };
}
onErrorTagged(err) {                                       // error bank: INT-<SRC> tags and transferFrom from PROMPTS §2/§3
  if (err.transferFrom) belief(err.transferFrom, propertyOf(err)).a += 1;
}
onCorrectContrastItem(prop, sources) { for (const s of sources) belief(s, prop).b += 0.5; }   // correct, sure answer on an interference item
influence(src, prop) = belief.a / (belief.a + belief.b);  // posterior mean, replaces the prior in §23.5–23.6 decisions:
  // influence ≥ 0.5 → contrast card + audit weight; interference watch for (src, target) rises to 'medium' if ≥ 3 properties ≥ 0.6
tipSource(unit): string = argmax over sources with a tip for unit of influence(src, propertyOf(unit)) (ties → chooseSupport order)
```
Interference watch also considers the **most recently active learned language** even if typologically distant (e.g. a learner switching from a Japanese session to a Spanish one): `recent` and `active` learned languages get a soft 1-hour cooldown before production-heavy blocks of another learned target; this is a weight, never a lock.

Unit tests: an English-native learner whose Spanish errors repeatedly carry `transferFrom: 'fr'` ends with `influence(fr, es.cl.VB) > influence(en, es.cl.VB)` after 4 errors; correct contrast answers lower influence; a `dormant` learned language starts with a lower prior than an `active` one; tipSource follows the posterior.

---

## 24. Dialogue waves (two-pass dialogues) (`session/DialogueWaves.ts`) **[P]**

Generic capability `dialogueWaves` (Assimil-style, W21 §5; structure used, no efficacy claim).
```ts
onDialogueCompleted(text, now)  // wave 1 = listen / read / repeat / comprehension (typed questions); units in the dialogue get exposure + R/L events
  schedule wave2(text) at now + rand(WAVE2_MIN_DAYS, WAVE2_MIN_DAYS + 3) days, expiring at WAVE2_MAX_DAYS (then offered once more, never forced)
wave2(text):   // cued production: for each line with productionCue: show/play the support-language cue (language from chooseSupport('gloss')
               // or the learner's cue-language pick), learner says or types the TL line; compare with the original (pack normaliser,
               // accepted variants) → evidence on the W or S facet of the line's target units (normal ratings; this block is single-dialogue,
               // so events are not mastery-eligible per §8.1 rule 6, but they move FSRS and the learner model)
weeklyRevisit: optional "revisit six" rhythm — every 7th dialogue session offers a review of the previous six (setting, off by default)
```
Contexts: wave 1 fits walk/home/commute (audio); wave 2 needs screen or spoken drills (desk/home/walk with self-report). Unit tests: wave 2 never earlier than 4 days; expires at 21 days; cue language follows §23.4 unless the learner picked one; wave-2 events are not mastery-eligible.

---

## 25. Word blending for pasted known-language text (`engine/WordBlend.ts`) **[P]**

Generic capability `wordBlend`. The learner pastes an article in a language they know (any support language with a reverse gloss index). Text stays on the device.
```ts
blend(text, sourceLang, targetPack, dial): BlendedText {
  const tokens = segment(text, sourceLang);                 // Intl.Segmenter fallback
  const candidates = tokens.flatMap(t => reverseGloss(sourceLang, lemma(t)) /* → target unitIds */ )
     .filter(u => hasCard(u, 'R') && R(card(u,'R'), now) >= 0.7);   // only words the learner has already met: recognition support, not teaching
  const share = WORDBLEND_MAX_SHARE * dialScale(dial);        // dial 1: 0.03 … dial 4: 0.12
  pick up to share × tokens.length candidates, spread evenly, no two adjacent, prefer content words;
  render: TL word in place (with `lang` attribute), original word on tap.
}
logging: each blended word shown → kind 'exposure', weight EVIDENCE_WEIGHT.exposure, facet R; FSRS untouched; never a review, never mastery.
```
Unit tests: only units with existing R cards are blended; no adjacent blends; share bounds per dial; events are exposures with no rating.

---

## 26. Introductions, jump-ahead, clean run and learner-facing checks (`engine/IntroService.ts`, `engine/ChallengeService.ts`, `engine/VocabSizeTest.ts`)

Closes the blueprint features that had no algorithm (REVIEW F-07, F-14). All of them are generic; packs only supply data (pseudowords, notice spans).

### 26.1 First-encounter sequence for new grammar and chunks (guess-first + notice step)
```ts
introduce(unit, ctx): Block[] {
  if (ctx.mode !== 'screen') return [];                                  // new grammar is introduced on screen only
  const steps = [];
  if (PRETEST.enabled(unit)) steps.push(pretest(unit));                  // 1. guess-first: one typed item in a practice context,
                                                                         //    "I don't know" allowed; event kind 'pretest'
  steps.push(explanation(unit));                                         // 2. 1-screen explanation (support language per dial);
                                                                         //    "you already know this from X" note, contrast card if interference item
  steps.push(...notice(unit, NOTICE_ITEMS));                             // 3. recognition in context (F-14): 2 practice contexts;
                                                                         //    the learner taps the span that carries the meaning given
                                                                         //    in the support language, then hears the sentence
  steps.push(entryTask(unit));                                           // 4. first typed attempt (entry facet W): a normal review
  return steps;
}
```
- `pretest` events: weight `EVIDENCE_WEIGHT.pretest` (0.3) to the learner model, FSRS untouched (card stays New), never mastery-eligible. A correct-and-sure pretest collapses the explanation to one line ("Looks familiar — tap for the full explanation"); it never skips step 4.
- Notice items: logged as `exposure` (weight 0.15) on facet R of the unit; FSRS untouched; never mastery-eligible. The span tap is not multiple choice (no options are offered; any span can be tapped) and is not evidence of recall.
- Lexemes: pretest off by default (`PRETEST`); listening-first entry per §2.2.
Unit tests: pretest never changes FSRS; pretest correct+sure collapses the explanation but keeps the entry task; notice events are exposure; no notice step in audio contexts; lexeme with `lexemeEntry: 'listen'` starts with an L task.

### 26.2 Jump-ahead challenge with probation ("no cut-off at levels")
The learner can open **any** unit, cluster or milestone band at any time (prerequisites are soft, §6.2). "Test me out of this" offers a challenge instead of working through the band:
```ts
challenge(scope: { cluster?: string; band?: [number, number]; skill?: Skill /* omitted = mixed across skills */ }, rng): ChallengeSet {
  if (lastChallenge(scope) within JUMP_AHEAD.cooldownDays) return offerLater();
  items = sample(unitsIn(scope).filter(notIntroducedOrNotMastered), JUMP_AHEAD.items /* 10–15 */, stratified by cluster, difficulty and skill)
  formats: production (typed, or spoken via the routes of §3.1) plus listening items; contexts: practice contexts never shown before, mixed order, no headers
}
score = count(correct && sure && rt !== 'slow') / n
pass (score ≥ JUMP_AHEAD.pass = 0.80):
  for each unit u in scope with d ≤ max(d of the passed items):
    introduce u with its entry card seeded: state Review, stability JUMP_AHEAD.seedStabilityDays (10), seededBy 'challenge',
    probationUntil = now + JUMP_AHEAD.probationDays (14); ancestors K = 0.75 (source 'probe', confidence 'low')
  LearnerModel.update(...) with weight 1.0 per item (kind 'challenge')
during probation: the first review of a seeded card is a normal review; a failure (rating 1) resets that card to New,
  sets K = 0.3 and gives the unit the normal first-encounter sequence (§26.1) next time; other units keep their seed
fail: nothing is lost; missed items are queued as guess-first introductions (§26.1) with frontier weight ×1.5 for 14 days; copy "Not yet — these are the ones to look at"
```
- Challenge events never set mastery; seeded units must earn it through §8 like any unit.
- The same mechanism powers "I know this" on a single unit (n = 1 item, pass = correct and sure) and the placement result.
Unit tests: pass at 12/15 seeds the scope with stability 10 and probation 14 d; 11/15 fails without lowering any K except via the Elo update and queues the missed units as guess-first introductions; a probation failure resets only that card; challenge never writes `mastery`; cooldown 7 d per scope.

### 26.3 Clean run before a deeper spiral pass (the "Kumon gate", soft)
Right before the first introduction of a unit with `spiralOf`, the session inserts a 2-minute block (`CLEAN_RUN`): 4–6 quick typed items of the earlier pass(es) in mixed contexts. *Clean* = every item correct, sure and not slow.
- Clean → the deeper pass is introduced in the same session.
- Not clean → the deeper pass is postponed by `CLEAN_RUN.postponeDays` (2) and the missed earlier-pass items are re-queued; the learner can always tap "Show it anyway". It is a suggestion, never a lock.
- Events are normal reviews (FSRS moves); the block is single-thread, so they are not mastery-eligible (§8.1 rule 6).
Unit tests: clean run inserted only before a spiral unit's first introduction; one slow item → not clean; "Show it anyway" introduces the unit; events not eligible.

### 26.4 Misconception flag (sure + wrong)
`evaluate` (§3.3) marks a wrong answer given as *sure* with `misconception: true`. Effects: (1) after feedback, a short contrast card shows the learner's form next to the target form with the reason; (2) the item is re-asked after 3–5 other items in a different context (once per session, `REASK_MAX_PER_SESSION`; §9.4); (3) its next two scheduled reviews use contexts not shown before; (4) the error bank gets an entry (`source: 'review'`, tag from the answer checker's diagnosis); (5) it counts in the over-confidence calibration (§3.4). Unsure-and-wrong gets only the normal feedback.
Unit tests: sure+wrong sets the flag and creates one error-bank row; unsure+wrong does not; re-ask position 3–5; next two reviews use unseen contexts.

### 26.5 Evening new, morning review (soft preference)
With the setting "New items in the evening" (default on): after `eveningFromHour` (17:00 local) the new-item share of a session is weighted ×1.2 (within the daily budget of §15); before `morningUntilHour` (12:00) of the next local day, items introduced the previous evening that are due get a priority bonus of +0.3 in the due queue, so their first review tends to land in the morning. Morning sessions still introduce new items and evening sessions still review; nothing is blocked.
Unit tests: weight applied only after 17:00; bonus only for items introduced after 17:00 on the previous day; daily budget unchanged.

### 26.6 Prompt rotation across support languages and modes
**[ADR-0059]** The learner now has ONE help language (the app language), so the cue language does not rotate in the app: `supportLangs` passed to the engine is `[uiLang]`. The rotation below still applies to cue modes and stays in the engine for a future multi-language option.
For tasks that show a cue (gloss, translation cue, situation line), `chooseCue(unit, facet, profile, rng)` rotates: cue language over the learner's support languages known at ≥ B2 that the pack's glosses cover (e.g. zh, de, en for the owner), and cue mode over text gloss, TL paraphrase (dial ≥ 3, where the pack has one), audio cue and situation picture. Score = 1 + `CUE_ROTATION_BONUS` (0.3) if the language differs from the unit's last cue + 0.3 if the mode differs; ties by `rng`. False-friend and grammar explanations still follow §23.4. The cue language never affects grading.
Unit tests: three consecutive reviews of a unit use at least two cue languages when three are available; a language below B2 is never used; explanation language follows §23.4.

### 26.7 Monthly yes/no vocabulary test with pseudowords
Offered every `offerEveryDays` (28–35) per study pack (and once in placement), never forced; 3 minutes: 60 items = 48 real lemmas sampled across the pack's frequency bands + 12 pseudowords from the pack (`LanguagePack.vocabTest.pseudowords`, ≥ 100 phonotactically legal non-words checked against the pack dictionaries at build time; LANGUAGE_PACK_SPEC §3.18). The learner taps "I know it" / "No".
```ts
hit = yesReal / 48; fa = yesPseudo / 12;
if (fa > YESNO_TEST.maxFalseAlarm) return { discarded: true, note: "Too many yes to made-up words — try again another day" };
corrected = (hit - fa) / (1 - fa);                                      // simple correction for guessing
estimate per band → vocabulary-size estimate with a range (Progress, "estimate")
for real lemmas answered "yes": setKnowledgeIfHigher(unit, 'reading', corrected * YESNO_TEST.priorK, { source: 'probe', confidence: 'low' })
```
Updates only priors (weight 0.5 in the learner model for `skill:reading`); never FSRS, never mastery.
Unit tests: false-alarm rate 4/12 discards the result; corrected score formula; no FSRS or mastery change.

### 26.8 Not in v1
On-phone FSRS parameter optimisation is **[P]** (later than M8; DATA_MODEL `fsrsParams` stays for it). Until then all profiles use ts-fsrs default parameters.
