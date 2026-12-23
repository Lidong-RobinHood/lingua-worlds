// ADR-0100 and its addendum (owner 23 Dec 2026, "the train stands in the same place as on the Journal"): what the Trip's
// 3D window shows — the leg of the main line the Journal's train is on (core railView `at` = k + f: stop k, stop k + 1,
// the train a share f of the way), and what changed since the learner last looked (the train moves on; a passed stop is
// arrived at once). The count ("12 of 30") stays about the next city that opens (`toward`). Pure: rail view and pack
// journey in, plain values out.
import { RAIL_ORIGIN } from '@lw/core';
import type { JourneyText, PackJourney, PackScene, RailToward, RailView } from '@lw/core';

/** An island of the window: a place, or the departure station (which has no place page). */
export interface LegStop {
  id: string;
  city: JourneyText;
  scene: PackScene;
  place: boolean;
  line?: number;
}

export interface Leg {
  /** the stop the train stands at or last left */
  from: LegStop;
  /** the stop after it; undefined at the end of the line */
  to?: LegStop;
  /** the train's place between them, 0 … 1 */
  t: number;
  /** `from`'s index on the rail: index + t = the Journal's position */
  index: number;
  /** the next city that opens, with its count */
  toward?: RailToward;
  /** the rail's stops by index; a city still being written has no island */
  line: readonly (LegStop | undefined)[];
}

/** The departure station: the pack names it but draws no place there, so every pack gets the same quiet little station. */
export const DEPARTURE_SCENE: PackScene = {
  ground: ['gggggggg', 'gggggggg', 'gggggggg', 'gggggggg', 'pppppppp', 'pppppppp', 'gggggggg', 'gggggggg'],
  parts: [
    { kind: 'station', x: 2.6, y: 1.2, w: 2.8, d: 2.2, h: 26, clock: true },
    { kind: 'tree', x: 1.2, y: 2.2, shape: 'tall' },
    { kind: 'tree', x: 6.8, y: 2 },
    { kind: 'tree', x: 1.8, y: 6.6, tone: 'leaf2' },
    { kind: 'tree', x: 6.4, y: 6.4, tone: 'leaf2' },
    { kind: 'lantern', x: 6.4, y: 3.8 },
  ],
  far: { kind: 'hills', profile: [0.2, 0.3, 0.2, 0.25, 0.2] },
};

const EPS = 1e-6;

export function legOf(data: Pick<PackJourney, 'places' | 'rail'>, rail: Pick<RailView, 'stops' | 'at' | 'toward'>): Leg | undefined {
  const line = rail.stops.map((x): LegStop | undefined => {
    if (x.id === RAIL_ORIGIN) return { id: x.id, city: data.rail.origin.city, scene: DEPARTURE_SCENE, place: false };
    const p = data.places.find((y) => y.id === x.id);
    return p && { id: p.id, city: p.city, scene: p.scene, place: true, ...(p.line !== undefined ? { line: p.line } : {}) };
  });
  let index = Math.max(0, Math.min(line.length - 1, Math.floor(rail.at + EPS)));
  while (index > 0 && !line[index]) index--;
  const from = line[index];
  if (!from) return undefined;
  const to = line[index + 1];
  const t = to ? Math.max(0, Math.min(1, rail.at - index)) : 0;
  return { from, ...(to ? { to } : {}), t: t < EPS ? 0 : t, index, ...(rail.toward ? { toward: rail.toward } : {}), line };
}

/** What the learner saw last time (kept as one small setting). `v` 2: the earlier value counted words, not the line. */
export interface Seen {
  v: 2;
  index: number;
  from: string;
  to?: string;
  t: number;
  toward?: string;
}
export const seenOf = (leg: Leg): Seen => ({ v: 2, index: leg.index, from: leg.from.id, ...(leg.to ? { to: leg.to.id } : {}), t: leg.t, ...(leg.toward ? { toward: leg.toward.placeId } : {}) });

export type Change =
  | { kind: 'move'; from: number; to: number }
  /** drive the leg `from` → `to` from share `t` to its end; `opened` = `to` is a city that has just opened */
  | { kind: 'arrive'; from: LegStop; to: LegStop; t: number; opened: boolean }
  | undefined;

const isSeen = (x: unknown): x is Seen => {
  const s = x as Partial<Seen> | null | undefined;
  return !!s && s.v === 2 && typeof s.from === 'string' && Number.isInteger(s.index) && Number.isFinite(s.t);
};

/**
 * The train moves on the same leg when its position grew; when it passed a stop it first drives into it and arrives —
 * into the city that opened meanwhile, if one did, else into the stop it was heading for. Anything else (first look, an
 * old stored value, a changed language or line, a smaller position) just shows the train where it is.
 */
export function changeSince(seen: unknown, now: Leg): Change {
  if (!isSeen(seen) || now.line[seen.index]?.id !== seen.from || now.index + now.t <= seen.index + seen.t + EPS) return undefined;
  if (now.index === seen.index) return now.to?.id === seen.to ? { kind: 'move', from: seen.t, to: now.t } : undefined;
  if (!seen.to || now.line[seen.index + 1]?.id !== seen.to) return undefined;
  const city = seen.toward && seen.toward !== now.toward?.placeId ? now.line.findIndex((x) => x?.id === seen.toward) : -1;
  const opened = city > seen.index && city <= now.index;
  const end = opened ? city : seen.index + 1;
  const [from, to] = [now.line[end - 1], now.line[end]];
  return from && to ? { kind: 'arrive', from, to, t: end === seen.index + 1 ? seen.t : 0, opened } : undefined;
}
