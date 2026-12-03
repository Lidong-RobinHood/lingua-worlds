# ADR-0038: backlog guard puts cards overdue > 3 days first

- Status: Proposed. Waiting for the owner's approval; implemented so that the spec's own guarantee holds.
- Amends: `docs/spec/ALGORITHMS.md` §16 (due-queue order under a guard).

## Decision
Under a `mild` or `severe` guard, the due queue is ordered in two tiers:
1. Cards overdue by more than `OVERDUE_GUARANTEE_DAYS` (3) come first, oldest first.
2. All other cards follow, by the §16 priority formula.

The cut to the day's review minutes is unchanged, and FSRS state is untouched.

## Context / reason
§16 and TEST_PLAN §4.1 item 7 promise that a card overdue by more than 3 days is "always within the first 2 days' cut". The §16 formula only adds +0.5 for such cards, while the rest of the formula ranges up to about 9 (production × overdue/stability × lapses). A small set of fragile, freshly-due cards can therefore keep an old overdue card out of the cut every day. The unit test "guard order (ADR-0038)" shows that case.

No ordering can keep the promise when there are more overdue cards than two days of review minutes can hold, so the property test checks it only when those cards fit. The oldest-first tier guarantees the promise in that case.

## Consequences
- `guardOrder` in `engine/Workload.ts` is used by `SeedRunner.plan`; `backlogPriority` stays as the §16 formula.
- Tests: unit tests in `workload.test.ts`; property `workload.prop.test.ts` item 7.
