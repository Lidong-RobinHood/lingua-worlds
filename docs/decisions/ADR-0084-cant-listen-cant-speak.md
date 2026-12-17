# ADR-0084 — "Can't listen now" and "Can't speak now" inside a lesson

- Status: Accepted (owner, 17 Dec 2026)
- Context: ALGORITHMS §9.1, §9.5a, §11; UI_SPEC §3.3, §11; ADR-0034 (speech never judges), ADR-0055 addendum (Say it),
  ADR-0072 (listening exercises), ADR-0080 / ADR-0082 (reward sounds, card sting); golden rules 3, 4, 6, 7, 8, 11

## Context
The owner (17 Dec 2026): a lesson needs a way out when the learner suddenly cannot use sound or cannot speak aloud
(a quiet train, a sleeping child, a meeting), with an alternative instead of a dead end. Answers to the questions asked:
"Can't listen now" → **the rest of this lesson** (not a setting; the next lesson has sound again). "Can't speak now" →
**always available, with reading** as the alternative.

Sound off already existed at plan time ("Sound off" on the place sheet: the opener is TL text first, the natural-speed
moment is TL text of at least the §9.1 token minimum, no listening exercise, no Say it), and a listening exercise
already had a no-audio reading fallback (the sentence shown, the same options). This decision reuses both.

## Decision
1. **"Can't listen now"** — a small pill (speaker-with-cross icon + "Can't listen", accessible name "Can't listen now:
   read instead for the rest of this lesson") on every lesson card that needs sound: the opening scene (also when it
   asks a question), the natural-speed moment, the listening exercise, and the deep-session input / fluency blocks. It is
   offered only in screen lessons with sound on (`quietSwitchOffered`: never in the car or the other audio-only contexts,
   where the lesson is sound by nature; not in a lesson already planned with sound off).
   - Tapping it stops the audio and re-maps **this card and every later card** of the lesson with the pure core
     function `cantListen(items, at)` to the version a sound-off plan carries: opener → its scene as TL text (its
     listening question goes with the audio; scenes are not units, so nothing was or is written); natural-speed moment
     → TL text that meets `NATURAL_MOMENT_MIN.textTokens` (the same lines when they are long enough, else the text pick
     a sound-off plan makes, stored with the plan as `textAlt` without an extra random draw); listening exercise →
     `read: true` (the sentence is shown with "Read it instead:", the same question and options); deep input → text
     first; fluency → timed re-reading; spoken deep output → written. Steps already done stay as they were; same items,
     same order, same count.
   - For the rest of the lesson the cards get a player with no clips (`quietClips`: no play buttons, nothing plays) and
     no sound effects (`quietSfx`: no card sting, no right-answer chime, no end chime or hop at the stamp moment) — the
     learner's Sounds setting is not changed. The Say it card is not offered any more (it needs the model voice). A
     short neutral line on the card says "Reading for the rest of this lesson. Sound is back next lesson."
   - **Floor (golden rule 7):** every slot stays in the plan. A slot still ahead is delivered in its sound-off form and
     the `FloorReport` says so (`voiceFirst: 'text-fallback'` when the switch came on the opener, `naturalSource: 'text'`
     when it came before the natural-speed moment); a slot already heard keeps `audio` / `tts`. The report records the
     plan item of the switch (`soundOffAt`). The output slot is unchanged (`verified`). A property test checks a switch
     at any step of 1,000 random plans.
   - A lesson left and resumed the same day ("Continue where you left off") continues sound-off; a new lesson has sound.
2. **"Can't speak now"** — a pill (struck-through microphone + "Can't speak") always present on the Say it card and on a
   deep session's spoken output or shadowing card. Tapping it replaces the Say it card with **"Read it"**: the same line
   in large TL type, nothing to say, nothing checked. For the rest of the lesson no speaking step is offered
   (`cantSpeak`: spoken output → written, shadowing → re-listening). The report records `speakingOffAt`.
3. **Honest mastery (golden rule 6):** neither tap is an answer. It writes **no `ReviewEvent`**, no rating, no lapse
   and is not a miss; it changes no FSRS state, mastery flag or spoken-track record. A replacement card is graded by
   its own task type's existing rules: the reading version of a "pick the meaning" exercise is the no-audio fallback
   that already existed (one `quiz` event, Hard / Again at weight 0.5, never mastery-eligible); a scene question writes
   nothing; Read it writes nothing (as Say it never did). Speaking is its own track and never blocks unit mastery, so
   skipping it is neutral.
4. **Copy (golden rule 11):** short and neutral, no apology and no pressure ("Can't listen", "Read it instead:",
   "Read it"); English, German and Chinese strings.

## Consequences
- Core: `session/CantListen.ts` (`cantListen`, `cantSpeak`, `needsSound`, `needsSpeaking`, `floorAfterSwitch`,
  `quietSwitchOffered`, `quietClips`, `quietSfx`); `PlanItem` natural gains `textAlt`, listen gains `read`; `FloorReport`
  gains the optional `soundOffAt` / `speakingOffAt` (no index, no Dexie version). The session plan itself is unchanged
  (the text alternative uses no random draw).
- Web: the lesson runner holds the two switches per session and gives the cards a quiet copy of the services while
  "Can't listen" is on. `e2e/cant-listen.spec.ts` (ES) covers both switches.
- Not done: a per-card "can't listen" on review cards (they need no sound; their play buttons simply disappear), and any
  persistent setting — the owner asked for this lesson only.
