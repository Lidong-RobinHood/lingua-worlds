// ADR-0091 (Fable item 5): the Trip's units by level band first, course order inside a band.
import { describe, expect, it } from 'vitest';
import { courseParts } from './tripUnits';

const u = (id: string, d: number, order: number, state: 'new' | 'learning' = 'new') => ({ id, row: { difficulty: d }, order, state });
const bands = [
  { label: 'A2', upTo: 44 },
  { label: 'A1', upTo: 24 },
];

describe('courseParts', () => {
  it('an A1 point never shares a part with a B-level one, whatever the course order says', () => {
    const units = [u('alphabet', 3, 0), u('pronouns', 8, 1), u('el cual', 70, 2), u('se impersonal', 43, 3), u('nouns', 9, 4), u('articles', 10, 5, 'learning')];
    const parts = courseParts(units, bands, 2, 2);
    expect(parts.map((p) => [p.level, p.n, p.steps.map((s) => s.units.map((x) => x.id))])).toEqual([
      ['A1', 1, [['alphabet', 'pronouns'], ['nouns', 'articles']]],
      ['A2', 1, [['el cual', 'se impersonal']]],
    ]);
    expect(parts[0]!.steps.map((s) => s.n)).toEqual([1, 2]);
    expect(parts[0]!.steps[1]!.state).toBe('learning');
    expect(parts[1]!.steps[0]!.band).toEqual([43, 70]);
  });
  it('without bands: one level, course order', () => {
    const parts = courseParts([u('b', 5, 1), u('a', 50, 0)], undefined, 8, 5);
    expect(parts).toHaveLength(1);
    expect(parts[0]!.level).toBeUndefined();
    expect(parts[0]!.steps[0]!.units.map((x) => x.id)).toEqual(['a', 'b']);
  });
});
