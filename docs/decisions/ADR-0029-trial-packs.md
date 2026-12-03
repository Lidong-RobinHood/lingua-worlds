# ADR-0029: Trial packs

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0029. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Trial packs.** `profileLangs.role: 'study' \| 'trial'`; trial packs are excluded from allocator, cooldowns, quests, repertoire, Home plan and Progress overview unless opened explicitly. The owner profile enables ja + fr only.

## Context / reason
REVIEW F-08.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
