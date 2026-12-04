// LANGUAGE_PACK_SPEC §3.1/§3.2 (fr, M3): closed class for coverage and lemma candidates for tap-lookup.
import { describe, expect, it } from 'vitest';
import { buildLexicon, foldOf, lookupAt, segmentsOf } from '@lw/core';
import type { ContentUnitRow } from '@lw/core';
import units from '../content/seed/units.json';
import { alwaysKnown, lemmaCandidates } from '../src/capabilities/lookup';
import { pack } from '../src';

describe('fr lemma candidates (golden)', () => {
  it.each([
    ["l'échéance", 'échéance'],
    ['fournisseurs', 'fournisseur'],
    ['critères', 'critère'],
    ['encadrons', 'encadrer'],
    ['approvisionnée', 'approvisionner'],
    ['finissent', 'finir'],
    ['journaux', 'journal'],
    ['créatives', 'créatif'],
    // regular -er / -ir / -re verbs: present, imperfect, simple past, future, conditional, participles (ADR-0052 addendum)
    ['installent', 'installer'],
    ['installait', 'installer'],
    ['installions', 'installer'],
    ['installera', 'installer'],
    ['installerons', 'installer'],
    ['installeraient', 'installer'],
    ['installa', 'installer'],
    ['installèrent', 'installer'],
    ['installant', 'installer'],
    ['mangeons', 'manger'],
    ['commençait', 'commencer'],
    ['choisira', 'choisir'],
    ['choisissant', 'choisir'],
    ['choisirent', 'choisir'],
    ['attend', 'attendre'],
    ['attends', 'attendre'],
    ['attendent', 'attendre'],
    ['attendait', 'attendre'],
    ['attendu', 'attendre'],
    ['attendue', 'attendre'],
    ['attendra', 'attendre'],
    ['répondrons', 'répondre'],
    ['vendit', 'vendre'],
    ['médecins', 'médecin'],
    ['heureuse', 'heureux'],
    ['nouvelles', 'nouveau'],
    ['premières', 'premier'],
  ])('%s → includes %s', (form, lemma) => expect(lemmaCandidates(form)).toContain(lemma));
  // a verb ending never leaves a one-letter stem (mais ↛ mer, ADR-0051 audit)
  it.each([
    ['mais', 'mer'],
    ['mes', 'mer'],
    ['très', 'trer'],
    ['les', 'ler'],
    ['du', 'dre'],
    ['vu', 'vre'],
  ])('%s → never %s', (form, lemma) => expect(lemmaCandidates(form)).not.toContain(lemma));
});

describe('fr closed class', () => {
  it.each(['le', "l'", 'des', 'et', 'qu’', 'nous', 'pas'])('%s is always known', (w) => expect(alwaysKnown(w)).toBe(true));
  it.each(['devis', 'livraison'])('%s is a content word', (w) => expect(alwaysKnown(w)).toBe(false));
});

describe('fr tap-lookup over the seed lexicon', () => {
  const lx = buildLexicon(units as ContentUnitRow[], foldOf(pack));
  it('finds a unit behind an elided article and a plural', () => {
    const text = "Nous attendons l'échéance et les devis des fournisseurs.";
    const segs = segmentsOf(pack, text);
    const at = (w: string) => lookupAt(text, segs, segs.findIndex((s) => s.text === w), lx, { fold: foldOf(pack), lemmaCandidates });
    // the rule segmenter splits elision (ADR-0051): "l'" and "échéance" are separate taps
    expect(segs.map((s) => s.text)).toContain("l'");
    expect(at('échéance')).toMatchObject({ via: 'unit', entries: [{ unitId: 'fr.lexeme.échéance' }] });
    expect(at('fournisseurs').entries[0]!.ipa).toBeTruthy();
  });
});
