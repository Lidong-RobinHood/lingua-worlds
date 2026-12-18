import { describe, expect, it } from 'vitest';
import { glossAlternatives, makeChecker, normaliseGloss, typoMatch } from '../../src';

const fold = (s: string) => ({ strict: s.toLowerCase().trim(), folded: s.toLowerCase().trim().normalize('NFD').replace(/\p{M}/gu, '') });
const ck = makeChecker(fold);
const exp = { forms: ['élève', 'étudiant'], unitId: 'u', facet: 'W' as const };

describe('makeChecker', () => {
  it('strict match is correct without partial', () => {
    expect(ck.check(' Élève', exp, { mode: 'strict' })).toEqual({ correct: true, partial: null, acceptedAs: 'élève', errorTags: [] });
  });
  it('accent-only difference: lenient accepts with ACC, strict rejects', () => {
    expect(ck.check('eleve', exp, { mode: 'lenient' })).toMatchObject({ correct: true, partial: 'accent', errorTags: ['ACC'] });
    expect(ck.check('eleve', exp, { mode: 'strict' })).toMatchObject({ correct: false, partial: 'accent' });
  });
  it('wrong and empty answers', () => {
    expect(ck.check('prof', exp, { mode: 'lenient' }).correct).toBe(false);
    expect(ck.check('  ', exp, { mode: 'lenient' }).correct).toBe(false);
  });
});

describe('gloss helpers', () => {
  it('splits alternatives and drops articles/parentheses', () => {
    expect(glossAlternatives('procurement; to procure')).toEqual(['procurement', 'procure']);
    expect(glossAlternatives('company, business (firm)')).toEqual(['company', 'business']);
  });
  it('normaliseGloss ignores case, punctuation and leading "to"', () => {
    expect(normaliseGloss('To Procure!').strict).toBe('procure');
    expect(normaliseGloss('Lieferung').strict).toBe(normaliseGloss('lieferung').strict);
  });
});

// ADR-0070 (owner 10 Dec 2026): a small slip is right but weaker — never when the slip makes another real word
describe('typoMatch', () => {
  const known = new Set(['hablo', 'habla', 'reúne', 'reúnen', 'se', 'hablamos']);
  const isKnown = (w: string) => known.has(w.toLowerCase());
  it('one wrong, missing, extra or swapped letter on an answer of 4+ letters', () => {
    for (const typed of ['hablamso', 'hablams', 'hablammos', 'hablamoz']) expect(typoMatch(typed, ['hablamos'], fold, isKnown)).toBe('hablamos');
  });
  it('two slips, or a short answer, are not forgiven', () => {
    expect(typoMatch('hablmso', ['hablamos'], fold, isKnown)).toBeUndefined();
    expect(typoMatch('pro', ['por'], fold, isKnown)).toBeUndefined();
  });
  it('a slip that makes another known word (a wrong ending) is not forgiven', () => {
    expect(typoMatch('hablo', ['habla'], fold, isKnown)).toBeUndefined();
    expect(typoMatch('hbla', ['habla'], fold, isKnown)).toBe('habla');
    expect(typoMatch('se reúne', ['se reúnen'], fold, isKnown)).toBeUndefined();
    expect(typoMatch('se reunem', ['se reúnen'], fold, isKnown)).toBe('se reúnen');
  });
  it('an exact answer is not a typo; accents are compared folded', () => {
    expect(typoMatch('hablamos', ['hablamos'], fold, isKnown)).toBeUndefined();
    expect(typoMatch('élévee', ['élève'], fold, isKnown)).toBe('élève');
  });
  it('without a word list the length and edit rules still apply', () => {
    expect(typoMatch('hablams', ['hablamos'], fold)).toBe('hablamos');
  });
});
