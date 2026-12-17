// ADR-0083 "path that moves on" (owner decision 17 Dec 2026, design A): the rail on the Journal and on the stamp
// moment. Pure rules over the stamps (append-only) and the story (ADR-0062): which stop the learner travels to next,
// and where the train token stands on the main line. The token approaches the stop of the current chapter by its
// visits ("visit 2 of 3" = two thirds of the way there) and reaches it when the chapter closes, so every finished
// visit moves it on and nothing is invented: replaying the same stamps gives the same position. Without a story the
// token stands at today's place once a visit there is stamped, else one stop before it. It never stands behind the
// furthest stop already reached (a closed chapter, or a visited stop without a story), so it never moves back. Never a lock, a count of
// anything missed, or mastery (golden rules 6, 11).
import { mainLineStopIds, openPlaces, todayPlace, tripStops, type TripStopState } from './Journey';
import { plotProgress } from './Plot';
import type { PackJourneyPlot, StampRow } from './types';

/** How a stop is drawn: the departure, visited (has a stamp), the next stop, open (go any time), opens at a level,
 * or a city still being written. */
export type RailStopKind = 'from' | 'visited' | 'next' | 'open' | 'opens' | 'unwritten';

export interface RailStop {
  id: string;
  kind: RailStopKind;
}

export interface RailView {
  /** The departure first, then the main line's places and its cities still coming, in trip order. */
  stops: RailStop[];
  /** Token position in stop units: k = at stop k; k + f = the fraction f of the way from stop k to stop k + 1. */
  at: number;
  /** The place the next lesson goes to (the Journal's Board and the stamp moment's "Next stop"). */
  nextPlaceId?: string;
  /** Its index in `stops`. */
  next?: number;
  /** The story's visit count for the next stop ("visit 2 of 3"), when it has one. */
  visit?: { n: number; need: number };
}

type RailJourney = {
  places: readonly { id: string; opensAt?: number; line?: number }[];
  upcoming?: { stops: readonly { id: string }[]; lines?: readonly { origin?: { id: string }; stops: readonly { id: string }[] }[] };
};

/** The departure's id on the rail (the departure is not a place). */
export const RAIL_ORIGIN = 'origin';

/**
 * The place the next lesson goes to: the current story chapter's place while it has visits to make (start / visit),
 * else today's place (the Journal's rule). Always an open place; undefined for a pack without places.
 */
export function nextStopOf(j: Pick<RailJourney, 'places'>, plot: PackJourneyPlot | undefined, stamps: readonly StampRow[], dayKey: string, level?: number): string | undefined {
  const open = openPlaces(j.places, level, stamps);
  const story = plot ? plotProgress(plot, j.places, stamps, dayKey, level) : undefined;
  const step = story?.step;
  if (step && (step.kind === 'start' || step.kind === 'visit') && open.some((p) => p.id === step.placeId)) return step.placeId;
  return todayPlace(open, stamps, dayKey)?.place.id;
}

/** How many recent visits `railView` replays (see there). */
export const RAIL_REPLAY = 40;

/**
 * The rail of the main line with the token's position (see the file note). The token never stands behind a spot it
 * already stood on after an earlier visit: the story can point ahead while an earlier chapter's place is still closed
 * and come back once it opens, so the position is the highest of the plain view after each visit (on that visit's day
 * and today) — a pure replay of the stamps, nothing stored.
 */
export function railView(j: RailJourney, plot: PackJourneyPlot | undefined, stamps: readonly StampRow[], dayKey: string, level?: number): RailView {
  const view = railNow(j, plot, stamps, dayKey, level);
  const ids = view.stops.map((x) => x.id).join('\u0000');
  let at = view.at;
  // the replay covers the recent visits (a story that pointed ahead comes back within a few visits); older ones are
  // already held by the furthest stop reached (`railNow`), so the cost stays small for a learner with many stamps
  const seen = new Set<string>();
  for (let i = Math.max(0, stamps.length - RAIL_REPLAY); i < stamps.length; i++) {
    for (const d of [dayKey, stamps[i]!.dayKey]) {
      for (const n of [i, i + 1]) {
        const key = `${n}\u0000${d}`;
        if (seen.has(key) || (n === stamps.length && d === dayKey)) continue;
        seen.add(key);
        const v = railNow(j, plot, stamps.slice(0, n), d, level);
        if (v.stops.length === view.stops.length && v.stops.map((x) => x.id).join('\u0000') === ids) at = Math.max(at, v.at);
      }
    }
  }
  return { ...view, at: Math.min(at, view.stops.length - 1) };
}

function railNow(j: RailJourney, plot: PackJourneyPlot | undefined, stamps: readonly StampRow[], dayKey: string, level?: number): RailView {
  const mainIds = new Set(mainLineStopIds(j));
  const all = tripStops(j.places, stamps, dayKey, j.upcoming?.stops ?? [], level).filter((x) => mainIds.has(x.place.id));
  const nextPlaceId = nextStopOf(j, plot, stamps, dayKey, level);
  const kindOf = (state: TripStopState, id: string, visits: number): RailStopKind => (id === nextPlaceId ? 'next' : state === 'opens' || state === 'unwritten' ? state : visits > 0 ? 'visited' : 'open');
  const stops: RailStop[] = [{ id: RAIL_ORIGIN, kind: 'from' }, ...all.map((x) => ({ id: x.place.id, kind: kindOf(x.state, x.place.id, x.visits) }))];
  const next = stops.findIndex((x) => x.id === nextPlaceId);
  const story = plot ? plotProgress(plot, j.places, stamps, dayKey, level) : undefined;
  // the furthest stop already reached: a closed chapter's stop (story), else any visited stop — the token never
  // stands behind it, so it only moves forward as stamps are added (a later place visited first counts too)
  const closed = new Set(story ? story.chapters.filter((c) => c.state === 'done').map((c) => c.chapter.stop) : stops.filter((x) => x.kind === 'visited' || (x.kind === 'next' && stamps.some((s) => s.placeId === x.id))).map((x) => x.id));
  const reached = Math.max(0, ...stops.map((x, i) => (closed.has(x.id) ? i : 0)));
  if (next < 0) return { stops, at: reached, ...(nextPlaceId ? { nextPlaceId } : {}) };
  const step = story?.step;
  if (step && (step.kind === 'start' || step.kind === 'visit') && step.placeId === nextPlaceId) {
    const approach = next - 1 + (step.visit - 1) / step.need;
    return { stops, at: Math.max(reached, approach), nextPlaceId, next, visit: { n: step.visit, need: step.need } };
  }
  // no story step for it (no story, every chapter closed, or the next chapter opens at a level): today's place
  const here = stamps.some((s) => s.placeId === nextPlaceId);
  return { stops, at: Math.max(reached, here ? next : next - 1), nextPlaceId, next };
}

/**
 * The stops a drawing of the rail shows (indices `lo`..`hi`): up to `size` stops starting one stop before the lowest
 * position, and always every position given (the token before and after a visit, the next stop) — the next stop can
 * lie behind the token (a later place visited first), so the window grows when it has to, never hiding the ring.
 */
export function railSpan(n: number, positions: readonly number[], size = 4): { lo: number; hi: number } {
  if (n <= 0) return { lo: 0, hi: -1 };
  const xs = positions.filter((x) => Number.isFinite(x)).map((x) => Math.max(0, Math.min(n - 1, x)));
  const need = { lo: xs.length ? Math.floor(Math.min(...xs)) : 0, hi: xs.length ? Math.ceil(Math.max(...xs) - 1e-9) : 0 };
  // one more than the span itself, so starting a stop early still reaches the highest position
  const count = Math.max(1, Math.min(n, Math.max(size, need.hi - need.lo + 2)));
  const lo = Math.max(0, Math.min(need.lo - 1, n - count));
  return { lo, hi: lo + count - 1 };
}

/**
 * The stamp moment's hop: from where the token stood before this visit to where it stands now — never backwards (a
 * level estimate that dropped in between can make a later view stand behind; the drawing then simply stays put).
 */
export function railHop(before: Pick<RailView, 'at'>, after: Pick<RailView, 'at'>): { from: number; at: number } {
  return { from: before.at, at: Math.max(before.at, after.at) };
}
