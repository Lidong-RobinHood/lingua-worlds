// ADR-0083 "path that moves on": the next stop and the token's place on the rail come from the stamps and the story
// only. Every finished visit moves the token on; replaying the same stamps gives the same rail (nothing invented).
import { describe, expect, it } from 'vitest';
import { RAIL_GATE_CAP, RAIL_ORIGIN, gateCount, makeStamp, nextStopOf, railGate, railHop, railSpan, railView } from '../../src';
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

// ADR-0091 (owner 18 Dec 2026, "progress bar to the next city"): between the last closed stop and a stop that opens at
// a level, the token stands at the share of the words learned on the way (the level band up to the stop), never at the
// stop until it opens; once it opens after the learner kept visiting meanwhile, the train has arrived there.
describe('rail toward a stop that opens at a level (ADR-0091)', () => {
  const places = [{ id: 'a' }, { id: 'b', opensAt: 20 }, { id: 'c', opensAt: 40 }];
  const j = { places, upcoming: { stops: [{ id: 'u' }] } };
  const p: PackJourneyPlot = { version: 1, review: 'unreviewed', title: t('j'), chapters: [written('a', 'a', 2), written('b', 'b', 2), written('c', 'c', 1), coming('u', 'u')] };
  const closedA = () => [stamp('a', 1), stamp('a', 2)];

  it('names the gate and its level band: from the stop before it to the level it opens at', () => {
    expect(railGate(j, p, closedA(), DAY, 10)).toEqual({ placeId: 'b', from: 0, to: 20 });
    // still on chapter a: the next stop a opens at 0, no gate
    expect(railGate(j, p, [stamp('a', 1)], DAY, 10)).toBeUndefined();
    // no level (no gate at all) and no story: no gate
    expect(railGate(j, p, closedA(), DAY)).toBeUndefined();
    expect(railGate(j, undefined, closedA(), DAY, 10)).toBeUndefined();
  });

  it('the token stands at the share learned, the ticket gets the honest count; capped short of the stop', () => {
    const st = [...closedA(), stamp('a', 3)];
    const r0 = railView(j, p, st, DAY, 10, { placeId: 'b', learned: 0, total: 30 });
    expect(r0.at).toBe(1);
    expect(r0.toward).toEqual({ placeId: 'b', learned: 0, total: 30, fraction: 0 });
    const r = railView(j, p, st, DAY, 10, { placeId: 'b', learned: 12, total: 30 });
    expect(r.at).toBeCloseTo(1.4);
    expect(r.toward).toMatchObject({ placeId: 'b', learned: 12, total: 30 });
    expect(r.nextPlaceId).toBe('a');
    const full = railView(j, p, st, DAY, 10, { placeId: 'b', learned: 30, total: 30 });
    expect(full.at).toBeLessThan(2);
    expect(full.at).toBeCloseTo(1 + RAIL_GATE_CAP);
    // a count for another stop is never applied
    expect(railView(j, p, st, DAY, 10, { placeId: 'c', learned: 12, total: 30 }).at).toBe(1);
  });

  it('reaches the stop exactly when it opens (after visits made meanwhile), and stays there for its chapter', () => {
    const st = [...closedA(), stamp('a', 3)];
    const toward = { placeId: 'b', learned: 12, total: 30 };
    expect(railView(j, p, st, DAY, 19, toward).at).toBeLessThan(2);
    const open = railView(j, p, st, DAY, 20, toward);
    expect(open.at).toBe(2);
    expect(open.nextPlaceId).toBe('b');
    expect(open.toward).toBeUndefined();
    expect(railView(j, p, [...st, stamp('b', 4)], DAY, 20, toward).at).toBe(2);
    // the chapter at b closes: b is the furthest stop reached
    expect(railView(j, p, [...st, stamp('b', 4), stamp('b', 5)], DAY, 20, toward).at).toBe(2);
  });

  it('a stop open from the start keeps the visit-by-visit approach (no waiting visits)', () => {
    const toward = { placeId: 'b', learned: 0, total: 30 };
    expect(railView(j, p, closedA(), DAY, 50, toward).at).toBe(1);
    expect(railView(j, p, [...closedA(), stamp('b', 3)], DAY, 50, toward).at).toBeCloseTo(1.5);
    // the share already learned is a floor, so opening never moves the token back
    expect(railView(j, p, closedA(), DAY, 50, { ...toward, learned: 15 }).at).toBeCloseTo(1.5);
  });

  it('counts every unit of the band and names it by what the band holds; learned = any evidence', () => {
    const units = [
      { id: 'w1', kind: 'lexeme', difficulty: 2 },
      { id: 'w2', kind: 'lexeme', difficulty: 12 },
      { id: 'w3', kind: 'lexeme', difficulty: 20 },
      { id: 'g1', kind: 'grammar', difficulty: 5 },
      { id: 'g2', kind: 'grammar', difficulty: 25 },
    ];
    const learned = new Set(['w1', 'g1', 'g2']);
    expect(gateCount(units, (id) => learned.has(id), { from: 0, to: 20 })).toEqual({ learned: 2, total: 3, unit: 'mixed' });
    expect(gateCount(units, (id) => learned.has(id), { from: 10, to: 21 })).toEqual({ learned: 0, total: 2, unit: 'words' });
    expect(gateCount(units, (id) => learned.has(id), { from: 21, to: 40 })).toEqual({ learned: 1, total: 1, unit: 'patterns' });
  });
});
