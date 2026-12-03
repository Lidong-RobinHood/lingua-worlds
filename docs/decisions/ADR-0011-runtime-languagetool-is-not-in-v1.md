# ADR-0011: Runtime LanguageTool is NOT in v1 (public API forbids automated use, adds a third party)

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0011. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Runtime LanguageTool is NOT in v1 (public API forbids automated use, adds a third party). LanguageTool runs only at build time (local Docker server) for QC.

## Context / reason
Keeps exactly six provider ports.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
