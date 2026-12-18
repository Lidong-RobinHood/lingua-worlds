// Owner decision 9 Dec 2026 (level + visits, ADR-0062 §5): the world scenes and culture items a place brings through
// its session themes (themeIds → theme.sceneId / cultureId) are offered only once that place is open, so a C1
// culture line for a late city never reaches an A1 learner. Items shared with an open place, or tied to no place, stay.
// The immersion floor must always stay fillable: a section the filter would empty falls back to the full list.
import { describe, expect, it } from 'vitest';
import { contentForOpenPlaces } from '../../src';
import type { SessionTheme } from '../../src';

const theme = (id: string, sceneId: string, cultureId: string): SessionTheme => ({ id, title: { text: id, gloss: {} }, sceneId, cultureId, thread: {}, output: {}, review: 'unreviewed' });
const themes = [theme('t.madrid', 's1', 'c1'), theme('t.sevilla', 's2', 'c2'), theme('t.shared', 's1', 'c3')];
const places = [{ id: 'es.place.madrid', themeIds: ['t.madrid'] }, { id: 'es.place.sevilla', themeIds: ['t.sevilla', 't.shared'], opensAt: 81 }];
const floor = { scenes: [{ id: 's1' }, { id: 's2' }, { id: 's9' }], culture: [{ id: 'c1' }, { id: 'c2' }, { id: 'c3' }, { id: 'c9' }], natural: [{ id: 'n1' }] };

describe('place content follows the place’s level', () => {
  it('holds back the scenes, culture items and themes of places not open yet (shared and unbound items stay)', () => {
    const r = contentForOpenPlaces({ floor, themes, places, open: new Set(['es.place.madrid']) });
    expect(r.floor.scenes.map((x) => x.id)).toEqual(['s1', 's9']);
    expect(r.floor.culture.map((x) => x.id)).toEqual(['c1', 'c9']);
    expect(r.floor.natural).toBe(floor.natural);
    expect(r.themes.map((x) => x.id)).toEqual(['t.madrid']);
  });

  it('offers everything once every place is open', () => {
    const r = contentForOpenPlaces({ floor, themes, places, open: new Set(['es.place.madrid', 'es.place.sevilla']) });
    expect(r.floor.scenes).toEqual(floor.scenes);
    expect(r.floor.culture).toEqual(floor.culture);
    expect(r.themes).toEqual(themes);
  });

  it('never empties a floor section: falls back to the full list', () => {
    const only = { scenes: [{ id: 's2' }], culture: [{ id: 'c2' }], natural: [] };
    const r = contentForOpenPlaces({ floor: only, themes, places, open: new Set(['es.place.madrid']) });
    expect(r.floor.scenes).toEqual(only.scenes);
    expect(r.floor.culture).toEqual(only.culture);
  });

  it('changes nothing without places', () => {
    const r = contentForOpenPlaces({ floor, themes, places: [], open: new Set() });
    expect(r.floor).toEqual(floor);
    expect(r.themes).toEqual(themes);
  });
});
