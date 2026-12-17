// ADR-0083: the stamp moment's main action and the hop's sound.
import { describe, expect, it } from 'vitest';
import { HOME_PREFS, hopSound, stampAction } from './board';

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
