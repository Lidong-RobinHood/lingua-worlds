# ADR-0037: minimal placement probe uses bisection and a stricter bracket

- Status: Proposed. Waiting for the owner's approval; the code is implemented behind the spec's own test target.
- Amends: `docs/spec/ALGORITHMS.md` §6.4a (item selection and the θ rule after the probe).

## Decision
1. **Item choice (bisection).** The first item stays as specified (predicted p closest to 0.5 at the seed θ). After that:
   - `lo` is the hardest d_eff answered correct and sure.
   - `hi` is the easiest d_eff above `lo` that was not correct and sure.
   - The next item is the unit nearest the middle of (`lo`, `hi`); an open end uses the edge of the installed range.
   - When `hi − lo ≤ 4`, or no unit lies between them, the miss is confirmed once with a unit in [`hi`, `hi + 4`]. The probe stops after 2 confirming misses.
   - The probe also stops at `MINI_PLACEMENT.itemsPerSkill` (6), as before.
2. **What counts as a miss.** Any answer that is not "correct and sure", so "correct but unsure" counts as a miss (honest mastery, golden rule 6).
3. **θ after the probe** (LearnerReplay, per session and skill):
   - **Bracket** (a miss ≤ 8 points above the hardest correct-and-sure unit): θ := that unit's d_eff.
   - **No bracket:** θ is raised to that d_eff if it is lower.
   - **No correct-and-sure answer at all, and ≥ 2 misses:** θ := min(θ, easiest missed d_eff − 4). The spec said "θ stays at the seed".

## Context / reason
The step rule in §6.4a (step up 4 after 2 correct-and-sure answers, step down 4 after an error) cannot travel far enough in 6 items. In the binding simulation (TEST_PLAN §4.5 item 7: true θ* must end within 4 points in ≥ 90 % of 200 runs), it reached only about 37 % on `ja-seed`.

Keeping the seed when everything was missed left low-level learners about 5 points too high. With the rules above, the simulation passes across the whole d_eff range of every installed slice: JA, FR and ES (ES is the proof).

## Consequences
- `MiniPlacement.nextProbe` and `LearnerReplay.flushProbes` implement this. Unit tests and per-pack simulations (`packages/packs/{ja,fr,es}/test/miniPlacement.test.ts`) cover it.
- Probe answers still never change cards or mastery.
- If the owner rejects this ADR, §6.4a's spec algorithm cannot meet its own acceptance test, so the test target would have to change instead.
