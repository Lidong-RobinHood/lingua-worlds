// ADR-0083 "path that moves on": over any order of visits (stamps are append-only), the token never moves back, it
// stays on the line, and the next stop is always an open place of the pack. The drawn window always holds the token
// (before and after a visit) and the next stop; the stamp moment's hop never goes backwards.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { makeStamp, openPlaceIds, railHop, railSpan, railView } from '../../src';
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

  it('the stamp moment: before → after this visit never moves back, also when the level estimate drops; the window holds token and next stop', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom('a', 'b', 'c', 'd', 'e'), { minLength: 1, maxLength: 30 }), fc.integer({ min: 0, max: 100 }), fc.integer({ min: 0, max: 100 }), fc.boolean(), fc.boolean(), fc.integer({ min: 2, max: 6 }), (visits, l1, l2, withPlot, sameDay, size) => {
        const st: StampRow[] = [];
        visits.forEach((id, i) => {
          const day = sameDay ? `k${Math.floor(i / 2)}` : `k${i}`;
          const p = withPlot ? plot : undefined;
          const before = railView(journey, p, st, day, l1);
          st.push(makeStamp({ profileId: 'p', placeId: id, sessionId: `s${i}`, ts: i, dayKey: day }));
          // the same level: the visit itself never moves the token back
          const after = railView(journey, p, st, day, l1);
          expect(after.at).toBeGreaterThanOrEqual(before.at - 1e-9);
          // a level estimate that changed in between: the hop shown is still never backwards
          const shown = railHop(before, railView(journey, p, st, day, l2));
          expect(shown.at).toBeGreaterThanOrEqual(shown.from - 1e-9);
          for (const r of [before, after]) {
            const w = railSpan(r.stops.length, [r.at, ...(r.next !== undefined ? [r.next] : [])], size);
            expect(w.lo).toBeGreaterThanOrEqual(0);
            expect(w.hi).toBeLessThanOrEqual(r.stops.length - 1);
            expect(w.lo).toBeLessThanOrEqual(Math.floor(r.at));
            expect(w.hi).toBeGreaterThanOrEqual(Math.ceil(r.at - 1e-9));
            if (r.next !== undefined) expect(r.next >= w.lo && r.next <= w.hi).toBe(true);
          }
          const w = railSpan(after.stops.length, [shown.from, shown.at, ...(after.next !== undefined ? [after.next] : [])], size);
          expect(w.lo <= Math.floor(shown.from) && w.hi >= Math.ceil(shown.at - 1e-9)).toBe(true);
        });
      }),
    );
  });
});
