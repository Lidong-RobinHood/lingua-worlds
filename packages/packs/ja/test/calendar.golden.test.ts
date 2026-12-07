// Calendar golden dates for the ja pack (ROADMAP M6 acceptance "calendar golden tests"): fixed days and the
// "Happy Monday" holidays as nth Monday rules (成人の日 2nd Mon Jan, 海の日 3rd Mon Jul, 敬老の日 3rd Mon Sep,
// スポーツの日 2nd Mon Oct). No lunisolar or solar-term events ship yet (those need a checked 5-year table).
import { describe, expect, it } from 'vitest';
import { activeEvents, eventDate, resolveCalendarRegion, upcomingEvents } from '@lw/core';
import { pack } from '../src';

const cal = await pack.calendar!.load();
const at = (id: string, year: number) => eventDate(cal.events.find((e) => e.id === id)!.rule, year, cal.tables);

describe('ja calendar golden dates', () => {
  it.each([
    ['ja.cal.seijin', 2027, '2027-01-11'],
    ['ja.cal.seijin', 2026, '2026-01-12'],
    ['ja.cal.uminohi', 2026, '2026-07-20'],
    ['ja.cal.keiro', 2026, '2026-09-21'],
    ['ja.cal.sports', 2026, '2026-10-12'],
    ['ja.cal.sports', 2027, '2027-10-11'],
    ['ja.cal.shichigosan', 2026, '2026-11-15'],
    ['ja.cal.omisoka', 2026, '2026-12-31'],
  ])('%s in %i = %s', (id, year, date) => {
    expect(at(id, year)).toBe(date);
  });
  it('七五三 is in the window in mid-November; events are complete', () => {
    expect(activeEvents(cal.events, '2026-11-10', 'JP', cal.tables).map((a) => a.event.id)).toContain('ja.cal.shichigosan');
    expect(cal.events.length).toBeGreaterThanOrEqual(10);
    for (const e of cal.events) expect(e.name && e.regionScope.length && e.review === 'unreviewed' && Object.keys(e.note).length === 3).toBeTruthy();
  });
});

describe('default region (ADR-0057): the pack\'s own region, not the device', () => {
  it('declares its own region(s) and, on a US or DE device with no manual choice, the calendar is not empty', () => {
    expect(cal.homeRegions).toEqual(['JP']);
    for (const device of ['US', 'DE', undefined]) {
      const r = resolveCalendarRegion({ override: undefined, packRegions: cal.homeRegions, device });
      expect(r.source).toBe('pack');
      const next = upcomingEvents(cal.events, '2026-12-07', r.regions, cal.tables).map((a) => a.event.id);
      expect(next).toContain('ja.cal.omisoka');
    }
  });
  it('every own region has events; a manual choice still wins', () => {
    for (const h of cal.homeRegions) expect(cal.events.some((e) => e.regionScope.includes(h))).toBe(true);
    expect(resolveCalendarRegion({ override: 'US', packRegions: cal.homeRegions, device: 'DE' })).toEqual({ regions: ['US'], source: 'manual' });
  });
});
