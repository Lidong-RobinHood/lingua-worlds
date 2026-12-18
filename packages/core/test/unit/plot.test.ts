// ADR-0062 the story red thread ("the guide's letter"): each stop of the trip is a chapter. A written chapter (a real
// place) closes after its number of visits (stamps) there; an upcoming city's chapter is "coming". The current chapter
// and ONE next step come from the stamps only — never a lock, never mastery, never a deadline.
import { describe, expect, it } from 'vitest';
import { chaptersClosed, makeStamp, plotNow, plotProgress } from '../../src';
import type { Clock, PackJourney, PackJourneyPlot, PlotChapter, StampRow } from '../../src';
import { checkPackPlot, packPlotSchema } from '../../src/journey/packJourneySchema';

const t = (text: string) => ({ text, gloss: { xx: text } });
const written = (id: string, stop: string, visits = 2): PlotChapter => ({ id: `xx.chapter.${id}`, stop, goal: t(`goal ${id}`), clue: t(`clue ${id}`), visits, start: [t('a'), t('b'), t('c')], end: [t('x'), t('y'), t('z')] });
const coming = (id: string, stop: string): PlotChapter => ({ id: `xx.chapter.${id}`, stop, goal: t(`goal ${id}`), clue: t(`soon ${id}`) });
const places = [{ id: 'xx.place.a' }, { id: 'xx.place.b' }];
const plot: PackJourneyPlot = {
  version: 1,
  review: 'unreviewed',
  title: t('the journal'),
  chapters: [written('a', 'xx.place.a', 2), written('b', 'xx.place.b', 3), coming('c', 'xx.upcoming.c'), coming('d', 'xx.upcoming.d')],
  threads: [{ id: 'xx.thread.second', title: t('second'), line: 0, chapters: [coming('e', 'xx.upcoming.e')] }],
};
let n = 0;
const stamp = (placeId: string, day: number, ts = day * 100): StampRow => makeStamp({ profileId: 'p1', placeId, sessionId: `s${n++}`, ts, dayKey: `2026-12-${String(day).padStart(2, '0')}` });

describe('plot progress', () => {
  it('starts in chapter 1 with "read the letter and make the first visit" before any trip', () => {
    const p = plotProgress(plot, places, [], '2026-12-09')!;
    expect(p.at).toBe(0);
    expect(p.chapters.map((c) => c.state)).toEqual(['current', 'open', 'coming', 'coming']);
    expect(p.chapters.map((c) => c.n)).toEqual([1, 2, 3, 4]);
    expect(p.step).toEqual({ kind: 'start', chapter: 0, placeId: 'xx.place.a', visit: 1, need: 2 });
    expect(p.arrivedToday).toBe(false);
  });

  it('counts visits at the chapter’s place and closes the chapter at its number of visits; the next written chapter is current', () => {
    const one = plotProgress(plot, places, [stamp('xx.place.a', 1)], '2026-12-09')!;
    expect(one.step).toEqual({ kind: 'visit', chapter: 0, placeId: 'xx.place.a', visit: 2, need: 2 });
    expect(one.chapters[0]).toMatchObject({ visits: 1, need: 2, state: 'current', placeId: 'xx.place.a' });
    const two = plotProgress(plot, places, [stamp('xx.place.a', 1), stamp('xx.place.a', 2)], '2026-12-09')!;
    expect(two.chapters.map((c) => c.state)).toEqual(['done', 'current', 'coming', 'coming']);
    expect(two.at).toBe(1);
    expect(two.step).toEqual({ kind: 'start', chapter: 1, placeId: 'xx.place.b', visit: 1, need: 3 });
  });

  it('never locks: a later chapter’s place can be visited first and its visits count (it is "open", then done)', () => {
    const p = plotProgress(plot, places, [stamp('xx.place.b', 1), stamp('xx.place.b', 2), stamp('xx.place.b', 3)], '2026-12-09')!;
    expect(p.chapters.map((c) => c.state)).toEqual(['current', 'done', 'coming', 'coming']);
    expect(p.at).toBe(0);
  });

  it('when every written chapter is closed, the next chapter is "coming" and the step is any visit (today’s place) — never a dead end', () => {
    const all = [stamp('xx.place.a', 1), stamp('xx.place.a', 2), stamp('xx.place.b', 3), stamp('xx.place.b', 4), stamp('xx.place.b', 5)];
    const p = plotProgress(plot, places, all, '2026-12-09')!;
    expect(p.chapters.map((c) => c.state)).toEqual(['done', 'done', 'coming', 'coming']);
    expect(p.at).toBe(2);
    expect(p.step.kind).toBe('wait');
    expect(places.map((x) => x.id)).toContain(p.step.placeId);
  });

  it('says when the step’s place was visited today (the copy stays calm: "any day you like")', () => {
    expect(plotProgress(plot, places, [stamp('xx.place.a', 9)], '2026-12-09')!.arrivedToday).toBe(true);
    expect(plotProgress(plot, places, [stamp('xx.place.a', 8)], '2026-12-09')!.arrivedToday).toBe(false);
  });

  it('gives a second journal’s chapters, all coming; a stamp carrying an upcoming id never counts', () => {
    const p = plotProgress(plot, places, [stamp('xx.upcoming.c', 1), stamp('xx.upcoming.e', 1)], '2026-12-09')!;
    expect(p.chapters[2]).toMatchObject({ state: 'coming', visits: 0, need: 0 });
    expect(p.threads).toHaveLength(1);
    expect(p.threads[0]!.chapters.map((c) => [c.n, c.state, c.visits])).toEqual([[1, 'coming', 0]]);
  });

  it('a chapter whose stop is unknown to the pack is coming (never a broken button)', () => {
    const odd: PackJourneyPlot = { ...plot, chapters: [written('a', 'xx.place.a', 1), written('z', 'xx.place.gone', 1)] };
    expect(plotProgress(odd, places, [], '2026-12-09')!.chapters.map((c) => c.state)).toEqual(['current', 'coming']);
  });

  it('has nothing to say for a pack without places', () => {
    expect(plotProgress(plot, [], [], '2026-12-09')).toBeUndefined();
  });

  it('uses the injected clock for "today" (deterministic)', () => {
    const clock = { now: () => new Date(Date.UTC(2026, 11, 9, 12)), localDayKey: () => '2026-12-09' } as Clock;
    const stamps = [stamp('xx.place.a', 9)];
    expect(plotNow(plot, places, stamps, clock)).toEqual(plotProgress(plot, places, stamps, '2026-12-09'));
    expect(plotNow(plot, places, stamps, clock)).toEqual(plotNow(plot, places, [...stamps].reverse(), clock));
  });
});

describe('plot data checks (LANGUAGE_PACK_SPEC §3.17d, ADR-0062)', () => {
  const ctx = { lang: 'xx', supportLanguages: ['xx'] };
  const up = (id: string) => ({ id, city: t(id) });
  const journey = { places: [{ id: 'xx.place.a' }, { id: 'xx.place.b' }], upcoming: { stops: [up('xx.upcoming.c'), up('xx.upcoming.d')], lines: [{ line: t('l'), origin: up('xx.upcoming.e'), stops: [] }] } } as unknown as PackJourney;

  it('accepts a plot that follows the trip stops, with scenes only on written chapters', () => {
    expect(packPlotSchema.safeParse(plot).success).toBe(true);
    expect(checkPackPlot(plot, journey, ctx)).toEqual([]);
  });

  it('finds chapters out of trip order, coming chapters with scenes, written ones without, missing glosses, links and foreign ids', () => {
    const bad: PackJourneyPlot = structuredClone(plot);
    [bad.chapters[0], bad.chapters[1]] = [bad.chapters[1]!, bad.chapters[0]!];
    bad.chapters[2] = { ...bad.chapters[2]!, visits: 2, start: [t('a'), t('b'), t('c')] };
    delete bad.chapters[0]!.end;
    bad.chapters[3] = { ...bad.chapters[3]!, id: 'yy.chapter.d', goal: { text: 'see https://x.example', gloss: {} } };
    bad.threads![0]!.line = 4;
    const out = checkPackPlot(bad, journey, ctx).join('\n');
    expect(out).toContain('chapters must follow the trip stops');
    expect(out).toContain('xx.chapter.c: a chapter at a city not written yet is "coming"');
    expect(out).toContain('xx.chapter.b: a chapter at a place needs visits');
    expect(out).toContain('must start with xx.chapter.');
    expect(out).toContain('no gloss for xx');
    expect(out).toContain('links are not allowed');
    expect(out).toContain('no upcoming line 4');
  });

  it('keeps scenes at 3–5 short lines', () => {
    const long = structuredClone(plot);
    long.chapters[0]!.start = [t('only one')];
    expect(packPlotSchema.safeParse(long).success).toBe(false);
  });
});

describe('chapters closed by a visit (the end scene on the stamp moment)', () => {
  it('names the chapter the newest stamp closed, and nothing when it closed none', () => {
    const before = [stamp('xx.place.a', 1)];
    const after = [...before, stamp('xx.place.a', 2)];
    expect(chaptersClosed(plot, places, before, after).map((c) => c.id)).toEqual(['xx.chapter.a']);
    expect(chaptersClosed(plot, places, after, [...after, stamp('xx.place.a', 3)])).toEqual([]);
    expect(chaptersClosed(plot, places, [], before)).toEqual([]);
  });
});
