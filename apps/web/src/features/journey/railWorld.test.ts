// ADR-0107 addendum: the Journal's 3D rail — the train at its true place, every island and name inside the card, at the
// sizes of small and large phones, for every pack's own line, its last stop and a one-stop line.
import { describe, expect, it } from 'vitest';
import type { PackJourney, PackScene } from '@lw/core';
import es from '../../../../../packages/packs/es/content/journey/journey.json';
import fr from '../../../../../packages/packs/fr/content/journey/journey.json';
import ja from '../../../../../packages/packs/ja/content/journey/journey.json';
import { frameCam, keepApart, projectTo, viewProj } from '../../ui/stage/camera';
import { paletteOf } from '../../ui/stage/palette';
import { railWindowFor } from '../../ui/components/journey/railGeom';
import { centreOf, railWorld, routeAt, shownNames, type Stop3 } from './railWorld';

const SIZES = [
  [284, 132],
  [324, 140],
  [354, 146],
  [394, 160],
] as const;

function lineOf(j: PackJourney, reading: boolean): Stop3[] {
  const main = j.places.filter((p) => p.line === undefined);
  const origin: Stop3 = { id: 'origin', kind: 'from', name: j.rail.origin.city.text };
  return [origin, ...main.map((p, i): Stop3 => ({ id: p.id, kind: i === 0 ? 'next' : i === 1 ? 'open' : 'opens', name: p.city.text, scene: p.scene as PackScene, ...(reading && p.city.gloss.en !== p.city.text ? { reading: p.city.gloss.en! } : {}) }))];
}

const packs = [es, fr, ja].map((x) => x as unknown as PackJourney);
const palOf = (j: PackJourney) => paletteOf(j.scenePalettes.day, false);

describe('railWorld', () => {
  it('puts the train at the true point of the line, between the stops as far as the count says', () => {
    const stops = lineOf(packs[0]!, false);
    const span = railWindowFor(stops.length, 0.4, 0.4, 1);
    const world = railWorld(palOf(packs[0]!), stops, span, 0.4);
    expect(world.parts['train']!.offset).toEqual(routeAt(span, 0.4).p);
    const x = world.parts['train']!.offset![0];
    expect(x).toBeGreaterThan(centreOf(0)[0]);
    expect(x).toBeLessThan(centreOf(1)[0]);
    expect(routeAt(span, 1).p[0]).toBeCloseTo(centreOf(1 - span.lo)[0]);
  });

  packs.forEach((j, n) => {
    const stops = lineOf(j, n === 2);
    const last = stops.length - 1;
    const cases: [string, Stop3[], number][] = [
      ['the start', stops, 0],
      ['on the way', stops, 1.4],
      ['the last stop', stops.map((s, i) => ({ ...s, kind: i === last ? 'next' : 'visited' })), last],
      ['a one-stop line', [{ ...stops[1]!, kind: 'next' }], 0],
    ];
    for (const [what, line, at] of cases)
      it(`${['es', 'fr', 'ja'][n]}, ${what}: islands and names inside every card size, no name on another`, () => {
        const next = line.findIndex((s) => s.kind === 'next');
        const span = railWindowFor(line.length, at, at, next);
        const world = railWorld(palOf(j), line, span, at, { n: 1, need: 3 });
        for (const [w, h] of SIZES) {
          const m = viewProj(frameCam(world.cam, world.frame!, w, h), w / h, world.fit);
          for (const c of [...world.centres, world.chest, world.parts['train']!.offset!]) {
            const p = projectTo(m, c, w, h)!;
            expect(p[0]).toBeGreaterThan(0);
            expect(p[0]).toBeLessThan(w);
            expect(p[1]).toBeGreaterThan(0);
            expect(p[1]).toBeLessThan(h);
          }
          for (const chest of [false, true]) {
            const on = shownNames(world, line, at, w, h, chest).filter((e) => e.on);
            if (next >= 0) expect(on.map((e) => e.id)).toContain(line[next]!.id);
            expect(on.length).toBeGreaterThanOrEqual(Math.min(2, line.length));
            const placed = keepApart(on.map((e) => e.plate), w, h);
            expect(placed).toEqual(on.map((e) => e.plate));
            for (const p of placed) {
              expect(p.x - p.w / 2).toBeGreaterThanOrEqual(0);
              expect(p.x + p.w / 2).toBeLessThanOrEqual(w);
              expect(p.y - p.h).toBeGreaterThanOrEqual(0);
              expect(p.y).toBeLessThanOrEqual(h);
            }
          }
        }
      });
  });
});
