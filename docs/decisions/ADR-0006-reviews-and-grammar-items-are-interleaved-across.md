# ADR-0006: Reviews and grammar items are interleaved across clusters with no header naming the tested

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0006. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Reviews and grammar items are interleaved across clusters with no header naming the tested point. New vocabulary may be introduced in thematic groups, but two new near-synonyms are never adjacent (min. 3 items apart).

## Context / reason
W1: blocking beats interleaving for new words (g = −0.39); binding: mixed clusters.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
