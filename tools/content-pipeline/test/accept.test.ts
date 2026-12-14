// ADR-0063 accepted answers: the gap reading comes only from the build-time tokens (never guessed), interchangeable
// forms come from the pack's own rule list, and a context meaning is the word its own translation uses.
import { describe, expect, it } from 'vitest';
import { buildAccept, gapReading, sameVariants, translationWords } from '../src/seed/accept';

const toks: [string, string?, string?, string?, string?][] = [['急ぎ', '', 'いそぎ'], ['の'], ['時', '', 'とき'], ['に'], ['限って', '限る', 'かぎる', 'かぎって'], ['、'], ['した', 'する', '', '']];
const text = '急ぎの時に限って、した';

describe('gapReading', () => {
  it('joins the readings of the tokens inside the gap (surface reading for inflected words)', () => {
    expect(gapReading(text, [3, 8], toks)).toBe('ときにかぎって');
    expect(gapReading(text, [4, 8], toks)).toBe('にかぎって');
  });
  it('is undefined when the gap reads as it is written', () => expect(gapReading(text, [9, 11], toks)).toBeUndefined());
  it('a token cut by the gap edge counts only when the cut part is shared by surface and reading', () => {
    expect(gapReading('時に限って', [0, 4], [['時', '', 'とき'], ['に'], ['限って', '限る', 'かぎる', 'かぎって']])).toBeUndefined();
    expect(gapReading('お時間って', [1, 5], [['お時間', '', 'おじかん'], ['って']])).toBeUndefined();
    expect(gapReading('時にかぎって', [0, 5], [['時', '', 'とき'], ['に'], ['かぎって']])).toBe('ときにかぎっ');
  });
  it('an inflected word without its own reading is not guessed', () => {
    expect(gapReading('行った', [0, 3], [['行った', '行く', 'いく', '']])).toBeUndefined();
  });
  it('no tokens, or tokens that do not line up with the text: undefined', () => {
    expect(gapReading(text, [3, 8], undefined)).toBeUndefined();
    expect(gapReading('別の文', [0, 2], toks)).toBeUndefined();
  });
});

describe('sameVariants', () => {
  const groups = [['に違いない', 'に違いありません'], ['をきっかけに', 'をきっかけにして', 'をきっかけとして']];
  it('swaps the longest member found in the gap for each other member of its group', () => {
    expect(sameVariants('来るに違いない', groups)).toEqual(['来るに違いありません']);
    expect(sameVariants('をきっかけにして', groups)).toEqual(['をきっかけに', 'をきっかけとして']);
  });
  it('nothing for a gap without a member', () => expect(sameVariants('とたん', groups)).toEqual([]));
});

describe('translationWords', () => {
  const rules = { leading: ['to', 'the', 'a', 'an'], suffixes: ['s', 'es'], minStem: 3 };
  it('the translation word that shares the stem of a gloss alternative (not already accepted)', () => {
    expect(translationWords('Every night the chef ordered the ingredients.', ['placing an order'], rules)).toEqual(['ordered']);
    expect(translationWords('Please order now.', ['order'], rules)).toEqual([]);
    expect(translationWords('Two chairs, please.', ['chair'], rules)).toEqual([]);
  });
  it('a compound built on the gloss word, as the translation writes it', () => {
    expect(translationWords('In vielen Restaurants ist Leitungswasser kostenlos.', ['Wasser'], { leading: [], suffixes: ['e', 'n'], minStem: 3 })).toEqual(['Leitungswasser']);
  });
  it('no stem in common: nothing (a human or the drafting step adds the word)', () => {
    expect(translationWords('The delivery times are getting longer.', ['lead time'], rules)).toEqual([]);
  });
});

describe('buildAccept: word units', () => {
  it('a word gap also accepts the forms of its `same` groups (the other variety, ADR-0078), like grammar gaps', () => {
    const units = [{ id: 'es.lexeme.costo', kind: 'lexeme', json: { record: { glosses: { en: 'cost' } } } }];
    const contexts = [{ id: 'c1', unitIds: ['es.lexeme.costo'], text: 'El costo es alto.', gloss: { en: 'The cost is high.' }, json: { targetSpan: [3, 8] as [number, number] } }];
    const out = buildAccept({ contexts, units, rules: { same: { 'es.lexeme.costo': [['costo', 'coste']] } }, supportLangs: ['en'] });
    expect(out.gap).toEqual({ c1: ['coste'] });
  });
});
