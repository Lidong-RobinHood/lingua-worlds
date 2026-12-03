# REVIEW_FABLE_CONFIRMATION.md — confirmation pass after the fixes

Date: 2 December 2026. Scope: `BLUEPRINT.md` (fresh export), the 12 spec files (v1.1), `curriculum/` (data, `schema.ts`, `validate.py`, `SPINE.md`). Nothing was edited; this file is the only output.

How it was done: every finding was checked in the files themselves, not in `CHANGES_AFTER_REVIEW.md`. `python3 validate.py` was run (RESULT PASS, V01–V21). The frontier numbers were recomputed with a script against the real grammar data. 15 random grammar items were read for linguistic quality (plus 22 owner-level items and 21 lexicon entries as an extra look). No web checks were repeated.

Not re-read end to end: ARCHITECTURE, DATA_MODEL, PROMPTS, PRIVACY, CONTENT_PIPELINE (targeted searches only).

---

## 1. Verdict

**Ready for the go-ahead on M0 and M1.** All four critical findings are fixed in the spec, and the fixes hold up when recomputed.

Two new gaps were created by the fixes. Neither blocks M0. Both must be closed in the spec **before the M1 seed script runs** (the second one changes what that script produces) and are needed by M2a:

1. The self-rated JLPT N2 seed places the owner **below** the Japanese seed slice, so the frontier would offer no new Japanese grammar (N-2).
2. The immersion floor is enforced from M2a, but the seed slices contain no floor content, and the culture stages run in M6 (N-3).

Counts for F-01 to F-34: **29 resolved, 5 partially resolved, 0 not resolved.** The five partial ones are blueprint wording or data quality, not design.

---

## 2. Findings F-01 to F-34

Quotes are shortened to under 15 words.

| ID | Status | Evidence | What remains |
|---|---|---|---|
| F-01 Frontier ceiling | **Resolved** | ALGORITHMS §6.1: "sigmoid((theta - dEff + DELTA) / FRONTIER_TAU)"; TEST_PLAN §4.5: "every non-recognition unit … of the real curriculum data" | Recomputed: δ = 13.5, bands −4.2/+2.9 and −13.4/+7.0 are right; hardest JA item d_eff 105 ≤ θmax. See N-1, N-2 |
| F-02a Spoken mastery | **Resolved** | ALGORITHMS §8.4: "the **S facet is not part of unit mastery**" | — |
| F-02b AI transfer | **Resolved** | ALGORITHMS §8.2: "LLM-verified novel use: no sure/unsure exists there" | — |
| F-02c Small pools | **Resolved** | ALGORITHMS §5: "Own + borrowed must reach 6"; "labelled \"learning\"" | — |
| F-02d Lapse wipes mastery | **Resolved** | ALGORITHMS §8.2: "first lapse → \"needs refresh\"" | See N-4 (same-session re-ask) |
| F-03 Content volume | **Partially** | LANGUAGE_PACK_SPEC §9: "V1 does **not** ship A1–C1 for every pack"; teaching fields now filled (V17/V18 pass) | Blueprint lines 46 and 56 still say "foundation content exists even where you place above it". Lexicon data cannot drive the slices yet (N-5). Teaching fields are AI drafts with errors (§3) |
| F-04 Late value | **Resolved** | ROADMAP M1: "Walking skeleton with real units (4–6 weeks)"; "12–18 months of evenings" | Week arithmetic checked: 43–69 weeks, cumulative table correct |
| F-05 Transit | **Resolved** | ALGORITHMS §9.2: "`transit-audio` (**default for transit**)"; BLUEPRINT commute table matches | Blueprint line 332 lists contexts without transit |
| F-06 MC and tiles | **Resolved** | task_taxonomy: 6 `choice` types, 3 perception + 3 `mockOnly`; T58: "Sentence builder (typed reordering, kana or kanji)" | Leftover notes: ja T21 "choose, then describe", T26 "pick the natural reply"; blueprint floor item 4 "pragmatics choice" |
| F-07 Features without spec | **Resolved** | ALGORITHMS §26.1–§26.8 exist with tests; E18 added | Blueprint says jumped items need "two clean reviews"; spec uses a 14-day probation |
| F-08 Spanish separation | **Resolved** | ALGORITHMS §10: "l.enabled && l.role === 'study'"; TEST_PLAN E16 | — |
| F-09 Native audio | **Resolved** | ALGORITHMS §9.1: "**One measurable definition [ADR-0030]**"; all three manifests carry the same wording | Blueprint 2-minute recipe still says "native audio", "one native line" |
| F-10 Floor edge cases | **Partially** | ALGORITHMS §9.3: "due-run of **4–8 items** … **time-fit governs**"; `output: 'verified' \| 'prompted'` | Blueprint line 334: "6–10 due items (production first, native audio)" |
| F-11 Headset "knew" | **Resolved** | ALGORITHMS §12: "This is the **only grade** given in audio" | — |
| F-12 Speech grading | **Resolved** | ALGORITHMS §3.1: "No browser confidence score is required or used" | — |
| F-13 Gemini | **Resolved** | ARCHITECTURE ADR-0031: "Default chain Mistral → Groq"; BLUEPRINT line 788 matches | Owner has not yet read the Mistral and Groq terms (accepted, M5 gate) |
| F-14 Entry facets | **Resolved** | ALGORITHMS §2.2: "guess-first pretest → 1-screen explanation → 2 notice items" | — |
| F-15 Over-engineering | **Resolved** | ROADMAP park list; KICKOFF: "Read only these files now: CLAUDE.md, docs/spec/ROADMAP.md" | Blueprint still lists Gist sync as "Free in V1" and dual renders / branching audio as features; all three are parked |
| F-16 No reviewer | **Partially** | ROADMAP M3: "**no acceptance item waits for a reviewer**" | Blueprint risk table still says "native or C1+ review before shipping" |
| F-17 Uneven spine | **Resolved** | manifests `contentCeiling` (ja d 97, fr d 80, es d 62); SPINE.md (build table, line 340): "prerequisite pass edges added \| 153" | The JA pass is AI-drafted and unreviewed |
| F-18 Feedback file | **Resolved** | CONTENT_PIPELINE §4.1: "There are **no reviewer feedback files**" | — |
| F-19 75 % vs mastery | **Resolved** | BLUEPRINT line 475: "75% colours the map; mastery itself follows the honest-mastery rule" | — |
| F-20 Leech threshold | **Partially** | ALGORITHMS §14: "`LEECH_AT_LAPSES` = 3 lapses and only after a rescue" | Blueprint line 431: "lapses 3 more times after the rescue" (= 5 in total) |
| F-21 Lengths | **Resolved** | BLUEPRINT line 59: "time bites of 2 to 5 minutes … episodes of 10, 15, 20, 30 or 45" | — |
| F-22 Placement, speed, type size | **Resolved** | BLUEPRINT: "(10, 20 or 40 minutes)", "0.75× to 1.25×", "18–20 px" | — |
| F-23 JLPT labels | **Resolved** | milestones.json N2: `"cefr": "B1–B2"`, `"receptionOnly": true`; TEST_PLAN §4.5: "seed … is 62 and never 80" | Causes N-2 |
| F-24 zh→ja hours | **Resolved** | ALGORITHMS §23.2: "drops from 5 to 4" | — |
| F-25 Lola | **Resolved** | BLUEPRINT line 712: "**Lola la Salamanquesa**, a gecko" | — |
| F-26 Names and counts | **Partially** | BLUEPRINT: "22 research reports", "One repository holds the app" | No working name in the blueprint; "16 checks" (now 21); Spanish task types 44 (now 45); "Two decisions are open" but three are listed |
| F-27 Romance identifiers | **Resolved** | ALGORITHMS §10: "interferenceCooldownActive(l, eligible, now)"; no old identifier found | — |
| F-28 hiddenItems.reason | **Resolved** | DATA_MODEL: "`targetId` (no reason field; F-28)" | — |
| F-29 LibriVox wording | **Resolved** | BLUEPRINT line 639: "public domain in the USA; check your country" | — |
| F-30 Drive mode | **Resolved** | DATA_MODEL: "`Mode = 'screen' \| 'audio'`"; UI_SPEC: "there is no separate drive route" | — |
| F-31 Sure/unsure bias | **Resolved** | ALGORITHMS §3.4: "If `sureWrongRate > 0.15`, the next … 50 answers need an explicit choice" | — |
| F-32 Deci citation | **Resolved** | BLUEPRINT line 929: "Deci, Koestner & Ryan 1999 meta-analysis" | — |
| F-33 Organisation wording | **Resolved** | KICKOFF: "a new GitHub organisation, which gets its own web address" | — |
| F-34 Mock exams | **Resolved** | CONTENT_PIPELINE S13: "**refuses to run** until the owner's manual check" | — |

---

## 3. Validator and linguistic spot-check

`validate.py`: **RESULT PASS**, V01–V21. Counts: grammar 548 / 319 / 160; lexicon slices 1,515 / 1,463 / 792; task types 78 / 49 / 45.

V17 and V18 check that teaching fields exist and are not slugs. They do not check that the content is right. Almost every example and every `commonError` is marked `ai-drafted` in `fieldSources`.

### 3.1 The 15 random grammar items (seed 20261202)

| Item | Verdict | Note |
|---|---|---|
| ja GF172 ~たとたん(に) | OK | Example and error (*着いたとたん電話した) are right |
| ja G063 ~にかけては | OK | Usually listed at N2; here d 97 (top of N1). Level is debatable, content is right |
| ja GF012 ある / いる | **Error (form)** | `form` reads "NがあるN / Nがいる": stray "N" after ある |
| ja GF136 ~みたい(だ) | **Error** | `commonError` is garbled: "*寒いみたいな天気 ok, but *寒いだみたい". It stars a correct phrase, and *寒いだみたい is not a real learner error. The real one is だ before みたい after nouns and na-adjectives (*学生だみたい, *静かだみたい) |
| ja G263 ~(さ)せていただく | OK, minor | German gloss "demütig" is the wrong register word; "bescheiden" fits. The common さ入れ error (*帰らさせていただく) is missing |
| ja GF243 ~ていただく / ~てくださる / ~てさしあげる | Minor | `contrastNote` calls all three "honorific versions". いただく is humble, くださる is honorific; てさしあげる pairs with てあげる, which the note omits |
| fr PV08 abstract prepositions | OK | "déposer une plainte auprès de la mairie" is acceptable; `meaning` is vague |
| fr FU03 future after quand / dès que | OK | — |
| fr FF005 regular -ir / -re | OK | — |
| fr PR07 negative imperative | Minor | "Ne me le dis pas." is translated "Don't tell me!" (drops *le*). The form label "ne … pas before pronouns" describes the rule the wrong way round |
| fr GR04 après avoir / être | **Error** | `commonError` stars "*après manger". That phrase is established French (like "après boire"). Use *après finir le travail or *après arriver |
| es ES139 idioms | OK | — |
| es ES010 irregular gender / plural | OK | *los examenes is the right error |
| es ES082 subjunctive in relatives | OK | — |
| es ES035 tener expressions | **Error (L1 tag)** | "[EN/DE] uses estar (*estoy hambre)". German says "ich habe Hunger", so this is an English-speaker error only |

Result: 4 of 15 items have a real defect (2 wrong `commonError`, 1 form typo, 1 wrong L1 tag) and 3 more have small imprecisions. All 15 example sentences are grammatical and natural. The weak field is `commonError`.

### 3.2 Extra look (not part of the 15)

- fr SJ02: "*que je vas" is not what learners write; the regularised errors are *que je vais or *que j'alle.
- fr SJ08: the example "Après qu'il est parti…" is a fragment; the context generator needs a full sentence.
- fr NG08: "*sans pas rien*" is not a plausible error; *sans ne rien dire is.
- ja G078 だに: the note calls 想像 and 夢 "verbs"; 夢 is a noun.
- Lexicon fr `filiale`: `l1Transfer.de` is "cognate". German *Filiale* means a branch, French *filiale* a subsidiary: this is a false friend (the gloss itself is right).
- Lexicon ja: band placement is a builder estimate, not frequency. 会議 and 検討 sit in ranks 5,001–6,000; アルバイト sits in ranks 8,001–9,000 at d 89 (C1). Both are far too high. The file says so itself ("builder estimate … replace with own-corpus ranks").

Conclusion: the teaching fields are usable as drafts for the generator, not as checked content. Keep Q21 plus the owner spot-check of 10 items per language that the M1 kickoff prompt already asks for, and correct the items above.

---

## 4. New inconsistencies introduced by the fixes

| ID | Severity | Finding | Fix |
|---|---|---|---|
| **N-2** | **Must fix before the M1 seed script, needed by M2a** | A self-rated N2 seeds reading at 62 and written production at 62 + 6 − 10 = 58 (ALGORITHMS §6.5). Grammar enters through written production. `ja-seed` grammar is d 63–80, so d_eff 69–86. Recomputed on the real data: at θ = 58 **no** seed-slice grammar item is inside even the wide band (first hit needs θ ≥ 62). `selectNew` then returns only backfill. Placement and probing, which would correct this, arrive in M4. θ also moves slowly (+0.3 per correct answer at the frontier). French is not affected (B1 seed 57, slice d 45–62) | Add a rule to §6.3: when the wide band has fewer than n candidates and un-introduced units with content exist, take the nearest ones by d_eff and mark them as stretch. Add a test: owner profile (N2, `ja-seed`) gets at least one new grammar unit in the first M2a session. Alternatively drop the reception-only discount when the level is self-rated and the pack has no lower content |
| **N-3** | **Must fix before the M1 seed script, needed by M2a** | The floor is enforced from M2a and M2b ("If the pack lacks a filler type, the pack is incomplete"). The seed slices hold only contexts, glosses and audio. World scenes come from S11 (M3); culture capsules and calendar from S5/S6 (M6). M3 runs "S0, S1–S3, S7, S9, S10, S11, S12, S14" but its `check:packs … full` needs "≥ 30 culture touches" | Add a small floor starter set to each seed slice in ROADMAP M1: about 12 scene lines, 20 natural-speed passages meeting `NATURAL_MOMENT_MIN`, 15 culture lines (proverbs are enough), 6 output prompts, all labelled AI-drafted. Move a minimal S5 (proverbs, short capsules) into M3, or lower the M3 check |
| N-1 | Should fix | Two formulas for θmax. ALGORITHMS §0: "`max(100, max … d_eff) + 5` (≈ 110 for ja)". Manifests, `schema.ts`, V21 and LANGUAGE_PACK_SPEC §4: "100 + the pack's largest skill offset" (ja 108, fr 112, es 108). By the ALGORITHMS formula the values would be ja 110, fr 106, es 108. Reachability holds under both | Pick one. Simplest: ALGORITHMS reads `frontier.thetaMax` from the manifest and drops its own formula |
| N-4 | Minor | §8.2 revokes on any second rating-1 while "needs refresh". §9.4 re-asks failed items "after 3–5 other items" in the same session. A second miss in that re-ask revokes mastery minutes after the first lapse | Count the second lapse only on a later local day (the restore rule already uses that test) |
| N-5 | Should fix before the M1 seed script | Slices are defined by rank and by an `active` flag ("40 active lexemes from rank 5,001"). Lexicon entries have neither field, and the JA band placement is not frequency-based (§3.2). The seed could hand the owner words like 会議 | Choose the seed lexemes from a real frequency source or by owner pick, and set `active` in the seed script. Do not use `frequencyBand` |
| N-6 | Minor, blueprint | Stale lines: 46 and 56 (foundation content exists, stated twice); 30 ("Two decisions are open", three listed); 332 (contexts without transit); 334 (2-minute recipe: 6–10 items, "native audio"); 431 (leech after "3 more" lapses); 597 ("16 checks"); spine table (Spanish task types 44, now 45); risk table ("native or C1+ review before shipping"); provider table (Gist as free in V1); lines 166 and 169 (dual renders, branching audio: parked); "one-day test page" vs M0 1–2 weeks; no working name; jump-ahead "two clean reviews" vs 14-day probation | One editing pass on the blueprint |
| N-7 | Trivial | ALGORITHMS §9.5 comment "native 20–40 s" and `nativeSource(plan)`; UI_SPEC §3.3 "option tiles"; KICKOFF M5 title lacks "second slices" | Rename when next touched |

Checked and consistent across BLUEPRINT, spec and curriculum: δ 13.5 and both bands; seeds N1 80 / N2 62 / N3 44; session lengths 2/5/15/30/60 and episode lengths 10/15/20/30/45; the ten milestone names and week ranges (placeholder list matches ROADMAP exactly; totals 43–69 weeks); Mistral → Groq default with Gemini optional and warned; trial-pack rules (allocator, cooldown, quests, repertoire, Home, Progress); natural-speed thresholds 8/15/45 s and 25/50/150 tokens with coverage ≥ 0.95; mastery = 2 recalls ≥ 7 days apart + 1 transfer; needs-refresh rule and 30-day window; choice formats only for perception or mock; the no-feedback rule (PRIVACY P1/P6, CLAUDE rule 9, TEST_PLAN M7 "no feedback table exists").

---

## 5. The 15 requirements: regressions?

No regression. Changes against the first review:

| # | Requirement | Before | Now |
|---|---|---|---|
| 1 | JA + FR, L1s, plan only, Claude Code | Met | Met |
| 2 | Four skills, bites and long sessions, commute, no CarPlay | Partially | **Met** (transit split; drive mode folded in) |
| 3 | Systematic | Partially | Partially: the maths works; content data is AI-drafted (§3) |
| 4 | Both phones, GitHub, local data | Met | Met |
| 5 | €0, free alternatives | Partially | Met, pending the owner's terms check in M5 |
| 6 | Fun UI, two worlds | Met | Met |
| 7 | YouTube as a library | Met | Met |
| 8 | Native content, casual speech, culture | Partially | Partially: honest labels, real voices optional; story and culture arrive in M6 |
| 9 | A1–C1, Spanish separate, generic | Partially | Partially by design: slices are stated plainly; Spanish separation is now real |
| 10 | Intuitive, no cut-off | Partially | **Met** in the spec; N-2 must be fixed or the first weeks feel like a cut-off |
| 11 | No guessing | Partially | **Met** |
| 12 | Immersive, always | Partially | Met in the spec; N-3 decides whether it is true before M6 |
| 13 | Feedback verbal, nothing stored | Met, two leaks | **Met**, both leaks closed |
| 14 | Path depends on L1 and distance | Met | Met |
| 15 | Comprehensive and deep | Met on paper | Met; the park list keeps it buildable |

---

## 6. Must-fix list and accepted limitations

**Must fix (few, concrete):**
1. **N-2**: nearest-content fallback in ALGORITHMS §6.3, with the owner-profile test. Before the M1 seed script; needed by M2a.
2. **N-3**: floor starter set in the seed slices (ROADMAP M1) and a minimal culture stage in M3. Before the M1 seed script.
3. **N-5**: pick seed lexemes from a real frequency source or by hand; set `active`. Before the M1 seed script.
4. **N-1**: one θmax formula. Before M2a.
5. **Blueprint pass (N-6)**: at least lines 46/56, 334 and 431, since the owner approves from the blueprint.
6. **Teaching fields**: correct ja GF012, GF136; fr GR04, SJ02; es ES035; lexicon fr `filiale`.

None of these blocks M0. Items 1–3 should be closed in the spec before step 9 of the M1 prompt.

**Known and accepted limitations:**
- All content and all teaching fields are AI-drafted and unreviewed unless a reviewer appears; they ship with that label.
- V1 audio is mostly synthetic; reduced speech needs human recordings.
- Frequency lists do not exist yet; slice sizes are estimates until S0 in M3.
- Calibration values (natural-moment thresholds, 30-day relapse window, 15 % over-confidence, reception discount 10, θ step sizes) were chosen without data.
- Nobody has read the Mistral and Groq terms yet; the default chain is a candidate order.
- French content stops at about B2 until the C1 authoring pass; the JA prerequisite pass is AI-drafted.
- DELF/DELE formats and two public-domain claims (C-15, C-16) remain unverified.
- Speech recognition is expected to be absent on the installed iPhone app; spoken mastery is self-checked until M5 or M8.
- 12–18 months of evenings is still an estimate for one person.
- The roadmap diagram in the blueprint is a placeholder.
