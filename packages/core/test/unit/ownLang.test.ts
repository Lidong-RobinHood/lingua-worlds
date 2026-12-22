// ADR-0105 round 2: the shared fold and the recognition of the learner's own language (data from packages/language-data, no literals in core).
import { describe, expect, it } from 'vitest';
import { loadSafety } from '@lw/language-data/safety';
import { detectOwn, plainFold, sharedFold } from '../../src/tutor/ownLang';

const data = await loadSafety();
const sh = data as unknown as Parameters<typeof sharedFold>[0];
const lang = (raw: string) => detectOwn(sh, sharedFold(sh, raw))?.id;

describe('plainFold', () => {
  it('drops case, accents, apostrophes and punctuation; umlaut spellings meet the plain vowel', () => {
    expect(plainFold("I DON'T want it!!")).toBe('i dont want it');
    expect(plainFold('Ich möchte nicht mehr')).toBe(plainFold('Ich moechte nicht mehr'));
    expect(plainFold('Straße')).toBe('strasse');
    expect(plainFold('café   ñandú')).toBe('cafe nandu');
  });
  it('writes traditional Chinese characters as the simplified ones', () => {
    expect(sharedFold(sh, '我想結束自己的生命')).toBe(sharedFold(sh, '我想结束自己的生命'));
  });
});

describe('detectOwn', () => {
  it('recognises Chinese by script, not kana text', () => {
    expect(lang('我不想活了')).toBe('zh');
    expect(lang('死にたい')).toBeUndefined();
  });
  it('recognises English and German by function words, needing two', () => {
    expect(lang("i dont want to live anymore")).toBe('en');
    expect(lang('ich kann nicht mehr')).toBe('de');
    expect(lang('quiero morirme')).toBeUndefined();
    expect(lang('help')).toBeUndefined();
  });
  it('every language carries a help line with meanings in the app languages', () => {
    for (const l of data.langs) for (const g of ['en', 'de', 'zh']) expect(l.help.gloss[g], `${l.id} ${g}`).toBeTruthy();
  });
});
