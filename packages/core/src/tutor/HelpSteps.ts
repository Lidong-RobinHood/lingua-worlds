// ADR-0093 addendum: when the learner is stuck, help comes in steps (pure; reusable by the coming spoken call).
//   0 nothing   1 the partner says the line again   2 the first word or two of a possible reply   3 a whole line
// A step is reached by waiting (no input for `afterMs[k-1]`), by replies the partner did not understand (k misses), or by
// asking ("I'm stuck", one step at a time, never straight to 3). The state only ever goes up within a turn.
import { HELP_STEPS } from '../config/defaults';
import type { Clock } from '../ports/platform';

export interface HelpState {
  /** when the partner finished speaking / the last key or word came in (ms, from the injected clock) */
  since: number;
  /** replies the partner did not understand in this turn */
  misses: number;
  /** the highest step already shown (asking raises it by one) */
  shown: number;
}

export type HelpStep = 0 | 1 | 2 | 3;

export const startHelp = (clock: Clock): HelpState => ({ since: clock.now().getTime(), misses: 0, shown: 0 });
/** Any key or word resets the waiting time (not the steps already shown). */
export const touchHelp = (s: HelpState, clock: Clock): HelpState => ({ ...s, since: clock.now().getTime() });
export const missHelp = (s: HelpState, clock: Clock): HelpState => ({ ...s, misses: s.misses + 1, since: clock.now().getTime() });

/** The step the learner should see now (never lower than one already shown). */
export function helpStep(s: HelpState, clock: Clock, cfg: typeof HELP_STEPS = HELP_STEPS): HelpStep {
  const waited = clock.now().getTime() - s.since;
  const byTime = cfg.afterMs.filter((ms) => waited >= ms).length;
  return Math.min(3, Math.max(s.shown, byTime, s.misses)) as HelpStep;
}

/** "I'm stuck": one step up from what is shown, never straight to the whole line. */
export function askHelp(s: HelpState, clock: Clock): { state: HelpState; step: HelpStep } {
  const next = Math.min(3, helpStep(s, clock) + 1) as HelpStep;
  return { state: { ...s, shown: next }, step: next };
}

/** Records that a step was shown (so a later timer or miss never shows a lower one). */
export const shownHelp = (s: HelpState, step: HelpStep): HelpState => (step > s.shown ? { ...s, shown: step } : s);

/** Step 2: the first word or two of a line (characters for scripts without spaces: pass `chars`). */
export function startOfLine(words: readonly string[], chars: boolean, cfg: typeof HELP_STEPS = HELP_STEPS): string {
  return chars ? words.slice(0, cfg.startChars).join('') : words.slice(0, cfg.startWords).join(' ');
}
