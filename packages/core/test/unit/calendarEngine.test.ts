// ALGORITHMS §21 unit tests: Easter 2027 = 28 March; third Thursday of November 2026 = 19 November; window membership;
// region filter; precomputed table events (synthetic fixture table — real tables are pack data).
import { describe, expect, it } from 'vitest';
import { activeEvents, archivedEvents,
  upcomingEvents, resolveCalendarRegion, easterSunday, eventDate, missingTableYears, nthWeekday, regionMatches } from '../../src';
import type { CalendarEvent, CalendarTables } from '../../src';

const TABLES: CalendarTables = { 'lunar-new-year': { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03' } };
const EVENTS: CalendarEvent[] = [
  { id: 'xx.cal.reyes', rule: { kind: 'fixed', month: 1, day: 6 }, regionScope: ['ES'] },
  { id: 'xx.cal.semana-santa', rule: { kind: 'computed', base: 'easter', offsetDays: -3 }, regionScope: ['ES', 'MX'] },
  { id: 'xx.cal.thanks', rule: { kind: 'weekday', month: 11, weekday: 4, nth: 3 }, regionScope: [] },
  { id: 'xx.cal.lny', rule: { kind: 'computed', base: 'table', tableId: 'lunar-new-year' }, regionScope: ['*'] },
  { id: 'xx.cal.newyear', rule: { kind: 'fixed', month: 1, day: 1 }, regionScope: ['FR'] },
];

describe('§21 date rules', () => {
  it('Easter by the anonymous Gregorian algorithm', () => {
    expect(easterSunday(2027)).toEqual({ month: 3, day: 28 });
    expect(easterSunday(2026)).toEqual({ month: 4, day: 5 });
    expect(easterSunday(2028)).toEqual({ month: 4, day: 16 });
    expect(easterSunday(2038)).toEqual({ month: 4, day: 25 });
    expect(easterSunday(2040)).toEqual({ month: 4, day: 1 });
    expect(eventDate({ kind: 'computed', base: 'easter', offsetDays: -3 }, 2027)).toBe('2027-03-25');
  });
  it('third Thursday of November 2026 = 19 November; last weekday; missing 5th weekday', () => {
    expect(eventDate({ kind: 'weekday', month: 11, weekday: 4, nth: 3 }, 2026)).toBe('2026-11-19');
    expect(nthWeekday(2026, 5, 1, -1)).toBe(25);
    expect(nthWeekday(2026, 2, 1, 5)).toBeUndefined();
  });
  it('table events read the pack table; a missing year yields no date', () => {
    expect(eventDate({ kind: 'computed', base: 'table', tableId: 'lunar-new-year' }, 2027, TABLES)).toBe('2027-02-06');
    expect(eventDate({ kind: 'computed', base: 'table', tableId: 'lunar-new-year' }, 2031, TABLES)).toBeUndefined();
    expect(missingTableYears(EVENTS, TABLES, 2026)).toEqual([]);
    expect(missingTableYears(EVENTS, TABLES, 2027)).toEqual([{ eventId: 'xx.cal.lny', year: 2031 }]);
  });
});

describe('§21 activeEvents', () => {
  it('window [start − 7 d, start + 3 d] membership', () => {
    const ids = (today: string) => activeEvents(EVENTS, today, 'ES', TABLES).map((a) => a.event.id);
    expect(ids('2026-12-29')).toEqual([]); // Reyes − 8
    expect(ids('2026-12-30')).toEqual(['xx.cal.reyes']); // − 7 (across the year boundary)
    expect(ids('2027-01-09')).toEqual(['xx.cal.reyes']); // + 3
    expect(ids('2027-01-10')).toEqual([]);
    expect(ids('2027-03-20')).toEqual(['xx.cal.semana-santa']);
  });
  it('region filter: scope must match; empty scope and "*" match everywhere; no region = no filter', () => {
    expect(activeEvents(EVENTS, '2027-01-02', 'ES', TABLES).map((a) => a.event.id)).toEqual(['xx.cal.reyes']);
    expect(activeEvents(EVENTS, '2027-01-02', 'FR', TABLES).map((a) => a.event.id)).toEqual(['xx.cal.newyear']);
    expect(activeEvents(EVENTS, '2026-11-18', 'DE', TABLES).map((a) => a.event.id)).toEqual(['xx.cal.thanks']);
    expect(activeEvents(EVENTS, '2027-02-04', 'AT', TABLES).map((a) => a.event.id)).toEqual(['xx.cal.lny']);
    expect(regionMatches(['ES'], 'ES-CT')).toBe(true);
    expect(regionMatches(['ES'], 'MX')).toBe(false);
    expect(regionMatches(['ES'], undefined)).toBe(true);
  });
  it('orders by proximity, upcoming before past on ties', () => {
    const evs: CalendarEvent[] = [
      { id: 'a', rule: { kind: 'fixed', month: 3, day: 8 }, regionScope: [] },
      { id: 'b', rule: { kind: 'fixed', month: 3, day: 12 }, regionScope: [] },
      { id: 'c', rule: { kind: 'fixed', month: 3, day: 11 }, regionScope: [] },
    ];
    const got = activeEvents(evs, '2027-03-10', undefined);
    expect(got.map((g) => [g.event.id, g.offsetDays])).toEqual([['c', -1], ['b', -2], ['a', 2]]);
  });
  it('missed events stay in the archive', () => {
    const a = archivedEvents(EVENTS, '2027-02-01', 'ES', TABLES);
    expect(a.map((x) => x.event.id)).toContain('xx.cal.reyes');
  });
  it('ADR-0057: region = the manual per-pack choice, else the pack\'s own regions, else the device', () => {
    expect(resolveCalendarRegion({ override: 'AT', packRegions: ['ES'], device: 'US' })).toEqual({ regions: ['AT'], source: 'manual' });
    expect(resolveCalendarRegion({ override: undefined, packRegions: ['ES'], device: 'US' })).toEqual({ regions: ['ES'], source: 'pack' });
    expect(resolveCalendarRegion({ override: undefined, packRegions: [], device: 'US' })).toEqual({ regions: ['US'], source: 'device' });
    expect(resolveCalendarRegion({ override: undefined, packRegions: undefined, device: 'DE' })).toEqual({ regions: ['DE'], source: 'device' });
    expect(resolveCalendarRegion({ override: undefined, packRegions: undefined, device: undefined })).toEqual({ regions: undefined, source: 'none' });
    // a manually chosen device region is remembered like any other choice
    expect(resolveCalendarRegion({ override: 'US', packRegions: ['ES'], device: 'US' })).toEqual({ regions: ['US'], source: 'manual' });
  });
  it('ADR-0057: a pack with several own regions shows the events of each of them by default', () => {
    const r = resolveCalendarRegion({ override: undefined, packRegions: ['ES', 'MX'], device: 'DE' });
    expect(r).toEqual({ regions: ['ES', 'MX'], source: 'pack' });
    const now = (today: string) => activeEvents(EVENTS, today, r.regions, TABLES).map((a) => a.event.id);
    expect(now('2027-01-02')).toEqual(['xx.cal.reyes']); // ES only
    expect(now('2027-03-20')).toEqual(['xx.cal.semana-santa']); // ES and MX, listed once
    expect(now('2026-12-30')).not.toContain('xx.cal.newyear'); // FR stays out
    expect(regionMatches(['MX'], ['ES', 'MX'])).toBe(true);
    expect(regionMatches(['ES-CT'], ['ES', 'MX'])).toBe(false); // a subdivision event still needs its own region
    expect(regionMatches(['ES'], ['ES-CT'])).toBe(true);
    expect(upcomingEvents(EVENTS, '2026-12-07', r.regions, TABLES).map((a) => a.event.id)).toEqual(expect.arrayContaining(['xx.cal.reyes', 'xx.cal.semana-santa']));
    expect(archivedEvents(EVENTS, '2027-02-01', r.regions, TABLES).map((a) => a.event.id)).toContain('xx.cal.reyes');
  });
  it('upcoming: the next start of each event after today within a year, soonest first', () => {
    const evs: CalendarEvent[] = [
      { id: 'a', rule: { kind: 'fixed', month: 3, day: 8 }, regionScope: [] },
      { id: 'b', rule: { kind: 'fixed', month: 1, day: 2 }, regionScope: [] },
      { id: 'c', rule: { kind: 'fixed', month: 3, day: 10 }, regionScope: ['ZZ'] },
    ];
    const got = upcomingEvents(evs, '2027-03-10', 'YY');
    expect(got.map((g) => [g.event.id, g.date])).toEqual([['b', '2028-01-02'], ['a', '2028-03-08']]);
  });
});
