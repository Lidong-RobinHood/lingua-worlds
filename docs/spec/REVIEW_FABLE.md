# REVIEW_FABLE.md — independent supervisor review of the planning package

Reviewed on 2 December 2026. Scope: `BLUEPRINT.md`, the 12 spec files, `curriculum/` (data, `schema.ts`, `validate.py`, `SPINE.md`) and the research reports. Nothing was edited; this file is the only output.

How the review was done:
- Read in full: BLUEPRINT, CLAUDE, ROADMAP, ALGORITHMS, UI_SPEC, PRIVACY_AND_LICENSES, KICKOFF_PROMPT, most of TEST_PLAN, the manifests and SPINE §1, §8, §9.
- Searched (not read end to end): ARCHITECTURE, DATA_MODEL, LANGUAGE_PACK_SPEC, CONTENT_PIPELINE, PROMPTS, research W5/W10/W17. Findings about these files rest on targeted searches, so absence claims ("no spec section for X") mean "no match in any spec file for the obvious terms".
- Ran `python3 validate.py`: RESULT PASS, V01–V16, counts match the blueprint (548/319/160 grammar items, 103/62/40 spirals, 78/49/44 task types).
- Ran my own scripts over the curriculum JSON (null rates, difficulty distribution, frontier reachability, task formats).
- Checked 18 factual claims against the web (section C).

---

## G. Verdict (first, because it decides everything else)

**Not ready for a go-ahead on the full build. Ready for a go-ahead on M0 only** (the one-week device spike is throwaway, cheap, and independent of every defect below).

The package is unusually thorough and its core ideas are sound. It fails on four points that would either break the product's central promise or leave the owner with nothing usable for months:

1. The frontier maths cannot reach the top of the scale, which is where the owner's Japanese goal sits (F-01).
2. "Mastered" has several dead ends, so the only honest progress counter can stay at zero (F-02).
3. A1–C1 exists as a grammar skeleton only; the content volume, audio budget and review effort for the rest are not planned (F-03).
4. The first real study session arrives after M3, and the commute player after M4; M2 is sized at a third of its real effort (F-04).

Must change before M1 starts: F-01 to F-04, plus the majors F-05 (transit), F-06 (MC task types), F-07 (blueprint features without a spec), F-08 (Spanish separation), F-09 (native audio), F-13 (Gemini terms in the EEA) and F-16 (who reviews content).

Counts: **4 critical, 14 major, 16 minor.**

---

## A. Requirements traceability

| # | Requirement | Where addressed | Status | Notes |
|---|---|---|---|---|
| 1 | JA (N2, brush up) + FR (early B1, hone); L1 zh/de/en; plan only; built with Claude Code | BLUEPRINT "Learner profile"; CLAUDE.md; KICKOFF_PROMPT; TEST_PLAN E1 | **Met** | Plan-only is stated repeatedly. Profiles Grow (FR) / Maintain (JA) fit. |
| 2 | Four skills; time bites and long sessions; science-based; off-screen = commute; CarPlay not important | BLUEPRINT "Session system", principles table; ALGORITHMS §2, §9–§12; UI_SPEC §9 | **Partially** | Skills and session lengths are covered. The main off-screen case is contradictory: blueprint makes transit an audio episode, ALGORITHMS §9.2 makes transit a screen session (F-05). CarPlay is correctly out, but a full drive mode is still specified (F-30). Minimum bite is 2 min, blueprint says 1 (F-21). |
| 3 | Systematic (most important); inspired by many apps, YouTube, curricula | BLUEPRINT "Market scan", "Curriculum"; curriculum/; SPINE.md | **Partially** | The structure is systematic: one scale, prerequisite graph, spirals, 24 shared categories. The data behind it is skeletal and unverified (F-03, F-17), and the frontier maths has a ceiling (F-01). |
| 4 | Both phones; web app on the user's GitHub; all data local | BLUEPRINT "Technical architecture"; PRIVACY §1–§3; ARCHITECTURE ADR-0015 | **Met, with a deviation** | A dedicated GitHub organisation is required instead of the user's existing account, for the shared-origin reason (confirmed, C-8). The blueprint flags this as an open decision. |
| 5 | €0; free alternatives; paid AI later | BLUEPRINT "Provider plug-ins"; ROADMAP M5; PROMPTS | **Partially** | Core loop needs no AI: good. Two free-tier realities are missed: Gemini's terms for EEA users (F-13) and speech recognition on iPhone PWAs (F-02a, F-12). |
| 6 | Fun UI: anime for JA, French-romantic for FR | BLUEPRINT "UI and themes"; UI_SPEC §4; LANGUAGE_PACK_SPEC §3 world | **Met** | Original art, guilt-free rules, AA contrast. Scope is generous (3 themes and 2 mascots per world; F-15). |
| 7 | YouTube via the Premium app as a library; inspiration only | BLUEPRINT "YouTube"; UI_SPEC §3.9; ADR-0012; PRIVACY §3.2 (`frame-src 'none'`) | **Met** | Consistent everywhere: links only, no embed, no API, no thumbnails. |
| 8 | Native content and stories; classic to modern; casual speech; culture | BLUEPRINT "Native media ladder", "Register", "Culture layer"; ALGORITHMS §20, §21; CONTENT_PIPELINE S4–S8 | **Partially** | Text side is well designed. Audio side is not: all bundled audio is TTS, and the pipeline itself says TTS cannot produce reduced speech (F-09). Story and culture arrive in M6 (F-04). |
| 9 | A1–C1 for all languages; Spanish as a separate test pack; everything generic | curriculum/; ADR-0021; TEST_PLAN §8; DATA_MODEL `lang-<id>` DBs | **Partially** | Generic-first is enforced hard (possibly too hard, F-15). A1–C1 is a skeleton; FR has 16 C1 items, ES 13 (F-17). Spanish is separate at database level only; nothing keeps it out of the owner's allocator (F-08). |
| 10 | Intuitive; no cut-off at levels | BLUEPRINT "Continuous progression"; ALGORITHMS §6; milestones.json | **Partially** | No gates, soft prerequisites, bridge cards: good. But the frontier formula creates a real cut-off near the top (F-01), and jump-ahead/guess-first exist only in the blueprint (F-07). |
| 11 | No guessing / pattern recognition | BLUEPRINT "Honest mastery"; ALGORITHMS §3, §5, §8, §17, §19; TEST_PLAN §4.3 | **Partially** | The strongest part of the package. It is undermined by MC and tile task types in the curriculum data (F-06), by mastery dead ends (F-02), and by headset "knew it" (F-11). |
| 12 | Immersive, always | BLUEPRINT "Immersion"; ALGORITHMS §9; TEST_PLAN §4.2 | **Partially** | The floor is enforced by a property test. Two slots are satisfiable in name only: "native moment" by TTS (F-09) and "output" by an unverified prompt in audio contexts (F-10). |
| 13 | Colleague feedback verbal; nothing about feedback saved or sent | PRIVACY P1, P6; ADR-0009; ROADMAP M7; TEST_PLAN M7 row | **Met, with two leaks** | CONTENT_PIPELINE §4.1 has reviewers return "a local file"; DATA_MODEL stores `reason: 'bad_hook'` (F-18, F-28). |
| 14 | Path depends on language distance and the learner's L1s | BLUEPRINT "Transfer engine/profile"; ALGORITHMS §23; LANGUAGE_PACK_SPEC §8 | **Met** | Sound and careful: priors only, never mastery, corrected by probing. Over-built in §23.9 (F-15); one mis-calibration for zh→ja hours (F-24). |
| 15 | As comprehensive and deep as possible | Whole package | **Met on paper** | Depth is the package's risk as much as its strength: see section D. |

---

## B. Consistency defects (BLUEPRINT ↔ spec ↔ curriculum)

Each row gives file and a short quote. "No match" means a search of all spec files found nothing.

| ID | Topic | Side A | Side B | Finding |
|---|---|---|---|---|
| B1 | Transit commute | BLUEPRINT: "Earphones; screen optional and glance-only" | ALGORITHMS §9.2: "`transit` \| screen \| typed, choice (perception), reading" | The main off-screen case is an audio episode in one file and a typed screen session in the other. §9.3 lists "Walk/gym/car/home-audio" for episodes and omits transit; UI_SPEC §9.1 includes it. → F-05 |
| B2 | MC / tiles in curriculum | CLAUDE.md rule 6: "No tiles or word banks; MC only for perception" | ja/task_types.json T58: "Sentence builder (word tiles, kana or kanji)" | task_taxonomy.json marks 31 of 71 core types `"format": "mcq"`. 547 of 548 JA grammar items reference at least one MC task. No file maps curriculum formats to `TaskDef.format`. → F-06 |
| B3 | MC in blueprint card types | BLUEPRINT register cards: "choose what fits the situation" | ARCHITECTURE ADR-0005: "exist only inside Mock-Exam mode" | Also "order a register ladder", "which fits? mini-scenes", "choose-your-path dialogue", pragmatics cards. → F-06 |
| B4 | Grading buttons | BLUEPRINT key screens: "again/good grading, furigana by tap" | ADR-0002: "there is no 4-button self-grade for checkable items" | Blueprint also lists "a tap-graded card" as a full review. Spec uses Check·sure / Check·not sure. → F-06 |
| B5 | Headset grading | BLUEPRINT: "one-thumb grading (again / good)" | ALGORITHMS §12: "`nexttrack` → self_report 'knew' (skip to next chapter)" | "Knew" maps to FSRS Hard, not Good, and shares a button with skip and with story branch B. → F-11 |
| B6 | Guess-first, jump-ahead | BLUEPRINT: "Pass at 80% or better and those items join" | Spec: no match for guess-first, pretest, jump-ahead, probation | A whole blueprint section has no algorithm, event kind or screen. → F-07 |
| B7 | Kumon gate | BLUEPRINT: "A 2-minute \"clean run\" check before a spiral pass" | Spec: no match | → F-07 |
| B8 | Misconception flag | BLUEPRINT: "confident wrong answer is flagged as a misconception" | ALGORITHMS §3.3: "`if (!g.correct) return { rating: 1`" | Sure-and-wrong is treated exactly like unsure-and-wrong. → F-07 |
| B9 | Evening/morning rule | BLUEPRINT principle 7: "New items in the evening, first review next morning" | Spec: no match | → F-07 |
| B10 | Prompt rotation | BLUEPRINT: "Prompts also rotate across languages (Chinese, German, English)" | ALGORITHMS §5 scores register, medium, speaker only | → F-07 |
| B11 | Grammar mastery threshold | BLUEPRINT learner model: "mastery needs ≥ 75% plus a successful free use" | ALGORITHMS §8.1: "2 eligible recalls + 1 transfer" | Two different definitions. → F-19 |
| B12 | Leech threshold | BLUEPRINT: "After 6 lapses it is set aside" | ALGORITHMS §0: "`RESCUE_AT_LAPSES` / `LEECH_AT_LAPSES` \| 2 / 3" | → F-20 |
| B13 | Session and episode lengths | BLUEPRINT: "Episode length matches the trip (10/20/30/45 min)" | ALGORITHMS §10: "`budgetMin: 2\|5\|15\|30\|60`" | Also "time bites of 1 to 5 minutes" vs minimum 2; a 45-min template with no 45 in the picker. → F-21 |
| B14 | FSRS optimisation | BLUEPRINT: "after about 1,000 reviews... fitted on your own log" | DATA_MODEL: "v1 uses ts-fsrs defaults; table exists for later" | ROADMAP puts an "optional" desktop script in M8. → F-07 |
| B15 | Spanish isolation | BLUEPRINT: "It never appears in your allocator, reviews or progress" | ALGORITHMS §10: "`langs.filter(l => l.enabled && ...`" | No flag excludes a pack from the allocator; TEST_PLAN E1 enables ja, fr and es together. → F-08 |
| B16 | Native voice | BLUEPRINT floor: "native-voice audio is never optional" | CONTENT_PIPELINE §5.2: "TTS cannot produce authentic reduced speech" | Blueprint also lists "Synthetic audio only" as a Duolingo anti-pattern while V1 audio is VOICEVOX/Piper/Kokoro. → F-09 |
| B17 | Native-moment definition | ALGORITHMS §9.1: "natural-speed TL input moment in the learner's comfort band" | manifest.json: "above the learner's frontier-14 comfort zone" | In vs above the comfort zone. SPINE §9.11 itself says the floor "needs a measurable definition". → F-09 |
| B18 | Feedback handling | CONTENT_PIPELINE §4.1: "their review is a local file they send back" | Same section, next line: "given verbally... The app stores no feedback" | Contradiction inside one section, against requirement 13. → F-18 |
| B19 | Facet model | BLUEPRINT: "a new word starts with Read or Listen" | ALGORITHMS §2.2: lexeme entry "R"; grammar entry "W (after a 1-screen explanation" | Blueprint grammar facets are Recognise → Produce → Use; spec has no recognition facet for ordinary grammar. → F-14 |
| B20 | Per-skill frontier | BLUEPRINT: "Each skill draws its next items from its own frontier" | ALGORITHMS §6.3: "`predict(u, entryFacet(u), bestFormat(u, cons))`" | New units enter only through the entry facet; other skills arrive by unlock. → F-14 |
| B21 | Frontier vs scale | BLUEPRINT: "predicted success is about 85%" | ALGORITHMS §6.1: "`cl.theta = clamp(..., 0, 100)`" | 85 % needs θ ≈ d + 13.5; with θ capped at 100 the top items are unreachable. → F-01 |
| B22 | Spine field coverage | BLUEPRINT: "Every grammar point records its form, meaning, typical error" | ja/grammar.json: `"commonError": null` in 548 of 548 items | Full table in F-03. |
| B23 | Placement | BLUEPRINT: "a 40-minute adaptive placement per language" | UI_SPEC §3.1: "Placement (optional now, recommended): 10 / 20 / 40 minutes" | → F-22 |
| B24 | Small numbers | BLUEPRINT: "speed ladder (0.8× to 1.2×)"; "body text 17–18 px" | UI_SPEC: "speed 0.75–1.25×"; "18–20 px body (never < 16)" | → F-22 |
| B25 | Expected hours zh→ja | BLUEPRINT transfer table: "In between; reading moves much faster" | ALGORITHMS §23.2: "`dMin <= 0.70 ? 4 : 5`" | By the distance weights zh→ja ≈ 0.76, so category 5, same as an English speaker. → F-24 |
| B26 | Mascot | BLUEPRINT: "Lola, a gecko whose tail curls" | ADR-0014: "es `es-azulejo` + Lola la Lagartija" | *Lagartija* is a small lizard, not a gecko. → F-25 |
| B27 | Names and counts | BLUEPRINT: "21 research reports"; no app name; one repository | KICKOFF: "create two public repos: `lingua-worlds`... and `lingua-worlds-packs`" | 22 research files exist (W7b). The name "Lingua Worlds" never appears in the blueprint. → F-26 |
| B28 | Language-specific name in core | CLAUDE.md rule 1: "never contain language literals... or per-language branches" | ALGORITHMS §10: "`romanceCooldownActive(l, now) ? 0.3 : 0`" | Leftover Romance-specific name and `ROMANCE_COOLDOWN_HOURS`. → F-27 |
| B29 | LibriVox | BLUEPRINT: "Bundled as annotated readers, simplified retellings and audio" | PRIVACY §5.3: "LibriVox recordings \| PD (US) \| link/runtime" | → F-29 |
| B30 | Car scope | User requirement: CarPlay not important | UI_SPEC §9.2: full drive mode, AAA palette, 120 px button, own route | CarPlay is correctly absent everywhere. Drive mode is still a sizeable deliverable. → F-30 |

Checked and found consistent: desired retention 0.90 / 0.85 / 0.80; frontier target 0.85 and band; scale milestones 24/44/62/80/97; immersion-dial defaults (ja 3, fr 2, es 2); time picker 2/5/15/30/60 across ADR-0003, ALGORITHMS and UI_SPEC; YouTube links-only; CarPlay absent; privacy invariants; mascot defaults Kitsu-tan / Pigeon / Lola; counts of grammar items, spirals, task types, ADRs (24), algorithms (25), validator checks (16).

---

## C. Correctness spot-checks (web, 2 December 2026)

| # | Claim in the package | Result | Source |
|---|---|---|---|
| C-1 | FSRS-6 beats SM-2 for 99.6 % of users; 9,999 collections | **Confirmed.** The page compares against "Anki SM-2" and warns it is not fully like-for-like. | https://expertium.github.io/Benchmark.html |
| C-2 | JMdict/KANJIDIC2 are CC BY-SA 4.0, with an About-screen credit and an update duty | **Confirmed**, including the monthly-update example and the separate-screen rule for apps. | https://www.edrdg.org/edrdg/licence.html |
| C-3 | Tatoeba text CC BY 2.0 FR with a CC0 subset; audio licensed per file | **Confirmed.** | https://tatoeba.org/en/downloads |
| C-4 | FLELex is non-commercial | **Confirmed**: CC BY-NC-SA 4.0. | https://cental.uclouvain.be/cefrlex/flelex/download/ |
| C-5 | Aozora PD files may be reused; keep the credit block | **Confirmed.** Reuse is free, including paid redistribution; keeping the credit is a request, not a condition. | https://www.aozora.gr.jp/guide/kijyunn.html |
| C-6 | LibriVox recordings are public domain | **Confirmed for the USA only.** LibriVox tells users elsewhere to check their own country. PRIVACY has this right; the blueprint's "bundled... audio" wording does not. | https://librivox.org/pages/public-domain/ |
| C-7 | Piper French voice (siwis) is CC BY 4.0 | **Confirmed** on the voice's own model card (the spec only had a third-party card). | https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD |
| C-8 | GitHub Pages project sites of one account share browser storage | **Confirmed by the URL scheme**: user and organisation project sites are both `<owner>.github.io/<repo>`, so one owner = one origin. A separate organisation gives a separate origin. | https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages |
| C-9 | "Web Speech on iOS standalone PWAs is unreliable" | **Understated.** The WebKit bug records an Apple engineer saying the API is not available in web apps added to the Home Screen; the bug shows no fix up to its last entry (March 2025). Plan for "unavailable" until M0 proves otherwise. | https://bugs.webkit.org/show_bug.cgi?id=225298 |
| C-10 | Safari storage: install to Home Screen and request persistence | **Confirmed.** Persistence is granted by heuristics such as being a Home Screen web app. The page does not mention a 7-day rule. | https://webkit.org/blog/14403/updates-to-storage-policy/ |
| C-11 | "The Japan Foundation maps a low N1 pass to B2 rather than C1" | **Confirmed**: N1 100–141 = B2, 142+ = C1. The same table gives N2 90–111 = B1 and N3 95–103 = A2, so the blueprint's "N2 (about CEFR B2)" and N3 = B1 are the optimistic reading (F-23). Shown on score reports since December 2025; reception only. | https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html |
| C-12 | SSP-MMC by Junyao Ye et al. at MaiMemo, KDD 2022, 220 million logs | **Confirmed.** The "led directly to FSRS" link is not stated on this page; not checked further. | https://github.com/maimemo/ssp-mmc |
| C-13 | Interleaving g = 0.42 overall, g = −0.39 for words | **Confirmed.** | https://pubmed.ncbi.nlm.nih.gov/31556629/ |
| C-14 | Saint-Exupéry is not yet public domain in France | **Confirmed**: 2033, because of the "mort pour la France" extension. Link-only is correct. | https://www.slate.fr/story/97573/saint-exupery-domaine-public |
| C-15 | Lorca is public domain in Spain (life + 80) | **Confirmed by headline only** (works entered the public domain in 2017); page not opened. The "pre-1931" US cut-off was not checked. | https://www.xataka.com/magnet/por-que-salen-ahora-y-no-hace-10-anos-las-obras-de-lorca-y-unamuno-a-dominio-publico |
| C-16 | Akutagawa, Sōseki bundled; Dazai link-only | **Unverifiable here.** Search surfaced the relevant rule page but I did not open it. The package's classification matches my understanding of US copyright restoration (Dazai died 1948, so his works were still protected in Japan in 1996), but treat that as unconfirmed. | https://commons.wikimedia.org/wiki/Commons:URAA-restored_copyrights |
| C-17 | DELF / DELE formats | **Unverifiable.** The official DELF page returned the same bot block the research reports (ERR-BOT-403). The package already marks this "partly verified". Mock-exam content must not be built before a manual check of the official sample papers. | https://www.france-education-international.fr/en/diplome/delf-tout-public/niveau-b2 |
| C-18 | Testing effect g = 0.50; cued recall 0.61 vs recognition 0.29 | **Direction confirmed, numbers unverifiable here.** The abstract says recall tests beat recognition tests but prints no figures. | https://pubmed.ncbi.nlm.nih.gov/25150680/ |
| C-19 | "Gemini is the first free AI provider" | **Problem found.** The Gemini API terms say only Paid Services may be used when making API clients available to users in the EEA, Switzerland or the UK. The same terms apply paid-tier data handling to all services for those users. The rate-limit page publishes no free-tier numbers. The research did not catch the EEA clause (no match for "EEA" in W5 or the spec). → F-13 | https://ai.google.dev/gemini-api/terms |

Not checked: Babbel Live closure, Duolingo Max/Super, FSI hours, the remaining effect sizes, VOICEVOX character terms, Kokoro licence, Groq limits.

---

## D. Feasibility and design risks for a solo, non-developer builder

**D1. When can the owner actually study?** Not before the end of M3. M1 and M2 run on "fixture packs (≈ 30 units each)". Real content arrives in M3, the commute player in M4, writing and speaking feedback in M5, stories and culture in M6. On the roadmap's own numbers that is week 12–17 for the first real session and week 15–21 for the commute. The blueprint's risk table says "a usable review app after M2"; with 30 fixture units that is a demo, not study.

**D2. M2 is under-sized.** "Every algorithm in ALGORITHMS.md §1–§25 implemented in core with its tests", plus property suites, placement UI, the full Home picker and Progress, in 4–6 weeks at 8–10 hours. That is 40–60 hours for roughly 1,000 lines of dense pseudo-code, each with tests first, 90 % coverage, an ES proof per section and owner approval per commit. A factor of two to three is more realistic. The 30–40 week total inherits this.

**D3. Process weight.** Every task requires: tests first, seven CI gates, an ES proof, docs updates, a plain-language summary and a manual "commit". Steps are capped near 200 changed lines. This is good discipline for a team; for one person working evenings it multiplies the number of approvals into the thousands. The kickoff prompt also tells Claude Code to read about 350 KB of spec "fully" before doing anything.

**D4. Over-engineering (all deferrable without dropping a requirement).**
- Transfer beliefs with Beta posteriors per source × property (§23.9), on top of an already complete transfer profile.
- Word blending (§25), dialogue waves (§24), branching audio stories with headset choices.
- Client-side episode rendering with WebCodecs Opus encoding; a playlist of clips plus silence files does the same job.
- Gist sync with a merge that must be idempotent, commutative and associative across three devices.
- Passphrase vault (PBKDF2, 600,000 iterations, idle lock) for free-tier keys.
- Pack upgrades with `idMap` and orphan handling before any pack has shipped.
- Two repositories, shard publishing and a monthly refresh job from day one.
- Three themes and two mascots per world; a drive mode with its own route.
- Lunar/solar-term calendar tables to 2040; southern-hemisphere season flips.

**D5. Content volume vs QC.** See F-03. In short: about 12,000 lexemes plus 548 grammar points for Japanese at 5–10 contexts each is 75,000–95,000 sentences, each needing audio and glosses in three languages. The pipeline's own audio budget (≤ 300 MB per pack) holds roughly 20,000 clips. M3 ships 400 units. A 20 % human review sample has no reviewer for French or Japanese.

**D6. PWA limits.** The plan handles these well through M0. Two adjustments: treat iPhone speech recognition as absent, not "unreliable" (C-9); and add a mute/no-headphones path, since the floor demands audio first (F-10).

**D7. Free-tier AI.** The fallback chain and "works without AI" stance are right. Gaps: the Gemini EEA clause (F-13); spoken items cannot earn mastery without a speech provider (F-02a); browser calls need each provider to allow cross-origin requests, which M0 does not test.

**Concrete simplifications (requirements kept):**
1. **Re-cut the milestones around the owner's first real session.** M1 ships the skeleton with 150–200 real units at the owner's level (N2–N1 grammar, French B1 pronouns/relatives/subjonctif), not A1 fixtures. M2a is a core engine subset: scheduler, facets, evidence, context rotation, mastery, a simple frontier, the session builder with the floor. That is a daily-usable app by about week 8–10.
2. **Commute MVP straight after M2a**, using the playlist strategy and build-time clips. Branching, bilingual renders and client-side encoding come later.
3. **ES proof per milestone, not per task.** Keep the lint rule against language literals (cheap, automatic). Run the Spanish fixture suite at milestone end.
4. **Park list** until after the Spanish pilot: §23.9, §24, §25, branching audio, Gist sync, passphrase mode, `idMap` upgrades, extra themes and mascots, drive mode (plain Bluetooth playback of a walk episode in "auto" mode covers the car).
5. **One repository** until audio exceeds what one Pages site can carry.
6. **Kickoff reads CLAUDE.md, ROADMAP and the one or two spec files for the task**, not all twelve.

---

## E. Pedagogy review

**Sound and worth keeping:** derived ratings instead of self-grading; sure/unsure; context rotation with held-out sentences; mixed blocks without revealing headers; evidence weights by mode; weekly audits; separate FSRS state per skill; transfer priors that never grant mastery and are probed first; soft prerequisites with bridge cards; the register production gate.

**Compatibility problems and edge cases:**

| Design | Edge case | Effect |
|---|---|---|
| Frontier | θ is capped at 100; 85 % predicted success needs θ ≈ d + 13.5 (+ skill offset) | Top-of-scale items never selected (F-01) |
| Frontier × scale labels | The ruler shows θ against attainment ticks | A learner "at 80 = N2" is being served new items near d = 60–66 (F-01) |
| Honest mastery × speech | Spoken recall without a speech provider is self-report, never eligible | Units whose mastery facets include S cannot be mastered (F-02a) |
| Honest mastery × AI transfer | `isTransfer` requires `confidence === 'sure'`; writing and conversation have no sure/unsure | AI-verified use may never count (F-02b) |
| Context rotation × small pools | Held-out sentences exist only for pools ≥ 6 | Receptive facets with 5 contexts have no transfer route (F-02c) |
| Context rotation × captured items | Captured, mined and error-cloze units have one context | Second recall is never a "new context"; never mastered; the card is memorisable (F-02c) |
| Mastery × FSRS | "Any lapse revokes"; retention target 0.85–0.90 | Each review of a mastered item carries a 10–15 % revocation chance by design; held-out sentences are already seen when re-earning (F-02d) |
| Immersion floor × audio-only | OUTPUT in car/gym is "a say-aloud prompt... (logged as exposure)" | The floor guarantees a prompt, not an output (F-10) |
| Immersion floor × 2 minutes | 40 s of opener, natural flip and culture line, plus 6–10 items with one production | Does not fit ±10 % when due items are typed or spoken (6 × 20 s); a third of every micro session is ritual (F-10) |
| Immersion floor × silent phone | "native-voice audio is never optional"; transit without headphones | No text-first fallback (F-10) |
| Sure/unsure × eyes-free | Headset has two buttons: again / knew | No confidence signal; "knew" doubles as skip yet moves FSRS (F-11) |
| Spoken grading × ASR | Transcript match with confidence ≥ 0.8 | Recognisers normalise learner errors; silent French agreement and Japanese homophones pass unnoticed; CLAUDE.md warns of this itself (F-12) |
| Register × audio | Variant units enter through facet D (decoding); TTS audio is excluded from D tasks | Casual-variant production gate (D stability ≥ 7 d) cannot open without human recordings (F-09) |
| Spiral | JA prerequisites for N2–N1 rows are mostly a cluster anchor (SPINE §9.4) | Spirals work; the graph adds little ordering above N3 (F-17) |
| Transfer profile | zh→ja distance ≈ 0.76 by the weights | "Distant", intake ×0.85, hours category 5; the kanji advantage shows only in the script track (F-24) |
| Why-probes | 15 % chance after a sure-correct answer, cap 2 per session | Fine. Offline "self-compare" is correctly weighted 0.3. |
| Sibling burying × mastery gap | Fine; no conflict found. | — |

---

## F. Findings ranked by severity, with fixes

### Critical

**F-01 Frontier ceiling and mis-scaled learner position.**
`predict` = g + (1−g−slip)·sigmoid((θ−d_eff)/7). For the 0.85 target, θ must exceed the item's effective difficulty by 13.5 points; for the widest band (0.70) by 6.5. θ is clamped to 100, and grammar enters through typed production (+6 for ja/es, +4 for fr). So JA grammar with d > 87.5 can never be selected: **85 items** (114 at the normal band); ES 4; FR 0 only because its hardest item is d = 89. This is the N1 material the owner wants. Separately, θ and item difficulty share one ruler, so "θ = 80 ≈ N2" really means "new items near d = 60–66".
*Fix:* define the learner position as the frontier itself: `sigmoid((θ − d_eff + δ)/τ)` with δ ≈ 13.5 so that θ = d gives 85 %. Or let θ run to 120 and display θ − δ. Add a property test "every non-recognition unit is selectable at some reachable θ" and a validator check on max(d + offset). Re-derive the starting θ from self-rated level afterwards.

**F-02 Mastery dead ends.** "Mastered" is the only counter Progress shows, and four paths never reach it:
- (a) Spoken facets without a speech provider. Self-report is never eligible, and Home Screen web apps on iPhone have no speech recognition (C-9). 523 of 548 JA grammar items carry spoken skills (fr 310 of 319, es 158 of 160).
- (b) `isTransfer` demands `confidence === 'sure'` for AI-verified writing/conversation use, which has no such field.
- (c) Pools under 6 sentences have no held-out sentence; captured, mined and error-cloze units have one sentence in total.
- (d) Any lapse wipes mastery and all recalls.
*Fix:* (a) show productive-spoken mastery separately so it does not block unit mastery; accept typed production plus a recorded self-compared attempt as the offline route, or make Groq Whisper the documented default. (b) Drop the confidence clause for `transferSource` in conversation/writing/sentence. (c) Minimum pool 6 for pack units; for user units, generate two extra contexts on demand (AI when enabled) or pull dictionary examples, and until then label them "learning", not blocked silently. (d) First lapse → "needs refresh", restored by one eligible recall; revoke on a failed audit or a second lapse.

**F-03 A1–C1 is a skeleton; content volume, audio budget and QC are unplanned.**
- Spine data is thinner than the blueprint states:

| Field | JA (548) | FR (319) | ES (160) |
|---|---|---|---|
| `examplePattern` empty | 548 | 9 | 160 |
| `commonError` empty | 548 | 9 | 160 |
| `contrastNote` empty | 548 | 319 | 53 |
| `meaning` usable | yes | 0 (215 repeat the form, 104 are slugs like `md.avoir_expr`) | 0 (all repeat the form) |

- There is no word inventory: vocabulary is rank bands only (≈ 12,000 ja, 10,000 fr), and SPINE §9.8 says the frequency lists still have to be built.
- At 5–10 contexts per unit the full Japanese pack is 75,000–95,000 sentences. The pipeline's own cap of 300 MB audio per pack holds about 20,000 clips.
- M3 ships "≥ 400 units each" and does not say which 400.
- `validate.py` checks structure only; "validated" should not be read as "checked".
*Fix:* say plainly in the blueprint that V1 covers a slice. Define release slices anchored on the owner's frontier (JA N2–N1 grammar, ranks 5,000–10,000; FR B1–B2). Use tiers: grammar and active lexemes get 6 contexts with audio; receptive-only lexemes get 2–3 text contexts and one clip. Add a validator check for empty teaching fields. Fill the JA/ES example and error fields before M3, since the context generator needs them.

**F-04 First usable value is too late; M2 is unrealistic.** See D1–D3.
*Fix:* the re-cut in section D (real units in M1, engine subset M2a, commute MVP next, ES proof per milestone, park list). Re-estimate honestly: the Spanish pilot is more likely 12–18 months of evenings than 30–40 weeks.

### Major

**F-05 Transit commute contradiction** (B1). *Fix:* split transit into `transit-audio` (episode, glance-only, headset or one-thumb grading, silent rehearsal) as the default and `transit-screen` as the alternative; add transit to the §9.3 episode row; add an on-device M4 check on a real commute.

**F-06 MC and tile formats in curriculum and blueprint** (B2–B4). *Fix:* add a binding mapping table from every curriculum core type to `TaskDef.format`: perception stays choice; contrast, connector, form-spotter, idiom and false-friend become typed or spoken; sentence builder becomes typed reordering or is dropped; exam MC is `mockOnly`. Remove "word tiles" from T58. Rewrite the blueprint's register card list and "again/good" screen note to match ADR-0002 and ADR-0005. Probes (`core.assess.probe` is mcq) follow ALGORITHMS §6.4, production by default.

**F-07 Blueprint features with no spec** (B6–B10, B14): guess-first introductions, jump-ahead challenge with probation, the 2-minute clean run, misconception flag, evening-new/morning-review, prompt rotation across support languages and modes, monthly yes/no vocabulary test, on-phone FSRS optimisation. *Fix:* for each, either write the algorithm section (event kind `pretest`, probation state, evidence weight) or mark it "later" in the blueprint. Jump-ahead matters most: it is the user-facing answer to "no cut-off at levels". The misconception flag is one line in §3.3 and belongs in V1.

**F-08 Spanish is separate in storage only** (B15). With ES enabled in the owner's profile, the allocator scores it like any pack, FR↔ES interference is `high`, and the 4-hour cooldown then penalises French. ES is also auto-added to the repertoire. *Fix:* `profileLangs.role: 'study' | 'trial'`; trial packs are excluded from the allocator, cooldowns, quests, repertoire and Home unless opened explicitly. Default ES to hidden for profiles that did not pick it. Change E1 so the owner profile enables ja and fr only, and add an E2E asserting that a trial pack never appears in a plan.

**F-09 "Native" audio is synthetic; the native-moment slot is defined three ways** (B16, B17). *Fix:* rename honestly ("natural-speed moment"). Give the slot one measurable definition in ALGORITHMS and delete the manifest wording. Add real voices at €0: public-domain LibriVox passages cached on request, short CC0 recordings from consenting colleagues and friends, and logged Watch Library minutes shown beside (not instead of) the slot. Give variant units a text-based entry route so the register ladder does not depend on recordings.

**F-10 Immersion-floor edge cases.** *Fix:* word the invariant as "every session offers…", and have `FloorReport` record `output: verified | prompted`. Add a text-first fallback when the phone is muted or audio is off. Shorten the opener to ≤ 5 s after the first session of the day. Make the 2-minute recipe 4–8 items with time-fit as the governing rule, and add the all-production due queue to the property test.

**F-11 Headset "knew it" moves FSRS and doubles as skip.** *Fix:* in audio, grade only "again" (trustworthy). Treat next-track as skip = exposure. Offer "knew" only on the on-screen one-thumb buttons, or confirm it in the 10-second recap. Keep story-branch choices out of drill chapters, with an audio cue before a choice window.

**F-12 Speech recognition as a grader.** *Fix:* a pack-declared list of items where an error would change the transcript; only those are auto-graded by speech. Others use typed confirmation or self-compare at weight 0.6. Do not require a confidence score the browser may not report. Keep speech-graded recalls out of mastery until a per-pack accuracy check has been run in M5.

**F-13 Gemini free tier for users in Austria** (C-19). *Fix:* remove Gemini as the default. Order the default chain by terms that fit a bring-your-own-key app in the EEA, after reading each provider's current terms (Mistral and Groq are the candidates already in the plan). Add "terms checked on <date>" to each provider's metadata and a terms re-check to the M5 acceptance list. This is a terms question, not legal advice; the owner should read the clause.

**F-14 Entry facets vs the blueprint's facet model** (B19, B20). New grammar is tested as typed production straight after one explanation screen, and no skill other than the entry facet draws from its own frontier. *Fix:* add a short recognition-in-context step (not mastery-eligible) before the first typed attempt, or state that the explanation plus guess-first covers it. Allow listening-first entry for lexemes when the pack or profile asks for it. Correct the blueprint's facet table either way.

**F-15 Over-engineering and process weight** (D3, D4). *Fix:* the park list and the lighter kickoff in section D.

**F-16 No reviewer, and review is a milestone gate.** CONTENT_PIPELINE says the owner is not the native reviewer for any of the three languages; M3 acceptance requires "human review sample done (20 %)". French and Japanese have nobody. *Fix:* decide before M1. Options at €0: a colleague or friend per language for a small fixed sample (for example 50 items per release) reviewed in conversation; shrink the sample but make it risk-weighted (natural layer, culture notes, N1 grammar); ship everything else labelled "AI-drafted, unreviewed" in the item footer, which the provenance field already supports.

**F-17 Uneven spine depth.** FR has 16 C1 items and tops out at d = 89; ES has 4 B2+ and 13 C1; only 8 of 23 FR clusters and 15 of 27 JA clusters run unbroken from A1 to C1; JA upper-level prerequisites are mostly cluster anchors. *Fix:* state the content ceiling per pack in the blueprint (LANGUAGE_PACK_SPEC already says "≈ B2 (pilot)" for ES). Schedule a French C1 authoring pass and a JA prerequisite pass before those ranges are generated.

**F-18 Reviewer feedback as a file** (B18). *Fix:* delete "their review is a local file they send back by hand". Reviewers talk; the owner edits content. The local review page is the owner's own tool.

### Minor

- **F-19** Grammar mastery "≥ 75 %" vs "2 recalls + 1 transfer" (B11). Remove the 75 % line or define it as the map's colour threshold only.
- **F-20** Leech threshold 6 vs 3 (B12). Pick one; 3 after a rescue is reasonable.
- **F-21** Lengths (B13). Either add 10/20/45 as episode lengths or change the blueprint to 15/30/60; change "1 to 5 minutes" to "2 to 5".
- **F-22** Placement length, speed range, Japanese body size (B23, B24). Align the blueprint to UI_SPEC.
- **F-23** JLPT labels. Show N2 as "B1–B2" and N3 as "A2–B1" on the ruler, per the official table (C-11); do not seed θ = 80 from a self-reported N2.
- **F-24** zh→ja expected hours (B25). Let a `meaningKnown` script track lower the hours category by one, or raise the script weight in `distance`.
- **F-25** Lola: gecko vs *lagartija* (B26). Rename to "Lola la Salamanquesa" or call her a lizard.
- **F-26** Names and counts (B27). Put the working name and the two-repo layout in the blueprint; say 22 research files.
- **F-27** `romanceCooldownActive` / `ROMANCE_COOLDOWN_HOURS` in ALGORITHMS §10 (B28). Rename; the lint rule would not catch an identifier.
- **F-28** `hiddenItems.reason: 'hidden' | 'bad_hook'`. A stored quality judgement sits close to "feedback saved". Drop the reason field.
- **F-29** LibriVox wording (B29, C-6). Blueprint should say "linked or cached on your phone", and note US-only public-domain status.
- **F-30** Drive mode scope (B30). Fold into the commute player's auto mode for V1.
- **F-31** Sure/unsure bias. Enter = sure makes "sure" the path of least resistance. Randomise button order occasionally or track the sure-and-wrong rate and show it; add the misconception flag (F-07).
- **F-32** Source list cites Deci, Koestner & Ryan 2001 while the table cites Deci et al. 1999. Cite the 1999 meta-analysis for d = −0.36.
- **F-33** Organisation wording. "A new organisation (for example under your existing account)" is correct but easy to misread; say "a new GitHub organisation, which gets its own web address".
- **F-34** Mock exams. DELF/DELE formats are unverified (C-17). Gate pipeline stage S13 on a manual check of the official sample papers.

---

## Closing note

The honest-mastery rules, the evidence model, the transfer profile and the privacy design are better thought through than in most shipped products. The defects above are mostly places where three large documents were written in parallel and never reconciled, plus one piece of maths (F-01) and one piece of planning arithmetic (F-03, F-04). None needs new research. A reconciliation pass of a few days on the blueprint, ALGORITHMS §3, §6, §8, §9, §12, the task taxonomy and ROADMAP would make the package buildable.
