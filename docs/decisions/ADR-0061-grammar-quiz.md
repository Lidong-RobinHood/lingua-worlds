# ADR-0061: Grammar quiz in Practice — multiple choice that "counts a little" (amends golden rule 6 "MC only for perception")

- Status: **Accepted** — owner decision of 9 Dec 2026: the five question types below, for every pack (ja, fr and es as
  the proof), and on counting: **"Counts a little"**. Decision 4b (a miss never starts "needs refresh" or revokes) is
  the conservative reading drafted with it and waits for the owner's confirmation.
- Amends: CLAUDE.md golden rule 6; ALGORITHMS §0, §3.3, §8.1 rule 2, §8.2; LANGUAGE_PACK_SPEC §3.13 (`mockOnly`),
  §3.13a, §7; ADR-0005 (MC only in Mock-Exam mode); ADR-0028 (JLPT ★ ordering `mockOnly`); DATA_MODEL `EvidenceKind`.
  Modelled on ADR-0047 (word pieces as an easier step).

## Context
The owner asked for grammar exercises "in the style of" JLPT-prep channels (for example Chika Sensei's Japanese
Academy): short multiple-choice questions with an explanation of why the right answer fits and why the others do not.
Golden rule 6 and ADR-0005 allowed multiple choice only for perception tasks and in Mock-Exam mode, where it never
touches reviews. The owner wants the quiz to "count a little" toward reviews, while mastery stays honest.

Only the *style* is borrowed. Every question, explanation, name and picture is our own; nothing is copied from any
channel, book or exam paper.

## Decision
1. **A "Grammar quiz" entry in Practice** (UI_SPEC §3.19 Play shelf), one per study language. A round is
   `QUIZ.items` (8) questions that mix the five types, drawn only from grammar units the learner has met (the unit has
   an active card) — at most one question per unit while there are enough units. It is not part of the session
   planner, the immersion floor, the commute player or car/audio mode (screen only, on the learner's tap).
2. **Five question types** (pack data, LANGUAGE_PACK_SPEC §3.17g):
   - `choose` — *Choose the grammar*: a sentence with a gap and 3–4 grammar options; afterwards a short note on why the
     right one fits and why each other one does not.
   - `nuance` — *Which nuance fits*: two or three similar points (はずがない / わけがない, imparfait / passé composé,
     ser / estar, por / para …) and a short situation in the app language; afterwards a compact comparison.
   - `order` — *Sentence order (★)*: four pieces go into the gap in the right order; the learner builds the order by
     tapping the pieces, and the answer counts as right when the piece at the ★ position is right (JLPT 並べ替え style;
     word order in French and Spanish). This lifts the ADR-0028 `mockOnly` flag **for this practice mode only**: the
     task catalogue rule of LANGUAGE_PACK_SPEC §3.13 is unchanged for session tasks.
   - `particle` — *Particle / small word*: は / が / に / で / を; à / de / en; por / para, a / en …
   - `mistake` — *Spot the mistake*: a sentence with one wrong grammar form; the learner taps the wrong part (whole
     words or particles, never single letters), then sees the correct form.
3. **Near-miss distractors only.** Every wrong option is a plausible confusion (a similar grammar point, the particle
   learners mix up, the other tense or mood). `choose` items carry a note per option that names the confusion; the pack
   check rejects duplicate options and missing notes. Explanations are in every app language (en / de / zh); the
   target-language content carries its `lang`.
4. **Evidence — "counts a little" (honest mastery kept).** Each answer is one append-only `ReviewEvent` of the new kind
   **`quiz`** (`taskType` `quiz.<type>`, `taskFormat` `choice`, `contextId` = the quiz item id) on the grammar unit's
   entry card (facet W, or R for a recognition-only unit), written together with the card in one transaction and
   replayable like every rated event:
   a. a right answer = rating 2 (Hard) at weight `EVIDENCE_WEIGHT.quiz` (0.5);
   b. a wrong answer = rating 1 (Again) at weight `EVIDENCE_WEIGHT.quizMiss` (0.5) — **but a quiz miss never starts
      "needs refresh" and never revokes mastery by itself** (ALGORITHMS §8.2); only typed or spoken recalls and audits do;
   c. never mastery-eligible, never a recall for the "2 eligible recalls ≥ 7 days apart" rule, never a transfer use,
      never a misconception flag (there is no sure / not sure choice on a quiz question).
   FSRS has no partial ratings: the weight lowers the effect on the level estimate (§6.1, with the multiple-choice
   guess rate); on the review schedule a quiz answer is a normal Hard or Again, so a missed point comes back sooner.
   Like any rated event, a quiz answer also counts as the unit's latest rating for the 7-day gap of the next recall.
5. **No guilt.** No hearts, no red, no score shaming: the end screen says how many were right in neutral words, with no
   colour judgement; feedback is calm ("Not quite" in amber, never red).
6. **Defaults** (ALGORITHMS §0): `EVIDENCE_WEIGHT.quiz` 0.5, `EVIDENCE_WEIGHT.quizMiss` 0.5, `QUIZ` `{items: 8}`;
   `ENGINE_PARAMS_VERSION` 10.

## Consequences
- Multiple choice now exists in three places: perception tasks, Mock-Exam mode (no FSRS) and the grammar quiz (FSRS
  "a little", never mastery). Golden rule 6 names the exception in one clause, like ADR-0047.
- `EvidenceKind` gains `'quiz'`; no index change, so no Dexie version bump (old events stay valid; backups carry the
  new kind as data).
- Pack data: `content/quiz/quiz.json` per pack with its own Zod schema (`@lw/core/quiz-schema`, tools and tests only;
  the app never loads Zod for it), loaded on demand and not counted in the install budget. All items are AI-drafted
  (`review: "ai-draft"`) until a native speaker checks them.
- Install budget: owner decision 9 Dec 2026: install budget 1600 KB (was 1536 KB) to make room for grammar quizzes,
  mistakes list and level practice (UI_SPEC §10, `tools/scripts/check-bundle.mjs`); initial JS stays 150 KB.
- ES proof: the Spanish pack ships the same five types with Spanish data; the checker golden tests run for es, fr and ja.

## Not chosen
- *Counts as a recall* (the quiz feeding mastery): recognition among given options is not unaided production.
- *No effect at all* (like Mock-Exam): the owner wanted the quiz to count a little.
- *Quiz in the session planner*: sessions stay production-first; the quiz is an extra on the learner's tap.

## Open (owner)
- Confirm 4b: should a quiz miss on a mastered point start "needs refresh" like a review miss? (Drafted: no.)
- A per-unit "Quiz this point" button on the Trip step sheet is left for later (the Trip screen was being changed in
  parallel).
