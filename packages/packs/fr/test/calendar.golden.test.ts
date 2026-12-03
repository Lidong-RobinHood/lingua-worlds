// Calendar golden dates for the fr pack (ROADMAP M6 acceptance "calendar golden tests"): fixed days, nth weekday
// (Beaujolais = third Thursday of November; fête des Pères = third Sunday of June) and Easter offsets
// (Easter 2026 = 5 Apr, 2027 = 28 Mar). Also: every event complete and visibly unreviewed.
import { describe, expect, it } from 'vitest';
import { activeEvents, eventDate } from '@lw/core';
import { pack } from '../src';

const cal = pack.calendar!;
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
  it('the Chandeleur is in the window in late January; events are complete', () => {
    expect(activeEvents(cal.events, '2027-01-28', 'FR', cal.tables).map((a) => a.event.id)).toContain('fr.cal.chandeleur');
    expect(cal.events.length).toBeGreaterThanOrEqual(10);
    for (const e of cal.events) expect(e.name && e.regionScope.length && e.review === 'unreviewed' && Object.keys(e.note).length === 3).toBeTruthy();
  });
});
