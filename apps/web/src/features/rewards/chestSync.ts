// ADR-0083 surprise chest: ONE rule for what earns a chest now — the daily ring full (one per local day) and the chosen
// weekly goal reached (one per goal week) — used by the Journal and right after a lesson or episode is stored, so a
// chest is earned wherever the ring fills (chaining lessons through "Next stop", or closing at the stamp moment,
// still earns it). Earning is idempotent by the `ring:<day>` / `week:<key>` ids (core earnChests). Cosmetic only.
import { ChestService, WEEKLY_GOAL_SETTING, dailyGoal, practisedDayKeys, weeklyGoal } from '@lw/core';
import type { ChestSignals, ProfileLangRow } from '@lw/core';
import type { Services } from '../../state/services';

/** The signals from the daily ring and the weekly goal; undefined while either is not known yet. */
export function chestSignalsOf(goal: { done: number; goal: number } | undefined, week: { chosen?: number; view: { reached: boolean; weekKey: string } } | undefined, dayKey: string): ChestSignals | undefined {
  if (!goal || !week) return undefined;
  return { ...(goal.goal > 0 && goal.done >= goal.goal ? { ringFullDay: dayKey } : {}), ...(week.chosen !== undefined && week.view.reached ? { weekReached: week.view.weekKey } : {}) };
}

const SESSIONS_SCAN = 500;

/** Reads today's minutes and this week's days from the stored sessions and records the chests they earn. */
export async function syncChests(s: Pick<Services, 'repos' | 'clock' | 'rng'>, profileId: string, langs: readonly ProfileLangRow[]): Promise<void> {
  const [sessions, chosenDaily, chosenWeek] = await Promise.all([s.repos.core.listSessions(profileId, SESSIONS_SCAN), s.repos.core.getSetting<number>(profileId, 'dailyGoal'), s.repos.core.getSetting<number>(profileId, WEEKLY_GOAL_SETTING)]);
  const today = s.clock.localDayKey(s.clock.now());
  const d = dailyGoal({ langs, sessions, todayKey: today, ...(chosenDaily !== undefined ? { chosenMin: chosenDaily } : {}) });
  const study = langs.filter((l) => l.enabled && l.role === 'study').map((l) => l.lang);
  const view = weeklyGoal({ practisedDays: practisedDayKeys(sessions, study), todayKey: today, goalDays: chosenWeek });
  const signals = chestSignalsOf({ done: d.doneMin, goal: d.goalMin }, { ...(chosenWeek !== undefined ? { chosen: chosenWeek } : {}), view }, today)!;
  if (!signals.ringFullDay && !signals.weekReached) return;
  await new ChestService(s.repos.core, s.clock, s.rng).sync(profileId, signals);
}
