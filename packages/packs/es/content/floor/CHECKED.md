# Content check — es seed slice and floor starter set

Status: **checked** on 2026-12-03 (KICKOFF task 9 gate; ROADMAP M1).

**Who checked.** The owner delegated this check to Claude on 2026-12-03 ("verify and check it on your own, then merge"). It was **not** a hand check by the owner. Independent Claude review agents read the owner check sheet (`docs/review/M1-owner-check.md`: 10 random seed units with all their sentences, plus every floor starter line) with the rule "wrong, unnatural, register mismatch, wrong gloss or any doubtful fact → doubtful". All content stays labelled "AI-drafted, unreviewed".

**Doubtful lines were deleted, not fixed.** They are listed with reasons in `tools/content-pipeline/generated/es/deleted.json` (11 lines), which the seed assembler always excludes. Gaps in the 6-sentence minimum and the floor sizes were refilled with newly drafted lines (`s1-refill-*.json`, `floor-refill.json`), which went through the same automatic QC and a separate review of only the new lines; lines flagged there were deleted too.

**Result.** 180 sentences; floor: 5 scene openers, 8 natural-speed items, 7 culture lines.

Deleted:
- `es.lexeme.abierto#5` — Formal 'Perdone, ¿sabe usted...?' doesn't fit the stated friend-chat context.
- `es.gram.ES021#2` — It makes no sense for a company newsletter to report that everyone already knows Laura.
- `es.gram.ES008#2` — A health centre that opens only on the first Monday afternoon of each month is implausible, and the sentence isn't casual as labelled.
- `es.gram.ES008#5` — 'Te lo enseño' (I'll show it to you) is unnatural for a tea; a native would say 'te lo doy a probar'.
- `es.gram.ES016#1` — 'Le escribo' (I'm writing to you) and asking '¿Usted es la señora Molina?' clash with the phone-call context and are odd in writing.
- `es.gram.ES005#2` — Comparing 'my room' with 'your hotel' is illogical and sounds unnatural.
- `es.gram.ES005#3` — 'Con su coche' for Dad's car is unnatural in casual family speech; a native would say 'con el coche'.
- `es.cul.006` — The claim that people use usted with any older person is too general for current Spain, where tú is widely used.
- `es.gram.ES016#7` — Marked part runs across a question mark into the next sentence.
- `es.gram.ES005#7` — Marked part includes words that are not the possessive target.
- `es.gram.ES005#8` — Marked part includes words that are not the possessive target.

## M7 es-pilot additions — not checked yet

The check above covers only the 30 M1 fixture units and the M1 floor lines (5 scenes, 8 natural items, 7 culture lines). The M7 pilot content added on 2026-12-03 has **not** been checked by the owner or a native speaker: 290 new units (1,740 sentences), scenes `es.scene.006`–`012`, natural items `es.nat.009`–`020`, culture lines `es.cul.009`–`016` and the story season `content/story/season-1.json`. It passed the automatic QC only (`tools/content-pipeline/reports/es-pilot.json`) and stays labelled "AI-drafted, unreviewed". The review sheet is `docs/review/M7-es-pilot-sample.md` (risk-weighted sample, ADR-0045).

## Pretest sentences added on 2026-12-07 — not checked yet

Owner decision 7 Dec 2026 (ALGORITHMS §26.1): 11 grammar units had only one practice sentence in their own (neutral) register, so they got no guess-first pretest. Two AI-drafted neutral sentences were added to each (`tools/content-pipeline/generated/es/s1-refill-03.json`, same automatic QC, audio rendered with the pack voice). They have **not** been checked by the owner or a native speaker yet: `#7` and `#8` of `es.gram.ES003`, `ES006`, `ES009`, `ES019`, `ES020`, `ES031`, `ES093`, `ES133`, `ES149`; `es.gram.ES021#8`, `#9`; `es.gram.ES005#11`, `#12`.
