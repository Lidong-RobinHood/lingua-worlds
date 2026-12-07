# ADR-0010: Seasonal calendar region comes from the device (LocaleRegion) with a manual override; no h

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0010. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Seasonal calendar region comes from the device (`LocaleRegion`) with a manual override; no hard-coded city.

## Context / reason
Binding; W19 assumed Vienna.

## Amendment (7 Dec 2026)
Amended by **ADR-0057**: the default is now the study language's own region(s) as declared by the pack (`PackCalendar.homeRegions`); the device region stays available as a manual choice, and a manual choice is still remembered per pack. Owner's reason: the calendar was empty by default.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
