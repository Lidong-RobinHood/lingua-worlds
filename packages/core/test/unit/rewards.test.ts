// ADR-0081 rewards without guilt: milestones read the honest-mastery counts (ALGORITHMS §8 via progressSummary) and are
// celebrated once per profile and pack; the weekly goal counts local days (DAY_START_HOUR) with ≥ 1 finished session in
// the local week starting Monday. Nothing here writes evidence, ratings or mastery, and nothing reports a miss.
import { describe, expect, it } from 'vitest';
import {
  DAY_START_HOUR,
  MILESTONES_KNOWN,
  MILESTONES_MET,
  WEEKLY_GOAL_DAYS,
  dayKeyAt,
  dueMilestones,
  headlineMilestone,
  markMilestonesShown,
  milestoneCounts,
  milestonesSettingKey,
  normalizeMilestonesShown,
  normalizeWeeklyGoalDays,
  practisedDayKeys,
  reachedMilestones,
  weekStartKey,
  weeklyCelebrationDue,
  weeklyGoal,
} from '../../src';
import type { ProgressSummary } from '../../src';

const summary = (p: number, r: number, learning: number, refresh = 0): ProgressSummary => ({
  productive: { mastered: p, needsRefresh: refresh },
  receptive: { mastered: r, needsRefresh: 0 },
  learning,
  spoken: { selfChecked: 0, verified: 0 },
});

describe('milestones (ADR-0081)', () => {
  it('thresholds are the owner-chosen lists', () => {
    expect([...MILESTONES_KNOWN]).toEqual([10, 25, 50, 100, 250, 500, 1000, 2000, 4000]);
    expect([...MILESTONES_MET]).toEqual([10, 50]);
  });
  it('known = honestly mastered (productive + reading/listening); needs refresh is not known; met = every unit not new', () => {
    expect(milestoneCounts(summary(7, 3, 20, 4))).toEqual({ known: 10, met: 34 });
    expect(milestoneCounts(summary(0, 0, 0))).toEqual({ known: 0, met: 0 });
  });
  it('a crossed threshold is due once; after it is marked shown it never fires again, even after a dip and a re-cross', () => {
    let shown = normalizeMilestonesShown(undefined);
    const due1 = dueMilestones({ known: 12, met: 40 }, shown);
    expect(due1).toEqual([
      { kind: 'met', n: 10 },
      { kind: 'known', n: 10 },
    ]);
    shown = markMilestonesShown(shown, due1);
    expect(dueMilestones({ known: 12, met: 40 }, shown)).toEqual([]);
    expect(dueMilestones({ known: 8, met: 40 }, shown)).toEqual([]); // a lapse: nothing taken away, nothing re-fired
    expect(dueMilestones({ known: 11, met: 40 }, shown)).toEqual([]);
    expect(dueMilestones({ known: 26, met: 51 }, shown)).toEqual([
      { kind: 'met', n: 50 },
      { kind: 'known', n: 25 },
    ]);
  });
  it('several crossed at once: all are due, the headline is the highest "known" one (else the highest "met")', () => {
    const due = dueMilestones({ known: 120, met: 300 }, normalizeMilestonesShown(undefined));
    expect(due.filter((m) => m.kind === 'known').map((m) => m.n)).toEqual([10, 25, 50, 100]);
    expect(headlineMilestone(due)).toEqual({ kind: 'known', n: 100 });
    expect(headlineMilestone([{ kind: 'met', n: 10 }, { kind: 'met', n: 50 }])).toEqual({ kind: 'met', n: 50 });
    expect(headlineMilestone([])).toBeUndefined();
  });
  it('badges = every milestone shown or reached now; a shown badge stays when the count dips', () => {
    const shown = markMilestonesShown(normalizeMilestonesShown(undefined), [{ kind: 'known', n: 10 }, { kind: 'known', n: 25 }]);
    expect(reachedMilestones({ known: 3, met: 60 }, shown)).toEqual([
      { kind: 'met', n: 10 },
      { kind: 'met', n: 50 },
      { kind: 'known', n: 10 },
      { kind: 'known', n: 25 },
    ]);
    expect(reachedMilestones(undefined, shown).map((m) => m.n)).toEqual([10, 25]);
  });
  it('stored values are read defensively and kept per pack', () => {
    expect(normalizeMilestonesShown({ known: [25, 'x', 10, 10, 7], met: null })).toEqual({ known: [10, 25], met: [] });
    expect(normalizeMilestonesShown('junk')).toEqual({ known: [], met: [] });
    expect(milestonesSettingKey('xx')).toBe('milestones:xx');
    expect(milestonesSettingKey('yy')).not.toBe(milestonesSettingKey('xx'));
  });
});

describe('weekly goal (ADR-0081)', () => {
  it('defaults and the 2–7 range', () => {
    expect(WEEKLY_GOAL_DAYS).toEqual({ min: 2, max: 7, default: 4 });
    expect(normalizeWeeklyGoalDays(undefined)).toBe(4);
    expect(normalizeWeeklyGoalDays(6)).toBe(6);
    expect(normalizeWeeklyGoalDays(1)).toBe(4);
    expect(normalizeWeeklyGoalDays(9)).toBe(4);
    expect(normalizeWeeklyGoalDays(3.5)).toBe(4);
    expect(normalizeWeeklyGoalDays('5')).toBe(4);
  });
  it('the week starts on Monday (local day keys)', () => {
    expect(weekStartKey('2026-12-14')).toBe('2026-12-14'); // Monday
    expect(weekStartKey('2026-12-16')).toBe('2026-12-14'); // Wednesday
    expect(weekStartKey('2026-12-20')).toBe('2026-12-14'); // Sunday
    expect(weekStartKey('2026-12-21')).toBe('2026-12-21'); // next Monday
    expect(weekStartKey('2027-01-01')).toBe('2026-12-28'); // across the year
  });
  it('Monday before DAY_START_HOUR still belongs to Sunday, so to the previous week', () => {
    expect(DAY_START_HOUR).toBe(4);
    const offset = 60; // UTC+1
    const mon0330 = Date.UTC(2026, 11, 21, 3 - 1, 30); // Mon 21 Dec, 03:30 local
    const mon0430 = Date.UTC(2026, 11, 21, 4 - 1, 30); // Mon 21 Dec, 04:30 local
    expect(dayKeyAt(mon0330, offset)).toBe('2026-12-20');
    expect(weekStartKey(dayKeyAt(mon0330, offset))).toBe('2026-12-14');
    expect(weekStartKey(dayKeyAt(mon0430, offset))).toBe('2026-12-21');
  });
  it('shows this week Mon–Sun: practised days fill, later days are simply upcoming, nothing else', () => {
    const v = weeklyGoal({ practisedDays: ['2026-12-11', '2026-12-14', '2026-12-16', '2026-12-16', '2026-12-18'], todayKey: '2026-12-16', goalDays: 4 });
    expect(v.weekKey).toBe('2026-12-14');
    expect(v.days.map((d) => d.key)).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20']);
    expect(v.days.map((d) => d.practised)).toEqual([true, false, true, false, false, false, false]); // a future key is ignored
    expect(v.days.map((d) => d.upcoming)).toEqual([false, false, false, true, true, true, true]);
    expect(v.days.find((d) => d.today)?.key).toBe('2026-12-16');
    expect(v.done).toBe(2);
    expect(v.goalDays).toBe(4);
    expect(v.reached).toBe(false);
  });
  it('reaching the goal; a new week starts quietly from zero', () => {
    const days = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'];
    const v = weeklyGoal({ practisedDays: days, todayKey: '2026-12-17', goalDays: 4 });
    expect(v.reached).toBe(true);
    expect(weeklyCelebrationDue(v, undefined, 4)).toBe(true);
    expect(weeklyCelebrationDue(v, '2026-12-14', 4)).toBe(false); // celebrated once this week
    const next = weeklyGoal({ practisedDays: days, todayKey: '2026-12-22', goalDays: 4 });
    expect(next.weekKey).toBe('2026-12-21');
    expect(next.done).toBe(0);
    expect(next.reached).toBe(false);
    expect(weeklyCelebrationDue(next, '2026-12-14', 4)).toBe(false);
    expect(Object.keys(next).sort()).toEqual(['days', 'done', 'goalDays', 'reached', 'weekKey']);
  });
  it('celebrates a weekly goal only once the learner chose one (no default-goal celebration)', () => {
    const days = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'];
    const v = weeklyGoal({ practisedDays: days, todayKey: '2026-12-17' }); // default goal, never chosen
    expect(v.reached).toBe(true);
    expect(weeklyCelebrationDue(v, undefined, undefined)).toBe(false);
    expect(weeklyCelebrationDue(v, undefined, null)).toBe(false);
    expect(weeklyCelebrationDue(v, undefined, 'x')).toBe(false);
    expect(weeklyCelebrationDue(v, undefined, 4)).toBe(true);
  });
  it('counts finished sessions of study languages only (trial packs stay out, ADR-0029)', () => {
    const rows = [
      { dayKey: '2026-12-14', completed: true, langs: ['aa'] },
      { dayKey: '2026-12-15', completed: false, langs: ['aa'] },
      { dayKey: '2026-12-16', completed: true, langs: ['tt'] },
      { dayKey: '2026-12-17', completed: true, langs: ['tt', 'aa'] },
    ];
    expect(practisedDayKeys(rows, ['aa'])).toEqual(['2026-12-14', '2026-12-17']);
  });
});
