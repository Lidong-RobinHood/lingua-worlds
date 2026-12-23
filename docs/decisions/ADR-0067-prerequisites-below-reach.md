# ADR-0067 — Prerequisites far below the learner do not block new units

- Status: Proposed (9 Dec 2026, owner to confirm)
- Context: ALGORITHMS §6.2, §6.3a; owner profile test (binding, ALGORITHMS §6 unit tests)

## Context
After the level fill (owner, 9 Dec 2026: exercises for every level), the installed slices contain every grammar point from N5/A1 to N1/C1. `frontierPick` keeps only prerequisites inside the installed slices, and an unseen unit has K = 0 (§6.1), so for a self-rated N2 learner every N2 grammar unit was `blocked` by its unknown N5–N3 prerequisites. The binding owner-profile test (the first 5/15-minute plan has ≥ 1 new grammar unit) failed. The spec does not say what happens to an installed prerequisite far below the learner.

## Decision
In `frontierPick` (`packages/core/src/session/SeedRunner.ts`), a not-yet-introduced prerequisite whose predicted success at the learner's current θ is above the wide band (`frontier.widenTo[1]`, 0.95) is ignored, like a prerequisite outside the installed slices. §6.3a already says units below the wide band are never introduced by the frontier (placement or "I know this" marks them known), so they cannot gate the learner's level either. Prerequisites within reach still block until they are known.

## Consequences
- Self-rated learners start at their level with all levels installed; beginners are unaffected (for them every prerequisite is within reach).
- Test: `packages/core/test/unit/seedRunner.test.ts` ("frontierPick prerequisites").
