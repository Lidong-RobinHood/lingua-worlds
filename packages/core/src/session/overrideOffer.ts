// ALGORITHMS §3 "I was right" override, clarified (learner verification, 3 Dec 2026): the override is offered after a
// miss unless the answer shares no letter or character with any accepted answer after the pack's normalisation —
// a cheap guard against offering "I was right" for clearly unrelated input such as "zzz". Script-agnostic.

const letters = (s: string) => new Set([...s].filter((c) => /[\p{L}\p{N}]/u.test(c)));

export function overrideOffered(response: string, expected: readonly string[], fold: (s: string) => string): boolean {
  const r = letters(fold(response));
  if (r.size === 0) return false;
  return expected.some((e) => [...letters(fold(e))].some((c) => r.has(c)));
}
