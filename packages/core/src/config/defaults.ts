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
