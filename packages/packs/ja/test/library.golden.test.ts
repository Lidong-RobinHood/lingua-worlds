// UI_SPEC §3.17a Library (ADR-0049 Proposed): the pack's trimmed reference loads, its level labels are the pack's own,
// every level has grammar, and every course unit is in it (so the Library can show its status).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { libraryLevelOf } from '@lw/core';
import type { ContentUnitRow } from '@lw/core';
import { pack } from '../src';

const units = JSON.parse(readFileSync(new URL('../content/seed/units.json', import.meta.url), 'utf8')) as ContentUnitRow[];

describe('ja library', async () => {
  const lib = await pack.library!.load();
  it('levels are pack level labels, in order', () => {
    const labels = pack.manifest.levels.map((x) => x.label);
    expect(lib.levels.length).toBeGreaterThan(0);
    for (const l of lib.levels) expect(labels).toContain(l.label);
    expect(lib.levels.map((l) => l.upTo)).toEqual([...lib.levels.map((l) => l.upTo)].sort((a, b) => a - b));
  });
  it('every level has grammar points with a form and a gloss in the notes language', () => {
    for (const l of lib.levels) expect(lib.grammar.filter((g) => libraryLevelOf(g.d, lib.levels) === l.label).length).toBeGreaterThan(0);
    for (const g of lib.grammar) {
      expect(g.form.length).toBeGreaterThan(0);
      expect(g.gloss[lib.notesLang]?.length ?? 0).toBeGreaterThan(0);
      for (const p of g.prereqs) expect(lib.grammar.some((x) => x.id === p)).toBe(true);
    }
  });
  it('has words with lemma and gloss, each in a known band, and cluster names for every grammar cluster', () => {
    expect(lib.words.length).toBeGreaterThan(0);
    const bands = new Set(lib.bands.map((b) => b.id));
    for (const w of lib.words) {
      expect(w.lemma.length).toBeGreaterThan(0);
      expect(Object.keys(w.gloss).length).toBeGreaterThan(0);
      expect(bands.has(w.band)).toBe(true);
    }
    const clusters = new Set(lib.clusters.map((c) => c.id));
    for (const g of lib.grammar) expect(clusters.has(g.clusterId)).toBe(true);
  });
  it('every course unit is in the library', () => {
    const ids = new Set([...lib.grammar, ...lib.words].map((x) => x.id));
    expect(units.filter((u) => !ids.has(u.id)).map((u) => u.id)).toEqual([]);
  });
  it('learner-facing notes carry no internal tags ("[all]", "[EN/DE]") or research-file references', () => {
    const internal = /\[(?:all|[A-Z]{2}(?:\/[A-Z]{2})*)\]|\bW\d+\b|<->/;
    for (const g of lib.grammar) for (const s of [g.error, g.contrast, g.confusedWith]) if (s) expect(s).not.toMatch(internal);
  });
});
