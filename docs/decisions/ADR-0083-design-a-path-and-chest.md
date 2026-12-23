# ADR-0083: Design A "Night train, polished" — a rail that moves on, big numbers, and a surprise chest (amends ADR-0056, ADR-0080, ADR-0081)

- Status: **Accepted by the owner on 17 Dec 2026** (design direction **A — "Night train, polished"**, chosen from three mock-ups).
- Concerns: UI_SPEC §3.2 (Journal, stamp moment), §3.11 (Me), §3.18 (Trip), §4.4 (collectibles); ADR-0056 (Journey shell), ADR-0062 (story), ADR-0080 (moment rewards), ADR-0081 (milestones, weekly goal). ADR-0082 is the in-lesson card work done in parallel and is not touched here.

## Context
Owner, 17 Dec 2026: "There is still too much text; make it more visual and minimalistic, and as addictive as Duolingo
to get you hooked on the next thing." The Journal, the lesson end and Me still read as text: a ticket with from/to rows,
window strip, kicker, caption lines, journal pages with every fact, and sentences on Me. What pulls a learner to the
next lesson in popular apps is a path that visibly moves on, one obvious next action, and a small surprise. All of it
has to stay honest (no invented progress) and guilt-free (nothing missed, nothing expires).

## Decision
1. **The Journal is one ticket, one rail, one button.** The ticket says "Next stop <City>" in large type, "n of N" and
   the place in the target language, carries the daily ring on its stub and the time and place·sound chips. Under it a
   **rail** (own SVG) shows the departure, the main line's stops (visited with a check, the next one ringed, open ones
   plain, later ones dashed) and a train **token**. One gold **"▶ Board"** button. The window strip, the kicker, the
   from/to rows and the ring caption are gone; the chapter card, kiosk, weekly-goal card, guide and culture strip move
   below. Journal pages fold: the stamp, city and date show; the line, facts and voice note open with a tap.
2. **Where the token stands is derived, never stored** (`railView` in `@lw/core`). The next stop is the story's current
   chapter place (step `start` or `visit`, when that place is open), else today's place (`todayPlace`). Before it, the
   token stands `(visit − 1) / need` of the way from the previous stop (a chapter that closes after 3 visits moves the
   token a third of the way per visit); without a story it stands at the last stop reached. It never moves backwards:
   it is at least at the furthest stop whose chapter is closed (or that was visited, without a story). Same inputs,
   same position (property tests: only forward, in bounds, next stop always open).
3. **The lesson end shows the move.** The stamp moment is a big stamp, the title, three big counted-up numbers (recalled,
   new, most in a row), a row of badges (the ring with "n / goal min", "kept for good", personal best), then the rail:
   the token **hops** from where it stood before this visit's stamp to where it stands now, with a short rising
   synthesized sound (`hop`, Sfx port) that follows Settings → Sound effects and `rewardSoundAllowed` (no sound in the
   car, in listen-only lessons or with sound off). Under reduced motion there is no hop: the new state shows at once.
   Everything else (the journal line, voice note, minutes, word pieces, real-life card, next teaser) is behind
   **"More"**. The dock has a small close button and one gold **"Next stop ▶"**, which starts the next lesson exactly
   as Board does (place screen; the commute player for audio contexts). The plain finish screen (no place) gets the
   same numbers and badges with its details behind "More". Screen readers keep every fact in words.
4. **Surprise chest** (`Chest` in `@lw/core`). A chest is earned when the daily minutes ring fills (one per local day,
   `ring:<day>`) or the weekly goal is reached (one per week, `week:<weekKey>`); earning is idempotent. It waits on the
   rail half a stop ahead of the token and opens with a tap (lid animation and a sparkle sound `chest`) to reveal a
   **collectible**: a postcard of one of the pack's places (its existing scene art) or a tile of the pack's progress
   metaphor. The pick is deterministic from the injected `Rng` and prefers finds not yet owned. **Cosmetic only**: it
   never touches reviews, mastery or the plan. Stored per profile in the core settings table (`chest` →
   `{ earns: [{ id, reason, earnedAt, openedAt?, item?, lang? }] }`); no new table, no Dexie version. No guilt: a chest
   never expires, is never "missed", and an unopened one simply waits. The finds form an **album on Me** ("Your finds").
5. **Me shows pictures first.** The practice trail is one big number of days with seven bars for the last week; the
   passport is a page of stamps (dates and visits in words for screen readers); the milestone explanation sits behind
   the info button; the chest album sits above the metaphor. The honest counters stay as they are.
6. **Trip** keeps its map and list (ADR-0056 phase 4, ADR-0062); it uses the same next-stop rule through the story.

## Consequences
- New core modules `journey/Rail.ts` and `fun/Chest.ts` with unit and property tests; `SfxCue` gains `hop` and `chest`.
- New own art (rail, token, chest) is recorded in `DESIGN_PROVENANCE.md`; postcards and tiles reuse existing art.
- Removed UI strings: the ticket's from/to/place/with/ride labels, "Arrived", the train kicker, "Board for …" plain
  label and "Minutes today"; new strings for the rail, "Next stop", "More", the chest and the album (en, de, zh).
- e2e specs follow the new layout (details opened before reading what moved behind "More").

## Clarifications (review, 17 Dec 2026)
- **No dead end after the stamp.** The stamp moment's main action uses the Journal's rule. If a screen lesson at the
  next stop would have nothing to do (0 planned steps), the gold "Next stop" is replaced by the Journal's calm
  alternative, the station bookshop. Audio contexts always go on to the commute player.
- **Hop.** The hop sound plays only when the token really moves (after > before), with reward sounds allowed and full
  motion. On screen the token never moves backwards: `railHop` keeps it where it stood if a later view (for example a
  level estimate that dropped) would place it behind.
- **Rail window.** The drawn window (`railSpan`) always contains the token's positions before and after the hop and the
  ringed next stop. It grows past four stops only when the next stop lies far behind the token. A property test
  checks this.
- **Chest earning** runs right after a lesson or an episode is stored, and still when the Journal opens. Both use the
  same rule and the same idempotent `ring:<day>` / `week:<key>` ids. A chest opens once, even on a double tap.
- **Live region.** Only the Journal's ticket is a polite live region. The rail and the chest are outside it.

## Addendum: the train drives the rail (owner, 17 Dec 2026)
The owner chose "Train drives the rail" for a night-train animation. It replaces the one-step token hop.
- **The token is a small night train** (own SVG, `TrainArt.tsx`): an engine with a headlight glow and one carriage
  with warm lit windows, seen from above. It uses the pack's train stripe colour and night glass colour. It stands
  on the line facing along it, on the Journal and on the stamp moment alike. The rail's accessible label is unchanged.
- **The drive.** On the stamp moment, when the train really moves (after > before; never backwards, `railHop`), it
  drives along the drawn line after the stamp has landed. It uses a CSS `offset-path` along the same cubic curves,
  turns with the line and eases in and out. The drive takes 1.5–2.5 s, a little longer for a longer way
  (`driveSeconds`). It passes the visit dots, and the line fills behind it. On arrival a small puff of steam rises from
  the funnel and the next stop's ring pulses once. Transforms and opacity only.
- **Sound.** `Sfx.drive(seconds)` replaces the `hop` cue. It plays a soft, synthesised clack-clack at the rail joints
  that follows the drive's speed and fades out, then a gentle two-note arrival chime (no whistle, lower volume than
  the chime). It plays only when the train really moves, with Sound effects on, `rewardSoundAllowed` and full motion.
  Like the card sting, it is skipped (never delayed) while the target-language voice plays and in focus mode.
  Leaving the screen stops it (`cancel()`).
- **Reduced motion and focus mode.** There is no drive. The train fades in at its new place, without steam, pulse or
  sound. A browser without `offset-path` shows the same fade.
- **Stop names and the stop under the train (owner, 17 Dec 2026).** A stop's name never touches the train where it
  stands before or after the drive. It also never touches a stop ring, a visit dot, the chest or the line
  (`railLabels`). The name sits on the outer side of the bend, as in the first design, a little further out when the
  train is close. It moves to the inner side, below or above only when the outer side is not clear, and it stays
  inside a 320 px screen. The label font follows the drawing's scale (within 12–17 px), so the placement holds on the
  Journal and on the smaller stamp-moment rail. The stop the train stands on keeps a visible ring drawn over the train.
- **Idle.** On the Journal the train's windows flicker softly now and then, and the headlight glow breathes. None of
  this happens under reduced motion or in focus mode.

