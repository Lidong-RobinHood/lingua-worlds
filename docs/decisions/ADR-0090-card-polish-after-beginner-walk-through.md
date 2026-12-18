# ADR-0090 — Card polish after the beginner walk-through

- Status: Accepted (owner, 18 Dec 2026: "use Fable verify to comb through the details … from the perspective of a newbie
  who is very lazy and needs it intuitive, easy to understand and quick to learn"; the fixes below are Fable's items
  6, 7, 12–17, 19 and 23)
- Context: UI_SPEC §3.3, §3.16, §3.17a, §5, §7; ADR-0082 (lighter lesson cards), ADR-0084 (Can't listen / Can't
  speak), ADR-0086 (3-tap start), ADR-0087 (less text everywhere); golden rules 1, 6, 7, 11

## Context
Fable walked through the app as a lazy beginner (JA day, ES night, German at 320 px). Besides the planning and flow
items handled elsewhere, it found small things on the cards and screens that make a beginner stop and think: a screen
that scrolls sideways, words broken in the middle, listening words on a card that is now for reading, a wall of
sentences after the opening scene, a "New" card headed by a syllabus line, text showing through under the big button,
a keyboard hint on a phone, accent keys that scroll, three button styles and three words for "go on".

## Decision
1. **Small phones, German (item 6, 7, 23).** No main tab scrolls sideways at 320 px. The tab bar's columns may shrink
   (`minmax(0, 1fr)`) and, below 380 px, the labels are smaller with tighter tracking, so "Tagebuch … Ich" all fit.
   The Library's three sections shrink and wrap between words; the German "Kann-Beschreibungen" is now **"Ich kann"**
   (the European Language Portfolio's own word). "Where to?" never breaks a language name mid-word (the name's size
   follows the screen, the little train shrinks first). The daily and weekly goal are **the same pills** (wrapping
   chips) in Settings and in the Journal's sheets, so "2 Tage … 7 Tage" wrap instead of clipping. An e2e check walks
   every main tab, the Library's sections and Settings at 320 px in German.
2. **Can't listen (item 12).** The reading version of a listening card says **Read** (book icon), its meaning question
   is **"What does it mean?"**, the "read it" instruction is said once (the step, for screen readers) and the "what was
   said" ear is gone. The natural-speed moment in text-first mode says **Read** instead of "Real speed" (its ⓘ still
   explains real speed).
3. **Opener result (item 13).** The verdict, the target-language line and its meaning stay in view. **Say it** is one
   mic button and **Can't speak**; its two sentences ("Optional … nothing is graded", the route line) and "Set up speech
   recognition" open behind its ⓘ; "Play the model" appears with the learner's own recording. The scene of the day's
   title and description fold under **More**.
4. **New-item card (item 14).** A short label as the headline (a grammar name written in the meaning's language uses
   the unit's short gloss when that is shorter), **one** meaning line, the example with its translation. Everything
   else — the full syllabus name, a second gloss, the variety notes (ADR-0078, still one tap away), memory hook,
   culture paragraph, "Fact not re-checked" — is under **More**; an empty More is not shown.
5. **Bottom button (item 15, lesson cards only).** The sticky big button is an opaque dock: a page-coloured band fills
   the gutters and the gap to the screen edge, and what follows the button starts below that band. A disabled dock
   button is a muted solid fill (no transparency). The answer dock reaches the screen edge (safe area inside it).
6. **Keyboard hint (item 16).** "Enter = Check · Shift+Enter …" shows only with a mouse/trackpad as the main pointer
   (`(pointer: fine) and (hover: hover)`) and a screen at least 600 px wide, in CSS as well as through the input-kind
   adapter.
7. **Accent keys (item 17).** Equal columns, never a sideways scroll: one row while every key can stay at least 34 px
   wide (always 44 px tall); otherwise the fewest rows with the keys spread evenly (Spanish 9 keys: one row at 412 and
   360 px, 5 + 4 at 320 px; French 15 keys: 8 + 7). The 34 px floor is a deliberate trade-off: 9 keys of 44 × 44 px
   need 428 px, wider than any phone; the keys sit 2 px apart, like a phone keyboard's keys.
8. **One button, one word (item 19).** Inside a lesson every card's main button looks like the recall card's Check
   (sentence case, the body face); the condensed capitals stay for moments outside the cards (stamp, ticket, Board).
   "Go on" is **Next** everywhere on cards (Continue and Got it became Next; the new-item card's button has the test id
   `intro-next`). Buttons that do something else keep their own words (Check, Look it over, Carry on, Keep).
9. **Settings (item 23).** The Sound effects explanation and the "look follows the language" line open behind the
   section's ⓘ; "Languages you know" lost its row subtitle and its screen intro moved behind the title's ⓘ.

## Consequences
- Presentation only: no change to grading, events, FSRS, mastery or the immersion floor (the reading card is graded as
  before; Say it stays ungraded).
- No language literals: the German label is a catalog string; the accent bar's rows come from the pack's key count.
- e2e: the Back button is targeted by its exact name (the ⓘ "About: Backup" also contains "Back"); card text
  assertions use Next; new `narrow-de.spec.ts`; the accent-bar checks assert even rows without scrolling.
