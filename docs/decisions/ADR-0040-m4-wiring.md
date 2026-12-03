# ADR-0040: M4 wiring — choices made while connecting the engine to the app

- Status: Proposed (implemented; waiting for the owner's review, 3 Dec 2026)
- Amends: `docs/spec/DATA_MODEL.md` §3 (audits index, lang schema v2), §5.2; behaviour notes for ALGORITHMS §6.4, §15, §17, §26.2, §26.3.

Each item says what the app does and why. Each is a small, local change if the owner prefers otherwise.

## Daily session (§13, §15, §17)
1. **New-item budget** = `forecastNewBudget` (30-day forecast, guard applied) minus today's introductions (`remainingNewToday`, unlocked facets still counted as 0 as before). The weekly target falls back to 140 minutes when a pack row has none.
2. **Error bank** rows from reviews use the first error tag, or `LX` (lexemes) / `GR` (others) when the pack gave none; `explanation` stays empty until the writing/LLM paths fill it. Review rows never propose an error cloze (§13 limits clozes to writing, conversation and speaking).
3. **Audits** are scheduled on every plan (once per ISO week); a week's open audits become `skipped` at the next week's first plan. Up to 2 go into a **screen** session, mixed between the reviews at random places, never into audio contexts. The audited facet's own due review is dropped from that session (one ask, not two). Only W and R facets are audited for now (the seed renderers show those). The interference weighting (§23.5) is off until the transfer profile is stored. "I was right" on a failed audit voids it, counts the audit as passed and restores the mastery.
4. **Lang DB v2** adds the audits index `[profileId+status]` so open audits are found without scanning every week. No row changes.

## Placement (§6.4) and challenges (§26.2)
5. **Cells**: the two global skill cells (writing, reading) first, then one writing and one reading cell per cluster, easiest cluster first. Transfer re-ordering (§23 `probeOrder`) joins when the transfer profile is stored. Listening and speaking cells are not offered yet (no screen renderer for them before M5).
6. **Seeds**: a placement success or a passed challenge seeds the probed/entry facet in Review; the unit's other facets start locked and unlock from it (§2.3). A seed sets no `introducedAt`, so it does not use today's new-item budget. Existing cards are never touched.
7. **The 5-minute quick check** (§6.4a) stays as the first choice; it only moves θ (no inference, no seeds), as before.
8. **Challenges** are written-production only for now (typed renderer), offered on Progress as "Test me out of <level>" for the next up to three pack level steps above the writing position. Missed units are listed; the §26.2 "queued guess-first introductions with frontier weight × 1.5" are not stored yet.
9. **Not built yet**: "I know this" and "Show me easier" buttons inside placement, spot checks, and the yes/no vocabulary check (no pack has `vocabTest.pseudowords` yet; LANGUAGE_PACK_SPEC §3.18).

## Clean run (§26.3)
10. The clean run is attached to the new unit's step (before its guess-first pretest), so the 2-minute block always sits right before the deeper pass. "Clean" = every item rated Good or Easy (correct, sure, not slow, no hint). A postponement is stored per unit for 2 days; during it the deeper pass is left out of plans. Spanish seed content has no `spiralOf` links yet, so the Spanish proof of this rule runs on a fixture copy in the integration test.
