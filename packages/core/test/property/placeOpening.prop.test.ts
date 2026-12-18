// Owner decision 9 Dec 2026 ("level + visits", ADR-0062 §5) — invariants: raising the level never closes a city and
// never reopens or un-closes a chapter (chapters close by visits only); visits never close a city; the first place is
// always open; today's place and the story's next visit are always open places; a place that is not open yet is
// never "current".
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addStamps, contentForOpenPlaces, makeStamp, openPlaceIds, openPlaces, plotProgress, todayPlace } from '../../src';
import type { PackJourneyPlot, PlotChapter, SessionTheme, StampRow } from '../../src';

const t = (text: string) => ({ text, gloss: { en: text } });
const ids = ['es.place.madrid', 'es.place.valencia', 'es.place.barcelona', 'es.place.sevilla'];
const placesArb = fc.tuple(...ids.map(() => fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }))).map((xs) => ids.map((id, i) => (xs[i] === undefined ? { id } : { id, opensAt: xs[i]! })));
const stampArb: fc.Arbitrary<StampRow> = fc
  .record({ placeId: fc.constantFrom(...ids), sessionId: fc.string({ minLength: 1, maxLength: 4 }), ts: fc.integer({ min: 0, max: 10_000 }), day: fc.integer({ min: 1, max: 28 }) })
  .map((x) => makeStamp({ profileId: 'p1', placeId: x.placeId, sessionId: x.sessionId, ts: x.ts, dayKey: `2026-12-${String(x.day).padStart(2, '0')}` }));
const stampsArb = fc.array(stampArb, { maxLength: 20 });
const levelArb = fc.double({ min: 0, max: 108, noNaN: true });
const chapter = (stop: string, i: number, visits: number): PlotChapter => ({ id: `es.chapter.${i}`, stop, goal: t('g'), clue: t('c'), visits, start: [t('a'), t('b'), t('c')], end: [t('x'), t('y'), t('z')] });
const plotArb: fc.Arbitrary<PackJourneyPlot> = fc
  .tuple(...ids.map(() => fc.integer({ min: 1, max: 4 })))
  .map((vs) => ({ version: 1 as const, review: 'unreviewed' as const, title: t('j'), chapters: [...ids.map((id, i) => chapter(id, i, vs[i]!)), { id: 'es.chapter.up', stop: 'es.upcoming.x', goal: t('g'), clue: t('c') }] }));

describe('level + visits (property)', () => {
  it('raising the level never closes a city; more stamps never close one either; the first place is always open', () => {
    fc.assert(
      fc.property(placesArb, stampsArb, stampsArb, levelArb, levelArb, (places, have, more, a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        const low = openPlaceIds(places, lo, have);
        const high = openPlaceIds(places, hi, have);
        const later = openPlaceIds(places, lo, addStamps(have, more));
        for (const id of low) expect(high.has(id) && later.has(id)).toBe(true);
        expect(low.has(ids[0]!)).toBe(true);
      }),
    );
  });

  it('raising the level never un-closes a chapter; places not open yet are never current; the next visit is at an open place', () => {
    fc.assert(
      fc.property(plotArb, placesArb, stampsArb, levelArb, levelArb, (plot, places, stamps, a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        const p = plotProgress(plot, places, stamps, '2026-12-09', lo)!;
        const q = plotProgress(plot, places, stamps, '2026-12-09', hi)!;
        const open = openPlaceIds(places, lo, stamps);
        p.chapters.forEach((c, i) => {
          if (c.state === 'done') expect(q.chapters[i]!.state).toBe('done');
          if (c.state === 'opens') expect(open.has(c.chapter.stop)).toBe(false);
          if (c.state === 'current' || c.state === 'open') expect(open.has(c.chapter.stop)).toBe(true);
        });
        if (p.step.kind !== 'level') expect(open.has(p.step.placeId)).toBe(true);
        else expect(open.has(p.step.placeId)).toBe(false);
      }),
    );
  });

  it('today’s place among the open places is always open', () => {
    fc.assert(
      fc.property(placesArb, stampsArb, levelArb, (places, stamps, level) => {
        const open = openPlaces(places, level, stamps);
        expect(openPlaceIds(places, level, stamps).has(todayPlace(open, stamps, '2026-12-09')!.place.id)).toBe(true);
      }),
    );
  });

  it('place content: opening more places never takes a scene, culture item or theme away; a non-empty section never runs empty', () => {
    const themeIds = ['t1', 't2', 't3', 't4'];
    const themes: SessionTheme[] = themeIds.map((id, k) => ({ id, title: t(id), sceneId: `s${k % 3}`, cultureId: `c${k % 2}`, thread: {}, output: {}, review: 'unreviewed' }));
    const floorArb = fc.record({ scenes: fc.subarray(['s0', 's1', 's2', 's9'], { minLength: 1 }), culture: fc.subarray(['c0', 'c1', 'c9'], { minLength: 1 }) }).map((f) => ({ scenes: f.scenes.map((id) => ({ id })), culture: f.culture.map((id) => ({ id })) }));
    const placesArb2 = fc.array(fc.subarray(themeIds, { minLength: 1 }), { minLength: 1, maxLength: 4 }).map((xs) => xs.map((tids, k) => ({ id: ids[k]!, themeIds: tids })));
    fc.assert(
      fc.property(floorArb, placesArb2.chain((ps) => fc.tuple(fc.constant(ps), fc.subarray(ps.map((p) => p.id)), fc.subarray(ps.map((p) => p.id)))), (floor, [places, a, b]) => {
        const small = contentForOpenPlaces({ floor, themes, places, open: new Set(a) });
        const big = contentForOpenPlaces({ floor, themes, places, open: new Set([...a, ...b]) });
        expect(small.floor.scenes.length).toBeGreaterThan(0);
        expect(small.floor.culture.length).toBeGreaterThan(0);
        const sub = (x: readonly { id: string }[], y: readonly { id: string }[]) => x.every((i) => y.some((j) => j.id === i.id));
        if (small.floor.scenes.length < floor.scenes.length) expect(sub(small.floor.scenes, big.floor.scenes)).toBe(true);
        if (small.floor.culture.length < floor.culture.length) expect(sub(small.floor.culture, big.floor.culture)).toBe(true);
        expect(sub(small.themes, big.themes)).toBe(true);
      }),
    );
  });
});
