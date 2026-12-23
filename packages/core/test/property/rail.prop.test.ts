// ADR-0083 "path that moves on": over any order of visits (stamps are append-only), the token never moves back, it
// stays on the line, and the next stop is always an open place of the pack. The drawn window always holds the token
// (before and after a visit) and the next stop; the stamp moment's hop never goes backwards.
// ADR-0094 (owner 22 Dec 2026, cities open after a fixed count): over ANY order of evidence, visits and level changes,
// open places never close, the count never falls, the token (Journal view and stamp-moment before/after view) never
// moves back, it is short of a city until the count opens it and at it exactly when it does.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { CITY_OPEN_COUNT, RAIL_GATE_CAP, makeStamp, openPlaceIds, placeLegs, railHop, railSpan, railView } from '../../src';
import type { PackJourneyPlot, PlaceOpening, PlotChapter, StampRow } from '../../src';

const t = (text: string) => ({ text, gloss: { xx: text } });
const ch = (stop: string, visits?: number): PlotChapter => ({ id: `xx.chapter.${stop}`, stop, goal: t(stop), clue: t(stop), ...(visits ? { visits, start: [t('a')], end: [t('z')] } : {}) });
const places = [{ id: 'a' }, { id: 'b', opensAt: 20 }, { id: 'c', opensAt: 40 }, { id: 'd', line: 0 }, { id: 'e', opensAt: 60 }];
const journey = { places, upcoming: { stops: [{ id: 'u' }], lines: [{ stops: [{ id: 'v' }] }] } };
const plot: PackJourneyPlot = { version: 1, review: 'unreviewed', title: t('j'), chapters: [ch('a', 2), ch('b', 3), ch('c', 1), ch('e', 2), ch('u')] };
const N = CITY_OPEN_COUNT;
const op = (startLevel: number, progress: number): PlaceOpening => ({ startLevel, progress });
const main = ['a', 'b', 'c', 'e'];

describe('rail (property)', () => {
  it('the token only moves forward, stays on the line, and the next stop is open', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom('a', 'b', 'c', 'd', 'e'), { maxLength: 30 }), fc.integer({ min: 0, max: 100 }), fc.integer({ min: 0, max: 4 * N }), fc.boolean(), (visits, start, progress, withPlot) => {
        const st: StampRow[] = [];
        let prev = 0;
        visits.forEach((id, i) => {
          st.push(makeStamp({ profileId: 'p', placeId: id, sessionId: `s${i}`, ts: i, dayKey: `k${i}` }));
          const r = railView(journey, withPlot ? plot : undefined, st, `k${i}`, op(start, progress));
          expect(r.at).toBeGreaterThanOrEqual(prev - 1e-9);
          expect(r.at).toBeGreaterThanOrEqual(0);
          expect(r.at).toBeLessThanOrEqual(r.stops.length - 1);
          if (r.nextPlaceId) expect(openPlaceIds(places, op(start, progress), st).has(r.nextPlaceId)).toBe(true);
          prev = r.at;
        });
      }),
    );
  });

  it('the stamp moment: before → after this visit never moves back, and the window holds token and next stop', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom('a', 'b', 'c', 'd', 'e'), { minLength: 1, maxLength: 30 }), fc.integer({ min: 0, max: 100 }), fc.integer({ min: 0, max: 3 * N }), fc.integer({ min: 0, max: 20 }), fc.boolean(), fc.boolean(), fc.integer({ min: 2, max: 6 }), (visits, start, progress, gain, withPlot, sameDay, size) => {
        const st: StampRow[] = [];
        visits.forEach((id, i) => {
          const day = sameDay ? `k${Math.floor(i / 2)}` : `k${i}`;
          const p = withPlot ? plot : undefined;
          // a visit to an open place, as in the app (the Trip offers no closed stop)
          if (!openPlaceIds(places, op(start, progress), st).has(id)) return;
          const before = railView(journey, p, st, day, op(start, progress));
          st.push(makeStamp({ profileId: 'p', placeId: id, sessionId: `s${i}`, ts: i, dayKey: day }));
          // the lesson also met `gain` new words: the stamp screen's before/after never goes backwards
          const after = railView(journey, p, st, day, op(start, progress + gain));
          expect(after.at).toBeGreaterThanOrEqual(before.at - 1e-9);
          const shown = railHop(before, after);
          expect(shown.at).toBeGreaterThanOrEqual(shown.from - 1e-9);
          for (const r of [before, after]) {
            const w = railSpan(r.stops.length, [r.at, ...(r.next !== undefined ? [r.next] : [])], size);
            expect(w.lo).toBeGreaterThanOrEqual(0);
            expect(w.hi).toBeLessThanOrEqual(r.stops.length - 1);
            expect(w.lo).toBeLessThanOrEqual(Math.floor(r.at));
            expect(w.hi).toBeGreaterThanOrEqual(Math.ceil(r.at - 1e-9));
            if (r.next !== undefined) expect(r.next >= w.lo && r.next <= w.hi).toBe(true);
          }
          progress += gain;
        });
      }),
    );
  });

  // ADR-0094: any interleaving of evidence (the count grows), visits to open places and level changes (the estimate
  // moves up and down; it is not an input of the opening, so it can neither open nor close anything)
  const stepArb = fc.oneof(
    fc.record({ kind: fc.constant('evidence' as const), n: fc.integer({ min: 0, max: 12 }) }),
    fc.record({ kind: fc.constant('visit' as const), at: fc.constantFrom('a', 'b', 'c', 'd', 'e') }),
    fc.record({ kind: fc.constant('level' as const), to: fc.integer({ min: 0, max: 100 }) }),
  );

  it('for any order of evidence, visits and level changes: open places never close, the count never falls, the token never moves back; it reaches a city exactly when the count opens it', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { maxLength: 50 }), fc.integer({ min: 0, max: 100 }), fc.boolean(), (steps, start, withPlot) => {
        const st: StampRow[] = [];
        let progress = 0;
        let estimate = start; // the displayed level estimate: moves freely, never passed to the rules
        let prevOpen = openPlaceIds(places, op(start, 0), st);
        let prevCount = 0;
        let prevJournal = -1;
        const legs = placeLegs(places, start);
        const p = withPlot ? plot : undefined;
        steps.forEach((step, i) => {
          if (step.kind === 'evidence') progress += step.n;
          else if (step.kind === 'level') estimate = step.to;
          else if (openPlaceIds(places, op(start, progress), st).has(step.at)) st.push(makeStamp({ profileId: 'p', placeId: step.at, sessionId: `s${i}`, ts: i, dayKey: `k${Math.floor(i / 3)}` }));
          void estimate;
          const o = op(start, progress);
          const day = `k${Math.floor(i / 3)}`;
          const open = openPlaceIds(places, o, st);
          for (const id of prevOpen) expect(open.has(id)).toBe(true);
          expect(progress).toBeGreaterThanOrEqual(prevCount);
          prevOpen = open;
          prevCount = progress;
          // the Journal's view: never behind where it stood
          const r = railView(journey, p, st, day, o);
          expect(r.at).toBeGreaterThanOrEqual(prevJournal - 1e-9);
          prevJournal = r.at;
          // the stamp screen's view of the same moment (before this step's evidence) hops forward only
          const before = railView(journey, p, st, day, op(start, Math.max(0, progress - (step.kind === 'evidence' ? step.n : 0))));
          expect(railHop(before, r).at).toBeGreaterThanOrEqual(before.at - 1e-9);
          // short of a closed city, at (or past) a city the count opened
          for (const id of main) {
            const leg = legs.get(id)!;
            const idx = r.stops.findIndex((x) => x.id === id);
            if (leg === 0 || idx < 0) continue;
            if (progress >= leg * N) expect(r.at).toBeGreaterThanOrEqual(idx - 1e-9);
            else if (!open.has(id)) {
              expect(r.at).toBeLessThan(idx);
              expect(r.at).toBeLessThanOrEqual(idx - 1 + RAIL_GATE_CAP + 1e-9);
              expect(r.stops[idx]!.kind).toBe('opens');
            }
          }
        });
      }),
      { numRuns: 300 },
    );
  });

  it('the ticket count is inside the current leg: 0 … 29 of 30, and the city is open at 30', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 4 * N }), (progress) => {
        const r = railView(journey, undefined, [], 'k0', op(0, progress));
        const legsDone = Math.floor(progress / N);
        if (r.toward) {
          expect(r.toward.total).toBe(N);
          expect(r.toward.learned).toBe(progress - legsDone * N);
          expect(r.toward.learned).toBeLessThan(N);
          expect(r.stops.find((x) => x.id === r.toward!.placeId)!.kind).toBe('opens');
        } else expect(progress).toBeGreaterThanOrEqual(3 * N);
      }),
    );
  });
});
