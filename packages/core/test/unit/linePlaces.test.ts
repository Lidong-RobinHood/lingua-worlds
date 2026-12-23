// Owner decision 9 Dec 2026 (every city a real place, ADR-0062 §5): the last main-line stop and the stops of a
// separate line (`upcoming.lines[i]`, the second journal) can be REAL places. A place with `line: i` belongs to that
// separate line; the main journal covers the main-line places (then any cities still "coming"), each thread its
// line's places (then its cities still coming). `upcoming` and its stops may be empty. Existing packs stay valid.
import { describe, expect, it } from 'vitest';
import { lineStopIds, mainLineStopIds, makeStamp, plotProgress } from '../../src';
import type { PackJourney, PackJourneyPlot, PlotChapter } from '../../src';
import { checkPackPlot, checkPlaceLines, packJourneySchema, packPlotSchema } from '../../src/journey/packJourneySchema';

const t = (text: string) => ({ text, gloss: { en: text } });
const written = (id: string, stop: string): PlotChapter => ({ id: `es.chapter.${id}`, stop, goal: t(`goal ${id}`), clue: t(`clue ${id}`), visits: 3, start: [t('a'), t('b'), t('c')], end: [t('x'), t('y'), t('z')] });
const coming = (id: string, stop: string): PlotChapter => ({ id: `es.chapter.${id}`, stop, goal: t(`goal ${id}`), clue: t(`soon ${id}`) });
const ctx = { lang: 'es', supportLanguages: ['en'] };
// structural stand-in (only the fields the cross-checks read)
const journey = {
  places: [{ id: 'es.place.madrid' }, { id: 'es.place.sevilla', opensAt: 81 }, { id: 'es.place.cancun', line: 0, opensAt: 45 }, { id: 'es.place.merida', line: 0, opensAt: 63 }],
  upcoming: { stops: [], lines: [{ line: t('Tren Maya'), stops: [{ id: 'es.upcoming.palenque', city: t('Palenque') }] }] },
} as unknown as PackJourney;
const plot: PackJourneyPlot = {
  version: 1,
  review: 'unreviewed',
  title: t('el diario'),
  chapters: [written('madrid', 'es.place.madrid'), written('sevilla', 'es.place.sevilla')],
  threads: [{ id: 'es.thread.maya', title: t('el diario de Lucía'), line: 0, chapters: [written('cancun', 'es.place.cancun'), written('merida', 'es.place.merida'), coming('palenque', 'es.upcoming.palenque')] }],
};

describe('real places on every stop, a separate line included', () => {
  it('splits the stops: main line = places without a line, then its cities still coming; a line = its places, then its start and cities still coming', () => {
    expect(mainLineStopIds(journey)).toEqual(['es.place.madrid', 'es.place.sevilla']);
    expect(lineStopIds(journey, 0)).toEqual(['es.place.cancun', 'es.place.merida', 'es.upcoming.palenque']);
    expect(lineStopIds(journey, 3)).toEqual([]);
  });

  it('the plot checks accept a main journal of main-line places and a thread of its line’s places', () => {
    expect(packPlotSchema.safeParse(plot).success).toBe(true);
    expect(checkPackPlot(plot, journey, ctx)).toEqual([]);
  });

  it('finds a thread or main journal out of its line’s order', () => {
    const bad = structuredClone(plot);
    bad.chapters.push(written('cancun2', 'es.place.cancun'));
    expect(checkPackPlot(bad, journey, ctx).join('\n')).toContain('main journal: chapters must follow the trip stops');
  });

  it('the story counts visits on line places like any place (thread chapters are written, open from the start level)', () => {
    const stamps = [1, 2, 3].map((d) => makeStamp({ profileId: 'p1', placeId: 'es.place.cancun', sessionId: `s${d}`, ts: d, dayKey: `2026-12-0${d}` }));
    const p = plotProgress(plot, journey.places, stamps, '2026-12-09', { startLevel: 50, progress: 0 })!;
    expect(p.threads[0]!.chapters.map((c) => c.state)).toEqual(['done', 'opens', 'coming']);
    expect(p.chapters.map((c) => c.state)).toEqual(['current', 'opens']);
  });

  it('the journey schema allows an empty main-line upcoming list and a line without an upcoming start', () => {
    const shape = packJourneySchema.shape.upcoming.unwrap();
    expect(shape.safeParse({ stops: [], lines: [{ line: t('Tren Maya'), stops: [] }] }).success).toBe(true);
    expect(shape.safeParse({ stops: [{ id: 'es.upcoming.x', city: t('x') }] }).success).toBe(true);
  });

  it('a place on a line that does not exist is reported', () => {
    const j = { ...journey, places: [...journey.places, { id: 'es.place.x', line: 4 }] } as unknown as PackJourney;
    expect(checkPlaceLines(journey)).toEqual([]);
    expect(checkPlaceLines(j)).toEqual(['es.place.x: no upcoming line 4']);
  });
});
