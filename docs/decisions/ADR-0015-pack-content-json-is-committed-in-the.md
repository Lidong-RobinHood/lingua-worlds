# ADR-0015: Pack content JSON is committed in the app repo; built shards and audio are deployed with t

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0015. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Pack content JSON is committed in the app repo; built shards and audio are deployed with the app under `/packs/` of the same Pages site, not committed to `main`. A separate `lingua-worlds-packs` repository under the same owner is created only when the site would exceed ≈ 700 MB.

## Context / reason
Same-origin delivery; one repository until audio requires a split (REVIEW D5).

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
