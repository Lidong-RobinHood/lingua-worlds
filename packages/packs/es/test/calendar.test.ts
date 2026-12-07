// ES proof (ROADMAP M6): Reyes and Semana Santa (Easter rule) appear in the ES calendar window; region scope filters
// regional events; every event is complete and visibly unreviewed. Runs in the normal test suite.
import { describe, expect, it } from 'vitest';
import { activeEvents, eventDate, missingTableYears, resolveCalendarRegion, upcomingEvents } from '@lw/core';
import { pack } from '../src';

const cal = await pack.calendar!.load();
const ids = (today: string, region: string | undefined) => activeEvents(cal.events, today, region, cal.tables).map((a) => a.event.id);

describe('es calendar (LANGUAGE_PACK_SPEC §3.15, ALGORITHMS §21)', () => {
  it('Reyes is in the window around 6 January', () => {
    expect(ids('2027-01-01', 'ES')).toContain('es.cal.reyes');
    expect(ids('2027-01-09', 'ES')).toContain('es.cal.reyes');
    expect(ids('2027-01-20', 'ES')).not.toContain('es.cal.reyes');
  });
  it('Semana Santa follows Easter (Palm Sunday: 13 Apr 2025, 29 Mar 2026, 21 Mar 2027)', () => {
    const ss = cal.events.find((e) => e.id === 'es.cal.semanasanta')!;
    expect(eventDate(ss.rule, 2027)).toBe('2027-03-21');
    expect(eventDate(ss.rule, 2026)).toBe('2026-03-29');
    expect(eventDate(ss.rule, 2025)).toBe('2025-04-13');
    expect(ids('2027-03-25', 'ES')).toContain('es.cal.semanasanta');
    expect(ids('2027-03-29', 'ES')).toContain('es.cal.semanasanta');
  });
  it('regional events need the matching region; Mexico-only events stay out of Spain', () => {
    expect(ids('2027-03-17', 'ES-VC')).toContain('es.cal.fallas');
    expect(ids('2027-03-17', 'ES-MD')).not.toContain('es.cal.fallas');
    expect(ids('2027-11-01', 'ES')).not.toContain('es.cal.muertos');
    expect(ids('2027-11-01', 'MX')).toContain('es.cal.muertos');
    expect(ids('2027-11-01', 'MX')).not.toContain('es.cal.todoslossantos');
  });
  it('every event is complete: TL name, support notes, region scope, unreviewed, no table gaps', () => {
    expect(cal.events.length).toBeGreaterThanOrEqual(10);
    expect(new Set(cal.events.map((e) => e.id)).size).toBe(cal.events.length);
    for (const e of cal.events) {
      expect(e.name.length).toBeGreaterThan(0);
      expect(Object.keys(e.note).sort()).toEqual([...pack.manifest.supportLanguages].sort());
      expect(e.regionScope.length).toBeGreaterThan(0);
      expect(e.review).toBe('unreviewed');
      expect(e.rule.kind === 'computed' && e.rule.base === 'table').toBe(false);
    }
    expect(missingTableYears(cal.events, cal.tables, 2026)).toEqual([]);
  });
});

describe('default region (ADR-0057): the pack\'s own region, not the device', () => {
  it('declares its own region(s) and, on a US or DE device with no manual choice, the calendar is not empty', () => {
    // owner decision 7 Dec 2026: Spanish defaults to Spain and Mexico
    expect(cal.homeRegions).toEqual(['ES', 'MX']);
    for (const device of ['US', 'DE', undefined]) {
      const r = resolveCalendarRegion({ override: undefined, packRegions: cal.homeRegions, device });
      expect(r.source).toBe('pack');
      const next = upcomingEvents(cal.events, '2026-12-07', r.regions, cal.tables).map((a) => a.event.id);
      expect(next).toContain('es.cal.reyes');
      expect(next).toContain('es.cal.muertos');
      expect(activeEvents(cal.events, '2026-12-07', r.regions, cal.tables).map((a) => a.event.id)).toContain('es.cal.guadalupe');
    }
  });
  it('Mexico has its own fixed dates: Independencia 16 Sep, Muertos 2 Nov, Guadalupe 12 Dec; none of them in Spain', () => {
    expect(ids('2027-09-16', 'MX')).toContain('es.cal.independencia');
    expect(ids('2027-12-12', 'MX')).toContain('es.cal.guadalupe');
    expect(ids('2027-09-16', 'ES')).not.toContain('es.cal.independencia');
    expect(ids('2027-12-12', 'ES')).not.toContain('es.cal.guadalupe');
    expect(cal.events.filter((e) => e.regionScope.includes('MX')).length).toBeGreaterThanOrEqual(3);
  });
  it('every own region has events; a manual choice still wins', () => {
    for (const h of cal.homeRegions) expect(cal.events.some((e) => e.regionScope.includes(h))).toBe(true);
    expect(resolveCalendarRegion({ override: 'US', packRegions: cal.homeRegions, device: 'DE' })).toEqual({ regions: ['US'], source: 'manual' });
  });
});
