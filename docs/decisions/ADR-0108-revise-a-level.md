# ADR-0108 — Revise a whole level, also what no lesson has taught

- Status: Accepted (owner, 23 Dec 2026: "i also would like to revise my skills for example my N2 and not doing levels but revise
  should be possible for each level A1-C1"; the two answers of the same day are quoted in items 3 and 4)
- Context: ADR-0096 (Revise), ADR-0064 (level rounds, met units only), ADR-0094 (a city opens after a fixed count), ADR-0047
  (word pieces), ADR-0097 (hosted sentences); ALGORITHMS §13a, §15, §26.2; UI_SPEC §3.19, §3.19a; golden rules 1, 5, 6, 11

## Decision
1. **A level pill on Practice.** Beside the language pill: "All levels" (the round of ADR-0096, unchanged) or one level of the
   pack's Library (`meta.levels`: whatever the pack declares). The choice is remembered per language (setting
   `reviseLevel:<lang>`). `#/revise/:lang?level=<label>` opens the same round full screen; the level pages link to it.
   Generic: labels come from the pack, never from code.
2. **A level round** (`DrillService.levelReviseRound`) draws words and grammar of that level together, `REVISE.items` per round:
   open mistakes first (at most `REVISE.mistakes`), then what the learner missed or half knew in this mode on an earlier local day, then
   met units that are not strong (weakest first); at least `REVISE_LEVEL.fresh` places go to units never asked before, in a
   seeded random order over the whole level, while there are any. Lessons, prerequisites and the learner's own level do not limit it.
   A unit is asked once per round; "strong" units are not drilled.
3. **An unmet unit answered right** ("Known, no travel"). The §26.2 one-item "I know this": right, typed, sure and without a hint, first
   time in the round = known. The entry card is seeded as there (Review, `JUMP_AHEAD.seedStabilityDays`, probation, no `introducedAt`, so
   the day's new words are untouched). Right with word pieces, a hint or "not sure" is *almost*: no card yet; right again on another local
   day makes it known. Never mastery-eligible. **Cities:** an event of this mode carries `origin: 'revise'`; a unit whose only events are
   of that origin does not count toward the next city. Existing counts never shrink.
4. **An unmet unit missed** ("Show it, then repeat"). The answer is shown, the unit comes back once in the round in another sentence, and
   again in a later round from the next local day on, until it is known. No card is made, so lessons do not fill up and may still teach it
   properly. An answer given after the solution was shown in the same round is practice only: it never makes a unit known.
5. **Evidence** is written before any card, in one transaction, and replays to the same cards (golden rule 5).
6. **What the learner sees.** The known ways of ADR-0096 (card, turn, dots, "5 more"), plus one quiet line with the Library's own count
   ("N2 · 23 of 412 learned"). No set-up screen, no owed counts, no failure words. When nothing is left to revise in the level it says so and
   offers the other levels.
