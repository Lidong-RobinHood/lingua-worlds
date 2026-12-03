# ADR-0041: M6 fun and culture layer — choices made where the spec was open

- Status: Proposed (implemented; waiting for the owner's review, 3 Dec 2026)
- Amends: behaviour notes for ALGORITHMS §18, §21, §22; UI_SPEC §3.2, §3.11, §3.12, §3.14, §3.15; LANGUAGE_PACK_SPEC §3.15, §3.16.

Each item says what the app does and why. Each is a small, local change if the owner prefers otherwise.

## Plateau detector on Home (§18, M4 leftover)
1. **Weekly step from stored rows.** The step runs once per ISO week per (study language, skill) when Home opens and is stored in `plateauState` (with the ISO week, the action cursor and the cooldown end). Minutes in window A come from completed sessions of that language, the same for every skill, because the per-skill minutes ledger is not written yet. The target is the weekly minutes target × 4. θ at the window edges is replayed from the events up to each edge. Error-tag counts come from wrong answers' `errorTags` in each window; "mastered in window" uses `masteredAt`. Signal s4 (coverage) stays off until the reader logs coverage.
2. **One message at a time.** Home shows the first active (language, skill) with its ≤ 2 actions and "Not now". Any choice, including an action, starts the 14-day cooldown.
3. **Actions.** "Stretch week" stores `stretch:<lang>` for 7 days; the planner then passes the frontier selector's existing `plateauStretch` flag (target 0.80). "New genre/register input" opens a 30-minute session (the deep session has the long input block). "Error-cluster drill" opens Progress → "Worth a look" (no drill builder exists yet). "Mode change" opens a 10-minute walking episode. "Mini re-probe" opens "Check my level".

## Quests (§22)
4. **Templates are pack data** (`content/fun/fun.json`): one per strand, each with a measurable goal = completed sessions of a mode (screen/audio, optionally ≥ N planned minutes) in that pack since the quest was offered. The TL title is a short pack line; the goal text is UI copy.
5. **Deficit** per strand = 1 − (this ISO week's minutes ÷ weekly target × strand share). Minutes come from the stored session blocks plus audio episodes (counted as input). Pause packs get no quests; trial packs never do (golden rule 9).
6. **Accept is optional**: progress counts whether or not the learner tapped "I'm in". Done quests stay visible until the week ends; expired quests leave no trace.

## Collectibles (§22) and calm mode (UI_SPEC §8)
7. **Signals**: first audio episode, first session with a reading/listening block, first session with an output block, first culture item met (culture shelf `seen`), mastered-word milestones (lexemes, productive track, not revoked), and a unit mastered again after "needs refresh" (`refreshedAt`). Conversations will add theirs when the conversation screen stores its length.
8. **Designs without artwork**: each pack has 7 collectible designs (one per category), drawn as a Unicode symbol with a TL micro-lesson and its gloss on the back. No SVG art is added, so no `DESIGN_PROVENANCE.md` entry is needed yet. The pack checklist asks for ≥ 12 per world; the rest come with the world art.
9. **Shown calmly**: Home shows one quiet "New in your collection" line and a count link; Progress lists the pieces. There are no pop-ups or animations.
10. **Calm mode switch** lives on the quest board for now (setting `calm`), because Settings → Appearance is being reworked in parallel. Calm mode hides quests and the "new piece" line; Progress keeps the collection.

## Culture calendar (§21; LANGUAGE_PACK_SPEC §3.15)
11. **Only rules that can be checked by hand.** The ja, fr and es tables (14 / 16 / 18 events) use fixed dates, nth-weekday rules and Easter offsets only. No lunisolar or solar-term events ship yet (for example 節分 or the 二十四節気), because those need a precomputed 5-year table that someone has checked against an official almanac. Every event is labelled "AI-drafted, unreviewed" and its note avoids medical, legal and historical claims.
12. **Semana Santa** is one event starting on Palm Sunday (Easter − 7) with the window [−7, +8], so it covers the whole week up to Easter Monday. San Fermín uses [−7, +8] for its 6–14 July run. All other events use the default window [−7, +3].
13. **Region**: the per-pack override (`profileLangs.calendarRegion`) is set on the calendar screen itself ("Region" menu: the device region, or one of the regions the pack's events name). Settings is being reworked in parallel; the menu can move there later. Without any region (no device region), nothing is filtered.
14. **Where the calendar shows**: a "This week:" strip on Home (up to 4 events across study packs, each a link to the calendar) and the calendar screen (around now, later this year, earlier events still open). The session's culture slot still comes from the floor starter set; calendar events do not change sessions or scheduling yet.

## Culture shelf (UI_SPEC §3.12)
15. **What counts as "met"**: a floor culture line counts once its culture screen is shown in a screen session (`seen` row: first seen, count, last seen). Audio episodes do not add to the shelf yet (an episode's culture chapter can be skipped with the headset, so "heard" is not certain). Re-reading or re-listening on the shelf changes nothing.
16. **Grouping** by the culture line's kind (proverbs, capsules, "how people say it", "through the year"), newest first. Strands and 3P colours (§3.12) come when the S5 capsules carry strand ids; poems arrive with the PD readers.
