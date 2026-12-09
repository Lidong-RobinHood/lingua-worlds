// ADR-0062 §4 the first-day tour: which tip this screen shows, and moving the tour on (stored in the profile's
// settings through the repository, so a reload keeps the step). The Journal may begin the tour (first day only).
import { useCallback, useEffect, useRef, useState } from 'react';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { TOUR_KEY, tourBegins, tourTip, tourTo, type TourScreen, type TourState, type TourStep } from './tour';

export interface Tour {
  /** The tip of this screen, if the tour shows one here today. */
  tip: 1 | 2 | 3 | 4 | undefined;
  to(step: TourStep): void;
}

export function useTour(screen: TourScreen, begin?: { stamps: number | undefined }): Tour {
  const s = useServices();
  const { profile } = useProfile();
  const [state, setState] = useState<TourState | null | undefined>();
  const today = s.clock.localDayKey(s.clock.now());
  const stamps = begin?.stamps;
  const canBegin = !!begin;

  useEffect(() => {
    if (!profile) return;
    let live = true;
    void s.repos.core.getSetting<TourState | null>(profile.id, TOUR_KEY).then((stored) => {
      if (!live) return;
      if (canBegin && stamps !== undefined && tourBegins(stored, s.clock.localDayKey(new Date(profile.createdAt)), today, stamps)) {
        const first: TourState = { step: 1, day: today };
        void s.repos.core.putSetting({ profileId: profile.id, key: TOUR_KEY, value: first, updatedAt: s.clock.now().getTime() });
        setState(first);
      } else setState(stored ?? null);
    });
    return () => {
      live = false;
    };
  }, [s, profile, today, canBegin, stamps]);

  // the write happens here, not inside a state updater: a tip's button often navigates away at once, and an
  // unmounted screen never runs its queued updater (the step would be lost)
  const current = useRef(state);
  current.current = state;
  const to = useCallback(
    (step: TourStep) => {
      const prev = current.current;
      if (!prev || !profile || prev.step >= step) return;
      const next = tourTo(prev, step);
      current.current = next;
      void s.repos.core.putSetting({ profileId: profile.id, key: TOUR_KEY, value: next, updatedAt: s.clock.now().getTime() });
      setState(next);
    },
    [s, profile],
  );

  return { tip: tourTip(state, screen, today), to };
}
