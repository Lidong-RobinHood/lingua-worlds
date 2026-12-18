# ADR-0087 — Less text everywhere: the target language in view, explanations behind ⓘ

- Status: Accepted (owner, 18 Dec 2026: "think about ways to make it with less text — all extra infos as
  tooltip/extended if needed, and only the part where the learner really needs to learn the language")
- Context: UI_SPEC §1 (principle 8), §3, §11; ADR-0082 (lighter lesson cards), ADR-0083 (Journal, lesson end, Me);
  golden rules 6, 9, 11

## Context
ADR-0082 took the instruction sentences off the lesson cards and ADR-0083 did the same for the Journal's top, the
lesson end and Me. The rest of the app still explained itself in paragraphs under titles, under switches and in empty
shelves. A before/after count of the visible, non-target-language explanatory sentences on 34 screens per language (ES
and JA, a fresh learner and after one lesson) found 666 such sentences; most were "how it works" lines a lazy beginner
skips anyway.

## Decision — one pattern
1. **In view:** the target-language content, the one primary action, and at most one short label or line per block.
2. **Behind a small ⓘ (a sheet) or a folded "More":** how-it-works paragraphs, "why" lines, privacy and storage notes
   that are not a choice being made right now, counts and secondary stats, secondary actions.
   - A screen's intro paragraph becomes `Screen info` — an ⓘ beside the title (`screen-info`).
   - A section's explanation becomes `HeadInfo` — an ⓘ beside the heading.
   - A setting's subtitle becomes `Row info` / `SwitchRow info` — an ⓘ at the row's end, outside the row's own button or
     label (a sheet inside a `<label>` would toggle the switch).
   - An empty shelf shows one faint placeholder (a badge, a stamp ring, the closed chest); its sentence is in the ⓘ.
3. **Onboarding-like cards** on the Journal are one short question with big tap choices; one tap decides (the weekly
   goal: six number buttons 2–7, the suggested 4 ringed; their names stay "Keep n days a week").
4. **Never hidden:** consent sheets for AI providers and each provider's data/terms notes (PRIVACY_AND_LICENSES §3,
   PROMPTS §0.1), the "may clear data" storage warning, the car safety note and, in the car, the episode's "buttons only navigate" line, the Library's "does not count as mastery
   by itself" next to Practise now, the Mock-Exam banner ("does not change your reviews or mastery") and its "not an
   official exam format" line, the "Written by AI · not yet checked" labels, licence credits on About, error, empty-
   because-blocked and caught-up states.
5. **Screen readers keep every sentence:** in the ⓘ sheet, or as `sr-only` text where the picture already says it for
   sighted learners (level bars, stop states on the Trip, a media card's description, the guide's role).

## What moved
| Screen | Moved behind ⓘ / More / sr-only |
| --- | --- |
| Journal | weekly-goal offer body (ⓘ; the pills + "Keep" button became six one-tap numbers); the guide's role line (shows with "Show translation"); the corner kiosk's media description (sr-only); passport link shortened to "Open your passport"; the script-course offer's description (ⓘ, JA) |
| Trip | screen lead; the chapter's "n more visits close this chapter…" line; "A separate line…"; "Your course in order…"; the bookshop subtitle; Continue's "One mixed session…" (sr-only); each stop's chapter state (sr-only; the stop's own label says it) |
| Place | "All four are mixed in one visit…" (ⓘ beside Here today); the story's AI note now uses the shared short label |
| Practice modes | intro paragraphs of Mistakes, Levels (once, instead of five times), the audio episode's answer-pause hint, Story, Read & listen, Word inbox, Calendar, Writing coach, Conversation, Quests, Mock exam (how-to only), Culture shelf, Level check |
| Library | level bars' count line (sr-only; the bar shows it); "Choose a level…" (sr-only); the level actions' "never mastery" note (ⓘ beside Test this level); a unit's status help (ⓘ beside Your status) |
| Me | empty milestones, passport and finds sentences (ⓘ; faint placeholders) |
| Settings | app language, weekly goal, evening, word pieces and romanisation explanations (ⓘ at the row); the AI & speech explanation (ⓘ beside the section heading, so the row keeps a single "Set up AI & speech" name); "Data is kept by the browser" (ⓘ beside Backup) |
| AI & speech | page intro and the provider-order line (ⓘ) |

Visible explanatory sentences (heuristic count, both languages, same 34 screens): **666 → 450**. What remains is mostly
learning content (grammar names and examples in the Library, holiday descriptions, memory hooks) and the never-hidden
notes above. The Sound effects and Appearance paragraphs in Settings are left to the parallel day/night work.

## Honesty
Presentation only: no rating, scheduling, mastery or privacy behaviour changes. Two honest-mastery explanations moved
behind ⓘ and are recorded here: the level test's "never counts as mastery; a pass lets you move on, on probation" (an ⓘ
beside **Test this level**, and the Levels screen's title ⓘ) and the word-pieces setting's "never as mastery" (its ⓘ;
the lesson-card caption already moved in ADR-0082). The Library's practice note and the exam banner stay visible.

## Consequences
- `Screen` gains `info`; `Row` / `SwitchRow` gain `info`; new `HeadInfo` in `InfoButton.tsx`; CSS `.title-row`,
  `.row-info`, `.empty-slot`, `.week-picks`.
- An ⓘ is named "About: <what>"; where that would repeat a neighbouring button's name (the AI & speech row), the ⓘ goes on the section heading instead.
- One string changed (`journey.passport.open`), one removed (`journey.plot.unreviewed`, replaced by `common.unreviewed`).
- e2e specs open the ⓘ before reading a moved sentence (trip, story, task-cards) and tap the weekly-goal number directly
  (milestones).
