# ADR-0024: Frontier parameters, skill offsets and branch flags are read per pack from the curriculum 

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0024. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Frontier parameters, skill offsets and branch flags are read per pack from the curriculum manifest (`spec/curriculum/<id>/manifest.json`); differing values (prereqThreshold ja 0.70 / fr 0.60 / es 0.70) are data, not code, and are harmonised after calibration. Supersedes the single 0.60 in ADR-0004. Curriculum `LearnerItemState`/`LearnerPosition` types are informative; runtime types are those in DATA_MODEL.md.

## Context / reason
Curriculum spine (2026-12-02).

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
