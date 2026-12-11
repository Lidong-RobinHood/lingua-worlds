// LANGUAGE_PACK_SPEC §3.17d / ADR-0062: the story red thread ("the guide's letter") — one chapter per stop of the
// trip, in trip order (the pack's places, then the upcoming cities, "coming"); scenes of 3–5 lines at the start and
// end of every written chapter; worded in every support language; consistent with the fact-checked journey names;
// visibly AI-drafted. The same test runs in every pack with the pack's own data (golden rule 2).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { libraryLevelOf, makeStamp, openPlaces, opensAtOf, plotProgress } from '@lw/core';
import type { PlotChapter } from '@lw/core';
import { checkPackPlot, packPlotSchema } from '@lw/core/journey-schema';
import { manifest, pack } from '../src/index';

const journey = await pack.journey!.load();
const plot = await pack.plot!.load();

describe(`${manifest.id} story red thread (ADR-0062)`, () => {
  it('has the declared shape', () => {
    const r = packPlotSchema.safeParse(plot);
    expect(r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)).toEqual([]);
  });

  it('follows the trip: a chapter per place and per upcoming city, in order; a second journal per separate line; every text glossed', () => {
    expect(checkPackPlot(plot, journey, { lang: manifest.lang, supportLanguages: manifest.supportLanguages })).toEqual([]);
    expect(plot.threads?.length ?? 0).toBe(journey.upcoming?.lines?.length ?? 0);
  });

  it('keeps the names of the journey: the first scene is at the place, its end scene points at the next stop', () => {
    const [first] = plot.chapters;
    const place = journey.places[0]!;
    const main = journey.places.filter((p) => p.line === undefined);
    const next = main[1]?.city ?? journey.upcoming?.stops[0]?.city;
    expect(first!.stop).toBe(place.id);
    expect(first!.start!.some((l) => l.text.includes(place.city.text))).toBe(true);
    if (next) expect([...first!.end!, first!.clue].some((l) => l.text.includes(next.text))).toBe(true);
  });

  it('names its city in every opening scene and the next city in every closing scene, on both journals', () => {
    const city = (id: string) => journey.places.find((p) => p.id === id)?.city.text.replace(/ \(.*\)$/, '');
    for (const chapters of [plot.chapters, ...(plot.threads ?? []).map((t) => t.chapters)])
      chapters.forEach((c, i) => {
        if (!c.start) return;
        expect(c.start.some((l) => l.text.includes(city(c.stop)!)), c.id).toBe(true);
        const next = chapters[i + 1] && city(chapters[i + 1]!.stop);
        if (next) expect([...c.end!, c.clue].some((l) => l.text.includes(next)), c.id).toBe(true);
      });
  });

  it('closes a chapter after a few visits (never mastery) and starts every learner in chapter 1', () => {
    for (const c of plot.chapters.filter((x) => x.visits)) expect(c.visits).toBe(3);
    const p = plotProgress(plot, journey.places, [], '2026-12-09')!;
    expect(p.at).toBe(0);
    expect(p.step).toMatchObject({ kind: 'start', placeId: journey.places[0]!.id, visit: 1, need: 3 });
    expect(p.chapters.filter((c) => c.state === 'coming').length).toBe(journey.upcoming?.stops.length ?? 0);
  });

  it('is marked honestly: AI-drafted, unreviewed, provenance recorded', () => {
    expect(plot.review).toBe('unreviewed');
    expect(readFileSync(new URL('../content/journey/PROVENANCE.md', import.meta.url), 'utf8')).toContain('Story red thread (ADR-0062)');
  });
  it('level + visits (owner 9 Dec 2026): places open at their level, the first at once; chapters still close by visits', async () => {
    const levels = await pack.library!.levels!();
    expect(opensAtOf(journey.places[0]!)).toBe(0);
    for (const p of journey.places) expect(libraryLevelOf(opensAtOf(p), levels)).toBeDefined();
    // the pack's own trip plus one stop that opens at the start of the pack's second level (its own data, generic)
    const [first, second] = manifest.levels;
    const later = { ...journey.places[0]!, id: `${journey.places[0]!.id}-later`, opensAt: levels[0]!.upTo + 1 };
    const places = [...journey.places, later];
    const written = plot.chapters.filter((c) => c.visits);
    const extra: PlotChapter = { ...written[0]!, id: `${written[0]!.id}-later`, stop: later.id };
    const story = { ...plot, chapters: [...written, extra, ...plot.chapters.filter((c) => !c.visits)] };
    // a learner who rated themselves at the first level: the later stop waits for the second level, calmly
    const low = plotProgress(story, places, [], '2026-12-09', first!.d0)!;
    expect(low.step).toMatchObject({ kind: 'start', placeId: journey.places[0]!.id });
    expect(low.chapters[written.length]).toMatchObject({ state: 'opens', opensAt: later.opensAt });
    expect(libraryLevelOf(later.opensAt, levels)).toBe(levels[1]!.label);
    expect(openPlaces(places, first!.d0, []).map((p) => p.id)).not.toContain(later.id);
    // every written chapter closed by visits while the level stays: the next stop "opens at <level>"
    let k = 0;
    const visits = journey.places.flatMap((p) => [1, 2, 3].map((d) => makeStamp({ profileId: 'p1', placeId: p.id, sessionId: `s${k++}`, ts: k, dayKey: `2026-12-0${d}` })));
    expect(plotProgress(story, places, visits, '2026-12-09', first!.d0)!.step).toEqual({ kind: 'level', chapter: written.length, placeId: later.id, opensAt: later.opensAt });
    // placed at the second level: it is open from the start and becomes the current chapter
    expect(openPlaces(places, second!.d0, []).map((p) => p.id)).toContain(later.id);
    expect(plotProgress(story, places, visits, '2026-12-09', second!.d0)!.step).toMatchObject({ kind: 'start', placeId: later.id });
  });
});
