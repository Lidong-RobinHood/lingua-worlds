// ADR-0056 Journey shell — the pure rules. A passport stamp means "I was there": append-only, keyed by place, never
// revoked and never mastery (mastery stays ALGORITHMS §17, shown in Me). The place is a session's scene; the journal
// line is that session's verified learner output (ALGORITHMS §9). Nothing here reads or writes cards or evidence.
import { JOURNAL_VOICE } from '../config/defaults';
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

/** A place on the trip map (ADR-0056 phase 4): today's trip, visited (it has a stamp), or open — go any time.
 * There is no locked state: a place is a setting for the normal mixed session, never a gate. A city further along the
 * line that the pack announces but has not written is 'unwritten' (owner decision 9 Dec 2026, ADR-0056 P11): shown,
 * never visited, never counted, never something to catch up on. */
export type TripStopState = 'today' | 'visited' | 'open' | 'unwritten';

interface TripStopBase extends Partial<Omit<PassportPlace, 'placeId' | 'visits'>> {
  visits: number;
  /** A session was finished here today. */
  arrived: boolean;
}
export type TripStop<P, U = never> = (TripStopBase & { place: P; state: 'today' | 'visited' | 'open' }) | (TripStopBase & { place: U; state: 'unwritten'; visits: 0; arrived: false });

/** Every place of the pack, in pack order, with its state (today's place by the Journal's rule) and passport facts;
 * then the upcoming cities in their order, 'unwritten' (stamps never count for them). */
export function tripStops<P extends { id: string }, U extends { id: string } = never>(places: readonly P[], stamps: readonly StampRow[], dayKey: string, upcoming: readonly U[] = []): TripStop<P, U>[] {
  const today = todayPlace(places, stamps, dayKey);
  const book = new Map(passport(stamps).map((v) => [v.placeId, v]));
  const real = places.map((place): TripStop<P, U> => {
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
