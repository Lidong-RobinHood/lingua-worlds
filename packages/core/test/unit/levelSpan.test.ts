// Level labels of graded texts ("A1–A2", "N5–N4", "B1") against the pack's own level list (generic: opaque labels).
import { describe, expect, it } from 'vitest';
import { contentLevels, learnerLevelOf, levelIndex, levelSpan, nearLevel, startsAbove, tipFits, tipsWithinReach } from '../../src';

const levels = [{ label: 'L1' }, { label: 'L2' }, { label: 'L3' }, { label: 'L4' }, { label: 'L5' }];

describe('levelSpan / levelIndex / nearLevel', () => {
  it('reads single labels and ranges in either order; unknown labels give undefined', () => {
    expect(levelSpan('L2', levels)).toEqual([1, 1]);
    expect(levelSpan('L1–L2', levels)).toEqual([0, 1]);
    expect(levelSpan('L2-L1', levels)).toEqual([0, 1]);
    expect(levelSpan('L3/L4', levels)).toEqual([2, 3]);
    expect(levelSpan('zz', levels)).toBeUndefined();
    expect(levelSpan(undefined, levels)).toBeUndefined();
  });
  it('levelIndex: the learner level label', () => {
    expect(levelIndex('L4', levels)).toBe(3);
    expect(levelIndex(undefined, levels)).toBeUndefined();
    expect(levelIndex('nope', levels)).toBeUndefined();
  });
  it('nearLevel: within one level of the learner; texts without a readable level always pass', () => {
    expect(nearLevel('L3', 3, levels)).toBe(true);
    expect(nearLevel('L1–L2', 3, levels)).toBe(false);
    expect(nearLevel('L1–L2', 2, levels)).toBe(true);
    expect(nearLevel('L5', 2, levels)).toBe(false);
    expect(nearLevel(undefined, 2, levels)).toBe(true);
    expect(nearLevel('zz', 2, levels)).toBe(true);
  });
});

describe('contentLevels (pack coverage of its own levels, learner verification finding 9)', () => {
  const lv = [{ label: 'L1', d0: 12 }, { label: 'L2', d0: 35 }, { label: 'L3', d0: 44 }, { label: 'L4', d0: 62 }, { label: 'L5', d0: 80 }];
  it('maps the content difficulty range (10th percentile → max) to level indexes', () => {
    expect(contentLevels(lv, [63, 64, 68, 70, 84, 66, 65, 64, 67, 69])).toEqual({ from: 3, to: 4 });
    expect(contentLevels(lv, [3, 9, 9, 9, 9, 9, 9, 9, 40, 61])).toEqual({ from: 0, to: 2 });
    expect(contentLevels(lv, [])).toBeUndefined();
  });
  it('startsAbove: the chosen start lies below the content (beginner = the first level); unknown choice → false', () => {
    const c = { from: 3, to: 4 };
    expect(startsAbove(c, 0)).toBe(true);
    expect(startsAbove(c, 2)).toBe(true);
    expect(startsAbove(c, 3)).toBe(false);
    expect(startsAbove(c, undefined)).toBe(false);
    expect(startsAbove(undefined, 0)).toBe(false);
  });
});

describe('level-appropriate tips (ADR-0088)', () => {
  const lv = [{ label: 'A1', d0: 12 }, { label: 'A2', d0: 35 }, { label: 'B1', d0: 53 }, { label: 'B2', d0: 71 }];
  it('learnerLevelOf: the self-rated level, else 0 (beginner); a reading position holding a higher level wins', () => {
    expect(learnerLevelOf(lv, undefined)).toBe(0);
    expect(learnerLevelOf(lv, 'B1')).toBe(2);
    expect(learnerLevelOf(lv, undefined, 5)).toBe(0);
    expect(learnerLevelOf(lv, undefined, 40)).toBe(1);
    expect(learnerLevelOf(lv, 'B2', 40)).toBe(3);
    expect(learnerLevelOf(lv, 'nope', 60)).toBe(2);
  });
  it('tipFits: a tip starting at most one level above the learner; unreadable labels pass', () => {
    expect(tipFits('A1–A2', 0, lv)).toBe(true);
    expect(tipFits('A2–B2', 0, lv)).toBe(true);
    expect(tipFits('B1', 0, lv)).toBe(false);
    expect(tipFits('B1–B2', 0, lv)).toBe(false);
    expect(tipFits('B1–B2', 1, lv)).toBe(true);
    expect(tipFits('A1', 3, lv)).toBe(true);
    expect(tipFits('?', 0, lv)).toBe(true);
  });
  it('tipsWithinReach keeps pack order and drops the tips beyond reach (may leave none)', () => {
    const xs = [{ level: 'B1' }, { level: 'A1' }, { level: 'A2–B1' }];
    expect(tipsWithinReach(xs, 0, lv)).toEqual([{ level: 'A1' }, { level: 'A2–B1' }]);
    expect(tipsWithinReach([{ level: 'B2' }], 0, lv)).toEqual([]);
  });
});
