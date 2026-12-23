# ADR-0089 — One tap, one name, one gold primary

- Status: Accepted (owner, 18 Dec 2026, after Fable's beginner walk-through: "Straight into the lesson" and "Gold
  everywhere")
- Context: UI_SPEC §3.1, §3.2, §3.3, §3.11, §3.18, §4.2; ADR-0056 (night train), ADR-0062 (story, first-day tour),
  ADR-0083 (design A), ADR-0086 (3-tap start), ADR-0087 (less text); golden rules 6, 7, 11

## Context
A lazy beginner walking through the app met the same action under five names ("Board for …", "Next stop", "Continue",
"Start the visit", "Board") and needed two taps to start a lesson: the first opened the place screen, the second
started. The main button changed colour per language in day mode (gold on the start screens, the pack's colour inside
the app), so "the button to press" never looked the same twice. The first lesson ended on a different screen than every
later one, so the passport stamp the tour talks about only came on day 2, and on a short phone the train's drive along
the rail ran under the bottom dock.

## Decision
1. **One tap, one name.** Every "go and learn now" button is called **Board** and starts the lesson at once: the
   Journal's ticket, the lesson end's next stop, the Trip's Continue and the place screen. Unfinished sessions keep
   "Continue the ride". Audio contexts still open the commute player.
2. **The place stays one tap away, never in the way.** The ticket's city name and the Trip's stops open the place screen
   (scene, guide line, food stop, Board). When a chapter starts at this place, its opening scene is a folded card at the
   start of the lesson (`lesson-story`); the food stop already is the lesson's culture touch (immersion floor).
3. **One gold primary.** `--c-cta` / `--c-on-cta` / `--c-cta-edge` (`ui/tokens/base.css`) colour every primary button
   (`.btn-primary`, `.j-cta`, onboarding): gold with dark text by day, lighter gold by night, ≥ 4.5 : 1; high contrast
   keeps its own blue/white (≥ 7 : 1). The pack's colour stays the accent (rails, pills, ticket stripes).
4. **The first lesson stamps.** Its end is the stamp moment like every later lesson; the daily ring shows at least one
   minute after any practice.
5. **The drive is visible on day 1.** The stamp moment draws the rail under the big numbers, scrolls it into view, makes
   the stamp smaller on short screens, and puts the tour tip below the rail; the dock is opaque to the screen edge and
   the page leaves room under it.
6. **Smaller fixes from the walk-through:** the tour is three tips (Journal, stamp, trip map) and still shows when the
   first lesson already stamped; "What's new" never shows to a new learner (marked seen when the profile is made) and sits
   below the day's card; the ticket shows "visit n of N" (or "visit n") instead of a second progress line; one time
   estimate on the ticket (the steps line is for screen readers only); Me has one "Test me out" for the next level
   behind More and no internal codes; the Trip lists "Units" named by their first units ("Part n" when unnamed); the
   place sheet's labels are capitalised and "transit · audio" sits under an "Audio only" heading; destination cards show
   the city in the target script with its reading ("京都 Kyoto" comes from the pack's gloss); "Just try it" left the first
   run and lives in My languages (ADR-0029 unchanged: a trial pack stays out of the plan).

## Consequences
- No engine change except `DailyGoal` rounding a non-zero day up to one minute; mastery, FSRS and the immersion floor
  are untouched (the lesson still gets its scene, culture touch and output from the plan).
- No language literals: city readings, names and colours all come from packs.
- e2e: helpers start sessions with one Board tap; new day-1 drive test at 412 × 839 and 320 × 640.
