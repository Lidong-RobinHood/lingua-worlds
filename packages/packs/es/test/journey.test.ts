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

/** UI_SPEC §6: Spanish 17–19 px, line height 1.55–1.65 */
const READING = { font: 'system-ui, -apple-system, Segoe UI, Hiragino Sans, Noto Sans, sans-serif', lineHeight: 1.6, size: '1.15rem' };

describe(`${manifest.id} journey (ADR-0056)`, () => {
  it('has the declared shape', () => {
    const r = packJourneySchema.safeParse(journey);
    expect(r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)).toEqual([]);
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

  it('offers a small real-life tip card per place (optional field): short TL tips, glossed, no links, a checked date', () => {
    const ctx = { lang: manifest.lang, supportLanguages: manifest.supportLanguages, themeIds: new Set(themes.map((t) => t.id)) };
    for (const p of journey.places) {
      expect(p.realLife, p.id).toBeDefined();
      expect(p.realLife!.tips.length).toBeGreaterThanOrEqual(1);
      expect(p.realLife!.checked).toBe('2026-12-07');
    }
    // the field is optional: a pack (or place) without it is still valid
    const without = structuredClone(journey);
    for (const p of without.places) delete p.realLife;
    expect(packJourneySchema.safeParse(without).success).toBe(true);
    expect(checkPackJourney(without, ctx)).toEqual([]);
    // and checked like every other text: a link, a missing gloss or a bad date is refused
    const bad = structuredClone(journey);
    const place = bad.places[0]!;
    place.realLife = { tips: [{ text: 'Mira www.example.com', gloss: { en: 'x' } }], checked: '2026-13-40' };
    const problems = checkPackJourney(bad, ctx).join('\n');
    expect(problems).toContain('links are not allowed');
    expect(problems).toContain('no gloss for de');
    expect(problems).toContain('not a calendar date');
    expect(packJourneySchema.safeParse({ ...journey, places: [{ ...journey.places[0]!, realLife: { tips: [], checked: '2026-12-07' } }] }).success).toBe(false);
  });

  it('announces the cities further along the line as "not written yet" (owner decision 9 Dec 2026, ADR-0056 P11)', () => {
    const up = journey.upcoming!;
    expect(up.stops.map((x) => x.city.text)).toEqual(['Barcelona', 'Zaragoza', 'Sevilla']);
    expect(up.stops.map((x) => x.line?.text)).toEqual(['Euromed', 'AVE', 'AVE directo, sin transbordo']);
    // a separate line in Mexico, never joined to the Spanish one; both stations lie outside the city centre
    expect(up.lines).toHaveLength(1);
    const mx = up.lines![0]!;
    expect(mx.line.text).toBe('Tren Maya');
    expect([mx.origin!, ...mx.stops].map((x) => [x.city.text, x.station?.text])).toEqual([
      ['Cancún', 'Cancún Aeropuerto'],
      ['Mérida (Yucatán)', 'Mérida-Teya'],
    ]);
    const all = JSON.stringify(up);
    expect(all).not.toMatch(/sin pasar por Madrid|without passing|centro histórico|old town|Altstadt/i);
    // sources are kept in the provenance file, never in the app data
    expect(all).not.toMatch(/https?:/);
    const prov = readFileSync(new URL('../content/journey/PROVENANCE.md', import.meta.url), 'utf8');
    expect(prov).toContain('Upcoming cities 2026-12-09');
    expect(prov).toContain('trenmaya.gob.mx');
  });

  it('checks upcoming cities like every other text: ids, glosses, no links, no clash with a real place', () => {
    const ctx = { lang: manifest.lang, supportLanguages: manifest.supportLanguages, themeIds: new Set(themes.map((t) => t.id)) };
    const without = structuredClone(journey);
    delete without.upcoming;
    expect(packJourneySchema.safeParse(without).success).toBe(true);
    expect(checkPackJourney(without, ctx)).toEqual([]);
    const bad = structuredClone(journey);
    bad.upcoming!.stops[0]!.city = { text: 'Ver www.example.com', gloss: { en: 'x' } };
    bad.upcoming!.stops[1]!.id = journey.places[0]!.id;
    bad.upcoming!.lines![0]!.stops[0]!.id = 'fr.upcoming.x';
    const problems = checkPackJourney(bad, ctx).join('\n');
    expect(problems).toContain('links are not allowed');
    expect(problems).toContain('no gloss for de');
    expect(problems).toContain(`must start with ${manifest.lang}.upcoming.`);
    expect(problems).toContain('duplicate id');
    // owner decision 9 Dec 2026 (every city a real place): the list may run empty once every city is a place
    expect(packJourneySchema.safeParse({ ...journey, upcoming: { stops: [] } }).success).toBe(true);
  });
});
