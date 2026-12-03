# ADR-0049: Library: an optional pack capability with build-time trimmed curriculum data

- Status: Proposed (implemented on the working branch `work/library`; waiting for the owner's review, 3 Dec 2026)
- Amends: LANGUAGE_PACK_SPEC §3 (new optional `library` member of `LanguagePack`); UI_SPEC §2 routes and new §3.17a.

## Context
The owner asked for a "dictionary" of grammar points and words per level (A1 to C1), joined with their own progress. The curriculum JSON under `docs/curriculum/<lang>/` holds this, but it is large (es grammar 410 KB, lexicon 913 KB; ja 1.4 MB and 1.9 MB) and full of build fields (sources, field provenance, task types, skill offsets). UI_SPEC §10 limits the start-up JS to 150 KB gz, and features must stay language-agnostic (golden rule 1).

## Decision
1. **Pack capability.** `LanguagePack.library?: { load(): Promise<PackLibrary> }` (core `library/Library.ts`). Each pack implements it with dynamic imports of `content/library/{meta,grammar,words}.json`, so nothing loads before the Library opens. The type lives in core; the Library screen only talks to the port.
2. **Build-time trimming.** `pnpm content:library <lang>` (`tools/content-pipeline/src/library/build.ts`, pure helpers in `trim.ts` with unit tests) keeps only the shown fields: grammar form, glosses, difficulty, example and its translation, common error, contrast note, "confused with", prerequisites (grammar ids only), register, review status; word lemma, reading, part of speech, glosses, domain, band id, difficulty, register, active flag, false-friend languages, review status; cluster names, vocabulary bands, can-dos. Research references such as "(W17 §3.3)" and the default-off FR↔ES contrast module text are dropped from learner-facing notes. The generated files are committed (like seed content, ADR-0015). Gzipped: es ≈ 45 KB, fr ≈ 88 KB, ja ≈ 159 KB in total.
3. **Levels from data.** Level bands come from `docs/curriculum/shared/milestones.json`: the most specific framework listing the language (JLPT for ja, DELF/DALF for fr, DELE for es), each label covering difficulties up to its attainment point (A1 ≤ 24, A2 ≤ 44, B1 ≤ 62, B2 ≤ 80, C1 ≤ 97; N5 … N1 the same points). A golden test checks that these labels are the pack's own manifest level labels; the chips add the manifest's `cefrApprox` ("N2 ≈ B1–B2"). No level label is written in UI code.
4. **Status from evidence.** `SeedRunner.unitStatuses` returns the §8.4 unit state of every course unit with the same fold and pool rule as Progress (shared private helper, no behaviour change). An entry outside the pack's units is "not in your course yet". The Library writes no evidence. The one write is "Capture to my words": it puts a word that is not in the course into the existing capture inbox (`source: 'manual'`).
5. **Practice sentences only.** Detail pages show at most 3 of the unit's own contexts, never one with `heldOut` or `heldOutFor` (those stay reserved for audits and transfer).
6. **Strings.** The Library's strings load with its route (`i18n/library*.ts`, `loadLibraryCatalog`); only the link key `library.link` is in the start-up catalog.

## Licence check
The data is project-authored: grammar teaching fields and lexicon entries were drafted by the curriculum builder (`docs/curriculum/build/data/<lang>_lex_*.txt`, research files W6/W9/W10/W15–W17). No third-party list is involved, so no ledger row is needed. Frequency bands are builder estimates; the screen says so.

## Open for the owner
- Grammar `form` strings mix target-language patterns with English descriptions (es/fr), so they carry no `lang` attribute. Examples, words and readings do. Splitting `form` into a TL pattern and an English label would need a curriculum schema change (golden rule 12).
- Can-do texts, error and contrast notes, cluster names and domains exist only in English in the curriculum. They are shown in English with `lang` set.
- "Practise now" starts a normal session. The engine has no way to focus a session on one unit, and this ADR adds none. For a unit not met yet, a secondary link offers the existing jump-ahead challenge for its level band when one is available.
- The library JSON is precached as pack content (not budgeted, like seed content). That adds ≈ 1.4 MB raw across the three packs to the install.
