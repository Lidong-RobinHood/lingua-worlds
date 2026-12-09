// ADR-0062: the city a chapter happens in — a place of the pack or an upcoming city ("not written yet"), main line or
// a separate one. Pack data only; nothing here knows a language.
import type { JourneyText, PackJourney } from '@lw/core';

export function stopCity(journey: PackJourney, stopId: string): JourneyText | undefined {
  const place = journey.places.find((p) => p.id === stopId);
  if (place) return place.city;
  const up = [...(journey.upcoming?.stops ?? []), ...(journey.upcoming?.lines ?? []).flatMap((l) => [...(l.origin ? [l.origin] : []), ...l.stops])];
  return up.find((u) => u.id === stopId)?.city;
}

/** Stable ids of the plot's target-language lines (the same as py/tokenise_ja.py, for the build-time tap words). */
export const plotLineId = (chapterId: string, part: 'start' | 'end' | 'goal' | 'clue', i = 0): string => (part === 'goal' || part === 'clue' ? `${chapterId}#${part}` : `${chapterId}#${part}${i + 1}`);
