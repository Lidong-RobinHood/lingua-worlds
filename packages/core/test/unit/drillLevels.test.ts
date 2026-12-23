// ADR-0064 Library level helpers: a level's units follow the Library's own rule (`libraryLevelOf`), and its test band
// (§26.2 scope, inclusive both ends) holds exactly those units.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { levelBand, levelUnitIds, libraryLevelOf, unitsInScope } from '../../src';
import type { ChallengeUnit, LibraryLevelBand } from '../../src';

const LEVELS: LibraryLevelBand[] = [{ label: 'L2', upTo: 44 }, { label: 'L1', upTo: 24 }, { label: 'L3', upTo: 62 }];

describe('levelUnitIds', () => {
  const rows = [
    { id: 'g1', kind: 'grammar', difficulty: 3 },
    { id: 'w1', kind: 'lexeme', difficulty: 24 },
    { id: 'g2', kind: 'grammar', difficulty: 25 },
    { id: 'c1', kind: 'chunk', difficulty: 10 },
    { id: 'g3', kind: 'grammar', difficulty: 90 },
  ];
  it('takes the level of the Library (above the last level → the last) and the part (words = lexemes)', () => {
    expect(levelUnitIds(rows, LEVELS, 'L1')).toEqual(['g1', 'w1', 'c1']);
    expect(levelUnitIds(rows, LEVELS, 'L1', 'grammar')).toEqual(['g1', 'c1']);
    expect(levelUnitIds(rows, LEVELS, 'L1', 'words')).toEqual(['w1']);
    expect(levelUnitIds(rows, LEVELS, 'L3')).toEqual(['g3']);
    expect(levelUnitIds(rows, LEVELS, 'nope')).toEqual([]);
  });
});

describe('levelBand', () => {
  it('the challenge scope of a level holds exactly the units the Library puts in that level, on the 0–top scale (property, 300 runs)', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 1080 }), { minLength: 1, maxLength: 30 }), fc.constantFrom('L1', 'L2', 'L3'), (ds, label) => {
        const units = ds.map((d, k) => ({ id: `u${k}`, difficulty: d / 10, entryFacet: 'W', introduced: false, mastered: false, prereqs: [] }) as unknown as ChallengeUnit);
        const band = levelBand(label, LEVELS, 108);
        const got = unitsInScope(units, { band }).map((u) => u.id);
        expect(got).toEqual(units.filter((u) => libraryLevelOf(u.difficulty, LEVELS) === label).map((u) => u.id));
      }),
      { numRuns: 300 },
    );
  });
  it('first level starts at 0; the last reaches the top of the scale', () => {
    expect(levelBand('L1', LEVELS, 108)).toEqual([0, 24]);
    expect(levelBand('L2', LEVELS, 108)).toEqual([24.001, 44]);
    expect(levelBand('L3', LEVELS, 108)).toEqual([44.001, 108]);
  });
});
