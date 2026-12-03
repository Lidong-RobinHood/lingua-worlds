# ADR-0007: Exposure-only events (auto-advance audio, headset skip) never change FSRS state; they upda

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0007. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Exposure-only events (auto-advance audio, headset skip) never change FSRS state; they update the learner model with weight 0.15. In audio only "again" grades (headset previous = Again); headset next = skip = exposure. "Knew it" exists only on the on-screen one-thumb buttons and in the 10-second recap, maps to FSRS Hard (weight 0.6) and is never mastery evidence.

## Context / reason
W4 "low-weight evidence"; ts-fsrs has no weighted reviews. Amended after review F-11.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
