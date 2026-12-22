// Owner decision 22 Dec 2026 (ADR-0094, replaces "level + visits" of ADR-0062 §5): a place of the trip is OPEN when it
// is reached from the learner's START (the level they began at reaches its `opensAt`) or when the words and patterns
// met since the start reach `CITY_OPEN_COUNT × k` for the k-th place after the last open one; its chapter still closes
// by visits. The first place and every place already stamped stay open. A place that is not open yet is never visited,
// never today's place, and shows calmly as "N more words & patterns". Without any `opensAt` (or without an opening)
// everything behaves as before.
import { describe, expect, it } from 'vitest';
import { CITY_OPEN_COUNT, makeStamp, openPlaceIds, openPlaces, opensAtOf, placeLegs, placeLeft, plotProgress, todayPlace, tripStops } from '../../src';
import type { PackJourneyPlot, PlaceOpening, PlotChapter, StampRow } from '../../src';

const t = (text: string) => ({ text, gloss: { en: text } });
const written = (id: string, stop: string, visits = 3): PlotChapter => ({ id: `es.chapter.${id}`, stop, goal: t(`goal ${id}`), clue: t(`clue ${id}`), visits, start: [t('a'), t('b'), t('c')], end: [t('x'), t('y'), t('z')] });
const coming = (id: string, stop: string): PlotChapter => ({ id: `es.chapter.${id}`, stop, goal: t(`goal ${id}`), clue: t(`soon ${id}`) });
// Spanish-shaped trip (ids as in the ES pack: Madrid first, then cities further along the line)
const places = [{ id: 'es.place.madrid' }, { id: 'es.place.valencia', opensAt: 25 }, { id: 'es.place.barcelona', opensAt: 45 }];
const plot: PackJourneyPlot = {
  version: 1,
  review: 'unreviewed',
  title: t('el diario'),
  chapters: [written('madrid', 'es.place.madrid'), written('valencia', 'es.place.valencia'), written('barcelona', 'es.place.barcelona'), coming('sevilla', 'es.upcoming.sevilla')],
};
let n = 0;
const stamp = (placeId: string, day: number): StampRow => makeStamp({ profileId: 'p1', placeId, sessionId: `s${n++}`, ts: day * 100, dayKey: `2026-12-${String(day).padStart(2, '0')}` });
const visits = (placeId: string, k: number, from = 1) => Array.from({ length: k }, (_, i) => stamp(placeId, from + i));

const op = (startLevel: number, progress = 0): PlaceOpening => ({ startLevel, progress });
const N = CITY_OPEN_COUNT;

describe('which places are open (start level + count)', () => {
  it('reads opensAt, missing = 0', () => {
    expect(opensAtOf({})).toBe(0);
    expect(opensAtOf({ opensAt: 45 })).toBe(45);
  });

  it('the fixed count is 30', () => {
    expect(N).toBe(30);
  });

  it('a beginner (start level 0): the k-th city opens at exactly 30 × k words and patterns', () => {
    expect([...openPlaceIds(places, op(0), [])]).toEqual(['es.place.madrid']);
    expect([...openPlaceIds(places, op(0, N - 1), [])]).toEqual(['es.place.madrid']);
    expect([...openPlaceIds(places, op(0, N), [])]).toEqual(['es.place.madrid', 'es.place.valencia']);
    expect([...openPlaceIds(places, op(0, 2 * N - 1), [])]).toEqual(['es.place.madrid', 'es.place.valencia']);
    expect(openPlaces(places, op(0, 2 * N), []).map((p) => p.id)).toEqual(['es.place.madrid', 'es.place.valencia', 'es.place.barcelona']);
    expect(placeLegs(places, 0)).toEqual(new Map([['es.place.madrid', 0], ['es.place.valencia', 1], ['es.place.barcelona', 2]]));
  });

  it('a learner who starts at B1 (seed 53) has every city up to B1 open from the start, with no count', () => {
    expect(openPlaces(places, op(53), []).length).toBe(3);
  });

  it('an advanced starter counts from the last open city: a fresh 0 toward the next one', () => {
    const four = [...places, { id: 'es.place.sevilla', opensAt: 70 }, { id: 'es.place.cadiz', opensAt: 80 }];
    // started at 30: valencia (25) is open from the start; barcelona (45) is the first leg, sevilla the second
    expect(placeLegs(four, 30)).toEqual(new Map([['es.place.madrid', 0], ['es.place.valencia', 0], ['es.place.barcelona', 1], ['es.place.sevilla', 2], ['es.place.cadiz', 3]]));
    expect(placeLeft(four, op(30, 0), 'es.place.barcelona')).toBe(N);
    expect(placeLeft(four, op(30, 12), 'es.place.barcelona')).toBe(N - 12);
    expect(placeLeft(four, op(30, 12), 'es.place.sevilla')).toBe(2 * N - 12);
    expect(placeLeft(four, op(30, N), 'es.place.barcelona')).toBe(0);
  });

  it('keeps the first place and every stamped place open, whatever the count says', () => {
    const odd = [{ id: 'es.place.madrid', opensAt: 30 }, ...places.slice(1)];
    expect([...openPlaceIds(odd, op(0), [])]).toEqual(['es.place.madrid']);
    expect([...openPlaceIds(places, op(0, 3), [stamp('es.place.barcelona', 1)])]).toEqual(['es.place.madrid', 'es.place.barcelona']);
  });

  it('a pack without opensAt has everything open from the start', () => {
    const plain = places.map(({ id }) => ({ id }));
    expect(openPlaces(plain, op(0), []).length).toBe(3);
  });

  it('without an opening everything is open (the behaviour before the decision)', () => {
    expect(openPlaces(places, undefined, []).length).toBe(3);
  });

  it('a second line follows the same rule along its own line (its first city opens after one leg)', () => {
    const two = [{ id: 'm0' }, { id: 'm1', opensAt: 10 }, { id: 'l0', line: 0, opensAt: 25 }, { id: 'l1', line: 0, opensAt: 45 }];
    expect(placeLegs(two, 0)).toEqual(new Map([['m0', 0], ['m1', 1], ['l0', 1], ['l1', 2]]));
    expect(placeLegs(two, 30)).toEqual(new Map([['m0', 0], ['m1', 0], ['l0', 0], ['l1', 1]]));
  });
});

describe('the trip map and today’s place with start level + count', () => {
  it('today’s place is never a place that is not open yet', () => {
    const done = visits('es.place.madrid', 3);
    expect(todayPlace(openPlaces(places, op(0, 10), done), done, '2026-12-09')!.place.id).toBe('es.place.madrid');
    expect(todayPlace(openPlaces(places, op(0, N), done), done, '2026-12-09')!.place.id).toBe('es.place.valencia');
  });

  it('shows a place that is not open yet as "opens" with the words and patterns still to meet (no visits, never today)', () => {
    const stops = tripStops(places, [], '2026-12-09', [{ id: 'es.upcoming.sevilla' }], op(0, N));
    expect(stops.map((s) => s.state)).toEqual(['today', 'open', 'opens', 'unwritten']);
    expect(stops[2]).toMatchObject({ state: 'opens', left: N, visits: 0, arrived: false });
    expect(tripStops(places, [], '2026-12-09', [], op(0, 12))[1]).toMatchObject({ state: 'opens', left: N - 12 });
  });

  it('keeps the old states without an opening', () => {
    expect(tripStops(places, [], '2026-12-09').map((s) => s.state)).toEqual(['today', 'open', 'open']);
  });
});

describe('the story with the count + visits', () => {
  it('the current chapter is the first open place whose chapter is not closed; places not open yet show "opens"', () => {
    const p = plotProgress(plot, places, [], '2026-12-09', op(0, 10))!;
    expect(p.chapters.map((c) => c.state)).toEqual(['current', 'opens', 'opens', 'coming']);
    expect(p.chapters[1]).toMatchObject({ left: N - 10, visits: 0, need: 3, placeId: 'es.place.valencia' });
    expect(p.step).toEqual({ kind: 'start', chapter: 0, placeId: 'es.place.madrid', visit: 1, need: 3 });
  });

  it('closing a chapter when the next city is not open yet: the card names the next stop and how many words and patterns are still to meet', () => {
    const p = plotProgress(plot, places, visits('es.place.madrid', 3), '2026-12-09', op(0, 10))!;
    expect(p.chapters.map((c) => c.state)).toEqual(['done', 'opens', 'opens', 'coming']);
    expect(p.at).toBe(1);
    expect(p.step).toEqual({ kind: 'count', chapter: 1, placeId: 'es.place.valencia', left: N - 10 });
  });

  it('when the count reaches 30 the next city opens and becomes the current chapter; closed chapters stay closed', () => {
    const stamps = visits('es.place.madrid', 3);
    const p = plotProgress(plot, places, stamps, '2026-12-09', op(0, N))!;
    expect(p.chapters.map((c) => c.state)).toEqual(['done', 'current', 'opens', 'coming']);
    expect(p.step).toEqual({ kind: 'start', chapter: 1, placeId: 'es.place.valencia', visit: 1, need: 3 });
  });

  it('chapters still close by visits only: a high count opens cities but closes nothing', () => {
    const p = plotProgress(plot, places, [], '2026-12-09', op(0, 500))!;
    expect(p.chapters.map((c) => c.state)).toEqual(['current', 'open', 'open', 'coming']);
  });

  it('every open chapter closed and the rest coming: the step is the calm "wait" at an open place', () => {
    const stamps = [...visits('es.place.madrid', 3, 1), ...visits('es.place.valencia', 3, 4), ...visits('es.place.barcelona', 3, 7)];
    const p = plotProgress(plot, places, stamps, '2026-12-20', op(0, 500))!;
    expect(p.step.kind).toBe('wait');
    expect(p.at).toBe(3);
  });

  it('without opensAt or without an opening the story is exactly as before', () => {
    const plain = places.map(({ id }) => ({ id }));
    const stamps = visits('es.place.madrid', 2);
    expect(plotProgress(plot, plain, stamps, '2026-12-09', op(0))).toEqual(plotProgress(plot, plain, stamps, '2026-12-09'));
    expect(plotProgress(plot, places, stamps, '2026-12-09')).toEqual(plotProgress(plot, plain, stamps, '2026-12-09'));
  });
});
