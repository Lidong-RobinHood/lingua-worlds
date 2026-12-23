# ADR-0096 — Revise what you know

- Status: Accepted (owner, 22 Dec 2026: "The learning should be addictive and I would like to revise it", confirmed as
  "a quick, fun revision mode in the app for words and grammar you have already met"; the new look of the Practice hub is
  still waiting for approval, so only one entry is added to it)
- Context: UI_SPEC §3.19, §3.19a; ALGORITHMS §0, §3.3, §8, §13a; ADR-0047, ADR-0061, ADR-0064; golden rules 5, 6, 11, 13

## Decision
1. **A cross-level round.** `DrillService.reviseRound` takes every unit with an active entry card (words and grammar, any
   level), ranks by `SchedulerService.retrievability` (weakest first), mixes in up to `REVISE.mistakes` (2) open mistakes
   of ADR-0064, asks a unit once, never a unit not met, and asks each in a sentence it was not missed in. Round size is
   `REVISE.items` = 5 (a named parameter; `ENGINE_PARAMS_VERSION` 21 → 22). A unit at or above `REVISE.strongAt` (0.95)
   without an open mistake is not drilled: when nothing is worth revising the screen says so and offers the next lesson.
2. **Evidence is the other drills' evidence.** Answers go through `SeedRunner.submit` (kind `review`, FSRS, §26.4, §14),
   event first, card cache after, in one transaction (golden rule 5); the log replays to the cards.
3. **Mastery: strictest reading.** ADR-0064 lets a drill round that mixes ≥ 2 clusters be mastery-eligible; the spec does
   not say it for this mode. Revise answers are never mastery-eligible (`submit({ neverEligible: true })`, an event with
   `masteryEligible = false`). Owner to confirm; making them eligible would be a one-line change plus a §8.2 context test.
4. **Pieces and "I don't know"** as in lessons: `SeedRunner.offerPieces` applies the ADR-0047 rule (screen, reviews below
   21 days of stability, a re-ask always; correct = Hard at weight 0.5, never eligible); "I don't know" is an empty
   answer. A missed item returns once, about three cards later, in another sentence (`reviseRetry`); no new lapse rule.
5. **The turn and the dots.** A CSS 3D turn (`rotateY`, no library, none with reduced motion), then "From memory" or
   "It comes back soon" and the sentence said once; five dots fill. "From memory" = right, typed, no hint, sure.
6. **End of round.** "n of 5 from memory"; one real fact (the from-memory answer whose stability grew most: its recall
   chance before, the days it now holds), "5 more" (prefetched, so it starts at once) and a quiet "Stop here". No streak.
7. **Entries.** A primary "Revise" button at the top of Practice, hidden until something is met (`metCount`). The Library
   keeps its four level buttons (replacing them would remove the level quiz and the level test; not a small change); the
   Journal has no slot for it in the spec, so none was added.
8. **Fixes from the Practice review (22 Dec 2026).** A level round, the level quiz and the level test return to the page
   that started them (`?from=`, local paths only); the kana practice field is a styled text input; the write list shows
   the prompt and its gloss on separate lines; level and mistake rounds offer "I don't know"; the exam says "nothing met
   yet" on opening instead of after Start.

## Consequences
- One new lazy chunk (`features/revise`) and a small catalog part (`i18n/revise*.ts`); the initial bundle only gains the
  route line. No new dependency, no network call, nothing stored beyond review events.
- Open for the owner: mastery eligibility (3); the Journal slot (7); whether the Library's four buttons should give way
  to one "Revise" once the new Practice look is approved.
