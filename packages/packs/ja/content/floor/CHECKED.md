# Content check — ja seed slice and floor starter set

Status: **checked** on 2026-12-03 (KICKOFF task 9 gate; ROADMAP M1).

**Who checked.** The owner delegated this check to Claude on 2026-12-03 ("verify and check it on your own, then merge"). It was **not** a hand check by the owner. Independent Claude review agents read the owner check sheet (`docs/review/M1-owner-check.md`: 10 random seed units with all their sentences, plus every floor starter line) with the rule "wrong, unnatural, register mismatch, wrong gloss or any doubtful fact → doubtful". All content stays labelled "AI-drafted, unreviewed".

**Doubtful lines were deleted, not fixed.** They are listed with reasons in `tools/content-pipeline/generated/ja/deleted.json` (11 lines), which the seed assembler always excludes. Gaps in the 6-sentence minimum and the floor sizes were refilled with newly drafted lines (`s1-refill-*.json`, `floor-refill.json`), which went through the same automatic QC and a separate review of only the new lines; lines flagged there were deleted too.

**Result.** 600 sentences; floor: 20 scene openers, 30 natural-speed items, 29 culture lines.

Deleted:
- `ja.gram.G055#6` — A staff canteen is for employees anyway, so 社員の方に限り is redundant, and the formal notice wording does not fit the stated office small-talk setting.
- `ja.lexeme.出庫#1` — 出庫 is an internal warehouse term; a shop writing to a customer would say 発送いたしました or 出荷いたしました.
- `ja.lexeme.出庫#6` — Comparing this month's volume with 前年 (the whole previous year) is illogical; it should be 前年同月, and the gloss repeats the error.
- `ja.lexeme.品質管理#4` — 品質管理 sounds odd for a hobby bread-baking club; a native speaker would say 温度管理 or 材料の管理.
- `ja.gram.G024#5` — The past form とは限らなかった is unnatural; a general statement like this stays in the present (とは限らない).
- `ja.lexeme.為替#1` — Inspection costs rising because of exchange rates is an unlikely cause and effect in a quality meeting.
- `ja.lexeme.収益#4` — Telling a supplier you are cutting orders 'to secure our earnings' is pragmatically odd in a purchase-order call.
- `ja.nat.021` — The supplier repeats お世話 in two set phrases back to back, and the gloss 'who always looks after your purchases' gets the meaning of the self-introduction wrong.
- `ja.nat.022` — The announcement reads stitched together: また is repeated and the yellow-line warning is tacked on after the closing 'we will announce again'.
- `ja.nat.025` — Bon odori normally belongs to summer Obon, so having it at an autumn shrine festival is doubtful.
- `ja.cul.025` — 'Regardless of the time of day' overclaims: in the morning colleagues usually greet each other with おはようございます.

## Pretest sentences added on 2026-12-07 — not checked yet

Owner decision 7 Dec 2026 (ALGORITHMS §26.1): 19 grammar units had only one practice sentence in their own register, so they got no guess-first pretest. Two AI-drafted sentences in the unit's register were added to each (`tools/content-pipeline/generated/ja/s1-refill-02.json`; formal for G015, G019, G055, G172, G186, GP01, neutral for the rest; same automatic QC, VOICEVOX audio, UniDic tokens and readings, glossary rebuilt). Three drafts were reworded before rendering because UniDic read a word wrongly in context (入れない as いれない, 開いて as ひらいて, 一割引き as ひとわりびき). They have **not** been checked by the owner or a native speaker yet: `#7` and `#8` of `ja.gram.G015`, `G019`, `G044`, `G057`, `G068`, `G105`, `G114`, `G115`, `G122`, `G161`, `G165`, `G172`, `G186`, `G209`, `G227`, `G228`, `G251`, `GP01`; `ja.gram.G055#8`, `#9`.
