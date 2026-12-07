// Calendar golden dates for the es pack (ROADMAP M6 acceptance "calendar golden tests"). Each expected date was
// checked against the rule by hand: fixed days, nth weekday of the month, Easter offsets (Easter 2026 = 5 Apr,
// 2027 = 28 Mar, 2028 = 16 Apr).
import { describe, expect, it } from 'vitest';
import { eventDate } from '@lw/core';
import { pack } from '../src';

const cal = await pack.calendar!.load();
const at = (id: string, year: number) => eventDate(cal.events.find((e) => e.id === id)!.rule, year, cal.tables);

describe('es calendar golden dates', () => {
  it.each([
    ['es.cal.reyes', 2027, '2027-01-06'],
    ['es.cal.semanasanta', 2028, '2028-04-09'],
    ['es.cal.viernessanto', 2026, '2026-04-03'],
    ['es.cal.viernessanto', 2027, '2027-03-26'],
    ['es.cal.madre', 2026, '2026-05-03'],
    ['es.cal.madre', 2027, '2027-05-02'],
    ['es.cal.fallas', 2027, '2027-03-19'],
    ['es.cal.sanfermin', 2027, '2027-07-06'],
    ['es.cal.nochevieja', 2026, '2026-12-31'],
  ])('%s in %i = %s', (id, year, date) => {
    expect(at(id, year)).toBe(date);
  });
});
