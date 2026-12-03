# ADR-0028: Curriculum task types → `TaskDef.format`

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0028. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Curriculum task types → `TaskDef.format`** is a binding table (LANGUAGE_PACK_SPEC §3.13a): perception stays `choice`; contrast, connector, form-spotter, idiom and false-friend become typed/spoken; sentence builder becomes typed reordering (never mastery-eligible); exam MC is `mockOnly`; probes are production by default; no tiles anywhere (pack task names may not mention tiles or word banks).

## Context / reason
REVIEW F-06, B2–B4.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
