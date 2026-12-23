// LANGUAGE_PACK_SPEC §3.1/§3.2 (es, M3): closed class for coverage and lemma candidates for tap-lookup, checked
// against the real seed lexicon (ES proof: the generic reader finds ES units through the pack capability).
import { describe, expect, it } from 'vitest';
import { buildLexicon, foldOf, lookupAt, segmentsOf, textLemmaCounts } from '@lw/core';
import type { ContentUnitRow } from '@lw/core';
import units from '../content/seed/units.json';
import { alwaysKnown, lemmaCandidates } from '../src/capabilities/lookup';
import { pack } from '../src';

const lx = buildLexicon(units as ContentUnitRow[], foldOf(pack));
const look = (text: string, word: string) => {
  const segs = segmentsOf(pack, text);
  return lookupAt(text, segs, segs.findIndex((s) => s.text === word), lx, { fold: foldOf(pack), lemmaCandidates });
};

describe('es lemma candidates (golden)', () => {
  it.each([
    ['abiertas', 'abierto'],
    ['abuelas', 'abuela'],
    ['abrigos', 'abrigo'],
    ['hablamos', 'hablar'],
    ['comemos', 'comer'],
    ['vivimos', 'vivir'],
    ['dámelo', 'dar'],
    ['casita', 'casa'],
    // regular -ar / -er / -ir verbs: present, imperfect, preterite, future, conditional, subjunctive (ADR-0052 addendum)
    ['quería', 'querer'],
    ['queríamos', 'querer'],
    ['hablábamos', 'hablar'],
    ['hablaste', 'hablar'],
    ['hablaron', 'hablar'],
    ['hablaré', 'hablar'],
    ['hablarán', 'hablar'],
    ['hablaría', 'hablar'],
    ['hable', 'hablar'],
    ['hablen', 'hablar'],
    ['comiste', 'comer'],
    ['comieron', 'comer'],
    ['comerá', 'comer'],
    ['coma', 'comer'],
    ['vivieron', 'vivir'],
    ['vivirán', 'vivir'],
    ['vivan', 'vivir'],
    // stem-changing present: ie → e, ue → o, and i → e for -ir verbs
    ['quiero', 'querer'],
    ['quieren', 'querer'],
    ['puede', 'poder'],
    ['vuelven', 'volver'],
    ['cierra', 'cerrar'],
    ['cuenta', 'contar'],
    ['piden', 'pedir'],
    ['sirve', 'servir'],
    ['tienen', 'tener'],
    // spelling changes before e: busqué → buscar, llegué → llegar, empecé → empezar
    ['busqué', 'buscar'],
    ['llegué', 'llegar'],
    ['empecé', 'empezar'],
    ['normales', 'normal'],
    ['reuniones', 'reunión'],
    ['veces', 'vez'],
  ])('%s → includes %s', (form, lemma) => expect(lemmaCandidates(form)).toContain(lemma));
  // a verb ending never leaves an empty stem (es ↛ ir, ADR-0051 audit)
  it.each([['es', 'ir']])('%s → never %s', (form, lemma) => expect(lemmaCandidates(form)).not.toContain(lemma));
  it('always offers the surface itself first, lower-cased', () => expect(lemmaCandidates('Agua')[0]).toBe('agua'));
});

describe('es closed class', () => {
  it.each(['el', 'La', 'de', 'y', 'que', 'nosotros', 'muy'])('%s is always known', (w) => expect(alwaysKnown(w)).toBe(true));
  it.each(['agua', 'abrigo', 'café'])('%s is a content word', (w) => expect(alwaysKnown(w)).toBe(false));
});

describe('es tap-lookup over the seed lexicon', () => {
  it('finds a multi-word unit, an exact form and an inflected form', () => {
    expect(look('A veces llueve.', 'veces')).toMatchObject({ surface: 'A veces', via: 'unit' });
    expect(look('Bebo agua fría.', 'agua').entries[0]!.glosses.de).toBe('Wasser');
    expect(look('Las tiendas están abiertas.', 'abiertas')).toMatchObject({ via: 'deinflect', entries: [{ unitId: 'es.lexeme.abierto' }] });
  });
  it('counts closed-class words as known keys for coverage', () => {
    const text = 'El agua y el café.';
    const counts = textLemmaCounts(text, segmentsOf(pack, text), lx, { fold: foldOf(pack), lemmaCandidates, alwaysKnown });
    const known = lx.alwaysKnownKey(alwaysKnown);
    expect(Object.keys(counts).filter(known).sort()).toEqual(['~el', '~y']);
  });
});
