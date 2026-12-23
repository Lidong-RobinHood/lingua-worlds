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

/** UI_SPEC §6: Japanese 18–20 px, line height 1.8–2.0 */
const READING = { font: 'system-ui, -apple-system, Segoe UI, Hiragino Sans, Noto Sans CJK JP, Noto Sans JP, sans-serif', lineHeight: 1.8, size: '1.2rem' };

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

  it('offers a small real-life tip card per place, web-checked (first place 2026-12-07, trip stations 2026-12-09)', () => {
    for (const p of journey.places) {
      expect(p.realLife?.tips.length, p.id).toBeGreaterThanOrEqual(1);
      expect(['2026-12-07', '2026-12-09']).toContain(p.realLife!.checked);
    }
  });
  it('is a trip of real stations along the Tōkaidō and San\'yō Shinkansen, each opening at its level (owner decisions 9 Dec 2026)', () => {
    // the map shows the city; the station is the real Shinkansen stop (新大阪 for 大阪, 小倉 for 北九州, 博多 for 福岡)
    expect(journey.places.map((p) => [p.city.text, p.station.text, p.opensAt ?? 0])).toEqual([
      ['京都', '京都駅', 0],
      ['大阪', '新大阪駅', 13],
      ['神戸', '新神戸駅', 25],
      ['姫路', '姫路駅', 35],
      ['岡山', '岡山駅', 45],
      ['広島', '広島駅', 63],
      ['北九州', '小倉駅', 72],
      ['福岡', '博多駅', 81],
    ]);
    expect(journey.upcoming).toBeUndefined();
    expect(JSON.stringify(journey.places)).not.toMatch(/https?:/);
    expect(readFileSync(new URL('../content/journey/PROVENANCE.md', import.meta.url), 'utf8')).toContain('Upcoming cities 2026-12-09');
  });
});
