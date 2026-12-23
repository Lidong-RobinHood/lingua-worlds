// ALGORITHMS §0: the single source of engine parameters. Changing any default bumps
// ENGINE_PARAMS_VERSION and updates ALGORITHMS §0 (golden rule 13).
// Only the parameters used by code built so far are listed; later milestones add theirs.
import type { FacetCode, Profile, TaskFormat } from '../model/enums';

export const ENGINE_PARAMS_VERSION = 24;

export const DAY_START_HOUR = 4;

export const RETENTION: Record<Profile, number> = { grow: 0.9, maintain: 0.85, pause: 0.8 };
export const RETENTION_FLOOR = 0.8;
export const CULTURE_RETENTION_DELTA = -0.05;
export const BACKLOG_RETENTION_DROP = 0.03;
export const MAX_INTERVAL_DAYS = 365;
export const ENABLE_FUZZ = true;
export const ENABLE_SHORT_TERM = true;

export const FACET_UNLOCK_STABILITY_DAYS = 7;
export const UNLOCKED_FACET_NEW_COST = 0.5;
export const OVERDUE_GUARANTEE_DAYS = 3;
export const ROTATION_RECENT_K = 3;
export const PRODUCTION_ADJACENT_AFTER = 2;
export const REGISTER_TRAP_PROB = 0.05;
export const CUE_ROTATION_BONUS = 0.3;

export const EST_SEC: Record<FacetCode, number> = { R: 8, L: 10, W: 20, S: 15, D: 10, V: 15, A: 6, C: 25, P: 30, H: 25 };

export const COLD_RT_MEDIAN_MS: Record<TaskFormat, number> = { choice: 4000, typedShort: 9000, typedSentence: 20000, spoken: 12000, pieces: 9000 };
export const ABS_SLOW_MS: Record<TaskFormat, number> = { choice: 15000, typedShort: 30000, typedSentence: 90000, spoken: 40000, pieces: 30000 };
export const RT_WINDOW = 200;
export const RT_FAST_Q = 0.25;
export const RT_SLOW_Q = 0.9;
export const RT_LENGTH_FACTOR_PER_CHAR = 0.04;
/** Below this many correct responses, cold-start medians are used (ALGORITHMS §3.2). */
export const RT_MIN_SAMPLES = 30;

export const EVIDENCE_WEIGHT = {
  review: 1.0,
  audit: 1.0,
  transfer: 1.0,
  probe: 1.0,
  challenge: 1.0,
  self_report: 0.6,
  selfCompare: 0.6,
  pretest: 0.3,
  exposure: 0.15,
  mock: 0.3,
  slowCorrect: 0.7,
  /** ADR-0047: a correct word-pieces answer (Hard, never mastery-eligible). */
  pieces: 0.5,
  /** ADR-0061 grammar quiz ("counts a little"): a right answer is Hard, a miss is Again; never mastery-eligible. */
  quiz: 0.5,
  quizMiss: 0.5,
} as const;

/** ADR-0061 grammar quiz (ENGINE_PARAMS_VERSION 10): questions per round (the five types mixed, met units only). */
export const QUIZ = { items: 8 } as const;
/** ADR-0064 (ENGINE_PARAMS_VERSION 11): items per "Practise these" (mistakes) and per Library level round (met units). */
export const DRILL = { items: 8 } as const;
/** ADR-0096 (ENGINE_PARAMS_VERSION 23): the quick Revise round over everything met (words and grammar). `items` per
 * round, at most `mistakes` of them open mistakes, a unit whose recall chance is at or above `strongAt` is not drilled. */
export const REVISE = { items: 5, mistakes: 2, strongAt: 0.95 } as const;
/** ADR-0108 (ENGINE_PARAMS_VERSION 24): a round of one level. At least `fresh` of the REVISE.items places go to units never
 * asked before while there are any; `spare` further candidates get their sentences in the same request batch, so a unit
 * without a usable sentence is replaced without a second one. A card seeded here falls due 0 to spreadDays − 1 days later
 * than the §26.2 seed (by unit id, probation moved alike), so an evening of revising does not fill one day's lesson. */
export const REVISE_LEVEL = { fresh: 2, spare: 5, spreadDays: 21 } as const;

/** ADR-0047: reviews below this FSRS stability (days) are offered word pieces on screen; addendum 4 (owner 16 Dec 2026,
 * ENGINE_PARAMS_VERSION 17): pieces come first until an item is well learned (was 2). */
export const PIECES_MAX_STABILITY_DAYS = 21;
/** ADR-0047: distractor pieces added to the answer's own pieces (2 for answers of ≤ 2 pieces, else 3). */
export const PIECES_DISTRACTORS = { min: 2, max: 3 } as const;
/** ADR-0047 comfort cap (owner: learner comfort): answers needing more pieces than this stay typed. */
export const PIECES_MAX_NEEDED = 8;
/** ADR-0047 addendum 3 (ENGINE_PARAMS_VERSION 8): one word is cut only at hyphens/apostrophes, into at most this many
 * parts; never into letter chunks (replaces PIECES_CHUNK and PIECES_WHOLE_WORD_MAX). */
export const PIECES_MAX_PARTS = 6;
/** ADR-0055 addendum (ENGINE_PARAMS_VERSION 6): the optional "Say it" moment is offered only on a line short enough to
 * repeat after one hearing — model clip up to maxMs, text up to maxTokens (words, or ~2 characters without spaces). */
export const SAY_IT = { maxMs: 8000, maxTokens: 24 } as const;

export const OVERCONFIDENCE = { window: 100, alertRate: 0.15, explicitAnswers: 50 } as const;

export const MASTERY_RECALLS = 2;
export const MASTERY_MIN_GAP_DAYS = 7;
export const MASTERY_TRANSFERS = 1;
export const MASTERY_RELAPSE_WINDOW_DAYS = 30;
export const PERCEPTION_MASTERY = { minGapDays: 7, minTrials: 10, minAccuracy: 0.9, minTalkers: 2, transferAccuracy: 0.8 } as const;

export const MIN_CONTEXTS = { tracked: 6, receptiveOwn: 2, user: 3 } as const;

/** M1 sessions: due reviews first, then new units in curriculum order (ROADMAP M1). */
export const SESSION_MINUTES_SCREEN = [2, 5, 15, 30, 60] as const;
export const NEW_CAP: Record<Profile, number> = { grow: 20, maintain: 6, pause: 0 };
export const CAR_MIN_STABILITY_DAYS = 7;

/** Ring-buffer sizes (DATA_MODEL §2). */
export const REQUEST_LOG_MAX = 1000;
export const APP_ERRORS_MAX = 500;

// ---- learner model and frontier (ALGORITHMS §6; pack values come from the curriculum manifest `frontier`)
export const FRONTIER_TAU = 7;
export const GUESS = { mc4: 0.25, mc2: 0.5, typed: 0.02, spoken: 0.02 } as const;
export const SLIP = 0.03;
export const THETA_K = { early: 4, late: 2, floor: 1.5 } as const;
/** Fallback per facet when the pack has no skill offset (ALGORITHMS §0). */
export const SKILL_OFFSET_FALLBACK = { R: 0, L: 4, W: 6, S: 8, D: 4, V: 6, A: 2, C: 0, P: 8, H: 10 } as const;
export const STRETCH_LOW_DEFAULT = 0.4;
export const PREREQ_K_OWN_DEFAULT = 0.4;
export const STRETCH_MAX_SHARE = 0.1;
export const SPOT_CHECK_SHARE = 0.125;
export const NEAREST_FALLBACK = { jumpEvery: 3, jumpMinCorrect: 2, jumpMax: 8 } as const;
export const MINI_PLACEMENT = { minutes: 5, itemsPerSkill: 6, skills: ['written_production', 'reading'] } as const;
export const MAX_CLUSTER_RUN = 3;
export const NEW_SYNONYM_MIN_GAP = 3;
export const RECEPTION_ONLY_PRODUCTIVE_DISCOUNT = 10;

// ---- workload (ALGORITHMS §14–§16)
export const REVIEW_SHARE_CAP = 0.65;
export const BACKLOG_MILD = 1.0;
export const BACKLOG_SEVERE = 2.0;
export const BACKLOG_EXIT_OK_DAYS = 3;
export const RESCUE_AT_LAPSES = 2;
export const LEECH_AT_LAPSES = 3;
export const RESCUE_PER_SESSION = 3;
export const RESCUE_PER_DAY = 5;
export const PARK_DAYS = 7;
export const HINT_FADE_REVIEWS = 2;
/** ADR-0053: pack memory hooks shown per unit on the new-item card, after a miss and in the Library (ENGINE_PARAMS_VERSION 5). */
export const MEMORY_HOOKS_SHOWN = 2;

// ---- session builder and immersion floor (ALGORITHMS §9)
// firstOfDay: one scene closest to this window (ADR-0068, version 12), never a second scene to fill it
export const OPENER_SEC = { firstOfDay: [10, 20], later: [0, 5] } as const;
export const NATURAL_MOMENT_MIN = { audioSec: { 2: 8, 5: 15, long: 45 }, textTokens: { 2: 25, 5: 50, long: 150 } } as const;
/** Planning estimates for floor items (§9.5 filler durations) and the §26.1 first-encounter steps. */
export const FLOOR_EST_SEC = { culture: 10, echo: 20, explanation: 20, notice: 8 } as const;

/** ALGORITHMS §26.1: unit kinds that get the guess-first pretest at first encounter on screen (lexemes: off). */
export const PRETEST_KINDS: readonly string[] = ['grammar', 'chunk'];
/** ALGORITHMS §26.1: recognition-in-context items before the first typed attempt on new grammar. */
export const NOTICE_ITEMS = 2;

/** ALGORITHMS §26.5 evening new / morning review (soft preference; setting "New items in the evening", default on). */
export const EVENING = { eveningFromHour: 17, morningUntilHour: 12, newWeight: 1.2, morningFirstReviewBonus: 0.3 } as const;

// M4: audits / plateau / why
/** ALGORITHMS §17 weekly audits: n = clamp(round(AUDIT_SHARE · mastered), AUDIT_MIN, AUDIT_MAX) (all when fewer than AUDIT_MIN). */
export const AUDIT_SHARE = 0.05;
export const AUDIT_MIN = 3;
export const AUDIT_MAX = 10;
export const AUDIT_PER_SESSION = 2;
/** §17, §23: sampling weight multiplier for interference (false-friend) items. */
export const FALSE_FRIEND_AUDIT_WEIGHT = 2.0;
/** §17 sampling weight: (1 + daysSince(lastAuditAt ?? masteredAt) / AUDIT_AGE_DAYS) · (1 + 1 / (1 + auditPasses)). */
export const AUDIT_AGE_DAYS = 30;
/** §17: units without held-out contexts are audited with a context not shown in the last N days. */
export const AUDIT_FRESH_CONTEXT_DAYS = 30;
/** §17: honestMasteryRate looks at the last N ISO weeks. */
export const AUDIT_RATE_WEEKS = 12;
/** ALGORITHMS §18 plateau detector. */
export const PLATEAU_WINDOW_DAYS = 28;
export const PLATEAU_THETA_SLOPE = 1.0;
export const PLATEAU_COOLDOWN_DAYS = 14;
export const PLATEAU = {
  practisingShare: 0.7,
  tagMinCount: 3,
  topTags: 3,
  masteredMinB: 10,
  masteredDropShare: 0.5,
  maxActions: 2,
  stretchTarget: 0.8,
  stretchDays: 7,
} as const;
/** ALGORITHMS §19 "Why?" probes. */
export const WHY_PROB = 0.15;
export const WHY_MAX_PER_SESSION = 2;
export const WHY_UNIT_COOLDOWN_DAYS = 14;
export const WHY_UNIT_KINDS: readonly string[] = ['grammar', 'variant', 'pragmatics', 'chunk'];
/** §19: learner-model weight of the logged 'why' event (it never carries a rating, so FSRS and mastery ignore it). */
export const WHY_LEARNER_WEIGHT = { self: 0.3, ok: 1.0, partial: 1.0, wrong: 1.0 } as const;
// M4: coverage / error bank / budget
/** ALGORITHMS §7: a lemma counts as known when R (or K) ≥ this. */
export const COVERAGE_KNOWN_R = 0.9;
/** ALGORITHMS §7 lower bounds of the bands (below `intensive` = challenging). */
export const COVERAGE_BANDS = { comfort: 0.98, standard: 0.95, intensive: 0.9 } as const;
/** ALGORITHMS §7: a grammar point counts as known at K ≥ 0.6; the band uses min(lexical, grammar + 0.05). */
export const COVERAGE_GRAMMAR_K = 0.6;
export const COVERAGE_GRAMMAR_SLACK = 0.05;
/** TEST_PLAN E8 (M3, ADR-0042): a captured word stays "learning" until it has this many example sentences. */
export const CAPTURE_LEARNING_CONTEXTS = 3;
/** ALGORITHMS §13: error-cloze sources, focus window / top-N, recurrence threshold (pieces > 3), feedback cap per piece. */
export const ERROR_CLOZE_SOURCES: readonly string[] = ['writing', 'conversation', 'speaking'];
export const ERROR_FOCUS_WINDOW_DAYS = 28;
export const ERROR_FOCUS_TOP = 3;
export const ERROR_RECURRENCE_PIECES = 3;
export const ERROR_FEEDBACK_MAX_CATEGORIES = 3;
/** ALGORITHMS §15 forecast: horizon, week-1 peak ≤ 1.5 × review budget, a new card = 2 reviews on day 0, Again depth ≤ 3. */
export const FORECAST_HORIZON_DAYS = 30;
export const FORECAST_PEAK_DAYS = 7;
export const FORECAST_PEAK_FACTOR = 1.5;
export const NEW_CARD_INTRO_REVIEWS = 2;
export const NEW_CARD_AGAIN_DEPTH = 3;
// M4: allocator / deep template
/** ALGORITHMS §0 / §9.3: audio episode budgets (ADR-0003). */
export const EPISODE_MINUTES = [10, 15, 20, 30, 45] as const;
/** ALGORITHMS §0: language blocks per session budget (one language per block). */
export const MAX_BLOCKS: Readonly<Record<number, number>> = { 2: 1, 5: 1, 10: 1, 15: 2, 20: 2, 30: 2, 45: 3, 60: 3 };
/** ALGORITHMS §0: minutes the floor slots cost per budget (subtracted before strand minutes are assigned). */
export const FLOOR_OVERHEAD_MIN: Readonly<Record<number, number>> = { 2: 0.4, 5: 0.8, 10: 1, 15: 1.2, 20: 1.5, 30: 2, 45: 2.5, 60: 3 };
/** ALGORITHMS §0: smallest strand chunk; MIN_BLOCK_MINUTES_MICRO when the budget is ≤ MICRO_BUDGET_MAX. */
export const MIN_BLOCK_MINUTES = 5;
export const MIN_BLOCK_MINUTES_MICRO = 2;
export const MICRO_BUDGET_MAX = 5;
/** ALGORITHMS §0 / §10 deadline ramp: starts 10 weeks before, weight up to 1 + RAMP_MAX. */
export const RAMP_START_WEEKS = 10;
export const RAMP_MAX = 1.0;
/** ALGORITHMS §0 / §10 / ADR-0017: soft cooldown between study packs with interference watch ≥ medium. */
export const INTERFERENCE_COOLDOWN_HOURS = 4;
/** ALGORITHMS §10 score weights: 0.5·risk + 0.3·deficit·pw + 0.2·deadline − 0.3 when a cooldown is active. */
export const ALLOCATOR_SCORE = { risk: 0.5, deficit: 0.3, deadline: 0.2, cooldownPenalty: 0.3 } as const;
/** ALGORITHMS §10 profile weight `pw`. */
export const PROFILE_WEIGHT: Readonly<Record<Profile, number>> = { grow: 1.0, maintain: 0.5, pause: 0.25 };
/** ALGORITHMS §10: pause languages get half review weight in the review split. */
export const PAUSE_REVIEW_WEIGHT = 0.5;
/** ALGORITHMS §10: buffer between two language blocks. */
export const LANG_SWITCH_BUFFER_SEC = 30;
/** ALGORITHMS §10: "Explain" returns 1–3 short sentences. */
export const EXPLAIN_MAX_LINES = 3;
/** ALGORITHMS §11 deep-session template time boxes in minutes (45-min core; 30 min = no fluency, input 10 min,
 *  the other boxes scaled to fit 30 — see the module header of session/DeepSessionTemplate.ts). */
export const DEEP_TEMPLATE_MIN = {
  45: { opener: 1, warmup: 4, input: 15, language: 10, output: 10, fluency: 4, close: 1 },
  30: { opener: 1, warmup: 3, input: 10, language: 7.5, output: 7.5, fluency: 0, close: 1 },
} as const;
/** ALGORITHMS §11: a 60-min session = 45-min core + a 15-min second input block or second-language block. */
export const DEEP_EXTENSION_MIN = 15;
/** ALGORITHMS §11: soft, dismissible break prompt. */
export const DEEP_BREAK_PROMPT_MIN = 25;
/** ALGORITHMS §11 meaning-focused input and output blocks. */
export const DEEP_OUTPUT = { words: [120, 200], speakMinutes: [3, 4], rewriteWorst: 2 } as const;
export const DEEP_INPUT = { maxQuestions: 3, questionSec: 30 } as const;
/** ALGORITHMS §11 close block planning estimates (capture captured items, one-line "today I can…"). */
export const DEEP_CLOSE_SEC = { capture: 15, canDo: 20 } as const;
// M4: placement / challenge / vocab test
/**
 * ALGORITHMS §6.4 full placement. The numbers are the ones written in §6.4's text (the §0 table names only
 * SPOT_CHECK_SHARE); `minutes` are the onboarding choices, `cellBudgetItems` the runCell default.
 */
export const PLACEMENT = {
  minutes: [10, 20, 40],
  cellBudgetItems: 4,
  ancestorNearDist: 3,
  ancestorKNear: 0.85,
  ancestorKFar: 0.75,
  seedStabilityDays: 10,
  seedDifficulty: 5,
  descendantKCap: 0.3,
  spotCheckFailures: 2,
  remedialMinutes: [3, 5],
  knowThisK: 0.85,
  showEasierStep: 5,
  reprobeEveryDays: [28, 42],
  reprobeMinutes: 10,
} as const;
/** ALGORITHMS §0 / §26.2 jump-ahead challenge (`items` 10–15 → itemsMin/itemsMax); extra fields from §26.2's text. */
export const JUMP_AHEAD = {
  itemsMin: 10,
  itemsMax: 15,
  pass: 0.8,
  probationDays: 14,
  seedStabilityDays: 10,
  cooldownDays: 7,
  ancestorK: 0.75,
  probationFailK: 0.3,
  missedFrontierWeight: 1.5,
  missedBoostDays: 14,
} as const;
/** ALGORITHMS §0 / §26.3 clean run (`items` 4–6 → itemsMin/itemsMax). */
export const CLEAN_RUN = { seconds: 120, itemsMin: 4, itemsMax: 6, postponeDays: 2 } as const;
/**
 * ALGORITHMS §0 / §26.7 yes/no vocabulary test (`offerEveryDays` 28–35 → min/max). `modelWeight` and `minutes`
 * are from §26.7's text; `rangeZ` sets the displayed estimate range (normal approximation, ≈ 95 %).
 */
export const YESNO_TEST = {
  real: 48,
  pseudo: 12,
  offerEveryDaysMin: 28,
  offerEveryDaysMax: 35,
  maxFalseAlarm: 0.25,
  priorK: 0.6,
  modelWeight: 0.5,
  minutes: 3,
  rangeZ: 1.96,
} as const;
// M4: register / calendar / fun / transfer
// ---- register service (ALGORITHMS §20; §0 REGISTER_VARIANT_NEW_SHARE / SLANG_PER_SESSION, PRODUCTION_ADJACENT_AFTER)
export const REGISTER_VARIANT_NEW_SHARE = 0.15;
export const SLANG_PER_SESSION = 2;
/** §20 production gate: D stability (either route) in days. */
export const REGISTER_GATE_D_STABILITY_DAYS = 7;
/** §20 "How natives say it" default layer by displayed listening position: < 20 textbook first; 20–50 natural first; > 50 natural only. */
export const NATURAL_LAYER_POSITION = { textbookBelow: 20, naturalOnlyAbove: 50 } as const;

// ---- culture calendar (ALGORITHMS §21; CONTENT_PIPELINE §5.6 window [-7, +3])
export const CALENDAR_WINDOW_DAYS = { before: 7, after: 3 } as const;

// ---- practice trail, collectibles, quests (ALGORITHMS §22)
/** A run continues while every rolling 7-day window has ≥ 5 practised days (≤ 2 automatic rest days). */
export const TRAIL_RUN = { windowDays: 7, minDays: 5 } as const;
export const QUESTS_PER_WEEK = 3;
/** §22 real-milestone collectibles: mastered-word counts (spec example: 100) and the first conversation of ≥ 10 minutes. */
export const COLLECTIBLE_MASTERED_WORDS: readonly number[] = [100];
export const COLLECTIBLE_CONVERSATION_MINUTES = 10;

// ---- transfer engine (ALGORITHMS §0 and §23.1–§23.8)
export const TRANSFER_PRIOR_K = { cognateHigh: 0.7, cognateMed: 0.55, sharedScriptMeaning: 0.75, grammarSkip: 0.65, grammarAccelerate: 0.5 } as const;
export const TRANSFER_SEED_STABILITY_DAYS = { cognateHigh: 4, sharedScriptMeaning: 6 } as const;
export const TRANSFER_THETA_BOOST_MAX = 15;
/** §23.1 LEVEL_WEIGHT. */
export const TRANSFER_LEVEL_WEIGHT = { native: 1.0, C2: 1.0, C1: 0.9, B2: 0.75, B1: 0.55, A2: 0.35, A1: 0.2 } as const;
/** §23.1 distance weights (sum 1). */
export const TRANSFER_DISTANCE_WEIGHTS = { family: 0.3, script: 0.2, wordOrder: 0.15, morphology: 0.1, prosody: 0.1, gender: 0.05, honorifics: 0.05, articles: 0.05 } as const;
/** §23.1 familyDist / scriptDist values. */
export const TRANSFER_FAMILY_DIST = { sameBranch: 0, sameFamily: 0.4, unrelated: 1 } as const;
export const TRANSFER_SCRIPT_DIST = { same: 0, borrowedMeaning: 0.3, unrelated: 1 } as const;
/**
 * §23.1 morphDist matrix (spec names the matrix, not its cells): identical 0; agglutinative–fusional 0.5;
 * agglutinative–polysynthetic 0.5; fusional–polysynthetic 0.75; isolating vs any other type 1.
 * Reproduces the spec's worked value zh→ja d ≈ 0.76 (F-24).
 */
export const TRANSFER_MORPH_DIST = { aggFus: 0.5, aggPoly: 0.5, fusPoly: 0.75, isolatingOther: 1 } as const;
/** §23.1 closeness(d): ≤ 0.35 close, ≤ 0.65 medium, else distant. */
export const TRANSFER_CLOSENESS = { close: 0.35, medium: 0.65 } as const;
/** §23.2 step 6: FSI-like category upper bounds of dMin for categories 1–4 (else 5); sources with weight ≥ 0.75. */
export const TRANSFER_HOURS_CATEGORY = { maxD: [0.25, 0.4, 0.55, 0.7], minWeight: 0.75 } as const;
/** §23.2 step 7: interference watch thresholds (high also needs a shared script). */
export const TRANSFER_INTERFERENCE_D = { high: 0.25, medium: 0.4 } as const;
/** §23.2 step 8: intake multiplier. */
export const TRANSFER_INTAKE = { close: 1.25, medium: 1.0, distant: 0.85, manyCognates: 500, manyCognatesFactor: 1.1, min: 0.85, max: 1.25 } as const;
/** §23.2 step 2 / §23.3 b: cognate fast-track threshold and the cognateHigh cut. */
export const TRANSFER_COGNATE = { minConfidence: 0.5, highFrom: 0.8 } as const;
/** §23.2 step 9: θ boost coefficients (× coverage share; +8 reading for a meaningKnown track); written ≤ MAX/2. */
export const TRANSFER_THETA_BOOST_COEF = { reading: 10, readingMeaningKnown: 8, listening: 6, writtenProduction: 4 } as const;
/**
 * §23.2 step 4: pronunciation weight = 1 + Σ source weight × delta(difficulty), clamped to [0.5, 2.0].
 * The clamp is from the spec; the per-difficulty deltas are not specified there (reported as an open question).
 */
export const TRANSFER_PRON_WEIGHT = { min: 0.5, max: 2.0, hard: 0.5, interference: 0.75, easy: -0.5 } as const;
/** §23.4 buildSupportPolicy score = 0.6 (1 − d) + 0.3 level weight + 0.1 preferred support language; minimum level B2. */
export const TRANSFER_SUPPORT_SCORE = { closeness: 0.6, level: 0.3, preferred: 0.1, minLevel: 'B2' } as const;
/** §23.2 step 3: a source must know a language at ≥ A2 for its false friends to count; script tracks need ≥ B1. */
export const TRANSFER_MIN_LEVEL = { falseFriend: 'A2', scriptReader: 'B1' } as const;
/** §23.3 quick check failed (wrong or unsure): card back to New, K = 0.3. Seed difficulty of transfer cards. */
export const TRANSFER_QUICKCHECK_FAIL_K = 0.3;
export const TRANSFER_SEED_DIFFICULTY = 4;
/** §23.5 interference items: frontier weight once prerequisites hold. */
export const INTERFERENCE_FRONTIER_WEIGHT = 1.3;
/** §23.6 INT-<lang> errors per 100 productions above which new contrastive items pause and the contrast lab is offered. */
export const INTERFERENCE_PAUSE_PER_100 = 8;
/** §23.6 "medium" interference: separation only for micro sessions (≤ 5 min). */
export const INTERFERENCE_MICRO_MAX_MINUTES = 5;
/** §6.4 / §23.8 test 7: spot-check failures on a boosted cluster before K = 0 and the subtree reopens (descendants' K ≤ 0.3). */
export const SPOT_CHECK_FAILS_TO_REOPEN = 2;
export const REOPEN_DESCENDANT_K_MAX = 0.3;
// M5: providers / prompts
/** ALGORITHMS §0 / §3.1: per-pack STT accuracy check (ADR-0034). */
export const STT_CHECK = { utterances: 40, correctUtterances: 20, wrongUtterances: 20, acceptCorrect: 0.95, rejectWrong: 0.9 } as const;
/** PRIVACY §4: passphrase vault (PBKDF2-SHA-256, 16-byte salt, lock after 15 min idle). */
export const VAULT_KDF = { iterations: 600_000, saltBytes: 16, idleLockMin: 15 } as const;
/** PROMPTS §8 default temperatures; `low` JSON reliability lowers grading to 0.2. */
export const PROMPT_TEMPERATURE = { grading: 0.2, conversation: 0.7, hooks: 0.8, lowReliability: 0.2, corner: 0.7 } as const;
/** PROMPTS §2: learner text per writing-correct call (longer texts are split by paragraph). */
export const WRITING_MAX_CHARS = 1500;
/** PROMPTS §2 rubric: at most 3 focus categories; ≤ 5 other notes. PROMPTS §0.3: ≤ 3 focus tags in LearnerContext. */
export const FEEDBACK_MAX_CATEGORIES = 3;
/** PROMPTS §3.1: 30 learner turns per conversation; last 12 turns are sent. */
export const CONVERSATION_MAX_LEARNER_TURNS = 30;
export const CONVERSATION_HISTORY_TURNS = 12;
/** PROMPTS §4: learner reason ≤ 400 characters. */
export const WHY_REASON_MAX_CHARS = 400;
/** PROMPTS §5 / §5.1: character n-gram similarity ≥ 0.8 = copied (forces fail / rejects the example). */
export const COPY_SIMILARITY = 0.8;
export const COPY_SIMILARITY_NGRAM = 3;
/** PROMPTS §6: keyword hooks need phonetic similarity ≥ 0.5. */
export const HOOK_PHONETIC_MIN = 0.5;
/** Spec-silent operational limits (owner may tune): per-call timeout and per-provider client-side rate limit. */
export const LLM_TIMEOUT_MS = 30_000;
/** ADR-0066 (not an engine parameter): the on-device model is slower on modest hardware, so it gets more time. */
export const ON_DEVICE_LLM_TIMEOUT_MS = 60_000;
/**
 * ADR-0066 (not an engine parameter): AI tasks that prefer a cloud provider when both are on (long structured
 * output); every other task prefers the on-device model. With only one side available, that side does every task.
 */
export const AI_HEAVY_TASKS: readonly string[] = ['writing', 'corner', 'transfer', 'contexts'];
/** ADR-0066 (not an engine parameter; owner, 9 Dec 2026): tasks that never use the on-device model (Library articles). */
export const AI_CLOUD_ONLY_TASKS: readonly string[] = ['corner'];
/**
 * ADR-0095 (not an engine parameter; owner 22 Dec 2026): tasks a downloaded open model may take: free conversation only.
 * Writing feedback only for a catalogue entry with `corrections: true`, and only without a cloud provider.
 */
export const LOCAL_MODEL_TASKS: readonly string[] = ['conversation'];
export const LOCAL_MODEL_CORRECTION_TASKS: readonly string[] = ['writing'];
/** ADR-0095: one reply of a downloaded model (a small model on a phone-class device is slow), idle unload, reply length. */
export const LOCAL_MODEL_TIMEOUT_MS = 180_000;
export const LOCAL_MODEL_IDLE_MS = 3 * 60_000;
export const LOCAL_MODEL_MAX_NEW_TOKENS = 200;
export const STT_TIMEOUT_MS = 30_000;
export const PROVIDER_RATE_LIMIT = { perMinute: 20, cooldownSecAfter429: 60 } as const;

// Engine tuning constants moved here from their modules (golden rule 13; values unchanged, so no version bump).
/** ALGORITHMS §6.4a / ADR-0037: mini-placement probe step and bracket width (d_eff points). */
export const PROBE_STEP = 4;
export const PROBE_BRACKET = 8;
/** ADR-0037: largest gap between bracketing probes that still sets θ between them. */
export const BRACKET_MAX_GAP = 8;
/** ADR-0037: with no correct-and-sure probe, θ goes this far below the easiest missed d_eff (= PROBE_STEP). */
export const BELOW_MISS = 4;
/** UI_SPEC §3.15 mock exam: items per set, options per item, longest blank used as an option, seconds per item when timed. */
export const MOCK_ITEMS = 10;
export const MOCK_OPTIONS = 4;
export const MOCK_MAX_SPAN = 24;
export const MOCK_SEC_PER_ITEM = 45;
/** M1: a typed cloze whose gap covers more than this share of the sentence is unfair to type. */
export const MAX_CLOZE_GAP_SHARE = 0.5;
/** ALGORITHMS §26.4: a sure-but-wrong item is re-asked 3–5 items later. */
export const REASK_AFTER = [3, 5] as readonly [number, number];
/** ALGORITHMS §9.4 / §26.4 (ENGINE_PARAMS_VERSION 8): re-asks per item and session; a re-ask missed again goes to FSRS. */
export const REASK_MAX_PER_SESSION = 1;
/** ALGORITHMS §9: reading-time estimate per token for text items (seconds). */
export const TEXT_SEC_PER_TOKEN = 0.4;
/** ALGORITHMS §12: silence between a clip and its slow repeat (ms). */
export const SLOW_REPEAT_GAP_MS = 800;

/** ADR-0048 daily goal ring: minutes per day when the learner has not chosen a goal (one value, never a sum over
 * languages; ENGINE_PARAMS_VERSION 4). The onboarding goal step pre-selects it. */
export const DAILY_GOAL_DEFAULT_MIN = 10;

/** ALGORITHMS §7 level prior (ENGINE_PARAMS_VERSION 4): with no card and no K cell, a unit whose difficulty is below
 * (self-rated level d0 − marginD) counts as known for coverage. Evidence always wins over the prior. */
export const COVERAGE_LEVEL_PRIOR = { enabled: true, marginD: 0 } as const;

/** ADR-0056 Journey shell (ENGINE_PARAMS_VERSION 7): a journal voice note is short — it is stored in the language
 * database and travels in the backup file (DATA_MODEL §0 exception for this one small recording). It has no effect on
 * scheduling, ratings or mastery. */
export const JOURNAL_VOICE = { maxMs: 30_000, maxBytes: 600_000 } as const;

/** ADR-0058 Library corner (ENGINE_PARAMS_VERSION 9). Reading practice only: nothing here touches scheduling, ratings
 * or mastery. Shipped articles: 80–180 words in scripts written with spaces, 200–400 characters in scripts without
 * (pack checks); "Fetch new articles" asks the learner's own AI for `fetchCount` articles per tap (one call) on a topic of
 * at most `topicMaxChars`, and the device keeps at most `keepMax` generated articles per language (oldest dropped). */
export const CORNER = {
  articleWords: [80, 180],
  articleChars: [200, 400],
  phrases: [3, 5],
  fetchCount: 3,
  topicMaxChars: 60,
  keepMax: 30,
  generatedSentenceMaxChars: 220,
  generatedMaxSentences: 16,
} as const;

/** ADR-0070 (version 13): a typed answer of ≥ minLen letters that is `maxEdits` letter away (wrong, missing, extra or
 * swapped) is right but weak (partial 'minor', tag TYPO → Hard, never mastery-eligible) — unless the slip makes another
 * word the pack knows. Lenient check mode only. */
export const TYPO = { minLen: 4, maxEdits: 1 } as const;

/** ADR-0072 (version 14): one listening exercise per screen lesson of ≥ minMinutes with sound on; planned at estSec. */
export const LISTEN = { minMinutes: 5, estSec: 25 } as const;
/** ADR-0076 food stop (ENGINE_PARAMS_VERSION 15): the place's food lines shown from these reading positions (beginner always). */
export const FOOD_BAND = { intermediateFrom: 35, advancedFrom: 62 } as const;
/** ADR-0077 script course (ENGINE_PARAMS_VERSION 16): a group counts as practised at this share of right first answers. */
export const SCRIPT_COURSE = { passShare: 0.8 } as const;

/** ADR-0081 rewards without guilt (ENGINE_PARAMS_VERSION 18): celebrated once per profile and pack when the count of
 * honestly mastered units (ALGORITHMS §8; productive + reading/listening, never "needs refresh") crosses one of these. */
export const MILESTONES_KNOWN: readonly number[] = [10, 25, 50, 100, 250, 500, 1000, 2000, 4000];
/** ADR-0081 gentler first steps: units met at all (learning, mastered or needs refresh), labelled "met", never "known". */
export const MILESTONES_MET: readonly number[] = [10, 50];
/** ADR-0081 weekly goal: "practise N days a week" (local week from Monday, DAY_START_HOUR); replaces any daily streak. */
export const WEEKLY_GOAL_DAYS = { min: 2, max: 7, default: 4 } as const;
/** ADR-0080 rewards (owner 16 Dec 2026, ENGINE_PARAMS_VERSION 19): presentation only, never read by ratings, FSRS or
 * mastery. A combo is shown at `comboFirst` right answers in a row and then at every multiple of `comboEvery`; the finish
 * screen counts an item as "now in long-term memory" when its FSRS stability crossed `longTermStabilityDays` this
 * session; `praiseWords` = how many short praise words the app rotates through (one i18n key each); `barEndowed` = the
 * share of the lesson bar already filled at the start (endowed progress, Kivetz et al. 2006; visual only — the "7 / 20"
 * text and the bar's aria values stay the honest counts). */
export const REWARDS = { comboFirst: 3, comboEvery: 5, longTermStabilityDays: 21, praiseWords: 8, barEndowed: 0.08 } as const;

/** ADR-0088 beginner on-ramp (ENGINE_PARAMS_VERSION 20, ALGORITHMS §6.3b): a learner with seed 0 ("New to it", "Not
 * sure" before a placement) gets new units easiest first and never above the top of the pack's first level band (its
 * second level's d0, else `maxDifficulty`) until `units` units were met; units with a practice sentence of ≤ `maxTokens`
 * tokens come first and the sentences shown are cut to that length when the unit has one (`charsPerToken` letters per
 * token for unspaced text without a pack segmenter). `scanUnits` = how many eligible units per plan get their sentence
 * lengths looked up. Word pieces are offered on every recall then, a one-word answer as whole-word pieces.
 * Addendum (owner 18 Dec 2026, ENGINE_PARAMS_VERSION 21): the echo line is cut to its first clause when longer than
 * `maxTokens` — a part between ; : or commas counts as a clause from `clauseMinTokens` tokens; a listening item fits a
 * beginner with a sentence of ≤ `maxTokens` tokens and options of ≤ `optionChars` characters (else the closest one). */
export const ONRAMP = { units: 30, maxDifficulty: 35, maxTokens: 8, charsPerToken: 2, scanUnits: 60, clauseMinTokens: 4, optionChars: 24 } as const;

/**
 * ADR-0094 (owner 22 Dec 2026, ENGINE_PARAMS_VERSION 22): a city opens after a fixed count. The k-th city of a line that
 * is not open from the start opens when the learner has met `CITY_OPEN_COUNT × k` more course words and patterns
 * (units with evidence, counted from the start) — the ticket reads "Tarragona · 12 of 30". `CITY_RULE_FROM` is the day
 * the rule began (UTC ms): evidence before it, and the first placement, belong to the learner's start (what opened
 * then stays open; nothing is counted twice).
 */
export const CITY_OPEN_COUNT = 30;
export const CITY_RULE_FROM = Date.UTC(2026, 11, 22);
/** ADR-0093 built-in partner (new constants; no existing default changed, so ENGINE_PARAMS_VERSION stays): intent
 * matching thresholds on a 0–1 scale (`match` takes the line as that intent, `near` asks "did you mean …?", below it the
 * line is off-topic), the score of a line that differs from a form only by accents, how close two edits must be to
 * count as a typo, the key-word path (`keywords` score when every required group is there and the line shares at least
 * `keywordGram` of the form's character pairs and has at most `extraWords` more words), the margin that separates two
 * intents; the dialogue hint ladder (`againAt`, `hintAt`, `modelAt` = misses before each rung) and the notes limit of
 * the end report; phrase finder: results, the per-slice time budget of the lazy index build, rows per page. */
export const INTENT_MATCH = { match: 0.74, near: 0.55, accents: 0.97, closeEdit: 0.78, keywords: 0.8, keywordGram: 0.3, keywordF1: 0.4, extraWords: 6, margin: 0.05 } as const;
export const DIALOGUE = { maxNotes: 3, againAt: 1, hintAt: 2, modelAt: 3 } as const;
/** ADR-0093 addendum (owner 22 Dec 2026: "only suggest a line if I can't keep going, and don't make it too easy"):
 * nothing is suggested when a turn starts. Help comes in steps 1 (the partner says the line again), 2 (the first word or
 * two of a possible reply), 3 (a whole line) — only after `afterMs[k-1]` ms without any input, or after k replies the
 * partner did not understand, or when the learner asks (one step at a time, never straight to 3). `startWords` = how
 * many words (characters in scripts without spaces: `startChars`) step 2 shows. A line said after step 3 is assisted. */
export const HELP_STEPS = { afterMs: [10000, 22000, 36000], startWords: 2, startChars: 3 } as const;
/** ADR-0104 call screen. `blinkEverySec` / `mouthSmooth` / `nodDecay`: the face; `idleAfterSec`: the drawing stops after this long without speech or touch;
 *  `maxFps`: at most this many frames a second; `sendAfterMs`: a spoken line is sent this long after it was shown, unless the learner taps it to correct it;
 *  `slowRate`: the speed of "she says it again more slowly" (help step 1); `keepMax`: lines kept at the end of a call. */
export const CALL = { blinkEverySec: 4.3, idleAfterSec: 6, mouthSmooth: 0.4, nodDecay: 0.94, maxFps: 30, envelopeFps: 30, sendAfterMs: 2500, slowRate: 0.8, keepMax: 3 } as const;
export const PHRASE_FINDER = { results: 3, sliceMs: 8, pageRows: 400, minQueryChars: 2, nearestPool: 40 } as const;

/** ADR-0098 free chat ("Chat freely"): built-in small talk and the model chat. No engine default changed (ENGINE_PARAMS_VERSION stays).
 *  `maxLearnerTurns` ends a very long chat kindly; `maxLineChars` bounds what the engine reads of one line; `topicAsks` = follow-up
 *  questions asked inside one topic before the partner moves on; `recallEvery` = every n-th partner turn may remember an earlier
 *  like; `modelHistoryTurns` = turns sent to a model (minimisation, PROMPTS §0.2); `modelMaxTokens` keeps a reply to a few sentences. */
export const CHAT = { maxLearnerTurns: 40, maxLineChars: 300, maxPartnerLines: 2, topicAsks: 2, recallEvery: 4, missesBeforeNewTopic: 3, checkAloneFactor: 2, modelHistoryTurns: 10, modelMaxTokens: 120, modelMaxLearnerTurns: 30, modelTimeoutMs: 9000, modelMaxChars: 260, modelMaxSentences: 3 } as const;
