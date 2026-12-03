// Level labels of graded texts ("A1–A2", "N5–N4", "B1") against the pack's own level list (generic: opaque labels).
import { describe, expect, it } from 'vitest';
import { levelIndex, levelSpan, nearLevel } from '../../src';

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
