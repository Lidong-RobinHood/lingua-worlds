// Owner decision 9 Dec 2026 ("level + visits", ADR-0062 §5): a place of the trip is OPEN when the learner's level
// estimate (the displayed reading position of ALGORITHMS §6.5, 0–100) is at or above its `opensAt` (missing = 0);
// its chapter still closes by visits. The first place and every place already stamped stay open. A place that is
// not open yet is never visited, never today's place, and shows calmly as "opens at <level>". Without any `opensAt`
// (or without a level) everything behaves as before.
import { describe, expect, it } from 'vitest';
import { makeStamp, openPlaceIds, openPlaces, opensAtOf, plotProgress, todayPlace, tripStops } from '../../src';
import type { PackJourneyPlot, PlotChapter, StampRow } from '../../src';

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

describe('which places are open (level + visits)', () => {
  it('reads opensAt, missing = 0', () => {
    expect(opensAtOf({})).toBe(0);
    expect(opensAtOf({ opensAt: 45 })).toBe(45);
  });

  it('opens a place when the level is at or above its opensAt', () => {
    expect([...openPlaceIds(places, 0, [])]).toEqual(['es.place.madrid']);
    expect([...openPlaceIds(places, 24.9, [])]).toEqual(['es.place.madrid']);
    expect([...openPlaceIds(places, 25, [])]).toEqual(['es.place.madrid', 'es.place.valencia']);
    expect(openPlaces(places, 53, []).map((p) => p.id)).toEqual(['es.place.madrid', 'es.place.valencia', 'es.place.barcelona']);
  });

  it('a learner placed at B1 (seed 53) has every city up to B1 open from the start', () => {
    expect(openPlaces(places, 53, []).length).toBe(3);
  });

  it('keeps the first place and every stamped place open, whatever the level says now', () => {
    const odd = [{ id: 'es.place.madrid', opensAt: 30 }, ...places.slice(1)];
    expect([...openPlaceIds(odd, 0, [])]).toEqual(['es.place.madrid']);
    expect([...openPlaceIds(places, 10, [stamp('es.place.barcelona', 1)])]).toEqual(['es.place.madrid', 'es.place.barcelona']);
  });

  it('without a level everything is open (the behaviour before the decision)', () => {
    expect(openPlaces(places, undefined, []).length).toBe(3);
  });
});

describe('the trip map and today’s place with level + visits', () => {
  it('today’s place is never a place that is not open yet', () => {
    const done = visits('es.place.madrid', 3);
    expect(todayPlace(openPlaces(places, 10, done), done, '2026-12-09')!.place.id).toBe('es.place.madrid');
    expect(todayPlace(openPlaces(places, 30, done), done, '2026-12-09')!.place.id).toBe('es.place.valencia');
  });

  it('shows a place that is not open yet as "opens" with its opensAt (no visits, never today)', () => {
    const stops = tripStops(places, [], '2026-12-09', [{ id: 'es.upcoming.sevilla' }], 30);
    expect(stops.map((s) => s.state)).toEqual(['today', 'open', 'opens', 'unwritten']);
    expect(stops[2]).toMatchObject({ state: 'opens', opensAt: 45, visits: 0, arrived: false });
  });

  it('keeps the old states without a level', () => {
    expect(tripStops(places, [], '2026-12-09').map((s) => s.state)).toEqual(['today', 'open', 'open']);
  });
});

describe('the story with level + visits', () => {
  it('the current chapter is the first open place whose chapter is not closed; places not open yet show "opens"', () => {
    const p = plotProgress(plot, places, [], '2026-12-09', 10)!;
    expect(p.chapters.map((c) => c.state)).toEqual(['current', 'opens', 'opens', 'coming']);
    expect(p.chapters[1]).toMatchObject({ opensAt: 25, visits: 0, need: 3, placeId: 'es.place.valencia' });
    expect(p.step).toEqual({ kind: 'start', chapter: 0, placeId: 'es.place.madrid', visit: 1, need: 3 });
  });

  it('closing a chapter when the next city is not open yet: the card names the next stop and its level, keep practising', () => {
    const p = plotProgress(plot, places, visits('es.place.madrid', 3), '2026-12-09', 10)!;
    expect(p.chapters.map((c) => c.state)).toEqual(['done', 'opens', 'opens', 'coming']);
    expect(p.at).toBe(1);
    expect(p.step).toEqual({ kind: 'level', chapter: 1, placeId: 'es.place.valencia', opensAt: 25 });
  });

  it('when the level rises the next city opens and becomes the current chapter; closed chapters stay closed', () => {
    const stamps = visits('es.place.madrid', 3);
    const p = plotProgress(plot, places, stamps, '2026-12-09', 30)!;
    expect(p.chapters.map((c) => c.state)).toEqual(['done', 'current', 'opens', 'coming']);
    expect(p.step).toEqual({ kind: 'start', chapter: 1, placeId: 'es.place.valencia', visit: 1, need: 3 });
  });

  it('chapters still close by visits only: a high level opens cities but closes nothing', () => {
    const p = plotProgress(plot, places, [], '2026-12-09', 100)!;
    expect(p.chapters.map((c) => c.state)).toEqual(['current', 'open', 'open', 'coming']);
  });

  it('every open chapter closed and the rest coming: the step is the calm "wait" at an open place', () => {
    const stamps = [...visits('es.place.madrid', 3, 1), ...visits('es.place.valencia', 3, 4), ...visits('es.place.barcelona', 3, 7)];
    const p = plotProgress(plot, places, stamps, '2026-12-20', 50)!;
    expect(p.step.kind).toBe('wait');
    expect(p.at).toBe(3);
  });

  it('without opensAt or without a level the story is exactly as before', () => {
    const plain = places.map(({ id }) => ({ id }));
    const stamps = visits('es.place.madrid', 2);
    expect(plotProgress(plot, plain, stamps, '2026-12-09', 0)).toEqual(plotProgress(plot, plain, stamps, '2026-12-09'));
    expect(plotProgress(plot, places, stamps, '2026-12-09')).toEqual(plotProgress(plot, plain, stamps, '2026-12-09'));
  });
});
