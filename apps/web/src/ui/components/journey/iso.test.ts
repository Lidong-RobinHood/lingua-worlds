// ADR-0056 isometric kit: projection, paint order and the twelve parts. The kit turns pack numbers into SVG markup;
// these tests keep it honest without snapshots — finite coordinates, every part kind drawn, every pack's scenes
// render, and together they use the whole kit.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SCENE_PART_KINDS } from '@lw/core';
import type { PackJourney, PackScene, ScenePart } from '@lw/core';
import { TILE_H, TILE_W, behind, drawFar, drawParts, drawScene, footprint, paintOrder, project } from './iso';
import { glossOf, journeyVars, kebab } from './vars';

const READING_VARS = ['--font-text', '--lh-text', '--fs-reading'];
const PACKS = join(__dirname, '../../../../../../packages/packs');
const file = (id: string) => join(PACKS, id, 'content/journey/journey.json');
/** every pack that declares journey data (found on disk: nothing here names a language) */
const journeys = readdirSync(PACKS)
  .filter((id) => existsSync(file(id)))
  .map((id) => JSON.parse(readFileSync(file(id), 'utf8')) as PackJourney);

const SAMPLE: Record<ScenePart['kind'], ScenePart> = {
  house: { kind: 'house', x: 1, y: 1, w: 2, d: 2, h: 30, roof: 'gable', rows: 2, cols: 2, door: true },
  shop: { kind: 'shop', x: 1, y: 1, w: 2, d: 2, h: 26, roof: 'flat', front: 'awning' },
  station: { kind: 'station', x: 0, y: 0, w: 3, d: 2, h: 28, clock: true },
  stall: { kind: 'stall', x: 2, y: 2, goods: true },
  tree: { kind: 'tree', x: 1, y: 3 },
  lantern: { kind: 'lantern', x: 3, y: 1, style: 'paper' },
  bridge: { kind: 'bridge', x: 1, y: 2, len: 2, axis: 'x' },
  train: { kind: 'train', x: 0, y: 3, cars: 2, axis: 'x' },
  gate: { kind: 'gate', x: 2, y: 0, span: 2 },
  table: { kind: 'table', x: 2, y: 3 },
  sign: { kind: 'sign', x: 3, y: 3 },
  person: { kind: 'person', x: 2, y: 2, role: 'guide' },
};
const notFinite = (svg: string) => [...svg.matchAll(/NaN|Infinity|undefined|null/g)].map((m) => m[0]);

describe('projection', () => {
  it('puts the origin at 0,0, moves x right-down and y left-down, and lifts z straight up', () => {
    expect(project(0, 0)).toEqual([0, 0]);
    expect(project(1, 0)).toEqual([TILE_W / 2, TILE_H / 2]);
    expect(project(0, 1)).toEqual([-TILE_W / 2, TILE_H / 2]);
    expect(project(2, 2, 10)).toEqual([0, 2 * TILE_H - 10]);
  });
});

describe('paint order', () => {
  it('paints what stands behind first, whatever the order in the data', () => {
    const back: ScenePart = { kind: 'house', x: 0, y: 0, w: 2, d: 2, h: 30, roof: 'flat' };
    const front: ScenePart = { kind: 'tree', x: 3, y: 3 };
    expect(behind(footprint(back), footprint(front))).toBe(true);
    expect(behind(footprint(front), footprint(back))).toBe(false);
    for (const order of [
      [back, front],
      [front, back],
    ])
      expect(paintOrder(order, footprint)).toEqual([back, front]);
  });
  it('keeps every part exactly once', () => {
    for (const j of journeys)
      for (const p of j.places) {
        const sorted = paintOrder(p.scene.parts, footprint);
        expect(sorted).toHaveLength(p.scene.parts.length);
        expect(new Set(sorted).size).toBe(p.scene.parts.length);
      }
  });
});

describe('the kit', () => {
  it('has a sample for each of the twelve part kinds', () => {
    expect(Object.keys(SAMPLE).sort()).toEqual([...SCENE_PART_KINDS].sort());
    expect(SCENE_PART_KINDS).toHaveLength(12);
  });
  for (const kind of SCENE_PART_KINDS) {
    it(`draws a ${kind} with finite numbers and a real box`, () => {
      const d = drawParts([SAMPLE[kind]]);
      expect(d.body.length).toBeGreaterThan(20);
      expect(notFinite(d.body)).toEqual([]);
      expect(d.box.every(Number.isFinite)).toBe(true);
      expect(d.box[2]).toBeGreaterThan(0);
      expect(d.box[3]).toBeGreaterThan(0);
      expect(d.body).not.toMatch(/<script|href=|url\(|style=/i);
    });
  }
  it('draws the variants (roofs, fronts, tones, axes)', () => {
    const variants: ScenePart[] = [
      { kind: 'house', x: 0, y: 0, w: 2, d: 3, h: 40, roof: 'mansard', rh: 12, wall: 'wall2' },
      { kind: 'house', x: 0, y: 0, w: 1, d: 1, h: 20, roof: 'flat', top: 6 },
      { kind: 'shop', x: 0, y: 0, w: 2, d: 2, h: 24, roof: 'gable', front: 'curtain' },
      { kind: 'shop', x: 0, y: 0, w: 2, d: 2, h: 24, roof: 'mansard', front: 'boards', wall: 'wood' },
      { kind: 'tree', x: 0, y: 0, tone: 'leaf2', shape: 'tall' },
      { kind: 'lantern', x: 0, y: 0, style: 'lamp' },
      { kind: 'bridge', x: 0, y: 0, len: 3, axis: 'y' },
      { kind: 'train', x: 0, y: 0, cars: 3, axis: 'y' },
      { kind: 'person', x: 0, y: 0, role: 'other', scale: 0.8 },
    ];
    for (const v of variants) expect(notFinite(drawParts([v]).body), JSON.stringify(v)).toEqual([]);
  });
});

describe('pack scenes', () => {
  it('render for every pack, with and without people, and together use the whole kit', () => {
    expect(journeys.length).toBeGreaterThanOrEqual(3);
    const used = new Set<string>();
    for (const j of journeys)
      for (const p of j.places) {
        const scene: PackScene = p.scene;
        scene.parts.forEach((x) => used.add(x.kind));
        const withPeople = drawScene(scene, { people: true });
        const without = drawScene(scene, { people: false });
        expect(notFinite(withPeople.body), p.id).toEqual([]);
        expect(withPeople.body).toContain('person guide');
        expect(without.body).not.toContain('person');
        expect(withPeople.box[2]).toBeGreaterThan(TILE_W * 4);
        const far = drawFar(scene.far);
        expect(far).toContain('far');
        expect(notFinite(far), `${p.id} far`).toEqual([]);
      }
    expect([...used].sort()).toEqual([...SCENE_PART_KINDS].sort());
  });
});

describe('journey vars', () => {
  it('writes camelCase roles as kebab-case custom properties', () => {
    expect(kebab('textMuted')).toBe('text-muted');
    expect(kebab('surface2')).toBe('surface-2');
    expect(kebab('trainBody')).toBe('train-body');
  });
  it('gives day and night values for the UI and scene colours of every pack, each a plain hex colour', () => {
    for (const j of journeys) {
      const v = journeyVars(j);
      expect(v['--jd-bg']).toBe(j.palettes.day.bg);
      expect(v['--jn-on-bar-muted']).toBe(j.palettes.night.onBarMuted);
      expect(v['--sd-sky-top']).toBe(j.scenePalettes.day.skyTop);
      expect(v['--sn-train-stripe']).toBe(j.scenePalettes.night.trainStripe);
      const colours = Object.entries(v).filter(([k]) => !READING_VARS.includes(k));
      expect(colours).toHaveLength(2 * (23 + 27));
      for (const [k, val] of colours) expect(val, k).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
  it('carries the pack reading type (UI_SPEC §6) as --font-text, --lh-text and --fs-reading, and nothing without it', () => {
    for (const j of journeys) {
      const v = journeyVars(j);
      expect(j.reading, 'every shipped pack keeps its reading type').toBeDefined();
      expect(v['--font-text']).toBe(j.reading!.font);
      expect(v['--lh-text']).toBe(String(j.reading!.lineHeight));
      expect(v['--fs-reading']).toBe(j.reading!.size);
      const { reading: _r, ...without } = j;
      for (const k of READING_VARS) expect(journeyVars(without)[k]).toBeUndefined();
    }
  });
  it('picks the gloss the reader can use', () => {
    const t = { text: 'x', gloss: { a: 'A', b: 'B' } };
    expect(glossOf(t, ['b', 'a'])).toBe('B');
    expect(glossOf(t, ['q'])).toBe('A');
    expect(glossOf({ text: 'x', gloss: {} }, ['q'])).toBe('x');
  });
});
