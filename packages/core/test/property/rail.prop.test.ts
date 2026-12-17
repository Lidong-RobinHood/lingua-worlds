// ADR-0083 "path that moves on": over any order of visits (stamps are append-only), the token never moves back, it
// stays on the line, and the next stop is always an open place of the pack.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { makeStamp, openPlaceIds, railView } from '../../src';
import type { PackJourneyPlot, PlotChapter, StampRow } from '../../src';

const t = (text: string) => ({ text, gloss: { xx: text } });
const ch = (stop: string, visits?: number): PlotChapter => ({ id: `xx.chapter.${stop}`, stop, goal: t(stop), clue: t(stop), ...(visits ? { visits, start: [t('a')], end: [t('z')] } : {}) });
const places = [{ id: 'a' }, { id: 'b', opensAt: 20 }, { id: 'c', opensAt: 40 }, { id: 'd', line: 0 }, { id: 'e', opensAt: 60 }];
const journey = { places, upcoming: { stops: [{ id: 'u' }], lines: [{ stops: [{ id: 'v' }] }] } };
const plot: PackJourneyPlot = { version: 1, review: 'unreviewed', title: t('j'), chapters: [ch('a', 2), ch('b', 3), ch('c', 1), ch('e', 2), ch('u')] };

describe('rail (property)', () => {
  it('the token only moves forward, stays on the line, and the next stop is open', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom('a', 'b', 'c', 'd', 'e'), { maxLength: 30 }), fc.integer({ min: 0, max: 100 }), fc.boolean(), (visits, level, withPlot) => {
        const st: StampRow[] = [];
        let prev = 0;
        visits.forEach((id, i) => {
          st.push(makeStamp({ profileId: 'p', placeId: id, sessionId: `s${i}`, ts: i, dayKey: `k${i}` }));
          const r = railView(journey, withPlot ? plot : undefined, st, `k${i}`, level);
          expect(r.at).toBeGreaterThanOrEqual(prev - 1e-9);
          expect(r.at).toBeGreaterThanOrEqual(0);
          expect(r.at).toBeLessThanOrEqual(r.stops.length - 1);
          if (r.nextPlaceId) expect(openPlaceIds(places, level, st).has(r.nextPlaceId)).toBe(true);
          prev = r.at;
        });
      }),
    );
  });
});
