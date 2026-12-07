// LANGUAGE_PACK_SPEC §3.17c (ADR-0053 Proposed): memory hooks, session themes and media-corner tips load; every hook
// belongs to a seed unit and is worded in every support language; themes point at real floor items; a themed plan
// keeps the whole immersion floor (ALGORITHMS §9, §9.7). Copyright boundary: works are named, never quoted or linked.
import { describe, expect, it } from 'vitest';
import { MEMORY_HOOKS_SHOWN, buildScreenPlan, hooksFor, seededRng, themeOfDay } from '@lw/core';
import type { FloorContent } from '@lw/core';
import units from '../content/seed/units.json';
import scenes from '../content/floor/scenes.json';
import natural from '../content/floor/natural.json';
import culture from '../content/floor/culture.json';
import { manifest, pack } from '../src/index';

const hooks = await pack.hooks!.load();
const { themes, media } = await pack.themes!.load();
const floor = { scenes, natural, culture } as unknown as FloorContent;
const unitIds = new Set((units as { id: string }[]).map((u) => u.id));
const support = manifest.supportLanguages;
const LINK = /https?:|www\./i;

describe(`${manifest.id} memory hooks`, () => {
  it('gives every hook a seed unit, a unique id and at most two hooks per unit, visibly unreviewed', () => {
    expect(hooks.length).toBeGreaterThanOrEqual(40);
    expect(new Set(hooks.map((h) => h.id)).size).toBe(hooks.length);
    const perUnit = new Map<string, number>();
    for (const h of hooks) {
      expect(unitIds.has(h.unitId), h.id).toBe(true);
      expect(h.review).toBe('unreviewed');
      perUnit.set(h.unitId, (perUnit.get(h.unitId) ?? 0) + 1);
    }
    expect(Math.max(...perUnit.values())).toBeLessThanOrEqual(MEMORY_HOOKS_SHOWN);
  });

  it('words every hook in every support language, short and without links', () => {
    for (const h of hooks)
      for (const l of support) {
        expect(h.text[l], `${h.id} ${l}`).toBeTruthy();
        expect([...h.text[l]!].length, h.id).toBeLessThanOrEqual(300);
        expect(h.text[l]).not.toMatch(LINK);
      }
  });

  it('covers all five kinds, names the work on media hooks and marks general-knowledge facts as not re-checked', () => {
    const kinds = new Set<string>(hooks.map((h) => h.kind));
    for (const k of ['mnemonic', 'media', 'culture', 'contrast', 'scene']) expect(kinds.has(k), k).toBe(true);
    for (const h of hooks.filter((x) => x.kind === 'media' || x.kind === 'culture')) expect(h.factCheck, h.id).toBe('not-rechecked');
    for (const h of hooks.filter((x) => x.kind === 'media')) expect(h.work?.title, h.id).toBeTruthy();
    expect(hooks.filter((h) => h.pd)).toEqual([]); // no quotations shipped
  });

  it("resolves a unit's hooks in the learner's support language", () => {
    const shown = hooksFor(hooks, hooks[0]!.unitId, [support[1]!, support[0]!]);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown[0]!.lang).toBe(support[1]);
    expect(shown[0]!.unreviewed).toBe(true);
  });
});

describe(`${manifest.id} session themes and media corner`, () => {
  it('points every theme at a floor scene and culture touch, with thread and output prompt in every support language', () => {
    expect(themes.length).toBeGreaterThanOrEqual(7);
    expect(new Set(themes.map((t) => t.id)).size).toBe(themes.length);
    const mediaIds = new Set(media.map((m) => m.id));
    for (const t of themes) {
      expect(floor.scenes.some((s) => s.id === t.sceneId), t.id).toBe(true);
      expect(floor.culture.some((c) => c.id === t.cultureId), t.id).toBe(true);
      if (t.mediaId) expect(mediaIds.has(t.mediaId), t.id).toBe(true);
      expect(t.title.text).toBeTruthy();
      expect(t.review).toBe('unreviewed');
      for (const l of support) {
        expect(t.title.gloss[l], `${t.id} ${l}`).toBeTruthy();
        expect(t.thread[l], `${t.id} ${l}`).toBeTruthy();
        expect(t.output[l], `${t.id} ${l}`).toBeTruthy();
      }
    }
  });

  it('gives every media tip a level, a note in every support language and no link', () => {
    for (const m of media) {
      expect(m.level && m.title && m.medium, m.id).toBeTruthy();
      expect(m.factCheck).toBe('not-rechecked');
      for (const l of support) {
        expect(m.note[l], `${m.id} ${l}`).toBeTruthy();
        expect(m.note[l]).not.toMatch(LINK);
      }
    }
  });

  it('keeps the whole immersion floor on themed plans and uses the theme where the opener rules allow', () => {
    let themedCulture = 0;
    let themedScene = 0;
    for (let day = 1; day <= themes.length; day++)
      for (const minutes of [2, 5, 15])
        for (const firstOfDay of [true, false])
          for (const soundOff of [true, false]) {
            const theme = themeOfDay(themes, `2026-12-${String(day).padStart(2, '0')}`)!;
            const p = buildScreenPlan({ minutes, reviews: [], newSteps: [], floor, soundOff, firstOfDay, readingPosition: 0, rng: seededRng(day * 7 + minutes), theme });
            for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(p.floor.slots[s]).toBeDefined();
            expect(p.floor.output).toBe('verified');
            expect(p.items[0]!.kind).toBe('opener');
            if (!firstOfDay && p.floor.voiceFirst === 'audio') expect(p.items[0]!.seconds).toBeLessThanOrEqual(5);
            expect(p.theme?.id).toBe(theme.id);
            if (p.theme?.culture) themedCulture++;
            if (p.theme?.scene) themedScene++;
          }
    expect(themedCulture).toBeGreaterThan(0);
    expect(themedScene).toBeGreaterThan(0);
  });
});
