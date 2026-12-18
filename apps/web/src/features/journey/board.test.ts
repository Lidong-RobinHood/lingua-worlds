// ADR-0083: the stamp moment's main action and the hop's sound.
import { describe, expect, it } from 'vitest';
import { HOME_PREFS, boardHref, hopSound, longestWordEms, pageGroups, placeHref, stampAction } from './board';

describe('stampAction', () => {
  it('nothing to do in a screen lesson → the calm alternative, never a dead-end "Next stop"', () => {
    expect(stampAction(HOME_PREFS, 0)).toBe('rest');
    expect(stampAction(HOME_PREFS, 4)).toBe('next');
    expect(stampAction(HOME_PREFS, undefined)).toBe('next');
  });
  it('audio contexts always go on to the commute player', () => {
    expect(stampAction({ ...HOME_PREFS, context: 'walk' }, 0)).toBe('next');
  });
});

describe('hopSound', () => {
  it('only when the token moves on, reward sounds are allowed and motion is full', () => {
    expect(hopSound({ from: 0, at: 0.33 }, true, false)).toBe(true);
    expect(hopSound({ from: 1, at: 1 }, true, false)).toBe(false);
    expect(hopSound({ from: 0, at: 1 }, true, true)).toBe(false);
    expect(hopSound({ from: 0, at: 1 }, false, false)).toBe(false);
    expect(hopSound(undefined, true, false)).toBe(false);
  });
});

// ADR-0089 (owner decision 18 Dec 2026): one tap, one name — Board goes straight into the lesson at the place
describe('boardHref', () => {
  it('a screen context starts the lesson at the place at once (no place screen in between)', () => {
    expect(boardHref('xx', 'p1', { context: 'home', minutes: 5 })).toBe('/session/new?lang=xx&minutes=5&context=home&place=p1');
    expect(boardHref('xx', 'p 2', { context: 'desk', minutes: 15, sound: 'off' })).toBe('/session/new?lang=xx&minutes=15&context=desk&sound=off&place=p%202');
  });
  it('without a place: the plain lesson; audio contexts: the commute player', () => {
    expect(boardHref('xx', undefined, { context: 'home', minutes: 2 })).toBe('/session/new?lang=xx&minutes=2&context=home');
    expect(boardHref('xx', 'p1', { context: 'walk', minutes: 5, episode: 20 })).toBe('/commute?lang=xx&minutes=20&context=walk');
  });
  it('the place screen stays reachable by its own address (Trip, the ticket\'s city)', () => {
    expect(placeHref('xx', 'p1', { context: 'home', minutes: 5 })).toBe('/place/xx/p1?minutes=5&context=home');
    expect(placeHref('xx', 'p1', { context: 'car', minutes: 5, sound: 'off' })).toBe('/place/xx/p1?minutes=5&context=home&sound=off');
  });
});

describe('pageGroups (ADR-0091, Fable item 20)', () => {
  const page = (id: string, placeId: string, dayKey: string) => ({ id, placeId, dayKey });
  it('the same stamp on the same day is one page "×n"; another place or day starts a new page; order kept', () => {
    const g = pageGroups([page('1', 'v', 'd2'), page('2', 'v', 'd2'), page('3', 'v', 'd2'), page('4', 't', 'd2'), page('5', 'v', 'd1')]);
    expect(g.map((x) => [x.head.id, x.pages.length])).toEqual([
      ['1', 3],
      ['4', 1],
      ['5', 1],
    ]);
  });
});

describe('longestWordEms (ADR-0091, Fable item 1)', () => {
  it('measures the longest word; wide characters count one em', () => {
    expect(longestWordEms('Valencia')).toBeCloseTo(8 * 0.62);
    expect(longestWordEms('Saint-Jean de Luz')).toBeCloseTo(5 * 0.62);
    expect(longestWordEms('京都')).toBe(2);
    expect(longestWordEms('')).toBe(1);
  });
});
