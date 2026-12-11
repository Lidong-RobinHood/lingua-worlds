// ADR-0077 (owner, 10 Dec 2026): a short script course before the first lessons of a pack whose writing system must be
// learned first (e.g. kana): the chart in small groups, one memory picture (mnemonic) and an example word per character,
// the sound, and quick practice — "hear it, pick it" (a perception task with near-miss options from the same group,
// golden rule 6) and "see it, type it" (the sound in Latin letters). Optional, always available later as a guide.
// It writes no review evidence: only which groups were practised (a profile setting), so it never touches FSRS or mastery.
import { SCRIPT_COURSE } from '../config/defaults';
import type { Rng } from '../ports/platform';

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export interface ScriptChar {
  char: string;
  /** How it sounds, in Latin letters (the pack's romanisation). */
  sound: string;
  /** Other accepted spellings of the sound (e.g. another romanisation system). */
  accept?: string[];
  mnemonic: Record<string, string>;
  word: { text: string; sound: string; gloss: Record<string, string> };
}
export interface ScriptGroup {
  id: string;
  /** Pack-defined script id (e.g. two syllabaries); labels are pack data. */
  script: string;
  label: Record<string, string>;
  chars: ScriptChar[];
}
export interface ScriptCourse {
  /** Script ids in teaching order, each with its name per app language. */
  scripts: { id: string; name: Record<string, string> }[];
  groups: ScriptGroup[];
}

export type ScriptQuestion = { mode: 'pick'; target: ScriptChar; options: string[] } | { mode: 'type'; target: ScriptChar };

/** Practice for one group: every character once as "hear it, pick it" and once as "see it, type it", shuffled. Options
 * are 4 characters of the same group (filled from the neighbouring groups of the same script when it is smaller). */
export function groupPractice(course: ScriptCourse, groupId: string, rng: Rng): ScriptQuestion[] {
  const gi = course.groups.findIndex((g) => g.id === groupId);
  const g = course.groups[gi];
  if (!g) return [];
  const same = course.groups.filter((x) => x.script === g.script);
  const near = [...g.chars, ...same.filter((x) => x.id !== g.id).sort((a, b) => Math.abs(course.groups.indexOf(a) - gi) - Math.abs(course.groups.indexOf(b) - gi)).flatMap((x) => x.chars)];
  const pool = [...new Map(near.map((c) => [c.char, c])).values()];
  const qs: ScriptQuestion[] = g.chars.flatMap((c) => {
    const others = shuffle(
      pool.filter((x) => x.char !== c.char && x.sound !== c.sound).slice(0, Math.max(3, g.chars.length - 1)),
      rng,
    ).slice(0, 3);
    return [
      { mode: 'pick' as const, target: c, options: shuffle([c.char, ...others.map((x) => x.char)], rng) },
      { mode: 'type' as const, target: c },
    ];
  });
  return shuffle(qs, rng);
}

/** A typed sound is right when it equals the sound or an accepted spelling (case and spaces ignored). */
export function soundMatches(answer: string, c: Pick<ScriptChar, 'sound' | 'accept'>): boolean {
  const a = answer.trim().toLowerCase().replace(/\s+/g, '');
  return !!a && [c.sound, ...(c.accept ?? [])].some((x) => x.toLowerCase() === a);
}

/** A group counts as practised at `SCRIPT_COURSE.passShare` right first answers. */
export const groupPassed = (right: number, total: number, share: number = SCRIPT_COURSE.passShare): boolean => total > 0 && right / total >= share;
