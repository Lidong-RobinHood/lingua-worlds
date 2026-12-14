// M3 reader, tap-lookup, coverage counts and dictation diff (UI_SPEC §3.5, §3.6; ALGORITHMS §7; ADR-0042).
import { describe, expect, it } from 'vitest';
import { buildLexicon, coverage, dictationDiff, lookupAt, readerTexts, tapSegments, textLemmaCounts } from '../../src';
import type { ContentContextRow, ContentUnitRow, FloorContent, PackPdText } from '../../src';

const lex = (id: string, lemma: string, glosses: Record<string, string>, extra: Record<string, unknown> = {}): ContentUnitRow => ({ id, kind: 'lexeme', difficulty: 10, lemmaKey: `${lemma}||x`, json: { record: { lemma, glosses, ...extra } } });
const units: ContentUnitRow[] = [
  lex('xx.lexeme.a veces', 'a veces', { en: 'sometimes', de: 'manchmal' }),
  lex('xx.lexeme.agua', 'agua', { en: 'water' }),
  lex('xx.lexeme.abierto', 'abierto', { en: 'open' }, { ipa: 'aˈβjeɾto' }),
  lex('xx.lexeme.kanji', '依頼', { en: 'request' }, { reading: 'いらい' }),
  lex('xx.lexeme.kanji1', '依', { en: 'depend' }),
  { id: 'xx.gram.G1', kind: 'grammar', difficulty: 5, json: { record: { form: 'ser + adj', glosses: { en: 'to be' } } } },
];
const fold = (s: string) => s.toLowerCase();

describe('readerTexts', () => {
  const floor = {
    natural: [{ id: 'n1', kind: 'passage', text: 'Hola.', gloss: { en: 'Hi.' }, coverageAt: 10, review: 'unreviewed', audio: { clipHash: 'h1', durMs: 900 } }],
    scenes: [{ id: 's1', text: 'Un mercado.', gloss: { en: 'A market.' } }],
    culture: [{ id: 'c1', kind: 'proverb', text: 'Más vale tarde.', note: 'A saying.', gloss: { en: 'Better late.' } }],
  } as unknown as FloorContent;
  const ctx = (id: string, heldOut: boolean): ContentContextRow => ({ id, unitIds: ['xx.lexeme.agua'], text: `Agua ${id}.`, register: 'neutral', situation: 'cafe', medium: 'speech', heldOut, gloss: { en: 'Water.' }, review: 'unreviewed', json: {} });
  it('lists natural-speed, culture and scene passages, then seed contexts without held-outs', () => {
    const t = readerTexts(floor, [ctx('k1', false), ctx('k2', true), ctx('k1', false)]);
    expect(t.map((x) => [x.id, x.source])).toEqual([['n1', 'natural'], ['c1', 'culture'], ['s1', 'scene'], ['k1', 'context']]);
    expect(t[0]).toMatchObject({ audio: { clipHash: 'h1', durMs: 900 }, review: 'unreviewed', unitIds: [] });
    expect(t[1]).toMatchObject({ note: 'A saying.' });
    expect(t[3]).toMatchObject({ unitIds: ['xx.lexeme.agua'], situation: 'cafe' });
  });
  it('treats floor items without a review field as unreviewed', () => {
    expect(readerTexts(floor, [])[2]!.review).toBe('unreviewed');
  });

  // ADR-0050 (Proposed): PD retellings (pack capability `pdTexts`) come first, as one running text with sentence spans
  const pd: PackPdText = {
    id: 'xx.pd.w.a2',
    workId: 'xx.pd.w',
    level: 'A1–A2',
    work: { title: 'La obra', author: 'Autor' },
    title: { text: 'La obra', gloss: { en: 'The work' } },
    note: { en: 'Why it matters.', de: 'Warum.' },
    sentences: [
      { id: 'xx.pd.w.a2.s01', text: 'Uno.', gloss: { en: 'One.', de: 'Eins.' }, audio: { clipHash: 'a1', durMs: 500 } },
      { id: 'xx.pd.w.a2.s02', text: 'Dos.', gloss: { en: 'Two.' } },
    ],
    review: 'unreviewed',
  };
  it('lists PD retellings first, joined with the pack separator, with sentence spans, glosses and the culture note', () => {
    const t = readerTexts(floor, [ctx('k1', false)], { sentenceSeparator: ' ', texts: [pd] });
    expect(t.map((x) => [x.id, x.source])).toEqual([['xx.pd.w.a2', 'retelling'], ['n1', 'natural'], ['c1', 'culture'], ['s1', 'scene'], ['k1', 'context']]);
    const r = t[0]!;
    expect(r.text).toBe('Uno. Dos.');
    expect(r.gloss).toEqual({ en: 'One. Two.' }); // only languages every sentence has
    expect(r.sentences!.map((s) => r.text.slice(s.start, s.end))).toEqual(['Uno.', 'Dos.']);
    expect(r.sentences![0]).toMatchObject({ id: 'xx.pd.w.a2.s01', audio: { clipHash: 'a1', durMs: 500 } });
    expect(r).toMatchObject({ title: pd.title, level: 'A1–A2', work: pd.work, noteByLang: pd.note, unitIds: [], review: 'unreviewed' });
    expect(r.audio).toBeUndefined();
    expect(readerTexts(floor, [], { sentenceSeparator: '', texts: [pd] })[0]!.text).toBe('Uno.Dos.');
  });
});

describe('lookupAt (pack unit glosses first)', () => {
  const lx = buildLexicon(units, fold);
  it('indexes lexemes only, with gloss, reading and IPA from the unit record', () => {
    expect(lx.entries.map((e) => e.unitId)).not.toContain('xx.gram.G1');
    expect(lx.entries.find((e) => e.unitId === 'xx.lexeme.abierto')).toMatchObject({ headword: 'abierto', ipa: 'aˈβjeɾto', glosses: { en: 'open' } });
  });
  it('finds a word by its exact form, case-insensitive', () => {
    const text = 'El Agua está fría.';
    const segs = tapSegments(text);
    const hit = lookupAt(text, segs, 1, lx, { fold });
    expect(hit).toMatchObject({ start: 3, end: 7, surface: 'Agua', via: 'unit' });
    expect(hit.entries.map((e) => e.unitId)).toEqual(['xx.lexeme.agua']);
  });
  it('prefers the longest multi-word unit that covers the tapped word', () => {
    const text = 'Voy a veces al mar.';
    const segs = tapSegments(text);
    const k = segs.findIndex((s) => s.text === 'veces');
    expect(lookupAt(text, segs, k, lx, { fold })).toMatchObject({ start: 4, end: 11, surface: 'a veces', via: 'unit' });
  });
  it('uses pack lemma candidates for inflected forms', () => {
    const text = 'Las tiendas abiertas.';
    const segs = tapSegments(text);
    const hit = lookupAt(text, segs, 2, lx, { fold, lemmaCandidates: (s) => [s.replace(/as$/, 'o')] });
    expect(hit).toMatchObject({ surface: 'abiertas', via: 'deinflect' });
    expect(hit.entries[0]!.unitId).toBe('xx.lexeme.abierto');
  });
  it('matches across character segments in texts without spaces (longest first)', () => {
    const text = '急ぎの依頼です。';
    const segs = tapSegments(text);
    const k = segs.findIndex((s) => s.text === '頼');
    expect(lookupAt(text, segs, k, lx, { fold })).toMatchObject({ start: 3, end: 5, surface: '依頼', via: 'unit' });
  });
  it('falls back to a licensed dictionary, then to nothing (never invented)', () => {
    const text = 'Una casa.';
    const segs = tapSegments(text);
    const dict = { ledgerId: 'fixture', credit: 'Fixture', lookup: (l: string) => (l === 'casa' ? [{ headword: 'casa', senses: { en: ['house'] } }] : []) };
    expect(lookupAt(text, segs, 1, lx, { fold, dictionary: dict })).toMatchObject({ surface: 'casa', via: 'dictionary', dict: [{ headword: 'casa' }] });
    expect(lookupAt(text, segs, 1, lx, { fold })).toMatchObject({ surface: 'casa', via: 'none', entries: [] });
  });
});

describe('textLemmaCounts + coverage (ALGORITHMS §7)', () => {
  const lx = buildLexicon(units, fold);
  it('counts unit lemma keys, closed-class words and numbers, and unknown surfaces', () => {
    const text = 'A veces el agua, a veces 3 cafés.';
    const counts = textLemmaCounts(text, tapSegments(text), lx, { fold, alwaysKnown: (s) => s === 'el' });
    expect(counts).toEqual({ 'a veces||x': 2, 'agua||x': 1, '~el': 1, '~3': 1, '~cafés': 1 });
  });
  it('a closed-class word stays always known even when the pack has a unit for it (one-word match only)', () => {
    const text = 'El agua y a veces agua.';
    const counts = textLemmaCounts(text, tapSegments(text), lx, { fold, alwaysKnown: (s) => ['el', 'agua', 'a'].includes(s.toLowerCase()) });
    expect(counts).toEqual({ '~el': 1, '~agua': 2, 'a veces||x': 1, '~y': 1 });
  });
  it('feeds CoverageEstimator: known by card R, closed class and numbers', () => {
    const text = 'A veces el agua, a veces 3 cafés.';
    const counts = textLemmaCounts(text, tapSegments(text), lx, { fold, alwaysKnown: (s) => s === 'el' });
    const c = coverage({ lemmaCounts: counts }, 'read', {
      alwaysKnown: lx.alwaysKnownKey((s) => s === 'el'),
      unitByLemma: lx.unitByLemma,
      cardR: (u) => (u === 'xx.lexeme.a veces' ? 0.95 : undefined),
      knowledgeK: () => undefined,
      grammarK: () => undefined,
    });
    expect(c.lexical).toBeCloseTo(4 / 6);
    expect(c.band).toBe('challenging');
  });
});

describe('dictationDiff (UI_SPEC §3.6)', () => {
  const norm = (s: string) => {
    const strict = s.toLowerCase().replace(/[¿¡.,!?]/g, '').replace(/\s+/g, ' ').trim();
    return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
  };
  it('accent-only slips are their own class; exact words are correct', () => {
    const d = dictationDiff('¿Dónde está el café?', 'donde esta el cafe', norm);
    expect(d.correct).toBe(false);
    expect(d.classes).toEqual(['accent']);
    expect(dictationDiff('¿Dónde está el café?', 'Dónde está el café', norm)).toMatchObject({ correct: true, classes: [] });
  });
  it('marks missing, extra and wrong words', () => {
    const d = dictationDiff('Quiero un café con leche.', 'quiero café con lece mucho', norm);
    expect(d.ops.map((o) => [o.op, o.expected ?? '', o.got ?? ''])).toEqual([
      ['ok', 'Quiero', 'quiero'],
      ['missing', 'un', ''],
      ['ok', 'café', 'café'],
      ['ok', 'con', 'con'],
      ['wrong', 'leche', 'lece'],
      ['extra', '', 'mucho'],
    ]);
    expect(d.classes).toEqual(['word']);
  });
  it('flags word-boundary (segmentation) slips', () => {
    const d = dictationDiff('Se lo doy mañana.', 'selo doy mañana', norm);
    expect(d.classes).toContain('segmentation');
    expect(d.correct).toBe(false);
  });
  it('character-level comparison for texts without spaces', () => {
    const n = (s: string) => ({ strict: s.replace(/[。、]/g, ''), folded: s.replace(/[。、]/g, '') });
    const d = dictationDiff('急ぎです。', '急ぎでした', n);
    expect(d.ops.filter((o) => o.op !== 'ok').length).toBeGreaterThan(0);
    expect(dictationDiff('急ぎです。', '急ぎです', n).correct).toBe(true);
  });
});
