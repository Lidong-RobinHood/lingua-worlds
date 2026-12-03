# ADR-0022: Transfer engine keyed by the learner's whole `LanguageBackground`

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0022. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Transfer engine keyed by the learner's whole `LanguageBackground`** (every known language with a level), not a single L1. Pack `TransferMap`s are keyed `source × target`; missing pairs get a typology-derived default map from `packages/language-data`. Positive transfer boosts priors (faster probing) but never grants mastery. Replaces W6/W17 "L1 trap tables". Per W21 §3 (LPM/Scalpel: transfer is property by property, from any prior language), every source × property weight is a low-confidence Beta prior that the learner's own interference errors update (ALGORITHMS §23.9); learned (L2-status) and recently active languages get higher interference priors.

## Context / reason
Binding user rule (coordinator message, 2026-12-02).

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
