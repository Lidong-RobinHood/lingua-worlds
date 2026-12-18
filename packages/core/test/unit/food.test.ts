// ADR-0076 food stop: lines by band, and the culture card as a floor culture item.
import { describe, expect, it } from 'vitest';
import { FOOD_BAND, foodBandOf, foodCultureOf, foodLinesFor } from '../../src';
import type { PlaceFood } from '../../src';

const t = (text: string) => ({ text, gloss: { en: text } });
const food: PlaceFood = {
  placeId: 'xx.place.a',
  dish: t('D'),
  kind: 'dish',
  lines: [{ band: 'advanced', ...t('A') }, { band: 'beginner', ...t('B1') }, { band: 'intermediate', ...t('I') }, { band: 'beginner', ...t('B2') }],
  words: [t('w')],
  culture: { ...t('C'), note: 'Note.', noteGloss: { en: 'Note.', de: 'Notiz.' } },
};
describe('food stop (ADR-0076)', () => {
  it('bands from the reading position; no estimate is beginner', () => {
    expect(foodBandOf(undefined)).toBe('beginner');
    expect(foodBandOf(FOOD_BAND.intermediateFrom - 1)).toBe('beginner');
    expect(foodBandOf(FOOD_BAND.intermediateFrom)).toBe('intermediate');
    expect(foodBandOf(FOOD_BAND.advancedFrom)).toBe('advanced');
  });
  it('shows lines up to the band, easiest first', () => {
    expect(foodLinesFor(food, 10).map((l) => l.text)).toEqual(['B1', 'B2']);
    expect(foodLinesFor(food, FOOD_BAND.intermediateFrom).map((l) => l.text)).toEqual(['B1', 'B2', 'I']);
    expect(foodLinesFor(food, 90).map((l) => l.text)).toEqual(['B1', 'B2', 'I', 'A']);
  });
  it('the culture card is a floor culture item with the note in every language', () => {
    expect(foodCultureOf(food)).toEqual({ id: 'xx.place.a.food', kind: 'capsule', text: 'C', note: 'Note.', noteGloss: { en: 'Note.', de: 'Notiz.' }, gloss: { en: 'C' } });
  });
});
