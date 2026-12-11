// Learner check round 6 (N6): the Journal ticket with no steps today. The usual cause: today's new-item budget
// (ALGORITHMS §15) is met and every review is scheduled for later. The ticket then says when the next review is ready.

/** The earliest review still to come (active cards due after `now`), and whether it is today, tomorrow or later. */
export function nextReady(cards: readonly { due: number; status: string }[], now: number, dayKey: (ts: number) => string): { when: 'today' | 'tomorrow' | 'later'; at: number } | undefined {
  let at: number | undefined;
  for (const c of cards) if (c.status === 'active' && c.due > now && (at === undefined || c.due < at)) at = c.due;
  if (at === undefined) return undefined;
  const d = dayKey(at);
  if (d === dayKey(now)) return { when: 'today', at };
  return { when: d === dayKey(now + 86_400_000) ? 'tomorrow' : 'later', at };
}
