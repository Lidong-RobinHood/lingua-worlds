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
