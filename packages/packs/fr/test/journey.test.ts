// LANGUAGE_PACK_SPEC §3.17d (ADR-0056): the pack's journey data — rail, day/night colours, the one local guide and
// the places — loads on demand, has the declared shape, is worded in every support language, points at real session
// themes and is visibly unreviewed. All art is drawn by code from these numbers (no image files).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JOURNEY_SCENE_COLOURS, JOURNEY_UI_COLOURS } from '@lw/core';
import { checkPackJourney, packJourneySchema } from '@lw/core/journey-schema';
import { manifest, pack } from '../src/index';

const journey = await pack.journey!.load();
const { themes } = await pack.themes!.load();

/** UI_SPEC §6: French 17–19 px serif, line height 1.55–1.65 */
const READING = { font: 'Iowan Old Style, Palatino Linotype, Palatino, Georgia, Hiragino Mincho ProN, serif', lineHeight: 1.6, size: '1.15rem' };

describe(`${manifest.id} journey (ADR-0056)`, () => {
  it('has the declared shape', () => {
    const r = packJourneySchema.safeParse(journey);
    expect(r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)).toEqual([]);
  });

  it('names the high-speed line the TGV Paris – Lyon runs on (fact check 2026-12-07: not the classic line)', () => {
    expect(journey.rail.line.text).toBe('LGV Sud-Est');
    expect(journey.rail.line.gloss.en).toBe('LGV Sud-Est (Paris – Lyon high-speed line)');
  });

  it('is complete for this pack: ids, glosses in every support language, real themes, scenes that stand on their ground', () => {
    expect(checkPackJourney(journey, { lang: manifest.lang, supportLanguages: manifest.supportLanguages, themeIds: new Set(themes.map((t) => t.id)) })).toEqual([]);
  });

  it('has one guide, at least one place and a greeting for every place', () => {
    expect(journey.places.length).toBeGreaterThanOrEqual(1);
    for (const p of journey.places) expect(journey.guide.greetings.some((g) => g.placeId === p.id), p.id).toBe(true);
    expect(journey.guide.greetings.some((g) => !g.placeId)).toBe(true);
  });

  it('keeps the reading type of UI_SPEC §6 (moved here from the removed world theme, ADR-0048 status note)', () => {
    expect(journey.reading).toEqual(READING);
  });

  it('gives every colour role in the day and the night palette as a plain hex colour', () => {
    for (const mode of ['day', 'night'] as const) {
      for (const k of JOURNEY_UI_COLOURS) expect(journey.palettes[mode][k], `${mode} ${k}`).toMatch(/^#[0-9a-f]{6}$/);
      for (const k of JOURNEY_SCENE_COLOURS) expect(journey.scenePalettes[mode][k], `scene ${mode} ${k}`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('is marked honestly: AI-drafted (native check still due); real-world facts checked on the web 2026-12-07', () => {
    for (const p of journey.places) {
      expect(p.review).toBe('unreviewed');
      expect(p.factCheck).toBe('checked');
    }
    expect(readFileSync(new URL('../content/journey/PROVENANCE.md', import.meta.url), 'utf8')).toContain('Fact check 2026-12-07 (web)');
  });

  it('offers a small real-life tip card per place, web-checked on 2026-12-07', () => {
    for (const p of journey.places) {
      expect(p.realLife?.tips.length, p.id).toBeGreaterThanOrEqual(1);
      expect(p.realLife!.checked).toBe('2026-12-07');
    }
  });
  it('announces the cities further along the line as "not written yet" (owner decision 9 Dec 2026, ADR-0056 P11)', () => {
    const up = journey.upcoming!;
    expect(up.stops.map((x) => [x.city.text, x.station?.text])).toEqual([
      ['Avignon', 'Avignon TGV'],
      ['Marseille', 'Marseille-Saint-Charles'],
      ['Nice', 'Nice-Ville'],
    ]);
    expect(up.lines).toBeUndefined();
    // Marseille → Nice is a classic line: labelled honestly, never as a high-speed line
    const nice = up.stops[2]!.line!;
    expect(nice.text).toContain('pas de LGV');
    expect(nice.gloss.en).toContain('not high-speed');
    expect(JSON.stringify(up)).not.toMatch(/https?:/);
    expect(readFileSync(new URL('../content/journey/PROVENANCE.md', import.meta.url), 'utf8')).toContain('Upcoming cities 2026-12-09');
  });
});
