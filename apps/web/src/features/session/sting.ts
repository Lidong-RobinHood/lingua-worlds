// ADR-0082 (owner 17 Dec 2026, design A): each new lesson card arrives with a short musical sting whose pitch rises with
// the lesson's progress (the notes are in the Sfx adapter). Golden rule 7: a lesson opens on the target-language voice,
// so the first card and any opening scene never get one. Where reward sounds are not allowed (sound off, the car,
// audio-only contexts — `rewardSoundAllowed`) there is none either.
import { progressOf } from './sessionStats';

/** The sting for card `i`: its step among the planned cards (re-asks do not grow the total), or none. */
export function stingFor(items: readonly { id: string; kind: string }[], i: number, allowed: boolean): { step: number; total: number } | undefined {
  const item = items[i];
  if (!allowed || i <= 0 || !item || item.kind === 'opener') return undefined;
  const p = progressOf(items, i);
  return { step: p.done, total: p.total };
}
