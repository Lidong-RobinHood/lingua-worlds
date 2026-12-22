// ADR-0100: what the Trip's 3D window shows — the leg between the city the train left and the next city, with the train
// at the true share of ADR-0094's count ("12 of 30"), and what changed since the learner last looked (the train moves the
// distance gained; a city that opened plays one short arrival). Pure: the rail view and the places in, plain numbers out.
import type { PackPlace, RailView } from '@lw/core';

export interface Leg {
  /** the city the train left (or, with every city open, today's place) */
  from: PackPlace;
  /** the next city that is not open yet; undefined when every city is open */
  to?: PackPlace;
  learned: number;
  total: number;
  /** the train's place on the bridge, 0 … 1 */
  t: number;
}

/** The share of the leg met so far; a count that overshoots stays on the bridge's end. */
export const trainT = (learned: number, total: number): number => (total > 0 ? Math.max(0, Math.min(1, learned / total)) : 0);

/** The leg of the main line: the stop before the first city that is not open yet, and that city; else today's place alone. */
export function legOf(places: readonly PackPlace[], rail: Pick<RailView, 'stops' | 'toward' | 'nextPlaceId'>): Leg | undefined {
  const main = places.filter((p) => p.line === undefined);
  const byId = (id: string | undefined) => main.find((p) => p.id === id);
  const tw = rail.toward;
  const to = byId(tw?.placeId);
  if (tw && to) {
    const k = rail.stops.findIndex((x) => x.id === to.id);
    const from = byId(rail.stops[k - 1]?.id) ?? main.find((p) => p.id !== to.id);
    if (from) return { from, to, learned: tw.learned, total: tw.total, t: trainT(tw.learned, tw.total) };
  }
  const here = byId(rail.nextPlaceId) ?? main[main.length - 1] ?? places[0];
  return here ? { from: here, learned: 0, total: 0, t: 0 } : undefined;
}

/** What the learner saw last time (kept as one small setting). */
export interface Seen {
  from: string;
  to?: string;
  t: number;
}
export const seenOf = (leg: Leg): Seen => ({ from: leg.from.id, ...(leg.to ? { to: leg.to.id } : {}), t: leg.t });

export type Change = { kind: 'move'; from: number; to: number } | { kind: 'arrive'; city: string; from: number } | undefined;

/**
 * The train moves on the same bridge when the count grew; when the city it was heading for is no longer the next one
 * (it opened) it first drives the rest of the old bridge and arrives. Anything else (first look, a changed language,
 * a smaller count) just shows the train where it is.
 */
export function changeSince(seen: Seen | undefined, now: Leg): Change {
  if (!seen || !seen.to) return undefined;
  if (seen.to === now.to?.id) return now.t > seen.t + 1e-6 ? { kind: 'move', from: seen.t, to: now.t } : undefined;
  return seen.t < 1 ? { kind: 'arrive', city: seen.to, from: seen.t } : { kind: 'arrive', city: seen.to, from: 1 };
}
