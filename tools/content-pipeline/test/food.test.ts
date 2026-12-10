// ADR-0076: the food-stop QC blocks broken items before they reach a pack.
import { describe, expect, it } from 'vitest';
import { assembleFood, qcFood, type FoodSrc } from '../src/food/qc.ts';

const t = (text: string, reading?: string) => ({ text, ...(reading ? { reading } : {}), gloss: { en: text, de: text } });
const ok: FoodSrc = {
  placeId: 'p1',
  dish: t('D'),
  kind: 'dish',
  lines: ['beginner', 'beginner', 'intermediate', 'intermediate', 'advanced'].map((band, k) => ({ band, ...t(`L${k}`) })),
  words: [t('a'), t('b'), t('c'), t('d')],
  culture: { ...t('C'), note: 'N', noteGloss: { en: 'N', de: 'N' } },
  fact: 'English source fact.',
};
const codes = (items: FoodSrc[], o: { readings?: boolean; places?: string[] } = {}) => qcFood({ items, placeIds: o.places ?? ['p1'], langs: ['en', 'de'], readings: o.readings ?? false }).map((f) => f.code);

describe('qcFood (ADR-0076)', () => {
  it('clean data passes and the pack file drops the build-only fact', () => {
    expect(codes([ok])).toEqual([]);
    expect(assembleFood([ok], ['p1'])[0]).not.toHaveProperty('fact');
  });
  it('blocks unknown, missing and duplicate places, wrong bands, word count, kind and languages', () => {
    expect(codes([{ ...ok, placeId: 'x' }])).toEqual(['place', 'missing-place']);
    expect(codes([ok, ok])).toEqual(['dup']);
    expect(codes([{ ...ok, lines: ok.lines.slice(0, 4) }])).toEqual(['bands']);
    expect(codes([{ ...ok, words: ok.words.slice(1) }])).toEqual(['words']);
    expect(codes([{ ...ok, kind: 'drink' }])).toEqual(['kind']);
    expect(codes([{ ...ok, dish: { text: 'D', gloss: { en: 'D' } } }])).toEqual(['lang']);
  });
  it('asks for readings only where the pack writes them', () => {
    expect(codes([ok], { readings: true })).toContain('reading');
  });
});
