// UI_SPEC §3.2 daily goal ring (ADR-0048): minutes practised today against the learner's chosen daily minutes, or the
// study languages' weekly targets / 7 when none was chosen.
// Derived from stored sessions only; it only fills up, nothing carries over and a missed day loses nothing
// (golden rule 11). Never XP, never compared with anyone (UI_SPEC §1.7).
import type { ProfileLangRow, SessionRow } from '../model/rows';

export interface DailyGoal {
  /** Minutes per day from the weekly targets (0 = no target). */
  goalMin: number;
  /** Minutes practised today, rounded. */
  doneMin: number;
  /** 0–1 for the ring. */
  fraction: number;
}

export function dailyGoal(i: { langs: readonly Pick<ProfileLangRow, 'lang' | 'enabled' | 'role' | 'profile' | 'weeklyMinutesTarget'>[]; sessions: readonly Pick<SessionRow, 'dayKey' | 'actualMinutes'>[]; todayKey: string; chosenMin?: number }): DailyGoal {
  const weekly = i.langs.filter((l) => l.enabled && l.role === 'study' && l.profile !== 'pause').reduce((t, l) => t + Math.max(0, l.weeklyMinutesTarget), 0);
  // the learner's own daily goal wins (Today → goal sheet); otherwise the weekly targets / 7
  const goalMin = i.chosenMin !== undefined && i.chosenMin > 0 ? Math.round(i.chosenMin) : Math.ceil(weekly / 7);
  const doneMin = Math.round(i.sessions.filter((s) => s.dayKey === i.todayKey).reduce((t, s) => t + Math.max(0, s.actualMinutes), 0));
  return { goalMin, doneMin, fraction: goalMin > 0 ? Math.min(1, doneMin / goalMin) : 0 };
}
