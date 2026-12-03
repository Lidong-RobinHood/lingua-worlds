// ADR-0048 addendum (owner decision, 3 Dec 2026): mascot reactions at key moments. The first right answer of a session
// and every STREAK_CHEER right answers in a row get a celebration; other right answers a happy hop; "almost" a gentle,
// encouraging pose. Purely visual: the run is never shown as a number and a miss loses nothing on screen (rule 11).
import type { MascotExpression, MascotReaction } from '@lw/core';

/** Right answers in a row that earn a celebration (presentation only, not an engine parameter). */
export const STREAK_CHEER = 3;

export interface MoodState {
  wins: number;
  run: number;
}

export const startMood = (): MoodState => ({ wins: 0, run: 0 });

export function nextMoodState(s: MoodState, correct: boolean): MoodState {
  return correct ? { wins: s.wins + 1, run: s.run + 1 } : { wins: s.wins, run: 0 };
}

export function mascotMood(s: MoodState, correct: boolean): { expression: MascotExpression; reaction: MascotReaction } {
  if (!correct) return { expression: 'oops-kind', reaction: 'react-retry' };
  if (s.wins === 1 || (s.run > 0 && s.run % STREAK_CHEER === 0)) return { expression: 'wow', reaction: 'celebrate' };
  return { expression: 'happy', reaction: 'react-correct' };
}
