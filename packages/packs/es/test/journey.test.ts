// LANGUAGE_PACK_SPEC §3.17d (ADR-0056): the pack's journey data — rail, day/night colours, the one local guide and
// the places — loads on demand, has the declared shape, is worded in every support language, points at real session
// themes and is visibly unreviewed. All art is drawn by code from these numbers (no image files).
import { readFileSync, readdirSync } from 'node:fs';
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

  it('every place has its painted poster, every poster belongs to a place, each at most 160 KB (ADR-0106)', () => {
    const dir = new URL('../picture/', import.meta.url);
    const files = readdirSync(dir).filter((f) => f.endsWith('.webp')).sort();
    expect([journey.guide.picture, ...journey.places.map((p) => p.picture)].sort()).toEqual(files);
    for (const f of files) expect(readFileSync(new URL(f, dir)).length, f).toBeLessThanOrEqual(160_000);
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
      // the first place was checked on 7 Dec 2026, the trip stations on 9 Dec 2026 (stations brief)
      expect(['2026-12-07', '2026-12-09'], p.id).toContain(p.realLife!.checked);
    }
    // the field is optional: a pack (or place) without it is still valid
    const without = structuredClone(journey);
    for (const p of without.places) delete p.realLife;
    expect(without.places.length).toBe(journey.places.length);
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

  it('makes every stop of both lines a real place, in trip order, opening by level (owner decisions 9 Dec 2026, ADR-0062 §5)', () => {
    const main = journey.places.filter((p) => p.line === undefined);
    const maya = journey.places.filter((p) => p.line === 0);
    expect(main.length + maya.length).toBe(journey.places.length);
    expect(main.map((p) => [p.city.text, p.station.text, p.opensAt])).toEqual([
      ['Valencia', 'Valencia Joaquín Sorolla', 0],
      ['Tarragona', 'Camp de Tarragona', 13],
      ['Barcelona', 'Barcelona Sants', 25],
      ['Zaragoza', 'Zaragoza Delicias', 45],
      ['Córdoba', 'Córdoba Central', 63],
      ['Sevilla', 'Sevilla Santa Justa', 81],
    ]);
    // a separate line in Mexico (Tren Maya), never joined to the Spanish one; stations in real line order
    expect(journey.upcoming?.lines).toHaveLength(1);
    expect(journey.upcoming!.lines![0]!.line.text).toBe('Tren Maya');
    expect(maya.map((p) => [p.city.text, p.station.text, p.opensAt])).toEqual([
      ['Cancún', 'Cancún Aeropuerto', 25],
      ['Valladolid (Yucatán)', 'Valladolid', 45],
      ['Chichén Itzá', 'Chichén Itzá', 54],
      ['Izamal', 'Izamal', 63],
      ['Mérida (Yucatán)', 'Teya Mérida', 72],
    ]);
    // every city is written: nothing is left "coming"
    expect(journey.upcoming!.stops).toEqual([]);
    expect(journey.upcoming!.lines![0]!.origin).toBeUndefined();
    expect(journey.upcoming!.lines![0]!.stops).toEqual([]);
    // each line's cities open in order of level, the first place at once
    for (const line of [main, maya]) {
      const at = line.map((p) => p.opensAt ?? 0);
      expect([...at].sort((x, y) => x - y)).toEqual(at);
    }
    expect(journey.places[0]!.opensAt ?? 0).toBe(0);
    // honest rail geography: Zaragoza -> Córdoba normally changes in Madrid; Mexican stations lie outside the towns
    const all = JSON.stringify(journey);
    expect(all).not.toMatch(/sin pasar por Madrid|without passing/i);
    expect(main.find((p) => p.city.text === 'Córdoba')!.realLife!.tips.some((t) => t.text.includes('Madrid'))).toBe(true);
    for (const city of ['Cancún', 'Mérida (Yucatán)']) expect(JSON.stringify(maya.find((p) => p.city.text === city)!.realLife)).toMatch(/afueras|lejos de la playa/);
    expect(JSON.stringify(maya)).not.toMatch(/centro histórico|old town|Altstadt/i);
    // sources are kept in the provenance file, never in the app data
    expect(all).not.toMatch(/https?:/);
    const prov = readFileSync(new URL('../content/journey/PROVENANCE.md', import.meta.url), 'utf8');
    expect(prov).toContain('Upcoming cities 2026-12-09');
    expect(prov).toContain('Trip stations 2026-12-09');
    expect(prov).toContain('trenmaya.gob.mx');
  });

  it('checks upcoming cities like every other text: ids, glosses, no links, no clash with a real place', () => {
    const ctx = { lang: manifest.lang, supportLanguages: manifest.supportLanguages, themeIds: new Set(themes.map((t) => t.id)) };
    const without = structuredClone(journey);
    delete without.upcoming;
    without.places = without.places.filter((p) => p.line === undefined);
    without.guide.greetings = without.guide.greetings.filter((g) => !g.placeId || without.places.some((p) => p.id === g.placeId));
    expect(packJourneySchema.safeParse(without).success).toBe(true);
    expect(checkPackJourney(without, ctx)).toEqual([]);
    const bad = structuredClone(journey);
    bad.upcoming!.stops = [{ id: journey.places[0]!.id, city: { text: 'Ver www.example.com', gloss: { en: 'x' } } }];
    bad.upcoming!.lines![0]!.stops = [{ id: 'fr.upcoming.x', city: { text: 'X', gloss: { en: 'X', de: 'X', zh: 'X' } } }];
    const problems = checkPackJourney(bad, ctx).join('\n');
    expect(problems).toContain('links are not allowed');
    expect(problems).toContain('no gloss for de');
    expect(problems).toContain(`must start with ${manifest.lang}.upcoming.`);
    expect(problems).toContain('duplicate id');
    // owner decision 9 Dec 2026 (every city a real place): the list may run empty once every city is a place
    expect(packJourneySchema.safeParse({ ...journey, upcoming: { stops: [] } }).success).toBe(true);
    // a place on a separate line needs that line, and the trip starts on the main line
    const lost = structuredClone(journey);
    lost.places.at(-1)!.line = 5;
    expect(checkPackJourney(lost, ctx).join('\n')).toContain('no upcoming line 5');
    const offLine = structuredClone(journey);
    offLine.places[0]!.line = 0;
    expect(checkPackJourney(offLine, ctx).join('\n')).toContain('the first place is on the main line');
  });
});

// ADR-0078: the Mexican places speak Latin American Spanish; every place variety is one the manifest declares
describe('es place varieties (ADR-0078)', () => {
  it('tags the Yucatán places es-419 and leaves Spain on the default', () => {
    const ids = new Set(manifest.varieties?.map((v) => v.id));
    for (const p of journey.places) if (p.variety) expect(ids.has(p.variety), p.id).toBe(true);
    expect(journey.places.filter((p) => p.variety === manifest.varieties?.[1]?.id).length).toBeGreaterThanOrEqual(5);
  });
});
