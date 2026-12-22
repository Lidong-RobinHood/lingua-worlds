// ADR-0098: the small shared contract of everything the learner can talk to: the authored dialogue (`DialogueRunner`), the
// built-in small talk (`ChatEngine`) and the model chat (`ModelChat`, in core/ai). The spoken video call that is planned
// will drive any of them through these four methods and show its own view; no engine knows about screens.
//   say()   what the partner says now (the lines to play and show; it never changes between calls until `hear` moves on)
//   hear()  a learner line (typed, or the text of what was spoken) → what happened (a new partner turn, a "did you mean…?",
//           an honest "I did not understand", a help step). Built-in engines answer at once, a model answers later (Promise).
//   help()  raise the stuck-help to a step (HelpSteps: 1 say it again, 2 first words of a possible reply, 3 a whole line);
//           never lower, never straight to 3; nothing is suggested before it is called.
//   end()   the end report (counts only; no score, no review evidence, no mastery: golden rule 6)
import type { TutorText } from './types';

export interface PartnerRunner<Heard = unknown, Helped = unknown, Ended = unknown> {
  /** true once the partner has said goodbye or the talk reached an end node */
  readonly ended: boolean;
  say(): readonly TutorText[];
  hear(line: string): Heard | Promise<Heard>;
  help(step: number): Helped;
  end(): Ended;
}
