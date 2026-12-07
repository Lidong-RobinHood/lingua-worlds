// Finish-screen counters (UI_SPEC §3.3 session end). ADR-0047: an answer built from word pieces is an easier step,
// so it is never counted as a retrieval; it is counted apart. `recalled` (the finish screen's number) counts only
// checked-correct typed answers; `retrievals` counts every typed attempt (the session block's item count).
export interface SessionStats {
  retrievals: number;
  recalled: number;
  fresh: number;
  pieces: number;
}

export const emptyStats = (): SessionStats => ({ retrievals: 0, recalled: 0, fresh: 0, pieces: 0 });

export function countAnswer(s: SessionStats, a: { format: 'typed' | 'pieces'; isNew: boolean; correct: boolean }): SessionStats {
  if (a.format === 'pieces') return { ...s, pieces: s.pieces + 1, fresh: s.fresh + (a.isNew ? 1 : 0) };
  return { ...s, retrievals: s.retrievals + 1, recalled: s.recalled + (a.correct ? 1 : 0), fresh: s.fresh + (a.isNew ? 1 : 0) };
}

/** "I was right" (UI_SPEC §3.3) on a typed miss: it is counted as recalled after all. */
export function countOverride(s: SessionStats): SessionStats {
  return { ...s, recalled: Math.min(s.retrievals, s.recalled + 1) };
}

/** Items added during the session (the §9.4 re-ask, the hooked re-test) — extras that do not move the progress bar. */
const isExtra = (id: string) => id.startsWith('reask:') || id.startsWith('retest:');

/**
 * UI_SPEC §3.3 thin progress "7 / 20": counted over the planned items only, so a re-ask added after a miss never
 * makes the total grow or the bar step back (learner check 7 Dec 2026). `at` = the current item (1-based, capped).
 */
export function progressOf(items: readonly { id: string }[], i: number): { at: number; done: number; total: number } {
  const total = items.filter((x) => !isExtra(x.id)).length;
  const done = items.slice(0, i).filter((x) => !isExtra(x.id)).length;
  return { at: Math.min(done + 1, total), done: Math.min(done, total), total };
}
