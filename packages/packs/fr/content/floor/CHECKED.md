# Content check — fr seed slice and floor starter set

Status: **checked** on 2026-12-03 (KICKOFF task 9 gate; ROADMAP M1).

**Who checked.** The owner delegated this check to Claude on 2026-12-03 ("verify and check it on your own, then merge"). It was **not** a hand check by the owner. Independent Claude review agents read the owner check sheet (`docs/review/M1-owner-check.md`: 10 random seed units with all their sentences, plus every floor starter line) with the rule "wrong, unnatural, register mismatch, wrong gloss or any doubtful fact → doubtful". All content stays labelled "AI-drafted, unreviewed".

**Doubtful lines were deleted, not fixed.** They are listed with reasons in `tools/content-pipeline/generated/fr/deleted.json` (7 lines), which the seed assembler always excludes. Gaps in the 6-sentence minimum and the floor sizes were refilled with newly drafted lines (`s1-refill-*.json`, `floor-refill.json`), which went through the same automatic QC and a separate review of only the new lines; lines flagged there were deleted too.

**Result.** 480 sentences; floor: 20 scene openers, 29 natural-speed items, 30 culture lines.

Deleted:
- `fr.lexeme.chance#1` — Starting with 'D'après les avis en ligne' doesn't fit 'c'est vraiment de la chance'; a native would more likely say 'un coup de chance'.
- `fr.lexeme.chance#5` — The logic is off: a platform change announced just before departure is not obviously lucky, and the sentence isn't the stated formal train-announcement register.
- `fr.gram.MD01#3` — 'il ne savait pas choisir entre les deux paires' is unnatural; a native would say 'ne savait pas laquelle choisir' or 'n'arrivait pas à choisir'.
- `fr.nat.001` — 'Cependant' sounds written and stiff in a spoken phone exchange; 'mais' or 'par contre' would be natural.
- `fr.nat.002` — 'On devrait éventuellement chercher' sounds forced in casual speech; 'peut-être' would be natural.
- `fr.nat.005` — 'mais effectivement' has nothing earlier to confirm, so the discourse marker is misused.
- `fr.nat.027` — 'peut éventuellement coûter cher' means 'could possibly', but the gloss says 'can end up costing', which is the false-friend reading.

## Pretest sentences added on 2026-12-07 — not checked yet

Owner decision 7 Dec 2026 (ALGORITHMS §26.1): three grammar units had only one practice sentence in their own (neutral) register, so they got no guess-first pretest. Two AI-drafted neutral sentences were added to each (`tools/content-pipeline/generated/fr/s1-refill-02.json`, same automatic QC, audio rendered with the pack voice). They have **not** been checked by the owner or a native speaker yet: `fr.gram.PT01#7`, `#8`, `fr.gram.PT09#7`, `#8`, `fr.gram.AR03#7`, `#8`.

## More pretest sentences added on 2026-12-07 — not checked yet

Owner decision 7 Dec 2026 (ALGORITHMS §26.1): the 13 remaining grammar units with only one practice sentence in their own (neutral) register got two AI-drafted neutral sentences each (`tools/content-pipeline/generated/fr/s1-refill-03.json`, same automatic QC, audio rendered with the pack voice). They have **not** been checked by the owner or a native speaker yet: `#7` and `#8` of `fr.gram.AJ01`, `AJ02`, `FU01`, `GR01`, `OR02`, `PP01`, `PR02`, `PR04`, `PR06`, `PR09`, `RL02`, `SJ07`, `SJ08`.
