# ADR-0094 — Cities open after a fixed count

- Status: Accepted (owner, 22 Dec 2026: "After a fixed count")
- Context: ADR-0062 §5 (level + visits), ADR-0083 (rail), ADR-0091 §1 (next city progress); UI_SPEC §3.2; ALGORITHMS §0,
  §22a; golden rules 4, 5, 11
- Supersedes: ADR-0062 §5 items 1, 3 and 4 and ADR-0091 §1 "the number" and "the train" (the level gate and its band)

## Context
The next city opened when the level estimate reached its `opensAt`, while the ticket counted every word and pattern of the
whole band ("Tarragona · 12 of 292"): the number was honest but the train barely moved, the level estimate (which can dip)
was what actually opened the city, and the Journal's token could slide back when the estimate dropped (`Journal.tsx` had no
`railHop` guard). The owner chose a fixed count.

## Decision
1. **The rule.** A city opens after a fixed count of course words and patterns the learner has met since their start
   (`CITY_OPEN_COUNT` = 30, `defaults.ts`, `ENGINE_PARAMS_VERSION` 22). Per line, the places up to the last one whose
   `opensAt` the learner's **start level** reaches are open from the start (the first place always); the k-th place after
   them opens at `progress ≥ 30 × k`. The ticket shows the leg: "Tarragona · 12 of 30 words & patterns"; the Trip's later
   rows show the cumulative "60 more words & patterns". "Met" is what `gateCount` meant by learned (a course unit with
   evidence), now over every course unit, not one level band. A place with a stamp stays open (as before).
2. **Nothing derived from the level estimate after the start.** `startLevel` is the reading position over the *start
   events* only (below); `progress` is a count. So a dipping estimate can neither close nor open a place, and the token
   cannot slide back. The hook `usePlaceLevel` now hands the screens a `PlaceOpening`; `railGate`, `gateCount` (pure and
   runner), `useGateCount` and the toward parameter of `railView` are gone — core derives the ticket's count itself.
3. **The start events and the count (derived, nothing stored).** The start = every event before `CITY_RULE_FROM`
   (22 Dec 2026) plus the probes of the **first** placement session; `progress` = units with evidence in the whole log minus
   units with evidence in the start. A later re-placement is progress, not a new start, so an open city cannot close.
4. **Nobody loses a city.** An existing tester's evidence before 22 Dec is their start: their start level is the estimate
   that evidence gave, so a city their estimate had opened by then stays open — including one they never visited. The
   alternatives were a stored "opened" table (a new migration, a second source of truth that can disagree with the log) or
   freezing the estimate at the first visit (loses never-visited cities); the log-derived rule uses only append-only data and
   reproduces by replay and from a restored backup. Cost: a tester whose estimate had *risen* after 22 Dec but never been
   visited does not get that city from the old level (the day of the change is the cut), and counts a fresh 0 of 30 from
   there. A learner whose self-rating or placement already reaches a city has it open from the start exactly as before.
5. **The rest of the plot rule stays:** chapters close by visits; the current chapter is the first open place whose chapter
   is not closed. The plot step `level` (opensAt) is now `count` (words and patterns left).
6. **Token.** The count drives the train on from where the story has it (the visit approach / the furthest stop reached,
   as before) toward the first closed city by the share of its leg met so far, `at = base + share × (city − base)`, the
   share capped at 0.95; at a city the count opened it stands on it. So it is never behind the story, short of a closed
   city and on it exactly when the count opens it, and every lesson moves it — also while a chapter still has visits to make
   (a new learner starts at the departure with 0 of 30). The stamp moment's drive uses the opening before the lesson
   (`beforeSession`).
7. **Side lines (e.g. the second map).** Not settled by the spec; smallest rule: a side line follows the same rule along its
   own line (the places up to the last one the start level reaches are open; the next is leg 1, then 2 …), sharing the one
   `progress`. So a beginner's Cancún opens together with Tarragona at 30 and Valladolid with Barcelona at 60.
8. **Copy (en / de / zh).** "Tarragona · 12 of 30 words & patterns", "30 more words & patterns" (Trip rows and map label),
   "{City} opens after 60 more words & patterns" (place screen), "On the way to {city}: …" (chapter card). "Opens at A1",
   "keep practising" and any level wording are gone from the Trip, story sheet and place screen.

## Consequences
- Core: `PlaceOpening`, `placeLegs`, `placeLeft`, `countGated`, `OPENING_AT_START`, `openPlaceIds/openPlaces/tripStops/
  plotProgress/railView/nextStopOf(…, opening)`, `journey/Opening.ts` (`startEvents`, `unitsMet`, `gateUnitOf`),
  `SeedRunner.cityOpening`; `TripStop.opens` and `ChapterProgress` carry `left` instead of `opensAt`.
  No Dexie version, no stored data, no change to scheduling, mastery, FSRS or the immersion floor.
- Pace (measured on the ES pack with all-correct sure answers, one lesson a day, from a new profile): a 5-minute lesson
  introduces 16 units in the first lesson and 22–26 later, so the first city opens in **lesson 3** (a 70 %-accurate learner:
  lesson 3 as well; 10-minute lessons: lesson 2; 2-minute lessons: lesson 7) and the second in lesson 5.
- Tests: rail, opening, placeOpening unit tests; the owner's property (any order of evidence, visits and level changes:
  open places never close, the count never falls, the token on the Journal and the stamp screen never moves back, it is at
  the city exactly when it opens); runner integration (placement is the start, a lesson is progress, a legacy tester);
  Playwright trip, story and journey specs.
