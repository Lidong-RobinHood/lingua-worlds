// ALGORITHMS §0: the single source of engine parameters. Changing any default bumps
// ENGINE_PARAMS_VERSION and updates ALGORITHMS §0 (golden rule 13).
// Only the parameters used by code built so far are listed; later milestones add theirs.
import type { FacetCode, Profile, TaskFormat } from '../model/enums';

export const ENGINE_PARAMS_VERSION = 1;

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

export const COLD_RT_MEDIAN_MS: Record<TaskFormat, number> = { choice: 4000, typedShort: 9000, typedSentence: 20000, spoken: 12000 };
export const ABS_SLOW_MS: Record<TaskFormat, number> = { choice: 15000, typedShort: 30000, typedSentence: 90000, spoken: 40000 };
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
} as const;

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

// ---- session builder and immersion floor (ALGORITHMS §9)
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
export const FALSE_FRIEND_AUDIT_WEIGHT = 2.0;
export const INTERFERENCE_COOLDOWN_HOURS = 4;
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
