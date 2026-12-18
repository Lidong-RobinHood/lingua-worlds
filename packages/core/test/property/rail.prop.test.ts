// ADR-0083 "path that moves on": over any order of visits (stamps are append-only), the token never moves back, it
// stays on the line, and the next stop is always an open place of the pack. The drawn window always holds the token
// (before and after a visit) and the next stop; the stamp moment's hop never goes backwards.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { RAIL_GATE_CAP, makeStamp, openPlaceIds, railGate, railHop, railSpan, railView } from '../../src';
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

  // ADR-0091: progress toward a stop that opens at a level — the words learned on the way (append-only evidence, so the
  // count only grows) move the token forward, never back, never onto the stop before it opens, and onto it when it does
  it('toward a gated stop: monotone in learned words, never backwards, short of the stop until it opens, at it once open', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom('a', 'b', 'c', 'd', 'e'), { maxLength: 30 }), fc.array(fc.integer({ min: 0, max: 5 }), { minLength: 30, maxLength: 30 }), fc.integer({ min: 1, max: 60 }), fc.integer({ min: 0, max: 100 }), (visits, gains, total, level) => {
        const st: StampRow[] = [];
        let learned = 0;
        let prev = 0;
        const check = (day: string) => {
          const gate = railGate(journey, plot, st, day, level);
          const toward = gate ? { placeId: gate.placeId, learned: Math.min(learned, total), total } : undefined;
          const r = railView(journey, plot, st, day, level, toward);
          expect(r.at).toBeGreaterThanOrEqual(prev - 1e-9);
          if (gate && toward) {
            const g = r.stops.findIndex((x) => x.id === gate.placeId);
            const open = openPlaceIds(places, level, st).has(gate.placeId);
            if (!open) {
              // never on the stop before it opens (a later place visited first can hold the train further on)
              expect(r.at).not.toBe(g);
              if (r.at < g) expect(r.at).toBeLessThanOrEqual(g - 1 + RAIL_GATE_CAP + 1e-9);
              // one more word learned never moves it back
              const more = railView(journey, plot, st, day, level, { ...toward, learned: Math.min(total, toward.learned + 1) });
              expect(more.at).toBeGreaterThanOrEqual(r.at - 1e-9);
              expect(r.toward).toMatchObject({ placeId: gate.placeId, learned: toward.learned, total });
            }
            // the level that opens it (and nothing else on the way): opening never moves the train back while it is
            // short of the stop (a train already past it — a later place visited first — follows the older rule that a
            // newly open place behind it becomes the next stop; the stamp moment's railHop never shows that backwards)
            const up = Math.max(level, gate.to);
            const others = places.filter((x) => x.id !== gate.placeId && !openPlaceIds(places, level, st).has(x.id));
            if (r.at <= g && others.every((x) => !openPlaceIds(places, up, st).has(x.id))) expect(railView(journey, plot, st, day, up, toward).at).toBeGreaterThanOrEqual(r.at - 1e-9);
          }
          prev = r.at;
        };
        visits.forEach((id, i) => {
          // as in the app: a visit goes to an open place (the Trip offers no closed stop)
          if (!openPlaceIds(places, level, st).has(id)) return;
          st.push(makeStamp({ profileId: 'p', placeId: id, sessionId: `s${i}`, ts: i, dayKey: `k${i}` }));
          check(`k${i}`);
          learned += gains[i]!;
          check(`k${i}`);
        });
      }),
    );
  });

  it('reaches the gated stop exactly when it opens: below its level short of it, at its level on it (after a visit meanwhile)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 6 }), fc.integer({ min: 0, max: 40 }), fc.integer({ min: 1, max: 40 }), (extra, learnedRaw, total) => {
        // chapter a closes (2 visits), then `extra` visits at a while b (opens at 20) waits
        const st: StampRow[] = [];
        for (let i = 0; i < 2 + extra; i++) st.push(makeStamp({ profileId: 'p', placeId: 'a', sessionId: `s${i}`, ts: i, dayKey: `k${i}` }));
        const day = `k${st.length}`;
        const toward = { placeId: 'b', learned: Math.min(learnedRaw, total), total };
        const below = railView(journey, plot, st, day, 19, toward);
        const at = railView(journey, plot, st, day, 20, toward);
        const g = at.stops.findIndex((x) => x.id === 'b');
        expect(below.at).toBeLessThan(g);
        expect(at.at).toBe(g);
        expect(at.nextPlaceId).toBe('b');
      }),
    );
  });
});
