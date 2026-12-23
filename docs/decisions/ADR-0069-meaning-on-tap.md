# ADR-0069 — The sentence meaning is shown on tap and counts as a hint

- Status: Accepted (owner, 10 Dec 2026)
- Context: ADR-0059 (help ladder, step 1), UI_SPEC §3.3 (cue line), ALGORITHMS §3.3 (hints cap the rating), owner test feedback

## Context
On "Complete the sentence" the meaning of the whole sentence in the app language stood under the sentence from the start. The owner found that it gives the answer away: the learner reads the translation instead of the sentence.

## Decision
The meaning is hidden behind a "Show the meaning" button under the sentence. The first tap shows it and counts as a hint (`hintsUsed`), so a right answer is rated at most Hard and is not mastery-eligible, like the pattern tip. Meaning-recall cards (where the meaning is the answer) are unchanged, and the feedback screen still shows the meaning after every answer.

## Consequences
- A learner who needs the meaning still gets it, at the honest cost of a hint.
- Test: `apps/web/e2e/task-cards.spec.ts` (help ladder, step 2b: hidden, revealed, event with `hintsUsed: 1`, rating 2).
