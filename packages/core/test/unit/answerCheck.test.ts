import { describe, expect, it } from 'vitest';
import { glossAlternatives, makeChecker, normaliseGloss } from '../../src';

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
