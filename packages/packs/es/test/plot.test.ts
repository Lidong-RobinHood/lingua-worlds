// LANGUAGE_PACK_SPEC §3.17d / ADR-0062: the story red thread ("the guide's letter") — one chapter per stop of the
// trip, in trip order (the pack's places, then the upcoming cities, "coming"); scenes of 3–5 lines at the start and
// end of every written chapter; worded in every support language; consistent with the fact-checked journey names;
// visibly AI-drafted. The same test runs in every pack with the pack's own data (golden rule 2).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { plotProgress } from '@lw/core';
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
    const next = journey.places[1]?.city ?? journey.upcoming?.stops[0]?.city;
    expect(first!.stop).toBe(place.id);
    expect(first!.start!.some((l) => l.text.includes(place.city.text))).toBe(true);
    if (next) expect([...first!.end!, first!.clue].some((l) => l.text.includes(next.text))).toBe(true);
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
});
