import { readFileSync } from 'node:fs';
import type { GrammarItem, LexiconEntry } from '@lw/curriculum-schema';
import { describe, expect, it } from 'vitest';
import { FACET_SKILL, unitFromGrammar, unitFromLexeme } from '../../src/model/fromCurriculum';

const read = <T>(p: string): T => JSON.parse(readFileSync(new URL(`../../../../docs/curriculum/${p}`, import.meta.url), 'utf8')) as T;

describe('fromCurriculum (ARCHITECTURE §6)', () => {
  it('facet → skill map follows ALGORITHMS §2.1', () => {
    expect(FACET_SKILL).toMatchObject({ R: 'reading', L: 'listening', S: 'spoken_production', W: 'written_production', D: 'listening', V: 'spoken_interaction', A: 'listening', C: 'reading', P: 'spoken_interaction', H: 'written_production' });
  });

  it.each(['ja', 'fr', 'es'])('maps every %s grammar item to a UnitRef with facet offsets', (lang) => {
    const items = read<{ items: GrammarItem[] }>(`${lang}/grammar.json`).items;
    for (const g of items) {
      const u = unitFromGrammar(g);
      expect(u.id).toBe(g.id);
      expect(u.lang).toBe(lang);
      expect(u.kind).toBe('grammar');
      expect(u.prereqs).toEqual(g.prereqs);
      expect(u.recognitionOnly).toBe(g.register.recognitionOnly);
      const w = g.skills.written_production?.offset;
      expect(u.skillOffsets?.W).toBe(w);
    }
  });

  it.each(['ja', 'fr', 'es'])('maps %s seed lexemes; active and lemmaKey carried', (lang) => {
    const lex = read<{ entries: LexiconEntry[] }>(`${lang}/lexicon_slice.json`).entries;
    const seed = lex.filter((e) => e.seed);
    for (const e of seed.length ? seed : lex.slice(0, 20)) {
      const u = unitFromLexeme(e);
      expect(u.kind).toBe('lexeme');
      expect(u.active).toBe(e.active);
      expect(u.lemmaKey).toBe(`${e.lemma}|${e.reading ?? ''}|${e.pos}`);
      expect(u.register).toBe(e.register.value);
    }
  });
});
