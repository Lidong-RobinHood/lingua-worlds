// UI_SPEC §3.2 daily goal ring (ADR-0048): minutes practised today against the learner's chosen daily minutes, or one
// default (DAILY_GOAL_DEFAULT_MIN) when none was chosen — never a sum over languages (learner verification, finding 2). It only fills up;
// nothing is carried over, nothing is lost, and it is derived from stored sessions (no new data).
import { describe, expect, it } from 'vitest';
import { DAILY_GOAL_DEFAULT_MIN, dailyGoal } from '../../src';

const lang = (l: string, weeklyMinutesTarget: number, extra: Partial<{ enabled: boolean; role: 'study' | 'trial'; profile: 'grow' | 'maintain' | 'pause' }> = {}) => ({ lang: l, weeklyMinutesTarget, enabled: true, role: 'study' as const, profile: 'grow' as const, ...extra });
const ses = (dayKey: string, actualMinutes: number) => ({ dayKey, actualMinutes });

describe('dailyGoal', () => {
  it('no chosen goal → one default, whatever the number of languages or their weekly targets', () => {
    expect(DAILY_GOAL_DEFAULT_MIN).toBe(10);
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [], todayKey: 'd1' }).goalMin).toBe(DAILY_GOAL_DEFAULT_MIN);
    expect(dailyGoal({ langs: [lang('a', 70), lang('b', 70)], sessions: [], todayKey: 'd1' }).goalMin).toBe(DAILY_GOAL_DEFAULT_MIN);
    expect(dailyGoal({ langs: [lang('a', 0)], sessions: [], todayKey: 'd1' }).goalMin).toBe(DAILY_GOAL_DEFAULT_MIN);
    expect(dailyGoal({ langs: [], sessions: [], todayKey: 'd1' }).goalMin).toBe(DAILY_GOAL_DEFAULT_MIN);
  });
  it('done = minutes of today’s sessions only (any language); never negative; fraction capped at 1', () => {
    const g = dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d0', 30), ses('d1', 4.4), ses('d1', 3.2), ses('d1', -1)], todayKey: 'd1' });
    expect(g.doneMin).toBe(8);
    expect(g.fraction).toBeCloseTo(0.8);
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d1', 25)], todayKey: 'd1' }).fraction).toBe(1);
  });
  it('a missed day changes nothing: yesterday’s minutes never reduce today', () => {
    const a = dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d1', 5)], todayKey: 'd1' });
    const b = dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d1', 5)], todayKey: 'd3' });
    expect(a.goalMin).toBe(b.goalMin);
    expect(b.doneMin).toBe(0);
  });
  it('a self-chosen daily goal replaces the default; adding a language does not change it', () => {
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d1', 5)], todayKey: 'd1', chosenMin: 20 })).toEqual({ goalMin: 20, doneMin: 5, fraction: 0.25 });
    expect(dailyGoal({ langs: [lang('a', 70), lang('b', 140)], sessions: [], todayKey: 'd1', chosenMin: 5 }).goalMin).toBe(5);
    expect(dailyGoal({ langs: [lang('a', 140)], sessions: [], todayKey: 'd1', chosenMin: 0 }).goalMin).toBe(DAILY_GOAL_DEFAULT_MIN);
  });
  it('ADR-0089: any practice today shows as at least one minute (a short first lesson is never "0 min")', () => {
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d1', 0.4)], todayKey: 'd1' }).doneMin).toBe(1);
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d1', 0)], todayKey: 'd1' }).doneMin).toBe(0);
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [], todayKey: 'd1' }).doneMin).toBe(0);
  });
});
