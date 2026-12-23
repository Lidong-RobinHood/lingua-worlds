// ADR-0076 (owner, 10 Dec 2026): a food stop at every trip place. Pure helpers: which lines a learner sees (by the same
// reading-position estimate the trip uses) and the place's culture card as an immersion-floor culture item.
import { FOOD_BAND } from '../config/defaults';
import type { FloorCulture } from '../session/SessionBuilder';
import type { FoodBand, PlaceFood } from './types';

const ORDER: readonly FoodBand[] = ['beginner', 'intermediate', 'advanced'];

/** The learner's band; no estimate yet = beginner. */
export function foodBandOf(level: number | undefined, bands: { intermediateFrom: number; advancedFrom: number } = FOOD_BAND): FoodBand {
  if (level === undefined) return 'beginner';
  return level >= bands.advancedFrom ? 'advanced' : level >= bands.intermediateFrom ? 'intermediate' : 'beginner';
}

/** Lines up to the learner's band, easiest first. */
export function foodLinesFor(food: Pick<PlaceFood, 'lines'>, level: number | undefined): PlaceFood['lines'] {
  const top = ORDER.indexOf(foodBandOf(level));
  return food.lines.filter((l) => ORDER.indexOf(l.band) <= top).sort((a, b) => ORDER.indexOf(a.band) - ORDER.indexOf(b.band));
}

/** Id of the place's food culture card. */
export const foodCultureId = (placeId: string) => `${placeId}.food`;

/** The place's culture card as a floor culture item (no clip: the card is read, or spoken by the device voice). */
export function foodCultureOf(food: PlaceFood): FloorCulture {
  return { id: foodCultureId(food.placeId), kind: 'capsule', text: food.culture.text, note: food.culture.note, noteGloss: food.culture.noteGloss, gloss: food.culture.gloss };
}
