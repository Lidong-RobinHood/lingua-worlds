// ADR-0056 Journey shell — the pure rules. A passport stamp means "I was there": append-only, keyed by place, never
// revoked and never mastery (mastery stays ALGORITHMS §17, shown in Me). The place is a session's scene; the journal
// line is that session's verified learner output (ALGORITHMS §9). Nothing here reads or writes cards or evidence.
import { CITY_OPEN_COUNT, JOURNAL_VOICE } from '../config/defaults';
import type { StampRow } from './types';

export const stampId = (profileId: string, placeId: string, sessionId: string): string => `stamp:${profileId}:${placeId}:${sessionId}`;
export const journalId = (profileId: string, sessionId: string): string => `journal:${profileId}:${sessionId}`;

export function makeStamp(i: { profileId: string; placeId: string; sessionId: string; ts: number; dayKey: string }): StampRow {
  return { id: stampId(i.profileId, i.placeId, i.sessionId), profileId: i.profileId, placeId: i.placeId, sessionId: i.sessionId, ts: i.ts, dayKey: i.dayKey };
}

/** Union by id; a stamp that is already there is never replaced (the same rule as the database and the backup merge). */
export function addStamps(have: readonly StampRow[], more: readonly StampRow[]): StampRow[] {
  const ids = new Set<string>();
  const out: StampRow[] = [];
  for (const s of [...have, ...more]) {
    if (ids.has(s.id)) continue;
    ids.add(s.id);
    out.push(s);
  }
  return out;
}

export interface PassportPlace {
  placeId: string;
  firstTs: number;
  firstDayKey: string;
  lastTs: number;
  lastDayKey: string;
  visits: number;
}

/** One passport entry per place, the place visited first comes first. */
export function passport(stamps: readonly StampRow[]): PassportPlace[] {
  const by = new Map<string, PassportPlace>();
  for (const s of addStamps([], stamps)) {
    const p = by.get(s.placeId);
    if (!p) {
      by.set(s.placeId, { placeId: s.placeId, firstTs: s.ts, firstDayKey: s.dayKey, lastTs: s.ts, lastDayKey: s.dayKey, visits: 1 });
      continue;
    }
    p.visits++;
    // Ties on ts break by dayKey so the result never depends on stamp order (two devices, restored backups).
    if (s.ts < p.firstTs || (s.ts === p.firstTs && s.dayKey < p.firstDayKey)) [p.firstTs, p.firstDayKey] = [s.ts, s.dayKey];
    if (s.ts > p.lastTs || (s.ts === p.lastTs && s.dayKey > p.lastDayKey)) [p.lastTs, p.lastDayKey] = [s.ts, s.dayKey];
  }
  return [...by.values()].sort((a, b) => a.firstTs - b.firstTs || (a.placeId < b.placeId ? -1 : 1));
}

export interface TodayPlace<P> {
  place: P;
  /** A session was finished here today (the ticket shows "arrived"). */
  arrived: boolean;
  /** The place the learner comes from (the last one stamped before this trip), when there is one. */
  fromPlaceId?: string;
}

/**
 * Today's place: where a session was finished today (the latest), else the next place of the pack that has no stamp,
 * else the place visited longest ago. A place is a setting for the normal mixed session, never a lesson with its own
 * items, so there is nothing to "catch up": no order is enforced and nothing is locked.
 */
export function todayPlace<P extends { id: string }>(places: readonly P[], stamps: readonly StampRow[], dayKey: string): TodayPlace<P> | undefined {
  if (places.length === 0) return undefined;
  const known = new Map(places.map((p) => [p.id, p]));
  const mine = stamps.filter((s) => known.has(s.placeId)).sort((a, b) => a.ts - b.ts);
  const from = (before: StampRow[], notId: string) => {
    const prev = [...before].reverse().find((s) => s.placeId !== notId) ?? before[before.length - 1];
    return prev ? { fromPlaceId: prev.placeId } : {};
  };
  const today = mine.filter((s) => s.dayKey === dayKey);
  const last = today[today.length - 1];
  if (last) {
    const before = mine.filter((s) => s.ts < last.ts && s.dayKey !== dayKey);
    return { place: known.get(last.placeId)!, arrived: true, ...from(before, last.placeId) };
  }
  const visited = passport(mine);
  const fresh = places.find((p) => !visited.some((v) => v.placeId === p.id));
  const next = fresh ?? known.get([...visited].sort((a, b) => a.lastTs - b.lastTs || (a.placeId < b.placeId ? -1 : 1))[0]!.placeId)!;
  return { place: next, arrived: false, ...from(mine, next.id) };
}

// ---------- owner decision 9 Dec 2026, every city a real place (ADR-0062 §5) ----------
// A place may lie on a separate line (`line` = index into `upcoming.lines`, the second journal). The stops of the main
// line are its places (no `line`), then the cities still coming; a separate line's stops are its places, then its
// optional start and stops still coming. Both lists are in trip order and are what the journals follow.

type LineJourney = { places: readonly { id: string; line?: number }[]; upcoming?: { stops: readonly { id: string }[]; lines?: readonly { origin?: { id: string }; stops: readonly { id: string }[] }[] } };

/** Stop ids of the main line in trip order: its places, then its cities still coming. */
export function mainLineStopIds(j: LineJourney): string[] {
  return [...j.places.filter((p) => p.line === undefined).map((p) => p.id), ...(j.upcoming?.stops ?? []).map((u) => u.id)];
}

/** Stop ids of the separate line `k` in trip order: its places, then its start and stops still coming; [] for no line. */
export function lineStopIds(j: LineJourney, k: number): string[] {
  const line = j.upcoming?.lines?.[k];
  if (!line) return [];
  return [...j.places.filter((p) => p.line === k).map((p) => p.id), ...(line.origin ? [line.origin.id] : []), ...line.stops.map((u) => u.id)];
}

// ---------- owner decisions 9 Dec 2026 (level + visits, ADR-0062 §5) and 22 Dec 2026 (after a fixed count, ADR-0094) ----------
// A place opens by a COUNT, not by a level estimate: the learner's `PlaceOpening` is the level they STARTED at (their
// self-rating or placement) and `progress`, the course words and patterns met since (evidence is append-only, so it
// only grows; the caller derives both, nothing here estimates). Places up to the last one whose `opensAt` the start
// level reached are open from the start (as before); each place after it opens when `progress` reaches
// `CITY_OPEN_COUNT × k`, k = 1, 2, … along its line (the k-th stop after the last open one). The first place is always
// open and so is every place with a stamp (a visited place is never taken away). After the start nothing a level
// estimate does can open or close a place. Without an opening (undefined) every place is open. A place that is not
// open yet shows calmly as "N more words & patterns", never visited, never today's place.
/** What the progress counts: only words, only grammar patterns, or both ("words & patterns"). */
export type GateUnit = 'words' | 'patterns' | 'mixed';

/** ADR-0094: what decides which places are open (derived by the caller from the review log, see `SeedRunner.cityOpening`). */
export interface PlaceOpening {
  /** The level (0–100) the learner started at: self-rating or placement, plus what they had before the rule began. */
  startLevel: number;
  /** Course words and patterns met since the start (units with evidence); never falls. */
  progress: number;
  /** What the course units are called on the ticket (words, patterns or both). */
  unit?: GateUnit;
}

/** Before the opening is read: only the places open from a start level of 0. */
export const OPENING_AT_START: PlaceOpening = { startLevel: 0, progress: 0 };

/** The level a place opens at (its start-level gate); missing = 0. */
export const opensAtOf = (place: { opensAt?: number }): number => place.opensAt ?? 0;

type GatePlace = { id: string; opensAt?: number; line?: number };

/**
 * The leg of every place: 0 = open from the start, else k = it opens when `progress` reaches `CITY_OPEN_COUNT × k`.
 * Per line (the main line = no `line`): the places up to the last one the start level reached are leg 0 (the first
 * place of the pack always), the rest count 1, 2, … in line order. A pack without `opensAt` is all leg 0.
 */
export function placeLegs(places: readonly GatePlace[], startLevel: number): Map<string, number> {
  const out = new Map<string, number>();
  const lines = new Map<number | undefined, GatePlace[]>();
  places.forEach((p) => lines.set(p.line, [...(lines.get(p.line) ?? []), p]));
  for (const list of lines.values()) {
    let last = -1;
    list.forEach((p, i) => {
      if (p.id === places[0]?.id || startLevel >= opensAtOf(p)) last = i;
    });
    list.forEach((p, i) => out.set(p.id, i <= last ? 0 : i - last));
  }
  return out;
}

/** True when a place after the first opens by a count (a pack without `opensAt` needs no opening at all). */
export const countGated = (places: readonly GatePlace[]): boolean => places.some((p, i) => i > 0 && opensAtOf(p) > 0);

/** Ids of the open places, in pack order. */
export function openPlaceIds(places: readonly GatePlace[], opening: PlaceOpening | undefined, stamps: readonly StampRow[]): Set<string> {
  if (!opening) return new Set(places.map((p) => p.id));
  const stamped = new Set(stamps.map((s) => s.placeId));
  const legs = placeLegs(places, opening.startLevel);
  return new Set(places.filter((p) => stamped.has(p.id) || opening.progress >= CITY_OPEN_COUNT * (legs.get(p.id) ?? 0)).map((p) => p.id));
}

/** The open places, in pack order (hand these to `todayPlace` so today's trip is always somewhere open). */
export function openPlaces<P extends GatePlace>(places: readonly P[], opening: PlaceOpening | undefined, stamps: readonly StampRow[]): P[] {
  const open = openPlaceIds(places, opening, stamps);
  return places.filter((p) => open.has(p.id));
}

/** Words and patterns still to meet before a place opens (0 = it is open by the count); ADR-0094. */
export function placeLeft(places: readonly GatePlace[], opening: PlaceOpening | undefined, placeId: string): number {
  if (!opening) return 0;
  const leg = placeLegs(places, opening.startLevel).get(placeId) ?? 0;
  return Math.max(0, CITY_OPEN_COUNT * leg - opening.progress);
}

/** A place on the trip map (ADR-0056 phase 4): today's trip, visited (it has a stamp), or open — go any time. A place
 * that is not open yet is 'opens' (ADR-0094): shown with how many words and patterns are still to meet, never a button,
 * never counted, no lock and no shaming. A city further along the line that the pack announces but has not written is
 * 'unwritten' (owner decision 9 Dec 2026, ADR-0056 P11): shown, never visited, never counted, never something to catch
 * up on. */
export type TripStopState = 'today' | 'visited' | 'open' | 'opens' | 'unwritten';

interface TripStopBase extends Partial<Omit<PassportPlace, 'placeId' | 'visits'>> {
  visits: number;
  /** A session was finished here today. */
  arrived: boolean;
}
export type TripStop<P, U = never> =
  | (TripStopBase & { place: P; state: 'today' | 'visited' | 'open' })
  | (TripStopBase & { place: P; state: 'opens'; /** words and patterns still to meet (≥ 1) */ left: number; visits: 0; arrived: false })
  | (TripStopBase & { place: U; state: 'unwritten'; visits: 0; arrived: false });

/** Every place of the pack, in pack order, with its state (today's place by the Journal's rule, among the open places)
 * and passport facts; then the upcoming cities in their order, 'unwritten' (stamps never count for them). `opening`
 * marks places not open yet as 'opens'; without it every place is open. */
export function tripStops<P extends GatePlace, U extends { id: string } = never>(places: readonly P[], stamps: readonly StampRow[], dayKey: string, upcoming: readonly U[] = [], opening?: PlaceOpening): TripStop<P, U>[] {
  const open = openPlaceIds(places, opening, stamps);
  const today = todayPlace(places.filter((p) => open.has(p.id)), stamps, dayKey);
  const book = new Map(passport(stamps).map((v) => [v.placeId, v]));
  const real = places.map((place): TripStop<P, U> => {
    if (!open.has(place.id)) return { place, state: 'opens', left: Math.max(1, placeLeft(places, opening, place.id)), visits: 0, arrived: false };
    const v = book.get(place.id);
    const isToday = today?.place.id === place.id;
    const facts = v ? { firstTs: v.firstTs, firstDayKey: v.firstDayKey, lastTs: v.lastTs, lastDayKey: v.lastDayKey } : {};
    return { place, state: isToday ? 'today' : v ? 'visited' : 'open', visits: v?.visits ?? 0, arrived: isToday && !!today?.arrived, ...facts };
  });
  return [...real, ...upcoming.map((place): TripStop<P, U> => ({ place, state: 'unwritten', visits: 0, arrived: false }))];
}

/** A production answer of the session, as it was checked. */
export interface OutputAttempt {
  /** The target-language sentence. */
  text: string;
  /** For a cloze: the span [start, end) the learner filled. */
  blank?: [number, number];
  response: string;
  correct: boolean;
  /** Accepted without a tolerated slip (accent, small typo, register): only then are the learner's own letters kept. */
  exact: boolean;
  /** 'typed' = recalled and typed; 'pieces' = built from word pieces (ADR-0047); 'echo' = copy-typed from the scene
   *  (the floor's echo output, ALGORITHMS §9) — the journal labels it as copied, never as "written by you". */
  format: JournalLineFormat;
}

/** How a journal line was produced, from the most to the least own work. */
export type JournalLineFormat = 'typed' | 'pieces' | 'echo';
const LINE_PREFERENCE: readonly JournalLineFormat[] = ['typed', 'pieces', 'echo'];

/**
 * The journal line: the latest typed answer that was checked correct (the learner's own letters inside the sentence);
 * an answer built from word pieces only when nothing was typed; a line copy-typed from the scene (echo) only when
 * there is neither (owner decision 7 Dec 2026: it gets its own label). Never a wrong or unchecked answer.
 */
export function verifiedLine(attempts: readonly OutputAttempt[]): { line: string; format: JournalLineFormat } | undefined {
  const lines = attempts
    .filter((a) => a.correct)
    .map((a) => {
      const own = a.response.trim();
      const line = !a.exact || !own ? (a.exact ? '' : a.text) : a.blank ? a.text.slice(0, a.blank[0]) + own + a.text.slice(a.blank[1]) : own;
      return { line: line.trim(), format: a.format };
    })
    .filter((x) => x.line);
  for (const f of LINE_PREFERENCE) {
    const hit = [...lines].reverse().find((x) => x.format === f);
    if (hit) return hit;
  }
  return undefined;
}

/** A voice note is short: it lives in the database and travels in the backup file. */
export function voiceNoteAllowed(v: { bytes: number; durMs: number }): boolean {
  return v.bytes > 0 && v.bytes <= JOURNAL_VOICE.maxBytes && v.durMs <= JOURNAL_VOICE.maxMs;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Standard base64 (backup files are JSON; core has no platform encoder). */
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b, c] = [bytes[i]!, bytes[i + 1], bytes[i + 2]];
    const n = (a << 16) | ((b ?? 0) << 8) | (c ?? 0);
    out += B64[n >> 18]! + B64[(n >> 12) & 63]! + (b === undefined ? '=' : B64[(n >> 6) & 63]!) + (c === undefined ? '=' : B64[n & 63]!);
  }
  return out;
}

export function base64ToBytes(text: string): Uint8Array {
  const clean = text.replace(/=+$/, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const v = [0, 1, 2, 3].map((k) => (i + k < clean.length ? B64.indexOf(clean[i + k]!) : 0));
    const n = (v[0]! << 18) | (v[1]! << 12) | (v[2]! << 6) | v[3]!;
    if (o < out.length) out[o++] = n >> 16;
    if (o < out.length) out[o++] = (n >> 8) & 255;
    if (o < out.length) out[o++] = n & 255;
  }
  return out;
}
