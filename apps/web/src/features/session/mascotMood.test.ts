// ADR-0048 addendum (owner decision, 3 Dec 2026): mascot reactions at key moments — the first win of a session, a run
// of right answers, and a gentle encouraging pose on "almost". Visual only: no counts, no streak copy (golden rule 11).
import { describe, expect, it } from 'vitest';
import { STREAK_CHEER, mascotMood, nextMoodState, startMood } from './mascotMood';

describe('mascot mood in a session', () => {
  it('the first right answer of the session is celebrated', () => {
    const s = nextMoodState(startMood(), true);
    expect(mascotMood(s, true)).toEqual({ expression: 'wow', reaction: 'celebrate' });
  });
  it('an ordinary right answer gets a happy hop', () => {
    let s = nextMoodState(startMood(), true);
    s = nextMoodState(s, false);
    s = nextMoodState(s, true);
    expect(mascotMood(s, true)).toEqual({ expression: 'happy', reaction: 'react-correct' });
  });
  it('a run of right answers is celebrated each time it reaches a multiple of the cheer length', () => {
    let s = startMood();
    const moods = [];
    for (let k = 0; k < STREAK_CHEER * 2; k++) {
      s = nextMoodState(s, true);
      moods.push(mascotMood(s, true).reaction);
    }
    expect(moods[STREAK_CHEER - 1]).toBe('celebrate');
    expect(moods[STREAK_CHEER * 2 - 1]).toBe('celebrate');
    expect(moods[1]).toBe('react-correct');
  });
  it('"almost" is a gentle encouraging pose and quietly restarts the run (nothing is lost on screen)', () => {
    let s = nextMoodState(startMood(), true);
    s = nextMoodState(s, true);
    s = nextMoodState(s, false);
    expect(s.run).toBe(0);
    expect(mascotMood(s, false)).toEqual({ expression: 'oops-kind', reaction: 'react-retry' });
  });
});
