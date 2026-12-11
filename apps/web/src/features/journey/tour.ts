// ADR-0062 §4 the first-day tour (owner decision 9 Dec 2026): on the very first day the guide walks a new learner
// through Journal → board → visit → stamp → trip map in four short tips. Not a modal: each tip is a small card on its
// own screen, every tip can be skipped, and the step is kept in the profile's settings so it survives a reload. The
// step only moves forward; the tour ends for good when it is finished or skipped, or when the first day is over.
export const TOUR_KEY = 'journeyTour';
/** 1 Journal (and Board) · 2 the place · 3 the stamp · 4 the trip map · 5 finished or skipped. */
export type TourStep = 1 | 2 | 3 | 4 | 5;
export interface TourState {
  step: TourStep;
  /** The local day the tour began (it is shown on that day only). */
  day: string;
}
export type TourScreen = 'journal' | 'place' | 'stamp' | 'trip';
export const TOUR_TIPS = 4;

const SCREENS: Record<1 | 2 | 3 | 4, readonly TourScreen[]> = { 1: ['journal'], 2: ['place'], 3: ['stamp'], 4: ['journal', 'trip'] };

/** The tip a screen shows today, if any. */
export function tourTip(state: TourState | null | undefined, screen: TourScreen, today: string): 1 | 2 | 3 | 4 | undefined {
  if (!state || state.step >= 5 || state.day !== today) return undefined;
  const step = state.step as 1 | 2 | 3 | 4;
  return SCREENS[step].includes(screen) ? step : undefined;
}

/** The tour begins only on the very first day: the profile was made today, nothing is stamped yet and no tour was
 *  stored before (an existing learner never sees it). */
export function tourBegins(stored: TourState | null | undefined, createdDay: string, today: string, stamps: number): boolean {
  return !stored && createdDay === today && stamps === 0;
}

/** Moves the tour on to `to` (never back). */
export function tourTo(state: TourState, to: TourStep): TourState {
  return { ...state, step: Math.max(state.step, to) as TourStep };
}
