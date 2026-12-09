# ADR-0045: ES pilot content slice — lexeme choice, story format and commute drills

- Status: Proposed (implemented on the working branch; waiting for the owner's review, 3 Dec 2026)
- Amends: behaviour notes for LANGUAGE_PACK_SPEC §4 (pilot tier), §9.1 (`es-pilot` row), §9.4; CONTENT_PIPELINE §5.3, §5.8; ROADMAP M7.

Each item says what was done, why, and what the owner may want instead. All new content is labelled "AI-drafted, unreviewed".

## 1. Which words the pilot ships (§9.1 `es-pilot`)
1. **No frequency list.** §9.1 describes the slice as "ranks 1–1,500 incl. receptive-only". Ranks need stage S0 with an open frequency source, and the candidate (`wordfreq`, CC BY-SA 4.0) is still "licence to be verified" (PRIVACY_AND_LICENSES §5.3). Nothing is in the licence ledger and the build network was not used, so **no frequency list was used**. The lexicon's `frequencyBand` is not used either (§9.1 forbids selecting by it).
2. **Rule used instead.** Every curriculum lexeme with `active: true`, except the two function-word domains ("function words and core verbs", "pronouns, prepositions, determiners"), taken round-robin over domains (the existing `pickFixtureLexemes` rule). That gives **193 lexemes** (all 30 old fixture units, 22 grammar + 8 lexemes, are kept with the same ids). Function words are already met in every sentence and checked by grammar units. Grammar: **every item with d ≤ 62 (127)**. Total **320 tracked units** (≥ 300).
3. **Not in the pilot:** receptive-only lexemes (2–3 contexts + borrowed pool, ALGORITHMS §5) (498 in the curriculum lexicon) and the 101 active function-word lexemes. The pilot is therefore ≈ 320 units, not ≈ 1,600. When `wordfreq` (or another open list) is verified, S0 can rank the lexicon and a later slice adds rank-based receptive words.
4. **Context generation.** 6 contexts per unit (5 practice + 1 held out with a new situation), es-ES, neutral/casual/formal mix, glosses in en/de/zh, drafted in Claude Code sessions and run through the existing QC (Q3, Q13, Q14, Q20, Q21, Q22): 0 blockers, 3 near-duplicate warnings (`reports/es-pilot.json`). The report is now named after the slice (`reports/<slice>.json`), as §4 asks.

## 2. Story season format (CONTENT_PIPELINE §5.3)
5. The spec describes a season in prose only. The pack ships one JSON file per season (`content/story/season-1.json`), typed in core as `PackStorySeason` (`ports/pack.ts`) and loaded on demand through `pack.story.load(seasonId)` (not bundled at app start). Shape: premise, cast with `voiceProfile` (register, fillers, words to avoid), and per chapter: `targetUnitIds` (all in the slice), one `culturalBeat`, an `episode` script (speaker lines), a `reading` scene, a `speaking` scene (TL prompt + model answer) and a `hook`. Episode, reading, beat and hook lines carry an audio clip; the speaking scene is text only.
6. **"Un verano en Puerto Alba"**: 8 chapters, original characters (Lucía, her aunt Carmen, Mateo, Don Ramón, Pilar) in an invented town, so no real places or people are portrayed. No branching (`branchingAudio` is parked).
7. **One voice.** All lines use the pack voice (Kokoro `ef_dora`). The cast's `voiceProfile` guides the writing, not the rendering. A second Spanish voice per speaker would need its own licence row and a choice by the owner.
8. **No screens yet.** The story screen (UI_SPEC) is not built in this step; the data, type, loader and tests are. The QC (schema, target units in the slice, speakers in the cast, duplicates) runs in `assemble.ts`.

## 3. Commute drills (CONTENT_PIPELINE §5.8; §4 "≥ 80 drills")
9. **Drills are not separate pack data.** `CommuteService` builds each drill at runtime from a reviewed card and one of its practice contexts that has a clip (cue = that clip; slow variant and answer come from the same rendered audio). So the checker counts a drill source as a **practice context with a rendered clip at −16 ± 1 LUFS**. No `episodes.json` is written. If the owner wants authored drill scripts (separate cue and answer clips), that is stage S10 and a new pack file.

## 4. Checker pilot tier
10. `pnpm check:packs <id>` now picks the tier from the shipped slice (`<id>-pilot` → pilot, otherwise seed; `--tier` overrides). The pilot tier checks the §4 content lines with the † values and prints the non-content lines (transfer, world, budgets, code capabilities, pseudowords, receptive-only words) as "not automated here". The seed tier for ja and fr is unchanged.

## Open for the owner
- Mini placement (ALGORITHMS §6.4a, ADR-0037) simulated on the 320 pilot units lands within 4 points in 88–89 % of runs at θ* ≈ 36–38 (target ≥ 90 %); it passed on the 30-unit fixture. The engine and the test were not changed. Options: accept a wider bound for slices wider than 40 d points, tune the probe (engine change, bumps `ENGINE_PARAMS_VERSION`), or keep the simulation on the fixture subset.
- Approve or replace the lexeme rule (item 2) until an open frequency list is verified.
- Native-speaker sample: see `docs/review/M7-es-pilot-sample.md`.

**Addendum 9 Dec 2026 (level fill, all packs).** With every level installed (ja 558, fr 340, es 351 units), the §6.4a minimal probe reaches the 90 % bound on the original M2a seed units (fixtures `m2a-seed-ids.json` per pack) but only 74 % (ja), 78 % (fr, es) at a few θ* over the full slice (bisection from the self-rated seed cannot cross 40+ points in 6 items). Each pack's full-slice test pins today's floor; item 1 (the fix: more items, a coarse first step, or a level question first) stays open for the owner.
