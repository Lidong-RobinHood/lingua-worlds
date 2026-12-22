// ADR-0100: the Trip window's leg and the train's position follow ADR-0094's count exactly.
import { describe, expect, it } from 'vitest';
import { CITY_OPEN_COUNT, railView } from '@lw/core';
import type { PackJourney, PlaceOpening } from '@lw/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { changeSince, legOf, seenOf, trainT } from './tripLeg';

const ROOT = join(__dirname, '../../../../..');
const es = JSON.parse(readFileSync(join(ROOT, 'packages/packs/es/content/journey/journey.json'), 'utf8')) as PackJourney;
const view = (opening: PlaceOpening) => railView(es, undefined, [], '2026-12-22', opening);

describe('the leg', () => {
  it('a new learner: Valencia to Tarragona, the train at the start', () => {
    const l = legOf(es.places, view({ startLevel: 0, progress: 0 }))!;
    expect([l.from.city.text, l.to?.city.text, l.learned, l.total, l.t]).toEqual(['Valencia', 'Tarragona', 0, CITY_OPEN_COUNT, 0]);
  });
  it('12 of 30: the train stands at 12/30 of the bridge, as the ticket counts', () => {
    const l = legOf(es.places, view({ startLevel: 0, progress: 12 }))!;
    expect(l.learned).toBe(12);
    expect(l.t).toBeCloseTo(0.4, 6);
  });
  it('30 opens Tarragona: the leg moves on to Barcelona at 0', () => {
    const l = legOf(es.places, view({ startLevel: 0, progress: 30 }))!;
    expect([l.from.city.text, l.to?.city.text, l.learned]).toEqual(['Tarragona', 'Barcelona', 0]);
  });
  it('the side line never takes part in the main bridge', () => {
    for (const progress of [0, 29, 31, 59, 61, 89, 91, 119, 121, 149]) {
      const l = legOf(es.places, view({ startLevel: 0, progress }))!;
      expect(l.from.line).toBeUndefined();
      expect(l.to?.line).toBeUndefined();
    }
  });
  it('every city open: today\'s place alone, no bridge', () => {
    const l = legOf(es.places, view({ startLevel: 100, progress: 0 }))!;
    expect(l.to).toBeUndefined();
    expect(l.t).toBe(0);
  });
  it('without a gate every place is open (a pack with no opening)', () => {
    const l = legOf(es.places, railView(es, undefined, [], '2026-12-22'))!;
    expect(l.to).toBeUndefined();
  });
  it('the position is clamped', () => {
    expect(trainT(45, 30)).toBe(1);
    expect(trainT(-3, 30)).toBe(0);
    expect(trainT(3, 0)).toBe(0);
  });
});

describe('what changed since the last look', () => {
  const at = (progress: number) => legOf(es.places, view({ startLevel: 0, progress }))!;
  it('nothing the first time or when nothing grew', () => {
    expect(changeSince(undefined, at(5))).toBeUndefined();
    expect(changeSince(seenOf(at(5)), at(5))).toBeUndefined();
    expect(changeSince(seenOf(at(9)), at(5))).toBeUndefined();
  });
  it('the train moves the distance gained on the same bridge', () => {
    const c = changeSince(seenOf(at(5)), at(14));
    expect(c).toEqual({ kind: 'move', from: 5 / 30, to: 14 / 30 });
  });
  it('a city that opened plays one arrival from where the train stood', () => {
    expect(changeSince(seenOf(at(25)), at(33))).toEqual({ kind: 'arrive', city: 'es.place.tarragona-anfiteatro', from: 25 / 30 });
  });
});
