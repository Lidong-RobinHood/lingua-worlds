// ALGORITHMS §3 "I was right" override (clarified after the learner verification, tightened 9 Dec 2026): offered after
// a miss only when at least half of the letters of an accepted answer (counted with repeats, the longer of the two
// strings as the base) also occur in the answer — a near miss, not an unrelated word that shares one letter.
import { describe, expect, it } from 'vitest';
import { overrideOffered } from '../../src';

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

describe('overrideOffered', () => {
  it('a near answer keeps the override', () => {
    expect(overrideOffered('apporte', ['apportez'], fold)).toBe(true);
    expect(overrideOffered('Cafe', ['café'], fold)).toBe(true);
  });
  it('an answer with no shared letter is not offered the override', () => {
    expect(overrideOffered('zzz', ['apporte'], fold)).toBe(false);
    expect(overrideOffered('qqq xx', ['hola', 'buenas'], fold)).toBe(false);
  });
  it('spaces and punctuation never count as shared; any accepted alternative may share', () => {
    expect(overrideOffered('?? !!', ['a b.'], fold)).toBe(false);
    expect(overrideOffered('yeah', ['abc', 'yes'], fold)).toBe(true);
  });
  it('an unrelated answer that shares only a letter or two is not offered (learner check 9 Dec 2026)', () => {
    expect(overrideOffered('xyz', ['abc', 'yes'], fold)).toBe(false);
    expect(overrideOffered('bonjour', ['Como'], fold)).toBe(false);
    expect(overrideOffered('bonjour', ['partions'], fold)).toBe(false);
    expect(overrideOffered('Fleisch', ['meat'], fold)).toBe(false);
    expect(overrideOffered('thanks', ['thank you'], fold)).toBe(true);
  });
  it('works for any script (characters, not a word list)', () => {
    expect(overrideOffered('たべる', ['食べる'], fold)).toBe(true);
    expect(overrideOffered('のむ', ['食べる'], fold)).toBe(false);
  });
  it('an empty answer or no expected answers: not offered', () => {
    expect(overrideOffered('', ['a'], fold)).toBe(false);
    expect(overrideOffered('a', [], fold)).toBe(false);
  });
});
