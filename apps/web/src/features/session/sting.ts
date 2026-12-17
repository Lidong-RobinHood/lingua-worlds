// ADR-0082 (owner 17 Dec 2026, design A): each new lesson card arrives with a short musical sting whose pitch rises with
// the lesson's progress (the notes are in the Sfx adapter). Golden rule 7: a lesson opens on the target-language voice,
// so the first card shown and any opening scene never get one. Where reward sounds are not allowed (sound off, the car,
// audio-only contexts — `rewardSoundAllowed`) there is none either. The closing three-note run (the adapter plays it at
// step total − 1) belongs to the last planned card only: a re-ask or re-test, before or after it, gets the two notes.
import { isExtra, progressOf } from './sessionStats';

/**
 * The sting for card `i`: its step among the planned cards (re-asks do not grow the total), or none. `first` = the
 * index of the first card shown in this run of the lesson (a lesson picked up again may start further on).
 */
export function stingFor(items: readonly { id: string; kind: string }[], i: number, allowed: boolean, first = 0): { step: number; total: number } | undefined {
  const item = items[i];
  if (!allowed || i <= 0 || i <= first || !item || item.kind === 'opener') return undefined;
  const p = progressOf(items, i);
  if (!isExtra(item.id)) return { step: p.done, total: p.total };
  // an extra card: never the closing run (a lesson of one planned card has no room below it: no sting)
  return p.total >= 2 ? { step: Math.min(p.done, p.total - 2), total: p.total } : undefined;
}
