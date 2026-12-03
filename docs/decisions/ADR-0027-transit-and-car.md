# ADR-0027: Transit and car

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0027. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Transit and car.** Transit splits into `transit-audio` (default: episode, glance-only, silent rehearsal, headset "again" only) and `transit-screen`. Car is the commute player's `auto` mode; there is no separate drive mode or route.

## Context / reason
REVIEW F-05, F-30.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
