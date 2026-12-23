# ADR-0082 — Lighter, more visual lesson cards with a sting per card (design direction A)

- Status: Accepted (owner, 17 Dec 2026, design direction A "Night train, polished")
- Context: UI_SPEC §1, §3.3, §8, §11; ADR-0047 (word pieces), ADR-0048 (playful shell, reward sounds), ADR-0056
  (Journey shell), ADR-0059 (clear task cards), ADR-0068 / ADR-0072 (listening steps), ADR-0071 (playful motion),
  ADR-0080 (moment rewards); golden rules 3, 6, 7, 8, 11

## Context
The owner (17 Dec 2026): "Have music and animation every time through each task; there is still too much text; make
it more visual and minimalistic, and as addictive as Duolingo." From three mock-ups the owner chose **A — Night train,
polished**: keep the Journey world (ticket, rails, gold stamps, the pack palettes) but strip the lesson card down — one
primary button, icons instead of help sentences, the target-language sentence big in the middle, word pieces as
rounded chips at the bottom. The lesson end, the Journal home, the trip path and the surprise chest are a separate,
parallel piece of work.

## Decision
1. **A sting with every new card.** Each new lesson card arrives with a short musical sting — two notes a third apart
   on a C-major pentatonic scale, three on the last card — whose pitch climbs with the lesson's progress (step of the
   planned cards, so a re-ask never moves it back). Synthesised in `packages/providers` (`WebSfx.card(step, total)`,
   pure note table `cardSting`, behind the core `Sfx` port); no audio files. It is softer than the right-answer chime.
   - **Never over the target-language voice:** a voice that is playing skips the sting (it never waits, so it can never
     sound late). No lesson card auto-plays its voice today; were one to, the sting would simply be skipped.
   - **Immersion floor (golden rule 7):** the first card and any opening scene get no sting, so a lesson still opens on
     the target-language voice.
   - Only where reward sounds are allowed (`rewardSoundAllowed`: screen lessons with sound on; never the car or
     audio-only contexts), only with **Sound effects** on, never in focus mode. A new card also drops a chime that was
     still waiting for the voice (the same generation counter as `cancel()`).
2. **Motion per card.** Each card slides in and pops slightly as it lands; the target-language sentence rises in just
   after it. Reduced motion (OS or `data-motion`): a 160 ms cross-fade instead, no movement.
3. **Fewer words on the cards.** Every card has one short kicker with an icon ("Complete the sentence", "Listen to a
   scene", "Find it in the sentence", "Real speed", "Culture", "Echo"); the instruction sentence, the guess-first line
   and the word-pieces caption ("Easier step … doesn't count as remembering on your own") open behind a small ⓘ.
   The sentence is the largest thing on the card, centred. Tools are round icon buttons under it (meaning, pattern
   tip, memory hook) or small pills with an icon and one or two words (Pieces / Type, Don't know). The Check row is
   one big primary **Check** (= sure) with a compact **Not sure** beside it. The listening steps are three small icons
   (the current one lit) and the big round speaker is the main control. Every control keeps its full accessible name
   ("Check — I'm not sure", "Type it instead", "Choose from pieces", "I don't know", "Show the meaning", "Listen",
   "Slower" …); the short words on screen are part of those names.
4. **Feedback.** A right answer shows the ✓ stamp, the praise word as the headline (ADR-0080) and the sentence with its
   listen buttons — that is all; the meaning, other accepted forms, variety notes and "see you in about N days" fold
   under **More**. A miss keeps the calm amber panel and "Not this time" (ADR-0063 wording, never red), shows **the
   right answer big**, "Your answer: …" small, the sentence, and folds the meaning, variety notes and memory hook
   under **Why?**. "I was right" stays one tap, visible. A "Right — mind the accents" slip keeps that honest headline
   and its "You wrote … — it is written …" line in view.

## Honesty guarantees
Presentation only. Ratings, sure/unsure, hints (a looked-up meaning, pattern or hook still counts as a hint), the
measured response time, word-pieces evidence (Hard at weight 0.5, never mastery-eligible) and the "I was right"
override are unchanged. The word-pieces caption moved behind ⓘ but its meaning did not change.

## Consequences
- UI_SPEC §3.3, §8 and §11 updated. New icons (keyboard, pieces, bulb, tap, unsure) are own work
  (DESIGN_PROVENANCE.md).
- `Sfx` gains `card(step, total)`; `ListenButtons` gains round variants (`hero`, `icons`).
- The e2e specs read help sentences from the ⓘ sheet and the right-answer verdict from the panel's name.
