# ADR-0064: "Your mistakes" with "Practise these", and practising and testing each level

- Status: **Proposed** (9 Dec 2026). Built from two owner requests of the same day: "Mistakes list + retry" and "in
  Library I want to practise the grammar and vocabulary of each level and as well to test — which should have been in
  Practice". Waits for the owner's confirmation (open questions below).
- Touches: ALGORITHMS §0 (`DRILL`, `ENGINE_PARAMS_VERSION` 11), new §13a, §5 (strict avoid list), §8.1 rule 6 (applied
  to rounds), §26.2 (level band as a challenge scope); UI_SPEC §2, §3.19, §3.17a. No schema change, no Dexie version,
  no backup change.

## Context
After ADR-0063 the verdicts are fair and calm, but a miss disappears once the feedback panel closes. The learner wants
to look at recent slips again and practise them; and wants to practise or test one level (JLPT N5…N1, CEFR A1…C1,
whatever the pack's Library declares) from the Library, where the levels are shown.

## Decision
1. **The list is derived, not stored.** `deriveMistakes` (core, pure) reads the append-only review log: a miss is a
   typed answer marked wrong (kinds review, audit, transfer; not pretest, probe, challenge, quiz), not voided by "I was
   right", in the last 28 days (`ERROR_FOCUS_WINDOW_DAYS`, reused). The typed answer is already on every event
   (`response.text`, DATA_MODEL §4), so **no new field, no Dexie version and no backup change** were needed. The right
   form and the sentence are rebuilt from the pack (the event's context, `buildRecallTask`); the one-line why is the
   unit's task cue (pattern + meaning, as "Show the pattern" gives it) or its meaning, in the app language (ADR-0059).
   Nothing about reasons is stored.
2. **Fixed.** A miss drops off once the same unit and facet is answered right **on its own** (no hint, no word pieces,
   no override) in **another** context. A unit whose misses are all fixed moves to a calm "Got it since" list with a ✓.
   No counts, no dates, no red, no "overdue".
3. **"Practise these"** asks each open unit (newest first, at most `DRILL.items` = 8) once, on the facet of its newest
   miss, in a practice context that is none of the contexts it was missed in and not one with the same sentence
   (`rotateContext.avoidIds`, strict). Different contexts carry other inflections/persons/tenses where the pack has
   them. A unit with no other practice context is left out. Answers go through `SeedRunner.submit`: normal grading,
   FSRS, §26.4 misconception and the §14 rescue sheet. A missed item is **not** re-asked inside the round (it is
   already in the list; this also keeps "never the identical sentence" strict).
4. **Mastery stays honest.** A round is a block (§8.1 rule 6): its answers are mastery-eligible only when it mixes ≥ 2
   clusters (`isMixedBlock`); a single-cluster round is like the remedial block and never eligible (the end screen says
   so). The §8.2 gap and context rules are unchanged, so a same-day repeat never adds a recall. Spec clarification:
   ALGORITHMS §13a.
5. **Reuse, not a second error bank.** §13's bank stays the writer for writing/conversation feedback, the review-path
   misconception row and error clozes; the list only reuses its normaliser. §14 runs unchanged inside rounds.
6. **Levels.** The level of a unit is the Library's own rule (`libraryLevelOf` on the unit's difficulty). Each chosen
   level in the Library (and every level on `#/levels/:lang`, reached from Practice → "Practise by level") offers:
   *Practise grammar* / *Practise vocabulary* (rounds over up to 8 **met** units of that level, weakest first, normal
   grading as in 3–4), *Grammar quiz* (the ADR-0061 quiz limited to the level's met grammar points; never mastery) and
   *Test this level* (the §26.2 challenge with the level's band as scope, `levelBand`; challenge events, never mastery;
   its 7-day cooldown is per level). Units not met yet start through **"Start new ones of this level in a lesson"**:
   a normal lesson whose plan is limited to that level and part (`plan({ focus })`: frontier, §26.1 first encounter,
   §15 budget and the immersion floor unchanged; no audits mixed in).
7. Rounds, like the quiz and the challenge, sit **outside the session plan** (no immersion-floor slots) and record no
   session row. Word pieces are not offered in rounds (typed only; "Show the pattern" counts as a hint as usual).

## Consequences
- Learners see recent slips calmly and can practise them in fresh sentences; mistakes made before this change show too
  (the log already had the answers).
- Bundle: the screens are one lazy chunk; the install precache is 1595.9 KB of 1600 KB, so the next feature needs room.

## Open questions for the owner
1. Rounds outside the session plan have no immersion-floor moment (as for the quiz and the challenge). Fine, or should
   "Practise these" run as a short focused lesson with the floor (longer, ~5 min)?
2. ~~"I don't know" answers (empty) are not listed as mistakes. Include them?~~ Decided below.
3. Fixed groups stay in "Got it since" until their misses are 28 days old. Hide them sooner?

**Owner decision, 9 Dec 2026:** the precached-install budget rises from 1600 KB to 1650 KB, because this feature (+20 KB) and the on-device AI (ADR-0066, +17 KB) together reached 1613 KB. The first-screen budget (150 KB) is unchanged.

**Owner decision, 9 Dec 2026:** "I don't know" answers count as mistakes. An empty answer marked wrong — "I don't know" in a pretest, or a blank review/audit/transfer answer — is listed with "You said: I don't know" and the right forms, and joins "Practise these". A pretest guess with text is still not a mistake (a first guess before teaching). It drops off the same way: a right answer on its own in another context.
