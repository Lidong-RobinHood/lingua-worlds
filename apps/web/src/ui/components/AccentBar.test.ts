// Learner check round 6 (N3): the one-row accent bar tells which side still hides keys.
import { describe, expect, it } from 'vitest';
import { moreSide } from './AccentBar';

describe('moreSide', () => {
  it('nothing hidden when the row fits', () => expect(moreSide(0, 300, 300)).toBeUndefined());
  it('keys after the visible part at the start', () => expect(moreSide(0, 480, 300)).toBe('end'));
  it('keys on both sides in the middle', () => expect(moreSide(90, 480, 300)).toBe('both'));
  it('keys before the visible part at the end (1 px rounding allowed)', () => expect(moreSide(179.5, 480, 300)).toBe('start'));
  it('right-to-left rows scroll with negative offsets', () => expect(moreSide(-180, 480, 300)).toBe('start'));
});
