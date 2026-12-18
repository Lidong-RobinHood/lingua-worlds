// ADR-0081: reads the weekly goal and the milestone state for the home screen, Progress and Settings. Read-only over
// sessions and the honest-mastery counters; the only writes are the learner's weekly-goal choice and the small
// "already celebrated" markers in the core settings table (no review events, cards or mastery rows).
import { useCallback, useEffect, useState } from 'react';
import {
  WEEKLY_GOAL_CELEBRATED_SETTING,
  WEEKLY_GOAL_DAYS,
  WEEKLY_GOAL_SETTING,
  dueMilestones,
  headlineMilestone,
  markMilestonesShown,
  milestoneCounts,
  milestonesSettingKey,
  normalizeMilestonesShown,
  normalizeWeeklyGoalDays,
  practisedDayKeys,
  reachedMilestones,
  weeklyCelebrationDue,
  weeklyGoal,
} from '@lw/core';
import type { Milestone, MilestoneCounts, WeeklyGoalView } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';

const SESSIONS_SCAN = 500;
/** The weekly-goal choices, 2–7 days. */
export const WEEK_CHOICES: readonly number[] = Array.from({ length: WEEKLY_GOAL_DAYS.max - WEEKLY_GOAL_DAYS.min + 1 }, (_, k) => WEEKLY_GOAL_DAYS.min + k);

/** Short weekday names (Monday first) for this week's day keys, in the UI language. */
export function weekdayShort(dayKey: string, uiLang: string): string {
  const [y, m, d] = dayKey.split('-').map(Number) as [number, number, number];
  return new Intl.DateTimeFormat(uiLang, {
    weekday: 'narrow',
    timeZone: 'UTC',
  }).format(Date.UTC(y, m - 1, d));
}

export interface WeeklyGoalState {
  view: WeeklyGoalView;
  /** undefined until the learner picked a goal (the home screen offers it once). */
  chosen?: number;
  choose(n: number): Promise<void>;
}

export function useWeeklyGoal(): WeeklyGoalState | undefined {
  const s = useServices();
  const { profile, study } = useProfile();
  const [state, setState] = useState<{ view: WeeklyGoalView; chosen?: number } | undefined>();
  const [tick, setTick] = useState(0);
  const studyKey = study.map((l) => l.lang).join(',');
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void (async () => {
      const [sessions, chosen] = await Promise.all([s.repos.core.listSessions(profile.id, SESSIONS_SCAN), s.repos.core.getSetting<number>(profile.id, WEEKLY_GOAL_SETTING)]);
      const view = weeklyGoal({
        practisedDays: practisedDayKeys(sessions, studyKey.split(',')),
        todayKey: s.clock.localDayKey(s.clock.now()),
        goalDays: chosen,
      });
      if (live)
        setState({
          view,
          ...(chosen !== undefined ? { chosen: normalizeWeeklyGoalDays(chosen) } : {}),
        });
    })();
    return () => {
      live = false;
    };
  }, [s, profile, studyKey, tick]);
  const choose = useCallback(
    async (n: number) => {
      if (!profile) return;
      await s.repos.core.putSetting({
        profileId: profile.id,
        key: WEEKLY_GOAL_SETTING,
        value: normalizeWeeklyGoalDays(n),
        updatedAt: s.clock.now().getTime(),
      });
      setTick((k) => k + 1);
    },
    [s, profile],
  );
  return state && { ...state, choose };
}

export interface Celebration {
  milestone?: Milestone;
  /** practice days this week, when the weekly goal was just reached */
  weekDone?: number;
  /**
   * Marks what this card showed as celebrated (called when the learner dismisses it). Idempotent: it merges into the
   * stored markers, so calling it twice, or after another tab did, changes nothing. Until then the card comes back on
   * the next visit, so a celebration that was never seen is never lost.
   */
  acknowledge(): Promise<void>;
}

/**
 * What to celebrate on arrival: milestones of the current language crossed since the last visit (the highest one is
 * shown) and a weekly goal (one the learner chose) reached this week. Reading only; the "shown" markers are written
 * by `acknowledge` once the learner has seen the card and dismissed it.
 */
export function useCelebration(): Celebration | undefined {
  const s = useServices();
  const { profile, study, currentLang } = useProfile();
  const [out, setOut] = useState<Celebration | undefined>();
  const studyKey = study.map((l) => l.lang).join(',');
  useEffect(() => {
    if (!profile || !currentLang) return;
    let live = true;
    void (async () => {
      const key = milestonesSettingKey(currentLang);
      const [sessions, chosen, celebrated, shownRaw, summary] = await Promise.all([
        s.repos.core.listSessions(profile.id, SESSIONS_SCAN),
        s.repos.core.getSetting<number>(profile.id, WEEKLY_GOAL_SETTING),
        s.repos.core.getSetting<string>(profile.id, WEEKLY_GOAL_CELEBRATED_SETTING),
        s.repos.core.getSetting<unknown>(profile.id, key),
        s.runner.masterySummary({ profileId: profile.id, lang: currentLang }),
      ]);
      if (!live) return;
      const due = dueMilestones(milestoneCounts(summary), normalizeMilestonesShown(shownRaw));
      const view = weeklyGoal({
        practisedDays: practisedDayKeys(sessions, studyKey.split(',')),
        todayKey: s.clock.localDayKey(s.clock.now()),
        goalDays: chosen,
      });
      const week = weeklyCelebrationDue(view, celebrated, chosen);
      const milestone = headlineMilestone(due);
      if (!milestone && !week) return;
      const acknowledge = async () => {
        const now = s.clock.now().getTime();
        if (due.length) {
          const current = normalizeMilestonesShown(await s.repos.core.getSetting<unknown>(profile.id, key));
          await s.repos.core.putSetting({ profileId: profile.id, key, value: markMilestonesShown(current, due), updatedAt: now });
        }
        if (week) await s.repos.core.putSetting({ profileId: profile.id, key: WEEKLY_GOAL_CELEBRATED_SETTING, value: view.weekKey, updatedAt: now });
      };
      setOut({
        ...(milestone ? { milestone } : {}),
        ...(week ? { weekDone: view.done } : {}),
        acknowledge,
      });
    })();
    return () => {
      live = false;
    };
  }, [s, profile, currentLang, studyKey]);
  return out;
}

/** Progress badges for one language: celebrated milestones plus any reached now (never removed). */
export function useMilestoneBadges(lang: string | undefined, counts: MilestoneCounts | undefined): Milestone[] | undefined {
  const s = useServices();
  const { profile } = useProfile();
  const [shown, setShown] = useState<ReturnType<typeof normalizeMilestonesShown> | undefined>();
  useEffect(() => {
    if (!profile || !lang) return;
    let live = true;
    void s.repos.core.getSetting<unknown>(profile.id, milestonesSettingKey(lang)).then((v) => live && setShown(normalizeMilestonesShown(v)));
    return () => {
      live = false;
    };
  }, [s, profile, lang]);
  return shown && reachedMilestones(counts, shown);
}
