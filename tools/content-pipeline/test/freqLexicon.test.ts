// ADR-0078 words 1–4,000: frequency ranks meet the curriculum lexicon. Existing entries are matched (reflexive verbs
// and noun genders included) and get their S0 rank; new lemmas get a band, difficulty and CEFR level from the rank.
import { describe, expect, it } from 'vitest';
import { applyReview, bandOf, entryFromDraft, matchRanks, refreshFromDrafts, type Band, type Draft } from '../src/freq/lexicon';

const bands: Band[] = [
  { id: 'es.vocab.B01', rankFrom: 1, rankTo: 500, difficultyWindow: [0, 18], exitLabel: 'A1' },
  { id: 'es.vocab.B02', rankFrom: 501, rankTo: 1500, difficultyWindow: [18, 35], exitLabel: 'A2' },
  { id: 'es.vocab.B03', rankFrom: 1501, rankTo: 3000, difficultyWindow: [35, 50], exitLabel: 'B1' },
  { id: 'es.vocab.B04', rankFrom: 3001, rankTo: 5000, difficultyWindow: [50, 65], exitLabel: 'B2' },
];

describe('bandOf', () => {
  it('places a rank in its band with a difficulty inside the band window', () => {
    expect(bandOf(1, bands)).toMatchObject({ bandId: 'es.vocab.B01', difficulty: 0, cefr: 'A1' });
    expect(bandOf(1000, bands)).toMatchObject({ bandId: 'es.vocab.B02', difficulty: 26, cefr: 'A2' });
    expect(bandOf(4000, bands)).toMatchObject({ bandId: 'es.vocab.B04', difficulty: 57, cefr: 'B2' });
  });
});

describe('matchRanks', () => {
  const entries = [
    { id: 'es.lexeme.acordarse', lemma: 'acordarse', pos: 'v' },
    { id: 'es.lexeme.casa', lemma: 'casa', pos: 'nf' },
    { id: 'es.lexeme.bajo', lemma: 'bajo', pos: 'adj' },
    { id: 'es.lexeme.a lo mejor', lemma: 'a lo mejor', pos: 'exp' },
  ];
  it('matches by lemma, reflexive verbs without se, nouns across gender codes; the rest is new', () => {
    const rows = [
      { rank: 10, lemma: 'acordar', pos: 'v' },
      { rank: 20, lemma: 'casa', pos: 'nm' },
      { rank: 30, lemma: 'bajo', pos: 'adj' },
      { rank: 31, lemma: 'bajo', pos: 'prep' },
      { rank: 40, lemma: 'perro', pos: 'nm' },
    ];
    const r = matchRanks(rows, entries);
    expect(r.matched).toEqual({ 'es.lexeme.acordarse': 10, 'es.lexeme.casa': 20, 'es.lexeme.bajo': 30 });
    expect(r.fresh.map((x) => `${x.lemma}|${x.pos}`)).toEqual(['bajo|prep', 'perro|nm']);
  });
});

describe('entryFromDraft', () => {
  const d: Draft = { rank: 1000, lemma: 'cuenta', pos: 'nf', en: 'bill; account', de: 'Rechnung; Konto', zh: '账单；账户', domain: 'money and shopping', register: { value: 'neutral', flags: [] }, transfer: { en: 'none', de: 'none', zh: 'none' }, active: true, variety: null, keep: true };
  it('builds a schema-shaped curriculum entry, AI-drafted, with the S0 rank as its band source', () => {
    const e = entryFromDraft('es', d, bands, new Set());
    expect(e).toMatchObject({ id: 'es.lexeme.cuenta', lemma: 'cuenta', pos: 'nf', glosses: { en: 'bill; account', de: 'Rechnung; Konto', zh: '账单；账户' }, active: true, seed: false, difficulty: 26, cefr: 'A2', reading: null, ipa: null, pitchAccent: null });
    expect(e.frequencyBand).toMatchObject({ bandId: 'es.vocab.B02', rankRange: [1000, 1000] });
    expect(e.verification.status).toBe('ai-drafted');
  });
  it('adds a ~pos suffix when the plain id is taken', () => {
    expect(entryFromDraft('es', { ...d, lemma: 'bajo', pos: 'prep' }, bands, new Set(['es.lexeme.bajo'])).id).toBe('es.lexeme.bajo~prep');
  });
});

describe('applyReview (final verifier corrections)', () => {
  const d = (rank: number, lemma: string): Draft => ({ rank, lemma, pos: 'nm', en: 'x', de: 'x', zh: 'x', domain: 'abstract nouns', register: { value: 'neutral', flags: [] }, transfer: { en: 'none', de: 'none', zh: 'none' }, active: true, variety: null, keep: true });
  it('replaces the fixed fields, drops rows and reports unknown targets', () => {
    const r = applyReview([d(1, 'a'), d(2, 'b'), d(3, 'c')], [{ fixes: [{ rank: 1, lemma: 'a', set: { en: 'fixed', variety: null, active: false } }, { rank: 9, lemma: 'z', set: { en: 'q' } }], drops: [{ rank: 2, lemma: 'b', why: 'duplicate' }] }]);
    expect(r.drafts.map((x) => [x.lemma, x.en, x.active, x.keep])).toEqual([['a', 'fixed', false, true], ['b', 'x', true, false], ['c', 'x', true, true]]);
    expect(r.drafts[1]!.why).toBe('duplicate');
    expect(r.errors).toEqual(['review fix for unknown row 9 z']);
  });
  it('never lets a fix change the row identity', () => {
    const r = applyReview([d(1, 'a')], [{ fixes: [{ rank: 1, lemma: 'a', set: { rank: 5, lemma: 'q', en: 'y' } as Partial<Draft> }] }]);
    expect(r.drafts[0]).toMatchObject({ rank: 1, lemma: 'a', en: 'y' });
  });
});

describe('refreshFromDrafts', () => {
  const draft = (lemma: string, en: string, keep = true): Draft => ({ rank: 2000, lemma, pos: 'nf', en, de: 'de', zh: 'zh', domain: 'd', register: { value: 'neutral', flags: [] }, transfer: { en: 'none', de: 'none', zh: 'none' }, active: false, variety: null, keep });
  it('a later review updates the glosses of a word drafted earlier and drops a dropped one; older entries stay untouched', () => {
    const taken = new Set<string>();
    const a = entryFromDraft('es', draft('violación', 'rape; violation'), bands, taken);
    const b = entryFromDraft('es', draft('porno', 'porn'), bands, taken);
    const old = { ...entryFromDraft('es', draft('casa', 'house'), bands, taken), sources: [{ file: 'build/data/es_lex_1.txt', row: '1' }] };
    const out = refreshFromDrafts([a, b, old], [draft('violación', 'violation; rape'), draft('porno', 'porn', false), draft('casa', 'home')]);
    expect(out.map((e) => e.id)).toEqual(['es.lexeme.violación', 'es.lexeme.casa']);
    expect(out[0]!.glosses.en).toBe('violation; rape');
    expect(out[0]!.id).toBe(a.id);
    expect(out[1]!.glosses.en).toBe('house');
  });
});
