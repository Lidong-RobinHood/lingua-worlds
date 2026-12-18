// S0 lemma ranks (ADR-0078): word-form frequencies are summed per lemma (an ambiguous form splits by its share),
// names, foreign words and noise are dropped, and the lemmas are ranked by the sum.
import { describe, expect, it } from 'vitest';
import { foldAccentless, lemmaRanks, type LemmaMap } from '../src/freq/ranks';

const forms = [
  { form: 'de', freq: 0.06 },
  { form: 'fue', freq: 0.01 },
  { form: 'es', freq: 0.02 },
  { form: 'madrid', freq: 0.005 },
  { form: 'iba', freq: 0.004 },
  { form: 'the', freq: 0.003 },
  { form: 'sin-mapa', freq: 0.002 },
];
const map: LemmaMap = {
  de: ['de', 'prep'],
  fue: ['ser', 'v', 'ir', 'v', 0.4],
  es: ['ser', 'v'],
  madrid: ['', 'proper'],
  iba: ['ir', 'v'],
  the: ['', 'foreign'],
};

describe('lemmaRanks', () => {
  it('sums forms per lemma, splitting ambiguous forms by share, and ranks by the sum', () => {
    const r = lemmaRanks(forms, map, 10);
    expect(r.ranks.map((x) => [x.lemma, x.pos, x.rank])).toEqual([
      ['de', 'prep', 1],
      ['ser', 'v', 2],
      ['ir', 'v', 3],
    ]);
    expect(r.ranks[1]!.freq).toBeCloseTo(0.026);
    expect(r.ranks[2]!.freq).toBeCloseTo(0.008);
    expect(r.ranks[1]!.forms).toEqual(['es', 'fue']);
  });

  it('drops names, foreign words and noise and reports forms without a mapping', () => {
    const r = lemmaRanks(forms, map, 10);
    expect(r.dropped).toEqual({ proper: 1, foreign: 1, skip: 0 });
    expect(r.unmapped).toEqual(['sin-mapa']);
  });

  it('keeps only the top n lemmas', () => {
    expect(lemmaRanks(forms, map, 2).ranks.map((x) => x.lemma)).toEqual(['de', 'ser']);
  });

  it('keeps the same lemma with two parts of speech apart', () => {
    const r = lemmaRanks([{ form: 'bajo', freq: 0.002 }, { form: 'baja', freq: 0.001 }], { bajo: ['bajo', 'adj', 'bajo', 'prep', 0.3], baja: ['bajo', 'adj'] }, 10);
    expect(r.ranks.map((x) => `${x.lemma}|${x.pos}`)).toEqual(['bajo|adj', 'bajo|prep']);
  });
});

describe('foldAccentless', () => {
  it('maps a skipped form written without its accent to the mapping of the accented form', () => {
    const m: LemmaMap = { también: ['también', 'adv'], tambien: ['', 'skip'], aquí: ['aquí', 'adv'], aqui: ['', 'skip'], xq: ['', 'skip'], sí: ['sí', 'adv'] };
    const f = foldAccentless(m);
    expect(f.tambien).toEqual(['también', 'adv']);
    expect(f.aqui).toEqual(['aquí', 'adv']);
    expect(f.xq).toEqual(['', 'skip']);
  });
  it('leaves a form alone when two accented forms compete', () => {
    const m: LemmaMap = { está: ['estar', 'v'], ésta: ['este', 'det'], esta2: ['', 'skip'] };
    expect(foldAccentless({ ...m, esta: ['', 'skip'] }).esta).toEqual(['', 'skip']);
  });
});
