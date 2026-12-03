# ADR-0036: 2-minute screen session offers one new unit when nothing is due

- Status: Accepted (owner decision, 3 Dec 2026)
- Amends: `docs/spec/ALGORITHMS.md` §9.3 (2-minute recipe, "No new units").

## Decision
A 2-minute screen session still has no new units while reviews are due. When the due queue is empty, the plan offers exactly one new unit (its first-encounter steps per §26.1 included), so a 2-minute session is never floor-only for a learner with nothing due.

## Context / reason
With the spec as written, a brand-new learner (or anyone with an empty due queue) who picks 2 minutes got only the opener, natural moment, culture touch and an echo item, and could never start learning in short sessions. The owner approved one new unit in that case.

## Consequences
`buildScreenPlan` applies the rule; unit test "ADR-0036" covers both cases. ALGORITHMS §9.3 is annotated. Time-fit still governs: if the new unit's first-encounter cost does not fit, it is skipped.
