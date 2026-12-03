# ADR-0001: Project codename "Lingua Worlds" (working name); one repository lingua-worlds (packs under

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0001. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Project codename "Lingua Worlds" (working name); one repository `lingua-worlds` (packs under `/packs/` of its Pages site; `lingua-worlds-packs` only after a split, ADR-0015); DB names exactly `core`, `lang-ja`, `lang-fr`, `lang-es`.

## Context / reason
Binding decision; names needed for all docs. Amended after review (one repository, REVIEW D4/D5).

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.

## Amendment (ADR-0035, PRIVACY_AND_LICENSES §3.4)
On the shared GitHub Pages origin the database names carry the prefix `lingua-worlds:` (`lingua-worlds:core`, `lingua-worlds:lang-<code>`); the logical names above stay the same.
