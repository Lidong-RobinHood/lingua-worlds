// UI_SPEC §3.12 calendar labels (learner check 7 Dec 2026): in December, January–July events are next year's and say so.
import { describe, expect, it } from 'vitest';
import { dayLabel } from './calendarLabels';

describe('calendar day labels', () => {
  it('this year: day and month only', () => {
    expect(dayLabel('2026-12-24', 'en', '2026-12-07')).toBe('December 24');
  });
  it('a date in another year than today names the year', () => {
    expect(dayLabel('2027-01-06', 'en', '2026-12-07')).toBe('January 6, 2027');
    expect(dayLabel('2027-03-21', 'de', '2026-12-07')).toBe('21. März 2027');
  });
  it('a bad key falls back to the key itself', () => {
    expect(dayLabel('x', 'en', '2026-12-07')).toBe('x');
  });
});
