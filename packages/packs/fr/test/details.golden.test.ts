// ADR-0052 (Proposed) / LANGUAGE_PACK_SPEC §3.2 (fr): word-sheet details from golden fixtures, and over the pack's own
// glossary form list (every listed verb form gets a fact line or the honest "a form of …").
import { describe, expect, it } from 'vitest';
import type { PackGlossary } from '@lw/core';
import fixtures from '../fixtures/details.json';
import glossary from '../content/lookup/glossary.json';
import { pack } from '../src';
import { details } from '../src/capabilities/details';

const d = details;
describe('fr word details (golden)', () => {
  it.each(fixtures.facts as [string, string, string, string[]][])('%s (%s, %s)', (surface, headword, pos, en) => {
    const r = d.describe({ surface, headword, pos });
    expect((r.facts ?? []).map((f) => f.en)).toEqual(en);
    for (const f of r.facts ?? []) expect(Object.keys(f).sort()).toEqual(['de', 'en', 'zh']);
  });
  it.each(fixtures.pos as [string, string][])('part of speech %s', (code, en) => expect(d.describe({ surface: 'x', headword: 'x', pos: code }).pos?.en).toBe(en));
  it('no reading aids, no character breakdown, no parts for this pack; the rules load on demand', async () => {
    expect(await pack.details!.load()).toBe(details);
    expect(pack.readingAids).toBeUndefined();
    expect(d.describe({ surface: 'maison', headword: 'maison', pos: 'nf' })).toMatchObject({ chars: [] });
  });
  it('explains most verb forms listed in the glossary (reported, with a floor)', () => {
    const g = glossary as PackGlossary;
    let verbs = 0;
    let explained = 0;
    for (const [form, ix] of Object.entries(g.forms))
      for (const i of ix) {
        const e = g.entries[i]!;
        if (e.p !== 'v') continue;
        verbs++;
        const facts = d.describe({ surface: form, headword: e.h, pos: 'v' }).facts ?? [];
        expect(facts.length, form).toBeGreaterThan(0);
        if (!facts[0]?.en?.startsWith('a form of')) explained++;
      }
    expect(verbs).toBeGreaterThan(200);
    expect(explained / verbs).toBeGreaterThan(0.9);
  });
});
