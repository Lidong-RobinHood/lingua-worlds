// ADR-0062 §4 the first-day tour: four tips on their own screens, first day only, forward only, skippable.
import { describe, expect, it } from 'vitest';
import { tourBegins, tourTip, tourTo, type TourState } from './tour';

const day = '2026-12-09';

describe('first-day tour', () => {
  it('begins only for a profile made today with no stamp and no stored tour', () => {
    expect(tourBegins(undefined, day, day, 0)).toBe(true);
    expect(tourBegins(undefined, '2026-12-08', day, 0)).toBe(false);
    expect(tourBegins(undefined, day, day, 1)).toBe(false);
    expect(tourBegins({ step: 5, day }, day, day, 0)).toBe(false);
  });

  it('shows each tip on its own screen: 1 Journal, 2 place, 3 stamp, 4 Journal or Trip', () => {
    const at = (step: TourState['step']) => (['journal', 'place', 'stamp', 'trip'] as const).map((s) => tourTip({ step, day }, s, day));
    expect(at(1)).toEqual([1, undefined, undefined, undefined]);
    expect(at(2)).toEqual([undefined, 2, undefined, undefined]);
    expect(at(3)).toEqual([undefined, undefined, 3, undefined]);
    expect(at(4)).toEqual([4, undefined, undefined, 4]);
    expect(at(5)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it('is gone after the first day, and never moves back', () => {
    expect(tourTip({ step: 2, day }, 'place', '2026-12-10')).toBeUndefined();
    expect(tourTip(null, 'journal', day)).toBeUndefined();
    expect(tourTo({ step: 3, day }, 2)).toEqual({ step: 3, day });
    expect(tourTo({ step: 3, day }, 5)).toEqual({ step: 5, day });
  });
});
