# ADR-0008: Each tracked unit's context pool reserves 1 held-out sentence (2 if pool ≥ 9) used only fo

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0008. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Each tracked unit's context pool reserves 1 held-out sentence (2 if pool ≥ 9) used only for transfer probes and weekly audits; receptive-only lexemes reserve a borrowed context; user units need 3 contexts (ADR-0026). This makes transfer evidence possible offline.

## Context / reason
Binding mastery rule needs transfer without an LLM.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
