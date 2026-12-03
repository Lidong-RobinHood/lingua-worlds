// ALGORITHMS §22 unit tests: trail never decreases totalDays; 5-of-7 rule; collectibles idempotent per trigger;
// quests ≤ 3/week, study packs only, silent expiry.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  awardCollectibles,
  chooseQuests,
  expireQuests,
  funVisibility,
  isoWeekKey,
  keyOfDayNumber,
  dayNumberOfKey,
  practiceTrail,
  seededRng,
  visibleQuests,
} from '../../src';
import type { CollectibleSignal, PackDeficit, QuestRow } from '../../src';

const D0 = dayNumberOfKey('2026-11-01');
const k = (i: number) => keyOfDayNumber(D0 + i);
const range = (from: number, to: number, skip: number[] = []) => Array.from({ length: to - from + 1 }, (_, j) => from + j).filter((i) => !skip.includes(i)).map(k);

describe('§22 practice trail', () => {
  it('5-of-7: up to 2 rest days per rolling week keep the run', () => {
    const days = range(0, 13, [2, 6, 9, 13]); // misses never exceed 2 in any 7-day window; today (13) pending
    const t = practiceTrail(days, k(13));
    expect(t.currentRun).toBe(10);
    expect(t.runStart).toBe(k(0));
    expect(t.welcomeBack).toBe(false);
  });
  it('a third miss in a window starts a new run silently with "Welcome back"', () => {
    const days = [...range(0, 9), k(13)]; // 10, 11, 12 missed
    const t = practiceTrail(days, k(13));
    expect(t.currentRun).toBe(1);
    expect(t.runStart).toBe(k(13));
    expect(t.welcomeBack).toBe(true);
    expect(t.totalDays).toBe(11);
    const before = practiceTrail(range(0, 9), k(13)); // app opened, today not yet practised
    expect(before.currentRun).toBe(0);
    expect(before.welcomeBack).toBe(true);
  });
  it('today pending never breaks the run; week strip has 7 entries', () => {
    const t = practiceTrail(range(0, 11), k(12));
    expect(t.currentRun).toBe(12);
    expect(t.week).toEqual([true, true, true, true, true, true, false]);
  });
  it('totalDays never decreases (property, incl. rows lost on a partial import)', () => {
    fc.assert(
      fc.property(fc.array(fc.tuple(fc.integer({ min: 0, max: 60 }), fc.boolean()), { maxLength: 80 }), (steps) => {
        let prev = 0;
        const days = new Set<number>();
        for (const [d, drop] of steps) {
          if (drop && days.size) days.delete([...days][0]!);
          else days.add(d);
          const t = practiceTrail([...days].map(k), k(61), { totalDays: prev });
          expect(t.totalDays).toBeGreaterThanOrEqual(prev);
          expect(t.currentRun).toBeLessThanOrEqual(t.totalDays);
          prev = t.totalDays;
        }
      }),
      { numRuns: 100 },
    );
  });
  it('empty history', () => {
    expect(practiceTrail([], k(0))).toMatchObject({ totalDays: 0, currentRun: 0, welcomeBack: false });
  });
});

describe('§22 collectibles', () => {
  const base = { profileId: 'p', world: 'w', now: 1, designFor: (c: string, key: string) => `${c}:${key}` };
  it('idempotent per trigger, never removed', () => {
    const signals: CollectibleSignal[] = [{ kind: 'sessionKind', sessionKind: 'listening' }, { kind: 'masteredWords', count: 120 }];
    const first = awardCollectibles({ ...base, signals, existing: [] });
    expect(first.map((r) => r.source)).toEqual(['first-listening-session', 'mastered-words-100']);
    expect(awardCollectibles({ ...base, signals, existing: first })).toEqual([]);
    expect(awardCollectibles({ ...base, signals: [...signals, ...signals], existing: [] }).length).toBe(2);
  });
  it('milestones only, never raw volume', () => {
    expect(awardCollectibles({ ...base, signals: [{ kind: 'masteredWords', count: 99 }], existing: [] })).toEqual([]);
    expect(awardCollectibles({ ...base, signals: [{ kind: 'conversation', minutes: 9 }], existing: [] })).toEqual([]);
    expect(awardCollectibles({ ...base, signals: [{ kind: 'conversation', minutes: 10 }], existing: [] })[0]).toMatchObject({ category: 'speaking' });
    expect(awardCollectibles({ ...base, signals: [{ kind: 'remastered', unitId: 'u1', category: 'vocab' }], existing: [] })[0]).toMatchObject({ category: 'vocab', source: 'remastered-u1' });
  });
  it('calm mode hides surprise rewards, wardrobe and quests; keeps story and skill map', () => {
    expect(funVisibility(true)).toEqual({ surpriseRewards: false, wardrobe: false, quests: false, story: true, skillMap: true });
    expect(funVisibility(false).quests).toBe(true);
  });
});

describe('§22 quests', () => {
  const templates = [{ id: 't-listen', deficit: 'listening' }, { id: 't-speak', deficit: 'speaking' }, { id: 't-read', deficit: 'reading' }, { id: 't-culture', deficit: 'culture' }];
  const deficits: PackDeficit[] = [
    { lang: 'aa', role: 'study', deficit: 'listening', score: 0.5 },
    { lang: 'aa', role: 'study', deficit: 'speaking', score: 0.4 },
    { lang: 'bb', role: 'study', deficit: 'reading', score: 0.3 },
    { lang: 'bb', role: 'study', deficit: 'culture', score: 0.2 },
    { lang: 'tt', role: 'trial', deficit: 'listening', score: 0.9 },
  ];
  let n = 0;
  const run = (existing: QuestRow[], today = '2026-12-03') =>
    chooseQuests({ profileId: 'p', todayKey: today, templates, deficits, existing, rng: seededRng(1), now: 5, newId: () => `q${n++}` });

  it('≤ 3 per week, biggest deficits first, trial packs never', () => {
    const q = run([]);
    expect(q.length).toBe(3);
    expect(q.map((x) => x.templateId)).toEqual(['t-listen', 't-speak', 't-read']);
    expect(q.every((x) => x.params['lang'] !== 'tt')).toBe(true);
    expect(run(q)).toEqual([]);
    expect(run(q.slice(0, 2)).length).toBe(1);
  });
  it('earlier weeks expire silently and leave no trace', () => {
    const q = run([], '2026-11-25');
    const expired = expireQuests(q, '2026-12-03', 9);
    expect(expired.every((x) => x.status === 'expired')).toBe(true);
    expect(visibleQuests(expired, '2026-12-03')).toEqual([]);
    expect(run(expired).length).toBe(3); // a new week starts fresh
  });
  it('ISO week keys', () => {
    expect(isoWeekKey('2026-12-03')).toBe('2026-W49');
    expect(isoWeekKey('2027-01-01')).toBe('2026-W53');
    expect(isoWeekKey('2026-01-01')).toBe('2026-W01');
  });
});
