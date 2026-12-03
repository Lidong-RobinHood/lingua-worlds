// UI_SPEC §3.2 daily goal ring (ADR-0048): minutes practised today against the weekly targets / 7. It only fills up;
// nothing is carried over, nothing is lost, and it is derived from stored sessions (no new data).
import { describe, expect, it } from 'vitest';
import { dailyGoal } from '../../src';

const lang = (l: string, weeklyMinutesTarget: number, extra: Partial<{ enabled: boolean; role: 'study' | 'trial'; profile: 'grow' | 'maintain' | 'pause' }> = {}) => ({ lang: l, weeklyMinutesTarget, enabled: true, role: 'study' as const, profile: 'grow' as const, ...extra });
const ses = (dayKey: string, actualMinutes: number) => ({ dayKey, actualMinutes });

describe('dailyGoal', () => {
  it('goal = sum of the study languages’ weekly targets / 7, rounded up; trial, paused and disabled languages are left out', () => {
    expect(dailyGoal({ langs: [lang('a', 70), lang('b', 35)], sessions: [], todayKey: 'd1' }).goalMin).toBe(15);
    expect(dailyGoal({ langs: [lang('a', 70), lang('b', 70, { role: 'trial' }), lang('c', 70, { enabled: false }), lang('d', 70, { profile: 'pause' })], sessions: [], todayKey: 'd1' }).goalMin).toBe(10);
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
  it('no weekly target → goal 0 and fraction 0 (the ring just shows minutes)', () => {
    expect(dailyGoal({ langs: [lang('a', 0)], sessions: [ses('d1', 5)], todayKey: 'd1' })).toEqual({ goalMin: 0, doneMin: 5, fraction: 0 });
  });
  it('a self-chosen daily goal replaces the weekly-target default', () => {
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [ses('d1', 5)], todayKey: 'd1', chosenMin: 20 })).toEqual({ goalMin: 20, doneMin: 5, fraction: 0.25 });
    expect(dailyGoal({ langs: [lang('a', 70)], sessions: [], todayKey: 'd1', chosenMin: 0 }).goalMin).toBe(10);
  });
});
