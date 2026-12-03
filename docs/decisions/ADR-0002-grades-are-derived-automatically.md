# ADR-0002: Grades are derived automatically (correctness × sure/unsure × response time × hints); ther

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0002. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Grades are derived automatically (correctness × sure/unsure × response time × hints); there is no 4-button self-grade for checkable items and no "again/good" button pair. Self-report exists only as: headset "again", on-screen one-thumb "again / knew it" in the commute player, the 10-second episode recap, and the "matched / not yet" self-compare of a recorded spoken attempt.

## Context / reason
W7 sketch showed Again/Hard/Good/Easy; W1 and honest mastery require derived grades.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
