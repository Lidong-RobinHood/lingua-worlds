// ADR-0100 addendum (owner 23 Dec 2026): the Trip's window shows the leg the Journal's train is on — the same position
// as core's railView `at`. The count ("12 of 30") stays about the next city that opens (`toward`).
import { describe, expect, it } from 'vitest';
import { CITY_OPEN_COUNT, RAIL_ORIGIN, plotProgress, railView } from '@lw/core';
import type { PackJourney, PackJourneyPlot, PlaceOpening, StampRow } from '@lw/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { changeSince, legOf, seenOf } from './tripLeg';

const ROOT = join(__dirname, '../../../../..');
const load = (f: string) => JSON.parse(readFileSync(join(ROOT, 'packages/packs/es/content/journey', f), 'utf8'));
const es = load('journey.json') as PackJourney;
const plot = load('plot.json') as PackJourneyPlot;
const DAY = '2026-12-23';
const stamp = (placeId: string, n = 0): StampRow => ({ id: `${placeId}-${n}`, profileId: 'p', lang: 'es', placeId, ts: n, dayKey: `2026-12-${String(10 + n).padStart(2, '0')}`, deviceId: 'd' }) as unknown as StampRow;
const opening = (progress: number, startLevel = 0): PlaceOpening => ({ startLevel, progress });
const view = (stamps: StampRow[], progress: number, story: PackJourneyPlot | undefined = plot, startLevel = 0) => railView(es, story, stamps, DAY, opening(progress, startLevel));
const leg = (v: ReturnType<typeof view>) => legOf(es, v)!;
const VAL = 'es.place.valencia-mercado';
const TAR = 'es.place.tarragona-anfiteatro';
/** the leg says the same position as the rail */
const agrees = (v: ReturnType<typeof view>) => {
  const l = leg(v);
  expect(l.index + l.t).toBeCloseTo(v.at, 6);
  expect(l.from.id).toBe(v.stops[l.index]!.id);
  if (l.to) expect(l.to.id).toBe(v.stops[l.index + 1]!.id);
};

describe('the leg is the one the Journal shows', () => {
  it('a new learner: the departure and the first city, the train at the departure; the count is about Tarragona', () => {
    const v = view([], 0);
    const l = leg(v);
    expect([l.from.id, l.from.city.text, l.from.place, l.to?.id, l.t]).toEqual([RAIL_ORIGIN, 'Madrid', false, VAL, 0]);
    expect(l.toward).toMatchObject({ placeId: TAR, learned: 0, total: CITY_OPEN_COUNT });
    agrees(v);
  });
  it('the departure is drawn as a station of its own', () => {
    const l = leg(view([], 0));
    expect(l.from.scene.parts.some((p) => p.kind === 'station')).toBe(true);
  });
  it('visits 1, 2, 3 of the first chapter', () => {
    const need = plotProgress(plot, es.places, [], DAY, opening(0))!.chapters[0]!.need;
    let last = -1;
    for (let n = 0; n <= need; n++) {
      const v = view(Array.from({ length: n }, (_, i) => stamp(VAL, i)), 0);
      agrees(v);
      expect(v.at).toBeGreaterThanOrEqual(last);
      last = v.at;
    }
  });
  it('a whole-number position: at stop k with stop k + 1 as the next island', () => {
    const v = { ...view([], 0), at: 2 };
    const l = leg(v);
    expect([l.from.id, l.to?.id, l.t]).toEqual([TAR, v.stops[3]!.id, 0]);
  });
  it('a float just under a whole number counts as that number', () => {
    const l = leg({ ...view([], 0), at: 1.9999999999 });
    expect([l.from.id, l.t]).toEqual([TAR, 0]);
  });
  it('the count ahead of the visits moves the same leg as the Journal', () => {
    for (const progress of [1, 12, 29, 30, 31, 75, 119]) agrees(view([stamp(VAL)], progress));
  });
  it('every city open: the Journal position still, no toward; at the last stop that city stands alone', () => {
    const v = view([], 0, plot, 100);
    expect(leg(v).toward).toBeUndefined();
    agrees(v);
    const end = leg({ ...v, at: v.stops.length - 1 });
    expect([end.from.id, end.to, end.t]).toEqual([v.stops.at(-1)!.id, undefined, 0]);
  });
  it('a visit on the side line never takes the picture off the main line', () => {
    const side = es.places.find((p) => p.line !== undefined)!;
    const v = view([stamp(side.id)], 12);
    const l = leg(v);
    expect([l.from.line, l.to?.line]).toEqual([undefined, undefined]);
    agrees(v);
  });
  it('a pack without a story', () => {
    for (const [s, p] of [[[], 0], [[stamp(VAL)], 12]] as const) agrees(view([...s], p, undefined));
  });
  it('a stop without a place (still being written) is never an island', () => {
    const v = view([], 0);
    const stops = [...v.stops.slice(0, 2), { id: 'es.upcoming.x', kind: 'unwritten' as const }];
    const l = leg({ ...v, stops, at: 1 });
    expect([l.from.id, l.to, l.t]).toEqual([VAL, undefined, 0]);
  });
});

describe('what changed since the last look', () => {
  const at = (x: number, progress = 0) => leg({ ...view([], progress), at: x });
  it('nothing the first time, when nothing grew, or when the position is smaller', () => {
    expect(changeSince(undefined, at(0.5))).toBeUndefined();
    expect(changeSince(seenOf(at(0.5)), at(0.5))).toBeUndefined();
    expect(changeSince(seenOf(at(0.9)), at(0.5))).toBeUndefined();
  });
  it('a value stored by the earlier version (or anything else) plays nothing', () => {
    for (const old of [{ from: VAL, to: TAR, t: 0.4 }, { from: VAL, t: 0 }, { at: 1.2 }, null, 'x', 3, {}]) expect(changeSince(old, at(2.5))).toBeUndefined();
  });
  it('the train moves on the same leg', () => {
    expect(changeSince(seenOf(at(0.2)), at(0.6))).toMatchObject({ kind: 'move', from: expect.closeTo(0.2), to: expect.closeTo(0.6) });
  });
  it('a passed stop: drive the rest of the old leg and arrive once', () => {
    const c = changeSince(seenOf(at(0.5)), at(1.3));
    expect(c).toMatchObject({ kind: 'arrive', from: { id: RAIL_ORIGIN }, to: { id: VAL }, t: 0.5, opened: false });
    expect(changeSince(seenOf(at(1.3)), at(1.3))).toBeUndefined();
  });
  it('arriving exactly on the next stop', () => {
    expect(changeSince(seenOf(at(1.5)), at(2))).toMatchObject({ kind: 'arrive', from: { id: VAL }, to: { id: TAR }, t: 0.5 });
  });
  it('a city that opened is where the train arrives', () => {
    const before = leg(view([], 25));
    const after = leg(view([], 33));
    expect(changeSince(seenOf(before), after)).toMatchObject({ kind: 'arrive', to: { id: TAR }, opened: true });
  });
  it('stored stops that no longer match the line play nothing', () => {
    expect(changeSince({ ...seenOf(at(0.5)), to: 'es.place.gone' }, at(1.3))).toBeUndefined();
  });
});
