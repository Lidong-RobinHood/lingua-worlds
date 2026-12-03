// ALGORITHMS §26.7 yes/no vocabulary test with pseudowords (VocabSizeTest).
import { describe, expect, it } from 'vitest';
import { YESNO_TEST, buildVocabTest, correctedScore, scoreVocabTest, seededRng, vocabTestOffered } from '../../src';
import type { VocabAnswer, VocabBand, VocabTestItem } from '../../src';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 1, 9);
const bands: VocabBand[] = [1, 2, 3, 4].map((b) => ({ id: `b${b}`, size: 1000, lemmas: Array.from({ length: 30 }, (_, k) => ({ unitId: `xx.lex.b${b}.${k}`, form: `w${b}-${k}` })) }));
const pseudowords = Array.from({ length: 120 }, (_, k) => `pseudo${k}`);

/** 48 real items (12 per band) answered yes for the first `yesPerBand[b]`, 12 pseudo items answered yes for the first `faYes`. */
function answers(yesPerBand: number[], faYes: number): VocabAnswer[] {
  const out: VocabAnswer[] = [];
  bands.forEach((b, bi) => b.lemmas.slice(0, 12).forEach((l, k) => out.push({ item: { kind: 'real', unitId: l.unitId, form: l.form, band: b.id }, yes: k < yesPerBand[bi]! })));
  pseudowords.slice(0, 12).forEach((form, k) => out.push({ item: { kind: 'pseudo', form }, yes: k < faYes }));
  return out;
}

describe('buildVocabTest', () => {
  it('60 items: 48 real lemmas spread over the frequency bands + 12 distinct pseudowords', () => {
    const items = buildVocabTest({ bands, pseudowords, rng: seededRng(1) });
    const real = items.filter((i): i is Extract<VocabTestItem, { kind: 'real' }> => i.kind === 'real');
    const pseudo = items.filter((i) => i.kind === 'pseudo');
    expect(items.length).toBe(60);
    expect(real.length).toBe(YESNO_TEST.real);
    expect(pseudo.length).toBe(YESNO_TEST.pseudo);
    for (const b of bands) expect(real.filter((r) => r.band === b.id).length).toBe(12);
    expect(new Set(items.map((i) => i.form)).size).toBe(60);
  });
  it('a small band passes its share on to the next bands', () => {
    const small = [{ ...bands[0]!, lemmas: bands[0]!.lemmas.slice(0, 5) }, ...bands.slice(1)];
    const real = buildVocabTest({ bands: small, pseudowords, rng: seededRng(2) }).filter((i) => i.kind === 'real');
    expect(real.length).toBe(48);
  });
  it('is offered every 28+ days (and when never taken), never forced', () => {
    expect(vocabTestOffered(undefined, NOW)).toBe(true);
    expect(vocabTestOffered(NOW - 27 * DAY, NOW)).toBe(false);
    expect(vocabTestOffered(NOW - 28 * DAY, NOW)).toBe(true);
  });
});

describe('scoreVocabTest', () => {
  it('a false-alarm rate of 4/12 discards the result (3/12 does not)', () => {
    const r = scoreVocabTest({ answers: answers([12, 12, 12, 12], 4), bands });
    expect(r).toEqual({ discarded: true, fa: 4 / 12, noteKey: 'vocabTest.tooManyFalseAlarms' });
    expect(scoreVocabTest({ answers: answers([12, 12, 12, 12], 3), bands }).discarded).toBe(false);
  });
  it('corrected score = (hit − fa) / (1 − fa)', () => {
    expect(correctedScore(0.75, 0.25)).toBeCloseTo(2 / 3, 10);
    expect(correctedScore(0.1, 0.25)).toBe(0);
    const r = scoreVocabTest({ answers: answers([12, 12, 6, 0], 2), bands });
    if (r.discarded) throw new Error('not discarded');
    const hit = 30 / 48;
    const fa = 2 / 12;
    expect(r.hit).toBeCloseTo(hit, 10);
    expect(r.fa).toBeCloseTo(fa, 10);
    expect(r.corrected).toBeCloseTo((hit - fa) / (1 - fa), 10);
  });
  it('estimates the size per band with a range', () => {
    const r = scoreVocabTest({ answers: answers([12, 12, 6, 0], 0), bands });
    if (r.discarded) throw new Error('not discarded');
    expect(r.bands.map((b) => b.estimate)).toEqual([1000, 1000, 500, 0]);
    expect(r.estimate.mid).toBe(2500);
    expect(r.estimate.low).toBeLessThan(2500);
    expect(r.estimate.high).toBeGreaterThan(2500);
    expect(r.estimate.high).toBeLessThanOrEqual(4000);
  });
  it('updates only priors: raise-only reading K = corrected × 0.6 (low) for "yes" lemmas; model weight 0.5; no FSRS, no mastery', () => {
    const r = scoreVocabTest({ answers: answers([12, 6, 0, 0], 1), bands });
    if (r.discarded) throw new Error('not discarded');
    expect(r.knowledge.length).toBe(18);
    for (const w of r.knowledge) expect(w).toEqual({ unitId: w.unitId, skill: 'reading', K: r.corrected * YESNO_TEST.priorK, mode: 'raise', source: 'probe', inferred: 1, confidence: 'low' });
    expect(r.modelUpdates.length).toBe(48);
    expect(r.modelUpdates.every((u) => u.weight === 0.5)).toBe(true);
    expect(Object.keys(r).sort()).toEqual(['bands', 'corrected', 'discarded', 'estimate', 'fa', 'hit', 'knowledge', 'modelUpdates']);
  });
});
