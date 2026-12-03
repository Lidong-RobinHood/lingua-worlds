# ADR-0026: Mastery without dead ends

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0026. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Mastery without dead ends.** (a) S-facet mastery is a separate spoken track and never blocks unit mastery; offline route = typed answer + recorded self-compare (weight 0.6). (b) LLM-verified transfer needs no sure/unsure. (c) Context tiers: tracked units ≥ 6 own contexts; receptive-only lexemes 2–3 own + borrowed (≥ 6 effective); user units ≥ 3 via borrowed/dictionary/AI-on-tap contexts, "learning" until then. (d) First lapse → "needs refresh", restored by one eligible recall on a later day; a second lapse on a later local day (or within 30 d of a refresh, on a later day) or a failed audit revokes; same-day misses such as the in-session re-ask never revoke.

## Context / reason
REVIEW F-02. Borrowed contexts reconcile F-02c (pool 6) with the F-03 content tiers (2–3 contexts for receptive-only words) without extra generation.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
