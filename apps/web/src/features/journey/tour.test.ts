// ADR-0062 §4 the first-day tour: four tips on their own screens, first day only, forward only, skippable.
import { describe, expect, it } from 'vitest';
import { TOUR_TIPS, tourBegins, tourNumber, tourTip, tourTo, type TourState } from './tour';

const day = '2026-12-09';

describe('first-day tour', () => {
  it('begins only for a profile made today with at most the first lesson stamp and no stored tour', () => {
    expect(tourBegins(undefined, day, day, 0)).toBe(true);
    // ADR-0089: the very first lesson (onboarding) already gives the first stamp
    expect(tourBegins(undefined, day, day, 1)).toBe(true);
    expect(tourBegins(undefined, '2026-12-08', day, 0)).toBe(false);
    expect(tourBegins(undefined, day, day, 2)).toBe(false);
    expect(tourBegins({ step: 5, day }, day, day, 0)).toBe(false);
  });

  it('shows each tip on its own screen: 1 Journal, 3 stamp, 4 Journal or Trip (ADR-0089: Board skips the place screen)', () => {
    const at = (step: TourState['step']) => (['journal', 'place', 'stamp', 'trip'] as const).map((s) => tourTip({ step, day }, s, day));
    expect(at(1)).toEqual([1, undefined, undefined, undefined]);
    // an old stored step 2 (the retired place tip) goes on at the stamp
    expect(at(2)).toEqual([undefined, undefined, 3, undefined]);
    expect(at(3)).toEqual([undefined, undefined, 3, undefined]);
    expect(at(4)).toEqual([4, undefined, undefined, 4]);
    expect(at(5)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it('is gone after the first day, and never moves back', () => {
    expect(tourTip({ step: 3, day }, 'stamp', '2026-12-10')).toBeUndefined();
    expect(tourTip(null, 'journal', day)).toBeUndefined();
    expect(tourTo({ step: 3, day }, 2)).toEqual({ step: 3, day });
    expect(tourTo({ step: 3, day }, 5)).toEqual({ step: 5, day });
  });
});

describe('tour numbering (ADR-0089)', () => {
  it('counts the three tips that remain: 1, 2, 3 of 3', () => {
    expect([1, 3, 4].map((x) => tourNumber(x as 1 | 3 | 4))).toEqual([1, 2, 3]);
    expect(TOUR_TIPS).toBe(3);
  });
});
