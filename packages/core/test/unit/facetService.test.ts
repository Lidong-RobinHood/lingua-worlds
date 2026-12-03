// ALGORITHMS §2 facets, introduction and unlocking (unit tests 1–6).
import { describe, expect, it } from 'vitest';
import { facetPlan, introduceFacets, masteryFacetsOf, newCardRow, unlockAfterApply } from '../../src';
import type { CardRow, FacetUnit } from '../../src';

const NOW = new Date(Date.UTC(2026, 0, 10, 9));
const card = (unitId: string, facet: CardRow['facet'], status: CardRow['status'], stability = 0): CardRow => ({ ...newCardRow('p1', unitId, facet, NOW, status), stability });
const byFacet = (cards: CardRow[]) => Object.fromEntries(cards.map((c) => [c.facet, c.status]));

describe('facetPlan (§2.2)', () => {
  it('1. active lexeme: R at 6.9 d unlocks nothing; at 7.0 d L and W become ready, S stays locked', () => {
    const u: FacetUnit = { id: 'u', kind: 'lexeme', active: true };
    const cards = introduceFacets(u, 'p1', NOW, {});
    expect(unlockAfterApply(u, { ...cards[0]!, stability: 6.9 }, cards, NOW, {})).toEqual([]);
    const changed = unlockAfterApply(u, { ...cards[0]!, stability: 7.0 }, cards, NOW, {});
    expect(changed.map((c) => [c.facet, c.status])).toEqual([['L', 'ready'], ['W', 'ready']]);
    expect(changed[0]!.unlockedAt).toBe(NOW.getTime());
  });
  it('W → S unlocks once W is stable', () => {
    const u: FacetUnit = { id: 'u', kind: 'lexeme', active: true };
    const cards = [card('u', 'R', 'active', 10), card('u', 'W', 'active', 7), card('u', 'S', 'locked')];
    expect(unlockAfterApply(u, cards[1]!, cards, NOW, {}).map((c) => c.facet)).toEqual(['S']);
  });
  it('2. variant: V stays locked while the base unit is not mastered, even with D ≥ 7 d', () => {
    const u: FacetUnit = { id: 'v', kind: 'variant' };
    const cards = introduceFacets(u, 'p1', NOW, {});
    const d = { ...cards.find((c) => c.facet === 'D')!, stability: 9 };
    expect(unlockAfterApply(u, d, cards, NOW, { productionAllowed: () => false })).toEqual([]);
    expect(unlockAfterApply(u, d, cards, NOW, { productionAllowed: () => true }).map((c) => c.facet)).toEqual(['V']);
  });
  it('3. recognitionOnly grammar never creates W/S cards', () => {
    const cards = introduceFacets({ id: 'g', kind: 'grammar', recognitionOnly: true }, 'p1', NOW, {});
    expect(byFacet(cards)).toEqual({ R: 'active', L: 'locked' });
  });
  it('4. lexeme: 1 active (R) + 3 locked (L, W, S) when active; 1 locked (L) when not', () => {
    expect(byFacet(introduceFacets({ id: 'a', kind: 'lexeme', active: true }, 'p1', NOW, {}))).toEqual({ R: 'active', L: 'locked', W: 'locked', S: 'locked' });
    expect(byFacet(introduceFacets({ id: 'b', kind: 'lexeme' }, 'p1', NOW, {}))).toEqual({ R: 'active', L: 'locked' });
  });
  it('5. listening-first entry: L active and R locked behind L', () => {
    const u: FacetUnit = { id: 'a', kind: 'lexeme' };
    const cards = introduceFacets(u, 'p1', NOW, { lexemeEntry: 'listen' });
    expect(byFacet(cards)).toEqual({ L: 'active', R: 'locked' });
    expect(unlockAfterApply(u, { ...cards[0]!, stability: 7 }, cards, NOW, { lexemeEntry: 'listen' }).map((c) => c.facet)).toEqual(['R']);
    // grammar entry stays W
    expect(introduceFacets({ id: 'g', kind: 'grammar' }, 'p1', NOW, { lexemeEntry: 'listen' })[0]!.facet).toBe('W');
  });
  it('6. S is never a unit-mastery facet (spoken track)', () => {
    for (const kind of ['lexeme', 'chunk', 'grammar', 'variant'] as const) {
      expect(masteryFacetsOf({ id: 'x', kind, active: true }, { productionAllowed: () => true })).not.toContain('S');
    }
    expect(masteryFacetsOf({ id: 'x', kind: 'lexeme', active: true }, {})).toEqual(['R', 'W']);
    expect(masteryFacetsOf({ id: 'x', kind: 'chunk' }, {})).toEqual(['R', 'W']);
    expect(masteryFacetsOf({ id: 'x', kind: 'variant' }, { productionAllowed: () => true })).toEqual(['D', 'V']);
    expect(masteryFacetsOf({ id: 'x', kind: 'variant' }, {})).toEqual(['D']);
  });
  it('the other kinds follow the table', () => {
    expect(facetPlan({ id: 's', kind: 'script' }, {}).all).toEqual(['R']);
    expect(facetPlan({ id: 's', kind: 'script' }, { handwriting: true }).unlocks).toEqual({ R: ['H'] });
    expect(facetPlan({ id: 'p', kind: 'pron' }, {})).toMatchObject({ entry: ['A'], unlocks: { A: ['S'] }, mastery: ['A'] });
    expect(facetPlan({ id: 'v', kind: 'variant' }, {}).entry).toEqual(['D', 'R']);
    expect(facetPlan({ id: 'c', kind: 'culture' }, {})).toMatchObject({ entry: ['C'], all: ['C'] });
    expect(facetPlan({ id: 'c', kind: 'pragmatics' }, {})).toMatchObject({ entry: ['P'], all: ['P'] });
    expect(facetPlan({ id: 'c', kind: 'proverb' }, {}).all).toEqual(['R']);
    expect(facetPlan({ id: 'c', kind: 'proverb', kept: true }, {}).unlocks).toEqual({ R: ['W'] });
    expect(facetPlan({ id: 'c', kind: 'errorCloze' }, {}).all).toEqual(['W']);
    expect(facetPlan({ id: 'c', kind: 'mined', active: true }, {}).unlocks).toEqual({ R: ['L', 'W'] });
    expect(facetPlan({ id: 'g', kind: 'grammar' }, {})).toMatchObject({ entry: ['W'], unlocks: { W: ['L', 'S'] }, mastery: ['W'] });
  });
  it('only locked targets are unlocked (ready/active cards are left alone)', () => {
    const u: FacetUnit = { id: 'u', kind: 'lexeme', active: true };
    const cards = [card('u', 'R', 'active', 8), card('u', 'L', 'active'), card('u', 'W', 'ready'), card('u', 'S', 'locked')];
    expect(unlockAfterApply(u, cards[0]!, cards, NOW, {})).toEqual([]);
  });
});
