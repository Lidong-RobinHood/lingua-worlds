# ADR-0017: Generic interference rule: when two enabled **study** packs have interference watch ≥ medi

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0017. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Generic interference rule: when two enabled **study** packs have interference watch ≥ `medium` (ALGORITHMS §23.6, from typology distance and TransferMaps), one session never contains both, a soft `INTERFERENCE_COOLDOWN_HOURS` (4 h) cooldown applies between them, and the pair's contrast module is off by default. Trial packs never trigger it. fr↔es is the first instance; no identifier names a language family.

## Context / reason
W17 §2.7b, generalised per the binding "no special cases" rule.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
