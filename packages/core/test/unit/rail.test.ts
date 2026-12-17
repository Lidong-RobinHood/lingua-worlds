// ADR-0083 "path that moves on": the next stop and the token's place on the rail come from the stamps and the story
// only. Every finished visit moves the token on; replaying the same stamps gives the same rail (nothing invented).
import { describe, expect, it } from 'vitest';
import { RAIL_ORIGIN, makeStamp, nextStopOf, railHop, railSpan, railView } from '../../src';
import type { PackJourneyPlot, PlotChapter, StampRow } from '../../src';

const t = (text: string) => ({ text, gloss: { xx: text } });
const written = (id: string, stop: string, visits: number): PlotChapter => ({ id: `xx.chapter.${id}`, stop, goal: t(id), clue: t(id), visits, start: [t('a')], end: [t('z')] });
const coming = (id: string, stop: string): PlotChapter => ({ id: `xx.chapter.${id}`, stop, goal: t(id), clue: t(id) });
const journey = { places: [{ id: 'a' }, { id: 'b' }, { id: 'c', opensAt: 50 }], upcoming: { stops: [{ id: 'u' }] } };
const plot: PackJourneyPlot = { version: 1, review: 'unreviewed', title: t('j'), chapters: [written('a', 'a', 3), written('b', 'b', 2), written('c', 'c', 2), coming('u', 'u')] };
let n = 0;
const stamp = (placeId: string, day: number): StampRow => makeStamp({ profileId: 'p', placeId, sessionId: `s${n++}`, ts: day * 1000 + n, dayKey: `2026-12-${String(day).padStart(2, '0')}` });
const DAY = '2026-12-20';

describe('rail (ADR-0083)', () => {
  it('starts at the departure, the first place is the next stop, later stops keep their honest state', () => {
    const r = railView(journey, plot, [], DAY, 10);
    expect(r.stops).toEqual([
      { id: RAIL_ORIGIN, kind: 'from' },
      { id: 'a', kind: 'next' },
      { id: 'b', kind: 'open' },
      { id: 'c', kind: 'opens' },
      { id: 'u', kind: 'unwritten' },
    ]);
    expect(r.at).toBe(0);
    expect(r).toMatchObject({ next: 1, nextPlaceId: 'a', visit: { n: 1, need: 3 } });
  });

  it('each visit of the chapter moves the token a share of the way; the closing visit reaches the stop and the next chapter is next', () => {
    const s1 = [stamp('a', 1)];
    expect(railView(journey, plot, s1, DAY, 10).at).toBeCloseTo(1 / 3);
    const s2 = [...s1, stamp('a', 2)];
    expect(railView(journey, plot, s2, DAY, 10).at).toBeCloseTo(2 / 3);
    const s3 = [...s2, stamp('a', 3)];
    const r = railView(journey, plot, s3, DAY, 10);
    expect(r.at).toBe(1);
    expect(r.nextPlaceId).toBe('b');
    expect(r.stops[1]).toEqual({ id: 'a', kind: 'visited' });
    expect(r.visit).toEqual({ n: 1, need: 2 });
  });

  it('the token never moves back as visits are added (append-only stamps)', () => {
    const order = ['a', 'b', 'a', 'a', 'b', 'c', 'b', 'c', 'a'];
    let prev = -1;
    const st: StampRow[] = [];
    order.forEach((id, i) => {
      st.push(stamp(id, i + 1));
      const at = railView(journey, plot, st, DAY, 100).at;
      expect(at).toBeGreaterThanOrEqual(prev);
      prev = at;
    });
  });

  it('a next chapter that opens at a level: the next lesson stays at today’s place and the token rests at the furthest stop reached', () => {
    const st = [stamp('a', 1), stamp('a', 2), stamp('a', 3), stamp('b', 4), stamp('b', 5)];
    const r = railView(journey, plot, st, DAY, 10);
    expect(r.stops.find((x) => x.id === 'c')!.kind).toBe('opens');
    expect(['a', 'b']).toContain(r.nextPlaceId);
    expect(r.at).toBe(2); // the furthest closed chapter's stop (b), never behind it
    expect(r.visit).toBeUndefined();
  });

  it('without a story: one stop before today’s place, and at it once a visit there is stamped', () => {
    expect(railView(journey, undefined, [], DAY).at).toBe(0);
    expect(nextStopOf(journey, undefined, [], DAY)).toBe('a');
    const st = [stamp('a', 20)];
    const r = railView(journey, undefined, st, DAY);
    expect(r).toMatchObject({ nextPlaceId: 'a', at: 1 });
  });

  it('the next stop is the story’s place even when today’s rule would pick a fresh place', () => {
    // a visited yesterday: today's rule picks the fresh place b, the story wants visit 2 of 3 at a
    const st = [stamp('a', 19)];
    expect(nextStopOf(journey, plot, st, DAY, 100)).toBe('a');
    expect(nextStopOf(journey, undefined, st, DAY, 100)).toBe('b');
  });

  it('is the same for the same stamps in any order (replayable)', () => {
    const st = [stamp('a', 1), stamp('b', 2), stamp('a', 3)];
    expect(railView(journey, plot, [...st].reverse(), DAY, 100)).toEqual(railView(journey, plot, st, DAY, 100));
  });
});

describe('rail window and hop (ADR-0083)', () => {
  it('a window of up to `size` stops starts one stop before the lowest position and holds every position', () => {
    expect(railSpan(7, [2.5, 3])).toEqual({ lo: 1, hi: 4 });
    expect(railSpan(7, [0])).toEqual({ lo: 0, hi: 3 });
    expect(railSpan(7, [6])).toEqual({ lo: 3, hi: 6 });
    expect(railSpan(2, [0, 1])).toEqual({ lo: 0, hi: 1 });
    expect(railSpan(1, [0])).toEqual({ lo: 0, hi: 0 });
  });

  it('a next stop behind the token stays inside the window (the window grows when it has to)', () => {
    // review repro: level 70, only stop 3 visited, story on → the token at 3, the next stop 1
    expect(railSpan(7, [3, 1])).toEqual({ lo: 0, hi: 3 });
    const w = railSpan(9, [6, 1]);
    expect(w.lo).toBeLessThanOrEqual(1);
    expect(w.hi).toBeGreaterThanOrEqual(6);
    expect(railSpan(9, [6.5, 6.5])).toEqual({ lo: 5, hi: 8 });
  });

  it('the review repro on the fixture: next stop and token both drawn', () => {
    const places = [{ id: 'a' }, { id: 'b', opensAt: 20 }, { id: 'c', opensAt: 40 }, { id: 'd', line: 0 }, { id: 'e', opensAt: 60 }];
    const j = { places, upcoming: { stops: [{ id: 'u' }], lines: [{ stops: [{ id: 'v' }] }] } };
    const p: PackJourneyPlot = { version: 1, review: 'unreviewed', title: t('j'), chapters: [written('a', 'a', 2), written('b', 'b', 3), written('c', 'c', 1), written('e', 'e', 2), coming('u', 'u')] };
    const r = railView(j, p, [stamp('c', 1)], DAY, 70);
    expect(r.next).toBeDefined();
    const w = railSpan(r.stops.length, [r.at, r.next!]);
    expect(r.next! >= w.lo && r.next! <= w.hi && w.lo <= Math.floor(r.at) && w.hi >= Math.ceil(r.at)).toBe(true);
  });

  it('the stamp moment hop never goes backwards (a level estimate that dropped shows no move)', () => {
    const before = railView(journey, plot, [stamp('a', 1), stamp('a', 2)], DAY, 10);
    expect(railHop(before, { ...before, at: before.at - 0.5 })).toEqual({ from: before.at, at: before.at });
    expect(railHop(before, { ...before, at: before.at + 1 })).toEqual({ from: before.at, at: before.at + 1 });
  });
});
