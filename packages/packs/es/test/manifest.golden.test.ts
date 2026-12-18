// The pack's frontier parameters mirror the curriculum manifest (ALGORITHMS §0: owned by the manifest).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { varietyOf, ttsLangsOf } from '@lw/core';
import { manifest } from '../src/manifest';

const cur = JSON.parse(readFileSync(new URL('../../../../docs/curriculum/es/manifest.json', import.meta.url), 'utf8'));

describe('es manifest frontier', () => {
  it('matches docs/curriculum/es/manifest.json', () => {
    expect(manifest.frontier).toEqual({
      targetSuccess: cur.frontier.targetSuccess,
      band: cur.frontier.band,
      widenTo: cur.frontier.widenTo,
      prereqThreshold: cur.frontier.prereqThreshold,
      thetaMax: cur.frontier.thetaMax,
      skillOffsets: cur.skillOffsets,
      skillOffsetOverrides: cur.skillOffsetOverrides,
    });
  });
});

// ADR-0078: two varieties in one course, neutral content Spain Spanish; LatAm voices fall back across regional tags
describe('es varieties (ADR-0078)', () => {
  it('declares Spain (default) and Latin America', () => {
    expect(manifest.varieties?.map((v) => v.id)).toEqual(['es-ES', 'es-419']);
    expect(varietyOf(manifest)?.id).toBe('es-ES');
    expect(varietyOf(manifest, {}, { variety: 'es-419' })?.bcp47).toBe('es-419');
  });
  it('a LatAm item tries es-419, then Mexican and other American voices, then es-ES', () => {
    expect(ttsLangsOf(manifest, varietyOf(manifest, { variety: 'es-419' }))).toEqual(['es-419', 'es-MX', 'es-US', 'es-CO', 'es-AR', 'es-ES']);
  });
});

// ADR-0078: the variety notes name declared varieties, point at curriculum grammar ids or lexeme units and explain in every support language
describe('es variety notes (ADR-0078)', () => {
  it('are well-formed', async () => {
    const { pack } = await import('../src/index');
    const notes = await pack.varietyNotes!.load();
    const grammar = new Set((JSON.parse(readFileSync(new URL('../../../../docs/curriculum/es/grammar.json', import.meta.url), 'utf8')) as { items: { id: string }[] }).items.map((x) => x.id));
    // ADR-0079: word notes too (ordenador / computadora), keyed by the curriculum lexicon id
    for (const e of (JSON.parse(readFileSync(new URL('../../../../docs/curriculum/es/lexicon_slice.json', import.meta.url), 'utf8')) as { entries: { id: string }[] }).entries) grammar.add(e.id);
    const varieties = new Set(manifest.varieties?.map((v) => v.id));
    expect(Object.keys(notes).length).toBeGreaterThan(40);
    for (const [id, list] of Object.entries(notes))
      for (const n of list) {
        expect(grammar.has(id), id).toBe(true);
        expect(varieties.has(n.variety), id).toBe(true);
        expect(n.text.length, id).toBeGreaterThan(0);
        for (const l of manifest.supportLanguages) expect(n.gloss?.[l], `${id} ${l}`).toBeTruthy();
      }
  });
});

// ADR-0088 addendum (owner 18 Dec 2026): a true beginner meets greetings, courtesy and yes/no first
describe('es first units (on-ramp)', () => {
  it('are installed seed units inside the first level band (≤ the second level d0), without duplicates', () => {
    const units = JSON.parse(readFileSync(new URL('../content/seed/units.json', import.meta.url), 'utf8')) as { id: string; difficulty: number }[];
    const byId = new Map(units.map((u) => [u.id, u]));
    const first = manifest.firstUnits ?? [];
    expect(first.length).toBeGreaterThanOrEqual(3);
    expect(new Set(first).size).toBe(first.length);
    for (const id of first) {
      expect(byId.has(id), id).toBe(true);
      expect(byId.get(id)!.difficulty, id).toBeLessThanOrEqual(manifest.levels[1]!.d0);
    }
  });
});
