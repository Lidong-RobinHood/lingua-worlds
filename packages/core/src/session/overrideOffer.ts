// ALGORITHMS §3 "I was right" override, clarified (learner verification, 3 Dec 2026; tightened after the learner check
// of 9 Dec 2026): the override is offered after a miss only when the answer is near an accepted answer — at least half
// of the letters of the longer of the two (counted with repeats, after the pack's normalisation) are shared. "zzz",
// "bonjour" for "Como" or "Fleisch" for "meat" are not offered it. Script-agnostic (characters, not a word list).

const letters = (s: string) => [...s].filter((c) => /[\p{L}\p{N}]/u.test(c));

/** Share of letters two strings have in common (multiset intersection ÷ the longer length); 0 when either is empty. */
export function letterOverlap(a: string, b: string): number {
  const xs = letters(a);
  const ys = letters(b);
  if (!xs.length || !ys.length) return 0;
  const pool = new Map<string, number>();
  for (const c of ys) pool.set(c, (pool.get(c) ?? 0) + 1);
  let shared = 0;
  for (const c of xs) {
    const n = pool.get(c) ?? 0;
    if (n > 0) {
      shared++;
      pool.set(c, n - 1);
    }
  }
  return shared / Math.max(xs.length, ys.length);
}

/** Minimum `letterOverlap` with an accepted answer for the "I was right" link. */
export const OVERRIDE_MIN_OVERLAP = 0.5;

export function overrideOffered(response: string, expected: readonly string[], fold: (s: string) => string): boolean {
  const r = fold(response);
  return expected.some((e) => letterOverlap(r, fold(e)) >= OVERRIDE_MIN_OVERLAP);
}
