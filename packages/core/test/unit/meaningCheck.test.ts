// Meaning recall (R facet) checks the whole answer against the listed meanings (learner check 9 Dec 2026, ADR-0062):
// articles and inflection endings of the support language are tolerated, extra words are not (honest mastery).
import { describe, expect, it } from 'vitest';
import { checkMeaning } from '../../src';

const EN = 'en';
const DE = 'de';

describe('checkMeaning: whole answer, listed alternatives', () => {
  it('accepts a listed alternative ignoring case, punctuation, accents and leading articles', () => {
    expect(checkMeaning('The BOOK!', ['book'], EN).correct).toBe(true);
    expect(checkMeaning('to place an order', ['place an order', 'order'], EN).correct).toBe(true);
    expect(checkMeaning('ordér', ['order'], EN).correct).toBe(true);
    expect(checkMeaning('die Lieferung', ['Lieferung'], DE).correct).toBe(true);
  });
  it('tolerates the plural/inflection endings of the support language on the last word', () => {
    expect(checkMeaning('chairs', ['chair'], EN).correct).toBe(true);
    expect(checkMeaning('husbands', ['husband'], EN).correct).toBe(true);
    expect(checkMeaning('class', ['classes'], EN).correct).toBe(true);
    expect(checkMeaning('Freunde', ['Freund'], DE).correct).toBe(true);
    expect(checkMeaning('Freundinnen', ['Freundin'], DE).correct).toBe(true);
  });
  it('accepts several listed alternatives separated by commas or slashes', () => {
    expect(checkMeaning('house / home', ['house', 'home'], EN).correct).toBe(true);
    expect(checkMeaning('house, banana', ['house', 'home'], EN).correct).toBe(false);
  });
  it('rejects answers that only contain the word (negations, extra words, fragments)', () => {
    expect(checkMeaning('not green at all', ['green'], EN).correct).toBe(false);
    expect(checkMeaning('not house at all', ['house', 'home'], EN).correct).toBe(false);
    expect(checkMeaning('an order for parts', ['place an order', 'order'], EN).correct).toBe(false);
    expect(checkMeaning('ordering', ['order'], EN).correct).toBe(false);
    expect(checkMeaning('afterno', ['afternoon'], EN).correct).toBe(false);
    expect(checkMeaning('ski', ['skirt'], EN).correct).toBe(false);
    expect(checkMeaning('', ['order'], EN).correct).toBe(false);
  });
  it('short words must match exactly (no ending tolerance under the minimum stem)', () => {
    expect(checkMeaning('las', ['la'], EN).correct).toBe(false);
    expect(checkMeaning('bes', ['be'], EN).correct).toBe(false);
  });
  it('a language without rules still ignores case, punctuation and accents, nothing more', () => {
    expect(checkMeaning('Café.', ['cafe'], 'xx').correct).toBe(true);
    expect(checkMeaning('cafes', ['cafe'], 'xx').correct).toBe(false);
    expect(checkMeaning('谢谢', ['谢谢'], 'xx').correct).toBe(true);
  });
  it('names the alternative it accepted', () => {
    expect(checkMeaning('homes', ['house', 'home'], EN)).toMatchObject({ correct: true, acceptedAs: 'home', partial: null });
  });
});
