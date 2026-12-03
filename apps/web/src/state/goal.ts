// ADR-0048 daily goal: today's minutes from stored sessions against the learner's chosen daily minutes (setting
// `dailyGoal`, existing key–value settings table: no schema change), else the weekly targets / 7. Today only.
import { useCallback, useEffect, useState } from 'react';
import { dailyGoal } from '@lw/core';
import { useProfile } from './profile';
import { useServices } from './services';

export const GOAL_CHOICES = [5, 10, 15, 20, 30] as const;

/** `extra`: a session that may not be stored yet (the finish screen counts it once by id). */
export function useDailyGoal(extra?: { id: string; minutes: number }): { done: number; goal: number; chosen?: number; choose(min: number): void } | undefined {
  const s = useServices();
  const { profile, langs } = useProfile();
  const [state, setState] = useState<{ done: number; goal: number; chosen?: number } | undefined>();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void (async () => {
      const [rows, chosen] = await Promise.all([s.repos.core.listSessions(profile.id, 200), s.repos.core.getSetting<number>(profile.id, 'dailyGoal')]);
      const today = s.clock.localDayKey(s.clock.now());
      const sessions = extra ? [...rows.filter((r) => r.id !== extra.id), { dayKey: today, actualMinutes: extra.minutes }] : rows;
      const g = dailyGoal({ langs, sessions, todayKey: today, ...(chosen !== undefined ? { chosenMin: chosen } : {}) });
      if (live) setState({ done: g.doneMin, goal: g.goalMin, ...(chosen !== undefined ? { chosen } : {}) });
    })();
    return () => {
      live = false;
    };
  }, [s, profile, langs, tick]); // extra is fixed for the finish screen
  const choose = useCallback(
    (min: number) => {
      if (!profile) return;
      void s.repos.core.putSetting({ profileId: profile.id, key: 'dailyGoal', value: min, updatedAt: s.clock.now().getTime() }).then(() => setTick((n) => n + 1));
    },
    [s, profile],
  );
  return state && { ...state, choose };
}
