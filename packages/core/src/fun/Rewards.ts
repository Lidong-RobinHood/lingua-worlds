// ADR-0081 rewards without guilt: milestones and the weekly goal. Read-only over existing state — nothing here writes
// review events, cards, ratings or mastery (golden rule 6), and nothing reports a miss, a loss or a debt (golden
// rule 11). Milestones read the honest-mastery counts of the Progress screen (ALGORITHMS §8 via progressSummary);
// which ones were already celebrated is a small value in the core settings table (no schema change).
// The weekly goal counts local days (day keys already start at DAY_START_HOUR) with ≥ 1 finished session of a study
// language, in the local week that starts on Monday. A new week simply starts from zero; past weeks are never shown.
import { MILESTONES_KNOWN, MILESTONES_MET, WEEKLY_GOAL_DAYS } from '../config/defaults';
import { dayNumberOfKey, keyOfDayNumber } from '../culture/CalendarEngine';
import type { ProgressSummary } from '../engine/ProgressSummary';
import type { SessionRow } from '../model/rows';

export type MilestoneKind = 'met' | 'known';
export interface Milestone {
  kind: MilestoneKind;
  n: number;
}
/** Stored per profile and pack (core settings, key `milestones:<lang>`): thresholds already celebrated. */
export interface MilestonesShown {
  known: number[];
  met: number[];
}
export interface MilestoneCounts {
  /** honestly mastered units (productive + reading/listening); "needs refresh" is not counted. */
  known: number;
  /** units met at all: learning, mastered or needs refresh. */
  met: number;
}

export const MILESTONES_SETTING_PREFIX = 'milestones:';
export const milestonesSettingKey = (lang: string): string => `${MILESTONES_SETTING_PREFIX}${lang}`;
/** Core setting: the learner's weekly goal in days (absent = not chosen yet; the Journal offers it once). */
export const WEEKLY_GOAL_SETTING = 'weeklyGoal';
/** Core setting: the week key (Monday's day key) whose reached goal was already celebrated. */
export const WEEKLY_GOAL_CELEBRATED_SETTING = 'weeklyGoalCelebrated';

const KINDS: readonly MilestoneKind[] = ['met', 'known'];
const LIST: Record<MilestoneKind, readonly number[]> = { met: MILESTONES_MET, known: MILESTONES_KNOWN };

export function milestoneCounts(s: ProgressSummary): MilestoneCounts {
  const known = s.productive.mastered + s.receptive.mastered;
  return { known, met: known + s.productive.needsRefresh + s.receptive.needsRefresh + s.learning };
}

const cleanList = (v: unknown, allowed: readonly number[]): number[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is number => typeof x === 'number' && allowed.includes(x)))].sort((a, b) => a - b) : []);

export function normalizeMilestonesShown(v: unknown): MilestonesShown {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  return { known: cleanList(o['known'], MILESTONES_KNOWN), met: cleanList(o['met'], MILESTONES_MET) };
}

/** Milestones reached by the counts and not celebrated yet: "met" first, then "known", each ascending. */
export function dueMilestones(counts: MilestoneCounts, shown: MilestonesShown): Milestone[] {
  return KINDS.flatMap((kind) => LIST[kind].filter((n) => counts[kind] >= n && !shown[kind].includes(n)).map((n) => ({ kind, n })));
}

/** The one to celebrate on screen when several arrive together: the highest "known", else the highest "met". */
export function headlineMilestone(due: readonly Milestone[]): Milestone | undefined {
  const pick = (kind: MilestoneKind) => due.filter((m) => m.kind === kind).sort((a, b) => b.n - a.n)[0];
  return pick('known') ?? pick('met');
}

/** Adds celebrated milestones; never removes one. */
export function markMilestonesShown(shown: MilestonesShown, due: readonly Milestone[]): MilestonesShown {
  const add = (kind: MilestoneKind) => [...new Set([...shown[kind], ...due.filter((m) => m.kind === kind).map((m) => m.n)])].sort((a, b) => a - b);
  return { known: add('known'), met: add('met') };
}

/** Badges for Progress: every milestone celebrated before or reached now (a badge stays when a count dips). */
export function reachedMilestones(counts: MilestoneCounts | undefined, shown: MilestonesShown): Milestone[] {
  return KINDS.flatMap((kind) => LIST[kind].filter((n) => shown[kind].includes(n) || (counts !== undefined && counts[kind] >= n)).map((n) => ({ kind, n })));
}

// ---- weekly goal

export interface WeekDay {
  key: string;
  practised: boolean;
  today: boolean;
  /** later this week (not a judgement; simply not here yet). */
  upcoming: boolean;
}
export interface WeeklyGoalView {
  /** Monday's local day key. */
  weekKey: string;
  goalDays: number;
  /** Monday … Sunday. */
  days: WeekDay[];
  /** practised days this week (0–7). */
  done: number;
  reached: boolean;
}

export function normalizeWeeklyGoalDays(v: unknown): number {
  return typeof v === 'number' && Number.isInteger(v) && v >= WEEKLY_GOAL_DAYS.min && v <= WEEKLY_GOAL_DAYS.max ? v : WEEKLY_GOAL_DAYS.default;
}

/** Monday's day key of the week containing the local day `dayKey` (day number 0 = 1970-01-01, a Thursday). */
export function weekStartKey(dayKey: string): string {
  const n = dayNumberOfKey(dayKey);
  const mondayIndex = (((n + 3) % 7) + 7) % 7; // Monday = 0 … Sunday = 6
  return keyOfDayNumber(n - mondayIndex);
}

/** Local days with ≥ 1 finished session of a study language (trial packs stay out, ADR-0029). */
export function practisedDayKeys(sessions: readonly Pick<SessionRow, 'dayKey' | 'completed' | 'langs'>[], studyLangs: readonly string[]): string[] {
  const study = new Set(studyLangs);
  return [...new Set(sessions.filter((s) => s.completed && s.langs.some((l) => study.has(l))).map((s) => s.dayKey))].sort();
}

export function weeklyGoal(i: { practisedDays: readonly string[]; todayKey: string; goalDays?: unknown }): WeeklyGoalView {
  const goalDays = normalizeWeeklyGoalDays(i.goalDays);
  const weekKey = weekStartKey(i.todayKey);
  const start = dayNumberOfKey(weekKey);
  const today = dayNumberOfKey(i.todayKey);
  const practised = new Set(i.practisedDays.map(dayNumberOfKey).filter((n) => n >= start && n <= today));
  const days = Array.from({ length: 7 }, (_, k) => ({ key: keyOfDayNumber(start + k), practised: practised.has(start + k), today: start + k === today, upcoming: start + k > today }));
  const done = days.filter((d) => d.practised).length;
  return { weekKey, goalDays, days, done, reached: done >= goalDays };
}

/**
 * Celebrate a reached weekly goal once per week, and only when the learner chose a goal: the default goal is never
 * celebrated ("just what you planned" needs a plan). `chosenGoal` is the stored setting (undefined until chosen).
 */
export function weeklyCelebrationDue(view: WeeklyGoalView, celebratedWeek: unknown, chosenGoal: unknown): boolean {
  const chosen = typeof chosenGoal === 'number' && Number.isFinite(chosenGoal);
  return chosen && view.reached && celebratedWeek !== view.weekKey;
}
