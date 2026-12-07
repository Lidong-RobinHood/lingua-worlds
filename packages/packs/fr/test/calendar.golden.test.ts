// Calendar golden dates for the fr pack (ROADMAP M6 acceptance "calendar golden tests"): fixed days, nth weekday
// (Beaujolais = third Thursday of November; fête des Pères = third Sunday of June) and Easter offsets
// (Easter 2026 = 5 Apr, 2027 = 28 Mar). Also: every event complete and visibly unreviewed.
import { describe, expect, it } from 'vitest';
import { activeEvents, eventDate, resolveCalendarRegion, upcomingEvents } from '@lw/core';
import { pack } from '../src';

const cal = await pack.calendar!.load();
const at = (id: string, year: number) => eventDate(cal.events.find((e) => e.id === id)!.rule, year, cal.tables);

describe('fr calendar golden dates', () => {
  it.each([
    ['fr.cal.beaujolais', 2026, '2026-11-19'],
    ['fr.cal.beaujolais', 2027, '2027-11-18'],
    ['fr.cal.peres', 2027, '2027-06-20'],
    ['fr.cal.mardigras', 2027, '2027-02-09'],
    ['fr.cal.paques', 2026, '2026-04-05'],
    ['fr.cal.lundipaques', 2027, '2027-03-29'],
    ['fr.cal.ascension', 2026, '2026-05-14'],
    ['fr.cal.ascension', 2027, '2027-05-06'],
    ['fr.cal.chandeleur', 2027, '2027-02-02'],
  ])('%s in %i = %s', (id, year, date) => {
    expect(at(id, year)).toBe(date);
  });
  it('early December is not empty: Saint-Nicolas, Fête des Lumières and the Christmas markets', () => {
    const ids = (day: string) => activeEvents(cal.events, day, 'FR', cal.tables).map((a) => a.event.id);
    expect(ids('2026-12-03')).toEqual(expect.arrayContaining(['fr.cal.saintnicolas', 'fr.cal.lumieres', 'fr.cal.marchesnoel']));
    expect(ids('2026-11-26')).toContain('fr.cal.marchesnoel');
    expect(ids('2026-12-20')).toEqual(expect.arrayContaining(['fr.cal.marchesnoel', 'fr.cal.noel']));
    expect(ids('2026-12-27')).not.toContain('fr.cal.marchesnoel');
    expect(at('fr.cal.saintnicolas', 2027)).toBe('2027-12-06');
    expect(at('fr.cal.lumieres', 2027)).toBe('2027-12-08');
  });
  it('the Chandeleur is in the window in late January; events are complete', () => {
    expect(activeEvents(cal.events, '2027-01-28', 'FR', cal.tables).map((a) => a.event.id)).toContain('fr.cal.chandeleur');
    expect(cal.events.length).toBeGreaterThanOrEqual(10);
    for (const e of cal.events) expect(e.name && e.regionScope.length && e.review === 'unreviewed' && Object.keys(e.note).length === 3).toBeTruthy();
  });
});

describe('default region (ADR-0057): the pack\'s own region, not the device', () => {
  it('declares its own region(s) and, on a US or DE device with no manual choice, the calendar is not empty', () => {
    expect(cal.homeRegions).toEqual(['FR']);
    for (const device of ['US', 'DE', undefined]) {
      const r = resolveCalendarRegion({ override: undefined, packRegions: cal.homeRegions, device });
      expect(r.source).toBe('pack');
      const next = upcomingEvents(cal.events, '2026-12-07', r.regions, cal.tables).map((a) => a.event.id);
      expect(next).toContain('fr.cal.noel');
    }
  });
  it('every own region has events; a manual choice still wins', () => {
    for (const h of cal.homeRegions) expect(cal.events.some((e) => e.regionScope.includes(h))).toBe(true);
    expect(resolveCalendarRegion({ override: 'US', packRegions: cal.homeRegions, device: 'DE' })).toEqual({ regions: ['US'], source: 'manual' });
  });
});
