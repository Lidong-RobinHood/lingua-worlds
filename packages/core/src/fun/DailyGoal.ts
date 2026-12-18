// UI_SPEC §3.2 daily goal ring (ADR-0048): minutes practised today against the learner's chosen daily minutes, or one
// default (DAILY_GOAL_DEFAULT_MIN) when none was chosen — the same number on Today, the finish screen and onboarding,
// however many languages are studied.
// Derived from stored sessions only; it only fills up, nothing carries over and a missed day loses nothing
// (golden rule 11). Never XP, never compared with anyone (UI_SPEC §1.7).
import { DAILY_GOAL_DEFAULT_MIN } from '../config/defaults';
import type { ProfileLangRow, SessionRow } from '../model/rows';

export interface DailyGoal {
  /** Minutes per day: the chosen goal, else DAILY_GOAL_DEFAULT_MIN. */
  goalMin: number;
  /** Minutes practised today, rounded. */
  doneMin: number;
  /** 0–1 for the ring. */
  fraction: number;
}

export function dailyGoal(i: { langs: readonly Pick<ProfileLangRow, 'lang' | 'enabled' | 'role' | 'profile' | 'weeklyMinutesTarget'>[]; sessions: readonly Pick<SessionRow, 'dayKey' | 'actualMinutes'>[]; todayKey: string; chosenMin?: number }): DailyGoal {
  // the learner's own daily goal wins (onboarding / Today → goal sheet); otherwise one default
  const goalMin = i.chosenMin !== undefined && i.chosenMin > 0 ? Math.round(i.chosenMin) : DAILY_GOAL_DEFAULT_MIN;
  const raw = i.sessions.filter((s) => s.dayKey === i.todayKey).reduce((t, s) => t + Math.max(0, s.actualMinutes), 0);
  // ADR-0089: any practice today counts as at least one minute (a short first lesson never shows "0 min")
  const doneMin = raw > 0 ? Math.max(1, Math.round(raw)) : 0;
  return { goalMin, doneMin, fraction: goalMin > 0 ? Math.min(1, doneMin / goalMin) : 0 };
}
