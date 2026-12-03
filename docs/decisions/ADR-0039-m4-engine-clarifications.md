# ADR-0039: M4 engine — where the spec was silent or contradicted itself

- Status: Proposed (implemented; waiting for the owner's review, 3 Dec 2026)
- Amends: `docs/spec/ALGORITHMS.md` §6.4, §10, §11, §13, §19, §23 (details below). Parameters: ALGORITHMS §0 "Added in M4".

Each item says what the code does and why. If the owner disagrees with an item, it is a small, local change.

## Placement and challenges (§6.4, §26)
1. **Item choice inside a placement cell** reuses the ADR-0037 bisection instead of §6.4's "step up / step down". A cell stops only when the boundary is pinned and the miss confirmed once (stopping at the first bracket put θ within 4 points in as few as 0–85 % of 200 simulated runs).
2. **Items per cell:** 6 for a global skill cell (the §6.4a budget that meets the accuracy target), 4 for a cluster cell (§6.4 default).
3. **"I know this"** and challenge items need correct + sure + not slow, which is stricter than §6.4's "correct and sure".
4. **Probation reset:** any Again before `probationUntil` on a challenge-seeded card resets it to New, so the first-encounter sequence runs again.

## Allocator and deep sessions (§10, §11)
5. **Interference separation** uses ≥ `medium` (§10 bullet, ADR-0017, TEST_PLAN §4.2.9) at every session length, not the pseudo-code's `!== 'none'` and not §23.6's "only ≤ 5-min sessions". Levels are `none | medium | high` as in §23.
6. **Strands per context** (§9.2 has no strand column): car → input; gym, transit-audio → input + fluency; walk, home-audio → input, output, fluency; transit-screen → input, output, language; desk, home-screen → all four.
7. **30-minute deep session:** input 10 min, no fluency, the other boxes scaled to fit 30 (§11's literal recipe sums to 36).
8. **60-minute screen session:** the 45-minute deep core for the top language plus a 15-minute block (a second language, or a second input text of another genre).
9. **Only pause languages chosen:** their reviews are planned and the rest is reported as unfilled ("reviews only"), instead of giving a pause language input.

## Error bank (§13)
10. Rows are keyed by tag + normalised original (NFC, trimmed, inner whitespace collapsed, case kept). The review path keeps the older per-unit `errorBankEntry` until it is switched over.

## "Why?" probes (§19)
11. A `why` event carries learner-model weight 0.3 (self-compare) / 1.0 (graded), as §19 says, but no rating and `masteryEligible: false`, so it never schedules and never counts towards mastery. (`EvidenceService.evaluate('why')` still returns 0 for the FSRS path.)

## Transfer (§23)
12. **Morphology distance** (not given in the spec): same type 0; agglutinative–fusional 0.5; agglutinative–polysynthetic 0.5; fusional–polysynthetic 0.75; isolating vs any other 1. It reproduces the spec's worked zh→ja distance (≈ 0.76).
13. **Pronunciation weight steps** inside the spec's 0.5–2.0 clamp: hard +0.5, interference +0.75, easy −0.5, each times the source's level weight.
14. **Script tracks:** `skip` needs the identical script; a related reader (hanzi → kanji) only counts for `meaningKnown`.
15. **False friends are never fast-tracked** as cognates, even when another source lists them as cognates.

## Consequences
- `ENGINE_PARAMS_VERSION` 1 → 2.
- None of these modules is wired into the app's daily session yet except where `docs/progress.md` says so.
