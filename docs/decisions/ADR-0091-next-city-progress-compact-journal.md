# ADR-0091 — Next city progress, compact Journal

> Status note (22 Dec 2026): §1 (when a city opens) is superseded by ADR-0094: a city opens after a fixed count of 30 words and patterns.

- Status: Accepted (owner, 18 Dec 2026: "Progress bar to next city", after Fable's second beginner walk-through)
- Context: UI_SPEC §3.2 (Journal, stamp moment), §3.18 (Trip), §4.4 (chest); ALGORITHMS §22a (journey rail, new);
  ADR-0062 §5 (level + visits), ADR-0083 (design A, rail, chest), ADR-0089 (one tap, one name); golden rules 6, 11

## Context
Fable's second lazy-beginner walk-through (build 209321a): after three visits to the first city the chapter closes, the
next city "opens at A1", and the Journal said "Next stop Valencia · Visit 4" and "Tarragona — opens at A1. Keep
practising" with the train parked: no visible distance, nothing that moves. On small phones the ticket's city broke
inside the word ("Valenci/a", "Valen/cia"), Board sat under the tab bar at 320 × 640, and the stamp screen showed
"0 recalled · 1 new · 0 most in a row" with "Take a short walk" half cut above the dock. The Trip's "Units" read as a
syllabus in a baffling order (Part 1 mixed the alphabet with "el cual" and "se impersonal").

## Decision
1. **Progress bar to the next city (owner decision).** When the story's next city opens at a level the learner has
   not reached, the ticket shows it with an honest count and a small bar — "Tarragona · 12 of 292 words & patterns" —
   and the chapter card says "On the way to Tarragona: 12 of 292 words & patterns." (no "keep practising", no lock).
   - **The number.** The city opens when the learner's level estimate (the displayed reading position, ALGORITHMS
     §6.5 — the same estimate `openPlaces` reads) reaches its `opensAt`. The count is the course units whose difficulty
     (the same 0–100 scale) lies in the band from the level the stop before it opens at up to that `opensAt`, and how
     many of them are learned (the Library's state is not "new": the unit has evidence). It is named by what the band
     holds: "words", "patterns" or "words & patterns". Nothing is estimated or invented; evidence is append-only, so
     the count only grows (`gateCount`, `runner.gateCount`).
   - **The train.** Between the last closed stop and that city the token stands at the learned share of the way
     (`railView(…, toward)`), capped at `RAIL_GATE_CAP` (0.95) until the city opens. When it opens after the learner
     kept visiting meanwhile (a stamp after the previous chapter closed, before the first visit there — derived from
     the stamps, so the replay holds), the train has arrived: it stands at the city for that chapter's visits. A city
     that was open all along keeps the visit-by-visit approach (ADR-0083), with the learned share as a floor, so
     opening never moves the train back. Properties: monotone in learned items, never backwards over any visit order,
     never on the city before it opens, on it exactly when it opens.
   - **The stamp moment drives a little after every lesson** with the same view: the "before" rail uses the level
     estimate and the count as they stood before this lesson (`levels`/`gateCount` with `beforeSession`).
2. **Compact Journal.** The ticket's city name is sized from the ticket's width (container units and the longest
   word's width), never breaks inside a word, and the daily ring shrinks first; its reading (京都 Kyoto) sits small under
   it. The line under it is plain "Stop 1 of 6 · Visit 4". On screens ≤ 760 px high the ticket is tighter, the chips
   stay on one row and the rail is shorter, so Board is fully above the tab bar at 320 × 640 and 360 × 740. The same
   stamp on the same day is one journal page "×3" (its lines inside). The JA script course on the Journal is a
   secondary button, so Board is the only gold one. Rail labels of target-language city names carry the reading
   ("京都 Kyoto") and are placed by the same non-overlapping rule (railGeom tests with readings).
3. **Stamp moment.** Only numbers that say something: a zero tile (and a "row" of one) is left out; a lesson with one
   new word says "1 new word — forma". The first screen is one block as tall as the space above the dock, so "Take a
   short walk" starts under the dock and is never half cut above it.
4. **Chest and ring.** A tile find shows its meaning small under the target-language sentence (the pack's back text);
   a full daily ring shows a check mark instead of a number over the goal.
5. **Trip units.** Grouped by the pack's Library level bands first, in course order inside a band (the ES course order
   runs topic by topic through every level, which mixed A1 and B points; the pack data is unchanged). Only the part the
   learner is in shows; the rest is behind "All units". Groups are named by short glosses (two at most), the unit sheet's
   title is one line, the "Next" label goes on narrow screens.
6. **Start screen:** the first stop and its reading on a destination card each stay whole at 320 px.

## Consequences
- Core: `railGate`, `gateCount`, `RAIL_GATE_CAP`, `railView(…, toward)` and `RailView.toward` in `journey/Rail.ts`;
  `SeedRunner.gateCount` and `levels({ beforeSession })`. Unit and property tests (rail, runner integration). No change to
  scheduling, mastery, FSRS or the immersion floor; no Dexie version; `ENGINE_PARAMS_VERSION` unchanged (display rule,
  like `RAIL_REPLAY`).
- No language literals: city names, readings, level bands and unit kinds come from packs and engine kinds.
- e2e: the Journal's Board above the tab bar at 320 × 640 and 360 × 740; the toward line after chapter 1; ticket
  wording; grouped pages; the Trip's "All units".
