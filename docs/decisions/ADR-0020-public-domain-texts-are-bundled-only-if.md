# ADR-0020: Public-domain texts are bundled only if they pass the triple test (EU/FR, JP, US); "PD-B" 

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0020. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Public-domain texts are bundled only if they pass the triple test (EU/FR, JP, US); "PD-B" works are link-only in v1. For Spain the life+80 rule for pre-1987 deaths applies (W19 §3.4); the test is a per-work data field (`pd_basis`), not code.

## Context / reason
W14 §0.1, W19 §3.4.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
