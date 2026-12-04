// ADR-0052 (Proposed) / LANGUAGE_PACK_SPEC §3.2 (es) — the ES proof of the word-details capability (TEST_PLAN §8):
// gender, plural, verb tense and person, and the enclitic split, from golden fixtures and over the pack's glossary.
import { describe, expect, it } from 'vitest';
import type { PackGlossary } from '@lw/core';
import fixtures from '../fixtures/details.json';
import glossary from '../content/lookup/glossary.json';
import { pack } from '../src';
import { details } from '../src/capabilities/details';

const d = details;
describe('es word details (golden)', () => {
  it.each(fixtures.facts as [string, string, string, string[]][])('%s (%s, %s)', (surface, headword, pos, en) => {
    const r = d.describe({ surface, headword, pos });
    expect((r.facts ?? []).map((f) => f.en)).toEqual(en);
    for (const f of r.facts ?? []) expect(Object.keys(f).sort()).toEqual(['de', 'en', 'zh']);
  });
  it.each(fixtures.parts as [string, string, string[] | null, string[] | null][])('enclitic split of %s (%s)', (surface, headword, pieces, en) => {
    const r = d.describe({ surface, headword, pos: 'v' });
    expect(r.parts?.map((p) => p.text) ?? null).toEqual(pieces);
    expect(r.parts?.map((p) => p.note.en) ?? null).toEqual(en);
    if (r.parts) expect(r.parts.map((p) => p.text).join('')).toBe(surface);
  });
  it.each(fixtures.pos as [string, string][])('part of speech %s', (code, en) => expect(d.describe({ surface: 'x', headword: 'x', pos: code }).pos?.en).toBe(en));
  it('explains most verb forms listed in the glossary (reported, with a floor)', () => {
    const g = glossary as PackGlossary;
    let verbs = 0;
    let explained = 0;
    for (const [form, ix] of Object.entries(g.forms))
      for (const i of ix) {
        const e = g.entries[i]!;
        if (e.p !== 'v') continue;
        verbs++;
        const r = d.describe({ surface: form, headword: e.h, pos: 'v' });
        expect((r.facts?.length ?? 0) + (r.parts?.length ?? 0), form).toBeGreaterThan(0);
        if (r.parts || !r.facts![0]!.en.startsWith('a form of')) explained++;
      }
    expect(verbs).toBeGreaterThan(60);
    expect(explained / verbs).toBeGreaterThan(0.9);
  });
});
