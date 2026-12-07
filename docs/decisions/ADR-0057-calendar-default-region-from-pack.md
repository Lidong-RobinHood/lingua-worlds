# ADR-0057: Culture calendar defaults to the study language's own region (amends ADR-0010)

- Status: **Accepted by the owner on 7 Dec 2026.**
- Concerns: ALGORITHMS §21; LANGUAGE_PACK_SPEC §3.15 and §7 (calendar row); UI_SPEC §2 step 9 and §3.12; ADR-0010.

## Context
ADR-0010 made the device region (`LocaleRegion`) the calendar's default, with a manual per-pack override. The owner's
phone reports US or DE, and the ja, fr and es calendars only have events for JP, FR and ES (plus a few Spanish
regions and Mexico). So, by default, **the calendar was empty** for every language the owner studies; the hint added in
the learner-check round only explained why. Owner's reason for the change: "the calendar was empty by default".

## Decision
1. **Default = the language's own region(s), declared by the pack.** `PackCalendar.homeRegions: string[]`
   (ISO 3166-1 codes, in the pack's `content/culture/calendar.json`): ja `["JP"]`, fr `["FR"]`, es `["ES"]`
   (es-ES is the pack's production variety; Latin American events stay a manual choice — es amended to
   `["ES", "MX"]`, see Addendum). A pack may name several regions; the default then shows the events of any of them.
2. **Order:** the learner's remembered per-pack choice (`profileLang.calendarRegion`) → the pack's `homeRegions` → the
   device region (only for a pack that names none) → no filter. Core: `resolveCalendarRegion` in
   `culture/CalendarEngine.ts`; `regionMatches`/`activeEvents`/`upcomingEvents`/`archivedEvents` accept one region or a
   list.
3. **The device region and every region in the pack's events stay available** in the region picker as a manual
   choice; a manual choice is remembered per pack as before. Choosing the first entry ("This language's region")
   clears the remembered choice.
4. **The "this calendar has nothing for …" hint** shows only when a manually chosen region has no events.
5. `pnpm check:packs <id>` checks that `homeRegions` exists and that each region has at least one event.

## Consequences
- No language literals in core or features: the regions are pack data.
- Learners who never touched the picker now see the language's own festivals; those who chose a region keep it.
- ADR-0010's "no hard-coded city" still holds.

## Addendum (owner decision 7 Dec 2026)
- Spanish defaults to **Spain and Mexico**: es `homeRegions: ["ES", "MX"]` (was `["ES"]`). Mexico had one event (Día de
  Muertos, 2 Nov); two fixed Mexican dates were added so the default shows more than one Mexican day: Día de la
  Independencia (16 Sep, public holiday) and Día de la Virgen de Guadalupe (12 Dec). Both AI-drafted, unreviewed like
  their siblings. Other Latin American regions stay a manual choice.
