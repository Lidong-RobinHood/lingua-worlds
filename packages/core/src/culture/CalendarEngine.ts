// ALGORITHMS §21 culture calendar (ADR-0010). Generic engine: events and the precomputed 5-year date tables are pack
// data (CONTENT_PIPELINE §5.6); the engine resolves dates, windows and region scope. Pure civil-date arithmetic on
// "YYYY-MM-DD" day keys (the caller passes today's local day key from the injected Clock). Never touches FSRS.
// Southern-hemisphere season flips and tables to 2040 are [P] and not built.
import { CALENDAR_WINDOW_DAYS } from '../config/defaults';

export type CalendarRule =
  | { kind: 'fixed'; month: number; day: number }
  /** nth weekday of a month (weekday 0 = Sunday … 6 = Saturday; nth 1–5, or −1 = last). */
  | { kind: 'weekday'; month: number; weekday: number; nth: number }
  /** Easter-based (anonymous Gregorian algorithm) with a day offset. */
  | { kind: 'computed'; base: 'easter'; offsetDays?: number }
  /** lunisolar / solar-term dates from the pack's precomputed table (`tables[tableId][year] = "MM-DD"`). */
  | { kind: 'computed'; base: 'table'; tableId: string; offsetDays?: number };

export interface CalendarEvent {
  id: string;
  name?: string;
  rule: CalendarRule;
  /** regions the event belongs to (e.g. "ES", "MX"); empty or "*" = everywhere. */
  regionScope: readonly string[];
  /** window around the start day in days; default [−7, +3]. */
  window?: readonly [number, number];
  strands?: readonly string[];
  vocabUnitIds?: readonly string[];
}

/** Pack date tables: tableId → year → "MM-DD". */
export type CalendarTables = Readonly<Record<string, Readonly<Record<number, string>>>>;

const DAY_MS = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

/** Day number (days since 1970-01-01) of a civil date. */
export function dayNumber(y: number, m: number, d: number): number {
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}
export function dayNumberOfKey(key: string): number {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return dayNumber(y, m, d);
}
export function keyOfDayNumber(n: number): string {
  const dt = new Date(n * DAY_MS);
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

/** Easter Sunday (Gregorian) by the anonymous Gregorian (Meeus/Jones/Butcher) algorithm. */
export function easterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

/** nth weekday of a month (nth −1 = last); undefined if the month has no such day (e.g. a 5th Monday). */
export function nthWeekday(year: number, month: number, weekday: number, nth: number): number | undefined {
  const daysIn = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (nth === -1) {
    const lastDow = new Date(Date.UTC(year, month - 1, daysIn)).getUTCDay();
    return daysIn - ((lastDow - weekday + 7) % 7);
  }
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const day = 1 + ((weekday - firstDow + 7) % 7) + 7 * (nth - 1);
  return day <= daysIn ? day : undefined;
}

/** Start day key of an event in a given year; undefined when the rule has no date that year (e.g. table year missing). */
export function eventDate(rule: CalendarRule, year: number, tables: CalendarTables = {}): string | undefined {
  switch (rule.kind) {
    case 'fixed':
      return keyOfDayNumber(dayNumber(year, rule.month, rule.day));
    case 'weekday': {
      const d = nthWeekday(year, rule.month, rule.weekday, rule.nth);
      return d === undefined ? undefined : keyOfDayNumber(dayNumber(year, rule.month, d));
    }
    case 'computed': {
      let base: number | undefined;
      if (rule.base === 'easter') {
        const e = easterSunday(year);
        base = dayNumber(year, e.month, e.day);
      } else {
        const md = tables[rule.tableId]?.[year];
        if (!md) return undefined;
        const [m, d] = md.split('-').map(Number) as [number, number];
        base = dayNumber(year, m, d);
      }
      return keyOfDayNumber(base + (rule.offsetDays ?? 0));
    }
  }
}

/** One region, several regions (any of them), or none (= no filter). */
export type CalendarRegionFilter = string | readonly string[] | undefined;

/**
 * Region matching: a scope entry matches the region itself and its subdivisions ("ES" matches "ES-CT"); with several
 * regions an event matches when it matches any of them; no region = no filter.
 */
export function regionMatches(scope: readonly string[], region: CalendarRegionFilter): boolean {
  if (scope.length === 0 || scope.includes('*') || region === undefined) return true;
  const regions = typeof region === 'string' ? [region] : region;
  if (regions.length === 0) return true;
  return regions.some((rg) => {
    const r = rg.toUpperCase();
    return scope.some((s) => {
      const u = s.toUpperCase();
      return r === u || r.startsWith(`${u}-`);
    });
  });
}

export interface ResolvedCalendarRegion {
  /** the regions the calendar filters by (undefined = no filter). */
  regions: readonly string[] | undefined;
  /** where they came from: the learner's remembered choice, the pack's own regions, the device, or nothing. */
  source: 'manual' | 'pack' | 'device' | 'none';
}

/**
 * ADR-0057 (amends ADR-0010): region = the learner's remembered per-pack choice, else the pack's own region(s)
 * (`PackCalendar.homeRegions`), else the device region. The device region stays available as a manual choice.
 */
export function resolveCalendarRegion(o: { override: string | undefined; packRegions: readonly string[] | undefined; device: string | undefined }): ResolvedCalendarRegion {
  if (o.override) return { regions: [o.override], source: 'manual' };
  if (o.packRegions && o.packRegions.length > 0) return { regions: [...o.packRegions], source: 'pack' };
  if (o.device) return { regions: [o.device], source: 'device' };
  return { regions: undefined, source: 'none' };
}

export interface ActiveEvent {
  event: CalendarEvent;
  /** start day key of this occurrence. */
  date: string;
  /** today − start, in days (negative = upcoming). */
  offsetDays: number;
}

function occurrences(e: CalendarEvent, todayN: number, tables: CalendarTables): { date: string; n: number }[] {
  const y = Number(keyOfDayNumber(todayN).slice(0, 4));
  const out: { date: string; n: number }[] = [];
  for (const yy of [y - 1, y, y + 1]) {
    const date = eventDate(e.rule, yy, tables);
    if (date) out.push({ date, n: dayNumberOfKey(date) });
  }
  return out;
}

/**
 * §21 activeEvents: events whose window [start − 7 d, start + 3 d] contains today and whose regionScope matches,
 * ordered by proximity (then upcoming before past, then id).
 */
export function activeEvents(events: readonly CalendarEvent[], todayKey: string, region: CalendarRegionFilter, tables: CalendarTables = {}): ActiveEvent[] {
  const t = dayNumberOfKey(todayKey);
  const out: ActiveEvent[] = [];
  for (const e of events) {
    if (!regionMatches(e.regionScope, region)) continue;
    const [before, after] = e.window ?? [-CALENDAR_WINDOW_DAYS.before, CALENDAR_WINDOW_DAYS.after];
    const hits = occurrences(e, t, tables).filter((o) => t >= o.n + before && t <= o.n + after);
    const best = hits.sort((a, b) => Math.abs(t - a.n) - Math.abs(t - b.n))[0];
    if (best) out.push({ event: e, date: best.date, offsetDays: t - best.n });
  }
  return out.sort((a, b) => Math.abs(a.offsetDays) - Math.abs(b.offsetDays) || a.offsetDays - b.offsetDays || (a.event.id < b.event.id ? -1 : a.event.id > b.event.id ? 1 : 0));
}

/** §21 archive: missed events stay available (nothing is date-locked) — occurrences whose window ended within the last year, most recent first. */
export function archivedEvents(events: readonly CalendarEvent[], todayKey: string, region: CalendarRegionFilter, tables: CalendarTables = {}): ActiveEvent[] {
  const t = dayNumberOfKey(todayKey);
  const out: ActiveEvent[] = [];
  for (const e of events) {
    if (!regionMatches(e.regionScope, region)) continue;
    const after = (e.window ?? [-CALENDAR_WINDOW_DAYS.before, CALENDAR_WINDOW_DAYS.after])[1];
    const past = occurrences(e, t, tables).filter((o) => o.n + after < t && t - o.n <= 366).sort((a, b) => b.n - a.n)[0];
    if (past) out.push({ event: e, date: past.date, offsetDays: t - past.n });
  }
  return out.sort((a, b) => a.offsetDays - b.offsetDays || (a.event.id < b.event.id ? -1 : 1));
}

/** Calendar view: the next occurrence of each event that starts after today within `days`, soonest first. */
export function upcomingEvents(events: readonly CalendarEvent[], todayKey: string, region: CalendarRegionFilter, tables: CalendarTables = {}, days = 366): ActiveEvent[] {
  const t = dayNumberOfKey(todayKey);
  const out: ActiveEvent[] = [];
  for (const e of events) {
    if (!regionMatches(e.regionScope, region)) continue;
    const next = occurrences(e, t, tables).filter((o) => o.n > t && o.n - t <= days).sort((a, b) => a.n - b.n)[0];
    if (next) out.push({ event: e, date: next.date, offsetDays: t - next.n });
  }
  return out.sort((a, b) => b.offsetDays - a.offsetDays || (a.event.id < b.event.id ? -1 : 1));
}

/** Pack check: table-based events whose table lacks one of the `years` years starting at `fromYear` (5-year tables per release). */
export function missingTableYears(events: readonly CalendarEvent[], tables: CalendarTables, fromYear: number, years = 5): { eventId: string; year: number }[] {
  const out: { eventId: string; year: number }[] = [];
  for (const e of events) {
    if (e.rule.kind !== 'computed' || e.rule.base !== 'table') continue;
    for (let y = fromYear; y < fromYear + years; y++) if (!tables[e.rule.tableId]?.[y]) out.push({ eventId: e.id, year: y });
  }
  return out;
}
