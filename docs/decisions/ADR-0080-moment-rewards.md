# ADR-0080 — Moment-to-moment rewards: praise, chime, combo, filling bar, lesson-end celebration

- Status: Accepted (owner, 16 Dec 2026)
- Context: UI_SPEC §1 (principles 4 and 8), §3.3, §3.16, §8, §11; ADR-0048 (playful shell, reward sounds), ADR-0071
  (playful motion), ADR-0047 (word pieces), ALGORITHMS §0; golden rules 6 (honest mastery), 8 (car is passive),
  11 (no guilt UI), 13 (parameters)

## Context
The owner (16 Dec 2026): "every time something is right it is not rewarded" — a right answer should feel like it does
in Duolingo, to keep learners coming back. From a researched list the owner chose three things for this round:
an instant "right" moment, a combo plus a progress bar that visibly fills, and a lesson-end celebration. (Milestones
and a weekly goal are a separate decision, ADR-0081.) The no-guilt rule stays: no hearts, no streak loss, no red, no
XP or points, no nagging. Research used for the choices: immediate, variable positive feedback (praise words that
rotate), "endowed progress" (Kivetz, Urminsky & Zheng 2006: a card that starts with some stamps is finished faster),
and short celebratory sequences at the end of a unit.

## Decision
1. **Instant right moment.** A right answer keeps the honest verdict ("✓ Right", or "Right — mind the accents") and
   adds a large praise word that springs in ("Great!", "Spot on!", "Nice!", "Exactly!", "You got it!", "Well done!",
   "Brilliant!", "Perfect!"; en/de/zh). The word is chosen in core (`pickPraise`) from the session's injected `Rng`
   (a fork labelled `rewards`), never the same twice in a row. **Any answer counted right gets the full reward** —
   praise word, chime and its place in the combo — including a slip that counts ("Right — mind the accents", a typo
   graded Hard) and a word-pieces answer: the honest verdict line already says what to mind, and the rating already
   carries how sure the recall was (review follow-up, 16 Dec 2026). The check-mark stamp is bigger and bouncier and
   pops with a ring and sparks in every shell, the journey shell included. A **re-ask** answered right says **"Got it this
   time!"** instead of a praise word.
2. **Chime, on by default (changes ADR-0048's "gentle tone, opt-in").** A short rising chime (four synthesised notes,
   G5–B5–D6–G6; the combo a brighter run) plays on a right answer. It is made with WebAudio oscillators in
   `packages/providers` (`WebSfx`, behind the core `Sfx` port; no audio files, so nothing to licence). It **waits for
   the target-language voice** (shared clip element or device voice) to finish and is dropped if the voice is still
   going after about 1.5 s, when a newer cue is played, or when the lesson moves to the next card (`Sfx.cancel()`, a
   generation counter), so it never overlaps the voice and never sounds late over a later card or a miss. The audio
   context is created and resumed synchronously inside `play()` (the learner's tap, which iOS needs); only the notes
   wait. The finish "complete" chime (classic finish, stamp moment) and the drill chime follow the same rule
   (`rewardSoundAllowed`). Never on a miss (no failure sound of any kind), never in the car or
   audio-only contexts (transit-audio, walk, gym), never with "sound off". The setting is Settings → Appearance →
   **Sound effects**, **on by default**. An "off" stored before this change was the old default, not a choice, so it
   becomes "on" once; a choice made from now on is remembered (`sfxChosen`).
3. **Combo.** "N in a row!" (a pill in the right-answer panel) at 3, 5, 10, 15 … right answers in a row in one lesson
   (typed, word pieces and clean-run answers alike). Word-pieces answers count toward the combo, the personal best and
   the "in long-term memory" tile — **presentation only**: they still never count as retrievals or towards mastery
   (ADR-0047). A miss ends the run **silently**: no copy, no counter, no reset
   message — the bar's soft accent ring just fades. "I was right" continues the run as if the answer had been right.
4. **Progress bar.** It starts slightly filled (8 %, endowed progress) and an answer fills its share at once, with a
   gleam on a right answer (a miss fills its share without the gleam), before Next. The "7 / 20" text and the bar's aria values stay the honest counts; re-asks have no share, so the
   bar never steps back.
5. **Lesson-end celebration** (classic finish and stamp moment): confetti (CSS pieces, no library), the three facts
   counting up, then up to two more tiles when there is something to celebrate: **"in long-term memory"** = items whose
   FSRS stability crossed **21 days** in this lesson (first state of the session vs latest, so a later lapse in the
   same lesson takes it back), and **"most in a row"** (shown from 3). A **"New personal best: N in a row!"** line shows
   only when an earlier record exists and this lesson beat it. The record lives in the core settings table
   (`rewards.bestCombo`, per profile, all languages; no schema change). The first lesson's finish keeps its calm look
   (no confetti, learner check S3).
6. **Parameters.** `REWARDS = {comboFirst: 3, comboEvery: 5, longTermStabilityDays: 21, praiseWords: 8, barEndowed: 0.08}` in
   `defaults.ts`, `ENGINE_PARAMS_VERSION` 19 (merged after ADR-0081 took 18), ALGORITHMS §0.

## Honesty guarantees
- Rewards are **presentation only**: `packages/core/src/fun/Rewards.ts` reads answer results after they are stored and
  returns display values. Ratings, review events, FSRS, mastery and the measured response time are unchanged (the
  response time is still taken at Check; nothing in the reward runs before it). A property test checks that the reward
  bookkeeping never changes the results it reads and that the combo depends on correctness only.
- Word-pieces answers still never count as retrievals or towards mastered (ADR-0047); they may count for the combo,
  which is only a mood signal.
- No XP, points, hearts, leaderboards, streak-loss copy or red. Misses stay amber and quiet.

## Accessibility and motion
- Praise and combo are inside the feedback panel (`aria-live="polite"`); the personal best is a status line.
- Reduced motion (OS or `data-motion="reduced"`): colour, text and sound stay; no springs, gleam or confetti.
- Focus mode (`data-focus="on"`): no confetti, no combo pill or bar ring; the praise text stays.

## Consequences
- UI_SPEC §1 principle 8, §3.3, §3.16 and §8 updated. The Practice drills (mistakes, levels) keep their simple chime;
  they can adopt the praise later.
- If the owner wants the old quiet default back, only `DEFAULT_APPEARANCE.sfx` changes.
