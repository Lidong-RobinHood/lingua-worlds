# W21: Babbel deep dive, completed app sweep, 2025-26 newcomers, source-language handling, L3 research, and the consolidated mechanics map

Research date: 2 Dec 2026. Researcher: worker W21. Scope: research only, no code.

## 0. How to read this file

- Legend: [V] = read on the page named in the same bullet (URL in section 9). [V-vendor] = vendor's own page, so a claim not an independent fact. [V-comp] = competitor's page or review. [unverified] = could not check, or only a search-result snippet. [inference] = my reasoning, not a source claim.
- Blueprint status in section 7: [B] = already in the spec (`/home/claude/spec/ARCHITECTURE.md`, `DATA_MODEL.md`, `ALGORITHMS.md`; I confirmed by keyword search, not by reading every line). [B?] = probably covered by an earlier W-file item or a spec term, not confirmed. [N] = new suggestion.
- Quotes are avoided; everything is paraphrased.
- Tool limits this session: Reddit was blocked, and several vendor pages returned only metadata. Where Reddit-style opinion is needed, I used review sites and say so.

### 0.1 Corrections to earlier files (important)

1. **W2 says Babbel's "Japanese course is thin above beginner". That is wrong. Babbel has no Japanese course.** Its 14 learning languages are Spanish (Spain and Latin American), French, Italian, German, Portuguese (Brazil), English, Russian, Polish, Turkish, Norwegian, Danish, Swedish, Dutch, Indonesian [V: App Store listing]. LingQ's review also lists no Japanese, Korean, Chinese or Arabic [V-comp]. For the first user, Babbel is a French (B1 to B2) and Spanish reference only.
2. **Babbel Live is closed for individual learners** (since 1 July 2025 per one competitor blog; the italki blog says private classes ended after 30 June 2025). It continues only inside Babbel for Business, per the same competitor blog [V-comp x2]. W2 had this as "unverified"; it is now two-source verified, but both sources are competitors and Babbel's own statement was not found.
3. **Duolingo Max is being wound down** (Q3 2026 earnings, early Nov 2026): premium AI features such as Video Call move into Super. Two secondary reports agree (a Japanese Business Insider summary and CX Dive); neither gives dates or migration terms [V-secondary]. W2 still called Roleplay "Max-only as of Oct 2026"; treat that as outdated.
4. **Bunpo is no longer Japanese-only**: its site now lists 10 languages and an AI Video Call [V-vendor]. W12 treated it as a Japanese grammar app.

---

## 1. Babbel deep dive

### 1.1 What Babbel is (facts)

- Courses in 14 learning languages, up to roughly CEFR C1 in only a few (Spanish C1; French B2/C1; German and Italian B2; many languages stop at A1 to B1). Table for English-speaking learners [V: Babbel support "Available languages"]:
  - European Spanish up to C1 (Mexican Spanish B1), French B2/C1, German B2, Italian B2, Portuguese (Brazil) B1, Swedish B1, Dutch B1, Danish A2, Norwegian A2, Indonesian A2, Polish A2, Turkish A2, Russian A1. A separate "additional topics" column goes a little higher in several.
- Babbel's own method page says available levels depend on the "language combination" (Spanish up to C1, Turkish only A2) [V-vendor]. So level coverage is a property of the source x target pair, not of the target alone.
- Lesson length: 5 to 10 minutes, average about 6, per Babbel's how-it-works page [V-vendor]; the method page also says about 6; LingQ and italki say 10 to 15 [V-comp]. The App Store text suggests about 10 minutes a day. Use "short, about 6 to 15 min" and do not promise either figure.
- Scale claims: over 5,000 courses and 60,000 lessons; rating 4.7 from about 759K ratings (US App Store, self-reported counts) [V-vendor].

### 1.2 Authoring per source x target pair (the part the coordinator asked about)

What is verified:
- Courses are made by an in-house "didactics" team of linguists, teachers and editors; audio is recorded by native speakers [V-vendor: Babbel language experts page].
- Babbel says guidance is adapted to what native speakers of a given language find easy, confusing or surprising. Its example: an English speaker learning German can receive different grammar tips than a Swedish speaker learning German [V-vendor]. The App Store text says courses are "tailored to your native language" and lessons differ by native language [V-vendor]. The support page says the same for English speakers and covers only English [V: support "Available languages"].
- Spanish exists as two separate courses (European, Mexican) differing in pronunciation, vocabulary, grammar and spelling; Mexican Spanish is selectable only when American English is the display language [V: support page]. This shows pair availability is gated by display language, and that variety is handled as a separate course rather than a toggle.
- App (display) languages in the App Store listing: English, French, German, Italian, Polish, Portuguese, Spanish, Swedish, Ukrainian (9) [V-vendor]. **No Chinese, Japanese or Korean display language.** A Chinese-native learner would have to use Babbel through English or German.
- English as a target is offered "from multiple source languages" per the how-it-works FAQ; the 14 learning languages in the App Store list include English (American or British) [V-vendor].
- Podcasts show a second, lighter form of L1 adaptation: the same show exists in a bilingual version (English guidance) and a monolingual version (target-language explanations), for example Spanish "day in the life" in A1-A2 bilingual and B1-B2 monolingual versions, and French "en route" in English and French [V-vendor: Babbel podcasts page].

What is **not** verified (state plainly to the team):
- No public page lists the full matrix of which source x target pairs exist. [unverified]
- No public page documents the authoring workflow per pair: whether each pair is written from scratch, or one master course is localised, or contrastive tips are an overlay on shared lessons. [unverified]
- No public source says whether exercise selection (not only explanations) differs by source language. The only verified differences are explanation text and tips, level ceilings per combination, and separate regional courses. Treat "exercise selection varies by L1" as an assumption. [inference]
- I could not find any external audit of Babbel's L1-specific tips quality.

Implication for us [inference]: the verified pattern is "shared lesson skeleton + per-source explanation/tip layer + per-pair level ceiling". Our blueprint already models a repertoire of known languages with curated source->target contrast maps (ALGORITHMS.md section 23). What Babbel adds is a visible UX: the tip card says "for speakers of X" and the learner can switch the tip language. See T-23 in section 7.

### 1.3 Lesson anatomy and Review Manager

- Real-life scenarios; grammar taught in context then practised in dialogue; pop-up "learning tips" for grammar, pronunciation and culture; speech recognition in lessons; unit recaps; end-of-lesson review of mistakes [V-vendor: the-babbel-method and how-it-works pages].
- Dialogue-first: learners meet phrases in dialogues from the start; grammar is explained and then reused in a dialogue [V-vendor]. LingQ's competitor review says dialogues are written for learners and are slower and cleaner than real speech, with low overall listening/reading volume [V-comp].
- **Review Manager** [V: support "Memorizing vocabulary"; V-vendor how-it-works; V-comp LingQ]:
  - New vocabulary from each completed lesson is added automatically.
  - Spacing: correct answers push the next review further out (a well-known word may appear about once a month); a wrong answer brings the word back the next day; repeated errors increase frequency.
  - Modes: flashcards, listening, speaking, writing (the support page does not list modes; the how-it-works page does).
  - Not disclosed: interval table, algorithm family, number of items per session [unverified]. It is a fixed-step ladder from what is described, not a fitted model like FSRS [inference].
  - The method page also lists customizable vocabulary reviews with difficult words shown more often and tracking of wrongly answered items [V-vendor].
- Nothing public says Babbel reviews grammar points as SRS items; the reviewed unit is vocabulary and phrases [inference from the above].

### 1.4 Babbel Speak, speech tools, Live, podcasts, games, culture content

- **Speech recognition in lessons**: AI-enhanced recognition comparing phoneme samples, announced 21 Nov 2023 for English, French, German, Italian, Spanish (both) on web first [V-vendor press].
- **Everyday Conversations** (Nov 2023): short preset-scenario dialogues; launched for English and Spanish, French planned [V-vendor press].
- **Babbel Speak** (the former "AI Conversation Partner"): press release 16 Sep 2025; open beta, subscribers only; English, Spanish, French, Italian, German; expert-curated real-life scenarios with clear objectives; language experts set the progression, AI handles the conversation; calm UI with cues for when to speak; feedback after sessions [V-vendor press]. A Babbel magazine post (27 Oct 2025) says it grew from a 2019 hackday project, uses OpenAI GPT models, has 200+ scenarios in 8 categories and a dedicated home-screen tab, and moved from alpha to beta [V-vendor]. The App Store text warns it may change, be withdrawn, or be charged for later [V-vendor]. **No Japanese; the feedback format is not described.** italki says feedback comes after the conversation, not mid-turn [V-comp].
- **Babbel Live**: see correction 0.1. Group classes and private lessons were a 2021 expansion (TechCrunch, Feb 2021 [search result only]); consumer version closed mid-2025.
- **Podcasts**: 16 to 18 shows in German, Spanish, French, Italian and English, A1 to C1, mostly with transcripts, available in the app and on Spotify/Apple. Formats: interactive audio mystery where the listener influences the story (Spanish A2), history by date (Spanish, French, Italian B1), news in German B1-B2 (Reuters-based), bilingual city stories (Berlin), workplace English [V-vendor podcasts page].
- **Games**: Babbel announced "games" in 2021 (TechCrunch headline [search result only]); the games page I fetched did not describe them. [unverified detail]
- **Babbel Magazine**: blog with Learn / Culture / Stories / Fun / Inside Babbel categories; vocabulary lists, grammar and pronunciation posts, language-history pieces [V-vendor]. A free marketing and SEO layer, not curriculum.
- **Toucan** (browser extension that swaps words on web pages; see W12) [V-vendor, from W12]. Not re-checked.

### 1.5 Efficacy studies: method, results, limits

| Study | Verified facts | Limits |
|---|---|---|
| CUNY and University of South Carolina, 2016 (Vesselinov and Grego) [V-vendor press release, and the Babbel "verified" article] | 391 randomly selected learners (final analysed sample not stated); 2 months; Spanish; WebCAPE placement-type test before and after; true novices needed about 15 hours to cover a college-semester level, another group about 21 hours; average study 19 hours; age, gender, native language etc. had no significant effect; 81% self-reported improved communication. | No control group stated; final sample and dropout unknown; WebCAPE measures reading/grammar-type test performance (the release itself says it mainly measures academic test performance); Babbel-hosted summary; "independent" is Babbel's word. |
| Michigan State University, 2019 (Loewen and Isbell) [V: MSU College of Arts and Letters article] | 85 undergraduates started, 54 finished; 12 weeks of Spanish with Babbel; quasi-experimental pre/post; speaking measured by Oral Proficiency Interview; 59% improved by at least one ACTFL sublevel, 69% of those who studied 6+ hours, 75% of those with 15+ hours; gains correlated with study time. | 36% dropout (survivor bias); no comparison group in the article; the article does not say who funded it; full paper was not yet peer-reviewed at the time. |
| Yale University [V-vendor "verified" article] | Participants over 40 (75%) and over 55 (over half); 3 months; the article says 100% improved oral proficiency; 76 lessons on average. | No sample size, instrument or control stated; "improved" undefined; Babbel marketing text. |

Reading: the credible signal is a dose-response relation (more hours, more gain) for Spanish beginners, with 15 to 20 hours for about one semester of test-level content. There is no evidence in these studies about intermediate or advanced learners, about French, or about transfer to real conversation. The italki blog cautions that its own "71.6% oral improvement" figure comes from italki learners, not Babbel users [V-comp].

### 1.6 Certificates, placement, pricing

- **Certificates**: a certificate per completed course showing name, course and level; downloadable only in the desktop web version; **not formally recognised**; the page does not mention CEFR [V: Babbel support "Course certificates"]. Babbel's marketing calls courses CEFR-aligned [V-vendor]. A separate Babbel + Cambridge English assessment (2017) exists for English; current status [unverified].
- **Placement**: no standalone placement test was found for consumers; the course starts from the level you pick. Babbel for Business has level tests [unverified].
- **Pricing (US, as read Nov 2026, with sale variance)**: 1 month about 17.95 USD; 3 months about 45.75; 6 months 80.70 (13.45/mo); 12 months 107.40 (8.95/mo); lifetime 299.99 USD for all 14 languages [V-comp: LingQ, checked Nov 2026]. The App Store listing shows differing figures (12-month 85.99 or 107.99), so exact prices are unstable [V-vendor]. italki quotes about 15.99 to 16 USD per month with a 3-month minimum [V-comp].

### 1.7 Strengths and weaknesses for intermediate and advanced learners

Sources are competitor reviews (italki, LingQ) and Trustpilot-style aggregates; Reddit was not reachable.

Strengths (for a B1 French learner):
- Clear fixed order, short lessons, brief grammar tips in context, a scheduled vocabulary review, podcasts for listening (many B1-B2, some monolingual), Speak feedback after the conversation, not mid-turn [V-comp x2].

Weaknesses:
- Ceiling: "reaches B2 and no further" for French per italki; French is B2/C1 on Babbel's own table, so the two sources differ slightly [V-comp, V].
- Grammar notes are brief; not built for DELF/DALF prep; no live human conversation since 2025 [V-comp].
- Content is learner-written dialogue, slower and cleaner than real speech; limited listening and reading volume; repeating exercise formats; no personalisation by interest [V-comp LingQ, which sells a competing product].
- No Japanese at all; no Chinese UI.

What it does not do that we plan to do: transparent FSRS, honest mastery gating, authentic audio at native speed, grammar as retrievable items, own-text import.

### 1.8 "What to take from Babbel" (mechanic to our feature)

| # | Babbel mechanic | Our feature | Status |
|---|---|---|---|
| BB1 | Source-language tip layer ("tips for speakers of X") on a shared lesson skeleton | Contrast-tip cards keyed by (known language, unit), shown in the learner's chosen support language; "switch tip language" button | [B] engine (section 23); UI label and switcher [N] |
| BB2 | Dialogue-first lesson with grammar tip after exposure | Spine order: audio dialogue, text, drill, then explanation (already in W20 #15) | [B?] |
| BB3 | Review items added automatically at lesson end | Auto-enrol every taught item into FSRS at session close, no manual card creation | [B] |
| BB4 | Wrong answer returns next day | Lapse rescue next-day re-probe (already FSRS plus LapseRescue) | [B] |
| BB5 | Four review modes per item (flashcard, listen, speak, write) | Facet-per-mode review of the same item (form recall, meaning recall, listening, production) | [B] (facets) |
| BB6 | Short learner-facing "learning tips" popups for culture and pronunciation | One-line culture/pronunciation tip chips inside drills, dismissible and saved to a "tips seen" list | [N] |
| BB7 | Podcast pairs: bilingual and monolingual versions of the same show | Commute episodes with a "support language on/off" version and a "target-only" version of the same script | [N] (commute) |
| BB8 | Interactive audio mystery where listener choices shape the story | Branching audio story chapter within Story season (choose a reply; only pre-rendered branches) | [N] |
| BB9 | Speak: expert-set scenario progression with objectives, AI only inside the scene; feedback after the scene | Scenario ladder with fixed objectives, post-scene report (already W12 #18 and Langua report) | [B?] |
| BB10 | Calm "when to speak" cues to reduce speaking anxiety | Visual turn cue and pause-for-me button in speaking mode | [N] |
| BB11 | Per-pair level ceiling shown honestly | Pack manifest states "supported up to B2/N2 content, beyond that is link-only"; never imply coverage above the ceiling | [B?] (coverage claims) |
| BB12 | Separate regional course (Spain vs Mexico) | Pack variety (es-ES default, LatAm recognition-only, ADR-0018) | [B] |
| BB13 | Efficacy dose-response framing (hours to a semester) | Personal "hours to next milestone" estimate with ranges, not promises | [B] (expectedHours) |
| AVOID | Non-recognised certificate that looks official | Personal progress card labelled as self-evidence, never "certificate" | [N] |
| AVOID | Prefab learner dialogues only, low volume | Immersion floor with authentic material (already) | [B] |

---

## 2. Source-language handling in other apps (coordinator addendum)

How each handles a learner who knows several languages:

| App | What is verified | Multi-language handling | Lesson |
|---|---|---|---|
| **Duolingo** | Courses are taught "from" a base language. The CEFR-aligned core courses exist for speakers of Arabic, Chinese (Mandarin), English, French, German, Italian, Japanese, Korean, Portuguese and Spanish; other courses are only for English speakers (about 40 languages), or for Chinese (Cantonese), Arabic, Spanish (Catalan, Russian, Swedish) [V: Wikipedia, read Dec 2026; the page itself looks garbled in one cell]. 42 languages plus music, math, chess. | One base language per course; learning from a second known language means choosing a different "from" course. No bridge language concept. | Per-pair course sets are expensive; Duolingo covers many pairs mostly through AI-assisted generation since April 2025 (148 new courses) [V: Wikipedia]. We avoid per-pair authoring by tiers: structural contrast from typology, curated notes where available. |
| **LingQ** | 53 learning languages, 18 interface languages; the reader translates words on click [V-vendor]. | Translation/definition language is a user setting in the product (not confirmed on the page I fetched). [unverified] | Definition language is a user choice, not tied to the course. We have `supportLangs` already. |
| **Glossika** | Courses listed by target language, 60+ languages; native-speaker audio for every sentence; daily SRS list [V-vendor]. The site shows four interface languages. | Per-source decks (sentences translated into the learner's language) is how Glossika is generally described, but the page does not explain it. [unverified] | Source-language translations of a shared sentence bank is the cheapest pair-expansion method: translations are metadata, audio is shared. |
| **Language Reactor** | Subtitles and popup dictionary in a chosen translation language; W12 recorded an AI chatbot in which the learner may reply in their own language and have it translated. Could not re-verify this session. | Bridge language: yes (chatbot "reply in your language"). [unverified, vendor page returned no content] | Already in W12 #8. |
| **Babbel** | See section 1.2. | One display language per account; tips adapt to it; no Chinese UI. | See BB1. |
| **Langua** | Page says beginners can speak their native language when stuck; over 20 languages [V-vendor]. | A "native language when stuck" bridge in conversation. | Same as Language Reactor bridge. |
| **Google Translate practice** | Beta from 26 Aug 2025; English speakers practise Spanish and French; Spanish, French and Portuguese speakers practise English [V-vendor]. | Pairs restricted to a few; scenario generated on the fly. | LLM-generated pairs start narrow. |
| **Beelinguapp** | Parallel text with translation in the learner's language; 23 languages (page also says 14) [V-vendor]. | Implied source language only. | Parallel text is a free L1 bridge. |
| **Assimil** | Collections are sold per target and per "langue parlée"; French, English and German appear as base-language options on the site; Chinese does not [V-vendor]. | Per-pair printed books; the "transparent words" principle is said to work best for related (Indo-European) languages [V-comp]. | Assimil's design leans on language closeness; see section 3. |
| **Any app using a third language as a bridge** | I did not find any mainstream app that lets a learner pick a *third known language as a deliberate bridge for explanations and contrast* beyond translation-language settings and "reply in your language" chat. | Gap. | Our `supportLangs` ordered list plus per-language contrast maps is ahead of the apps I could verify. [inference] |

---

## 3. Research on L3 transfer (coordinator addendum)

### 3.1 The models (verified from abstracts and a review chapter)

- **L2 Status Factor** (Bardel and Falk 2007): in the initial state of L3 acquisition, syntactic structures transfer more readily from the L2 than the L1. Evidence: learners of Swedish or Dutch as L3, looking at negation placement; the two learner groups (with different L1 and L2) differed significantly, and the authors link this to the L2 and its typological relation to the L3. Argues against a view that syntactic transfer from the L2 is unlikely [V: ERIC abstract EJ778032]. I saw only the abstract; sample sizes and exact language pairs were not shown.
- **Typological Primacy Model, TPM** (Rothman; 2010, 2011, 2013, elaborated 2015): structural proximity between the L3 and the L1 and/or L2 determines transfer; the parser judges overall typological similarity from cues in the L3 input and transfers **one whole prior system early**; this may be non-facilitative [V: Rothman 2015 abstract, Bilingualism: Language and Cognition 18(2), pp. 179-190].
- **Cumulative Enhancement Model, CEM** (Flynn, Foley and Vinnitskaya 2004): prior knowledge accumulates and transfer happens property by property only when it helps; it predicts no non-facilitative transfer [V: described in Cabrelli Amaro, Amaro and Rothman 2015].
- **Linguistic Proximity Model (Westergaard et al. 2016) and the Scalpel Model (Slabakova 2016)**: transfer is property by property, from the L1, the L2 or both, with no privileged language; it can help or hinder; L1 influence shows mainly when the relevant L2 property has not been acquired; processing complexity, frequency and misleading input matter; language *use* can matter (a study of Mazandarani speakers) [V: Slabakova 2016 PDF, Southampton eprints].

### 3.2 Evidence quality and what it supports

- Experiment cited in the Cabrelli Amaro, Amaro and Rothman chapter: advanced English/Spanish bilinguals in both L1/L2 orders rejected a Brazilian Portuguese structure the way Spanish does, which the authors read as support for the TPM; a second group later accepted the structure like BP controls, which the authors read as evidence that learners can overcome non-facilitative transfer. The same learners' Spanish drifted toward the new structure. Cross-sectional, one advanced group, genetically related languages, judgment tasks [V: munin.uit.no chapter].
- The Scalpel/LPM paper lists mixed evidence: L1 Chinese learners of English showed lingering L1 effects; some trilinguals patterned with groups sharing a relevant parameter; the same learners did well on one property and badly on another [V: Slabakova 2016].
- All of this concerns **syntactic and morphosyntactic properties, mostly at the initial stage, in lab judgment tasks, with typologically close languages**. There is no direct evidence here about app design, vocabulary learning, listening or pronunciation. [inference: scope limit]

### 3.3 What a conservative design can take from it [inference]

1. The research does **not** support a single rule of "always use the L2" or "always use the closest language". The models disagree (L2 default, whole-system closest, property-by-property). The one point where the models converge is that **more than one prior language can be a source** and that it varies by property.
2. Our blueprint's transfer engine (ALGORITHMS.md section 23: sources weighted by level and typological distance, per-cluster merge, "contrast and warn beat skip", interference watch with other known languages) is consistent with the property-by-property family (LPM/Scalpel) and partly with the TPM (distance term). Its weights are design heuristics, not research results; they carry `confidence: low` already.
3. Cheap additions that match the evidence:
   - **L2-status/recency hint**: a late-learned, non-native language (for this user, Japanese or English) can intrude on French or Spanish; the blueprint's interference watch could also include "last studied language" not just closeness. Suggest a per-item flag from the learner's own errors, not a prior. [N]
   - **Let the error log override the prior**: if the learner's own mistakes show a particular source, stop guessing. [N]
   - **Show the contrast, do not hide the source**: write tips as "French vs your German" or "vs your Chinese", chosen by the learner, since we cannot know which language the learner's brain will use. [N]
   - Keep claims small: do not tell the learner "you will transfer from X". Say "X may help or interfere here".
4. For the user's own languages, typology gives clear cases: Japanese (L2-like, N2) and Chinese share kanji/hanzi (script-level meaning transfer); French and Spanish are close to each other (interference risk when both are active, already handled by the 4-hour cooldown ADR-0017); English and German cognates help French vocabulary.

---

## 4. Sweep: apps W12 marked [unverified]

Format: differentiating mechanic | AI use | borrow or avoid. Sources: vendor homepages read this session unless noted.

| App | Verified facts | Mechanic | AI | Borrow / avoid |
|---|---|---|---|---|
| **Lingostar** | Product Hunt listing: AI conversation app for English, Spanish and French; voice or text; launched 2022; no pricing, no review text [V-vendor listing]. Site blocked. | Open-topic conversation practice. | LLM chat. | Nothing new beyond Langua/Talkpal. Avoid. |
| **Fluently** | `fluently.ai` is a domain for sale. Search shows an English-only product "Fluently AI English Tutor" (getfluently.app, Trustpilot page) [search snippet only]. | English speaking coach. | Yes (per name). | English only; not relevant to JA/FR/ES. [unverified detail] |
| **Andy** | App Store "Andy English Language Learning" (a chat-based English tutor) [search snippet only]; `andy.ai` returned an unrelated travel product. | Chat-style English. | Unclear. | English only; not relevant. [unverified] |
| **TalkAbroad** | Human native-speaker conversation partners; 175+ partners in 35+ countries; about 1,000,000 conversations over 15 years; used mainly by universities; languages include Spanish, French, Japanese, Mandarin; conversations are recorded; price not stated on the page [V-vendor]. | Booked human conversations that are recorded. | No AI emphasised. | Borrow: recorded conversation that the learner can replay for review. Out of scope as a service (needs people). |
| **Rocket Languages** | Audio-led interactive courses (pronunciation, vocabulary, grammar, culture); voice recognition; role-play of both sides of conversations; 14 languages incl. Japanese and French; lifetime access to purchased course; price not on page [V-vendor]. | Role-play both sides; audio lessons. | Not called AI; algorithms for weak items. | Borrow: "play both roles" of a dialogue (read your part, then switch). [B?] close to call-and-response. |
| **Assimil** | See section 5. | Passive then active wave. | None. | Borrow the structure carefully; claims unproven. |
| **Mango Languages** | Over 70 languages incl. Japanese and French; "intuitive language construction"; culture notes inside conversations, not separate units; Voice Comparison (your recording next to a native one); free via many libraries; curriculum "entirely human-made" with AI only for supplements; 10 USD/month billed annually [V-vendor]. | Voice Comparison; inline culture notes; colour-coded word breakdown (W12) [partly]. | Declared minimal. | Borrow: inline culture note inside the dialogue, shown on the line it belongs to. Honest declaration of "human-made core, AI supplement" as a content label. [N] |
| **Drops** | 5-minute timed sessions; visual vocabulary; 55+ languages; grammar lessons recently added for Japanese, French, Korean, Portuguese and others; multiplayer and "Gift Drops"; claims 2x faster with Premium (vendor); free tier with ads [V-vendor]. | Time-boxed visual vocabulary; mnemonic pictures. | Page links an AI statement, content not read. | Borrow: hard 5-minute session cap as a "micro" option (blueprint has 2/5/15/30/60). Avoid: unsubstantiated speed claims; picture-first guessing (W20 #8). [B?] |
| **Promova** | 12 languages incl. Japanese and French; AI role-play and AI Tutor feedback after each session; shadowing; personal plan by level, goals, time; some courses free [V-vendor]. | AI session feedback (went well / needs work / next steps). | AI Tutor. | Borrow: three-part post-session summary: what worked, what to fix, what next (matches Langua report). [B?] |
| **Bunpo** | Now 10 languages; 30-day challenge structure; grammar, vocab, conversation, kana, kanji, keigo; speech recognition; AI Video Call; spaced-repetition reviews; page makes a "92% improved in 2 months" claim with no footnote [V-vendor]. | 30-day challenge framing; keigo as a topic. | Video Call, tutor. | Borrow: keigo/register as a named module (blueprint has register service). Avoid: unreferenced percent claims. |
| **Mochi** | Local-first Markdown flashcards; templates and dynamic fields; built-in dictionaries, TTS, image search, auto-translation; AI-generated example sentences (Pro); Pro 5 USD/month; version 26.11.2 [V-vendor]. | Local-first, Markdown, templates, fields. | Optional AI examples. | Matches our local-first principle. Borrow: card templates with fields; AI example sentences as optional pack content. [B?] |
| **RemNote** | Notes become flashcards; FSRS algorithm and a retention calculator are linked on the site; AI flashcards from PDFs/slides/YouTube/text, each linked back to its source page; AI explanation per card; no language-specific features on the page [V-vendor]. | Card keeps a link back to its source passage. | AI cards, grading. | Borrow: every card links back to the source passage in the Reader (blueprint has context fields). [B?] FSRS retention calculator preview matches W20 #1. |
| **DuoCards** | Save words from video, movies and articles; built-in translator; community thematic sets; short rounds with keep or dismiss per card; web, mobile and Chrome extension [V-vendor]. | Keep/dismiss rounds. | None described. | Low value; confirms "word from video into a card". |
| **Seedlang** | Page returned only metadata: "video flashcards" [V-vendor, partial]. | Video flashcards. | Unknown. | [unverified] |
| **Refold** | Roadmap per stage, tracker, free 10-day starter course in 6 languages, paid decks and courses, tools such as a Number Trainer and Writing Tutor, coach and community [V-vendor]. Method stages not described on the page I fetched. | Staged immersion roadmap with measurable stage gates (background knowledge, not verified here). | None highlighted. | Borrow: stage roadmap in the Progress module. [B?] |
| **Beelinguapp** | Parallel text with translation and native audio; glossary and flashcards; quizzes at the end of stories; levels from kids to advanced; 23 languages (page says 14 elsewhere) incl. Japanese and French; ad-supported free [V-vendor]. | Parallel text in the learner's language. | Not described. | Borrow: "L1 parallel layer" toggle in Reader (show translation only on tap). [B?] |
| **Lingoku** | `lingoku.com` is for sale; the live extension is "Lingoku - Immersive AI Language Learning" from lingoku.ai: AI dual subtitles on Netflix, YouTube and Bilibili; "word blending" that swaps words on web pages; AI context explanations; English, Japanese (JLPT), Korean (TOPIK), Chinese (HSK); version 0.6.2 updated 17 Jul 2026; rating 4.6 from only 8 ratings; about 250 users [V: Chrome Web Store]. | Word blending (partial immersion on any page). | AI subtitles and context notes. | Borrow: word blending as an optional "browser layer" is outside a PWA but a similar "replace known words in my own pasted article" is possible [N]. Small and early; treat as an idea source only. |

---

## 5. Assimil: the "passive then active wave", checked against evidence

What the method is (publisher's page) [V-vendor: assimil.com English method page]:
- Lessons 1 to 49 form an "impregnation" phase: read, listen, repeat, check understanding; a revision lesson every seventh lesson covers the previous six.
- From lesson 50 an "activation" phase: each new lesson is done as before, and in addition the learner returns to earlier lessons (starting from lesson 1) and translates sentences from their own language into the target language with the answers hidden. (A reviewer describes "from lesson 50 return to lesson 1 and do translation exercises" [V-comp: Mezzoguild].)
- 30 to 40 minutes per day; the publisher says Sans Peine reaches about B2 in 4 to 5 months of such work and Perfectionnement reaches C1. The page gives no study data and names motivation and perseverance as the main factors [V-vendor].

Evidence:
- A reviewer who asked Assimil for research on how the method was designed was told, per his account, that the company does not know how it works at a scientific level; he found only anecdotal assurances [V-comp: Mezzoguild, 2016, updated 2026]. The Open University page on Assimil cites no studies either [V: OU page]. **I found no published efficacy study of Assimil.**
- The reviewer rates the dialogues and audio as excellent, the grammar footnotes as short, and the translation-based active phase as training a different skill from speaking. He argues B2 speaking is not reachable on 20 to 30 minutes a day over a few months [V-comp].
- The method relies on transparent words and is said to suit related languages best; some commenters report good results for Mandarin, Japanese and Hebrew, which are anecdotes [V-comp].
- Adjacent, general evidence: a delayed-production, input-first sequence matches the comprehension-before-production argument used by Michel Thomas/Pimsleur-type and "listening first" methods, but this is an argument, not a test of Assimil. [inference]

Verdict: the "passive then active" structure is a plausible, widely used course shape (exposure to a dialogue before production, then production from the learner's language back into the target), but it is **unproven by independent research**. Use the structure, not the claims.

What to take (all are small and testable):
- **Two-pass dialogue**: pass 1 is listen/read/repeat with no translation; pass 2 (later, days apart) is cued production from the learner's own language into the target using the same dialogue. This is the "hidden answer translation back" drill. [N] (the blueprint has dialogue then drill; an explicit "wave 2 re-visit of old dialogues, produced from L1 cue" is a new scheduling rule).
- **Revision lesson every seventh**: a fixed weekly "revisit six" rhythm. [B?] matches weekly audits; the specific 6+1 cadence [N] as an option.
- **Do not claim** B2 in a number of months.
- Production cue from the learner's language is itself L1-dependent: we should offer cue languages from `supportLangs` (zh, de, en) since the L1 cue shapes what is produced. [inference]

---

## 6. 2025-26 newcomers and major updates

| App / vendor | What changed (verified) | Differentiating mechanic | AI use | Borrow / avoid |
|---|---|---|---|---|
| **Duolingo** | Duocon Sept 2024: Video Call (spoken AI call with Lily, Max-only, English/Spanish/French at launch) and Adventures (game-like scenes with Oscar and Lily using everyday scenarios) [V: press release via Seeking Alpha]. Duocon Sept 2025: improved Video Call in nine popular courses with onboarding support, real-time feedback and post-call reviews; Duolingo Score on LinkedIn; chess expanded; Lily more personalised [V: MarketScreener]. April 2025: 148 AI-generated courses and an "AI-first" push that caused backlash [V: Wikipedia]. Duolingo Score is a 0-160 CEFR-mapped estimate [V: Wikipedia]. Q3 2026: Max being sunset, Video Call offered to all paid subscribers, DAU 64.9 million, 13.1 million paid subscribers [V: CX Dive, secondary]. | Adventures: narrative scenes with a task; Score: single shareable level number; post-call review. | Generative for calls, courses, explanations. | Borrow: post-call review and a scene with a task [B?]. Avoid: a single score number without a range (W20 #14 already says ranges). Avoid: AI-generated content without human QC; the backlash and translators' criticism of lost cultural nuance is documented [V: Wikipedia]. |
| **Speak** | Winter release 10 Dec 2025: redesigned home screen showing the route, adaptive lessons (learn, practise, apply), voice-first lessons, vocabulary side quests, unit refreshers, immersive roleplay in Free Talk, Speak Level (English learners in Korea, Japan, Taiwan, with full rollout planned for 2026), streak freeze and repair [V-vendor blog]. App Store (2026) lists Spanish, Korean, Japanese, Chinese, English, French, Italian, with a full curriculum for six of them; Premium about 17.99 USD/month or 83.99/year, Premium Plus 39.99/164.99 [V-vendor]. A 2026 "AI tutor call" article exists but did not load. [unverified] | Three-pillar learn/practise/apply loop; refreshers; Speak Level. | Voice tutor. | Already in W12 #22-24. No further 2026 feature verified. |
| **Google Little Language Lessons** (Apr 2025) | Three experiments: Tiny Lesson (vocabulary, phrases and grammar tips for a situation you describe), Slang Hang (authentic conversation with slang), Word Cam (camera recognises objects and gives vocabulary); built on Gemini API, cloud translation and TTS [V-vendor Google blog]. Languages not named on the page; how the native language is used is not stated. | Just-in-time lesson from a situation; slang conversation; camera vocab. | Gemini. | Borrow: "describe a situation, get a tiny lesson" as a Pack-independent LLM micro-lesson (needs an LLM key; blueprint has runtime prompts). [N] Word Cam needs camera and recognition: [N] but low priority. |
| **Google Translate practice** (Aug 2025) | Beta in Translate app: choose level and goals; scenarios generated on the fly; listening mode (tap words you hear) and speaking mode with hints; English speakers practise Spanish and French, and Spanish/French/Portuguese speakers practise English; Live translate in 70+ languages [V-vendor Google blog]. | "Tap words you hear" listening, hints in speaking. | Gemini. | Borrow: listening exercise where you tap the words you caught rather than answer MC (a perception task, matches ADR-0005). [N] |
| **Gemini Guided Learning** (Aug 2025) and **ChatGPT Study Mode** (late Jul 2025) | Guided Learning: step-by-step tutoring, visuals, video, interactive quizzes, flashcards from quiz results [V: TechCrunch]. ChatGPT Study Mode launched just over a week earlier; features not described by that source. Claude has learning modes too (Tom's Guide result, not read). | Tutor that withholds the answer and asks questions. | Yes. | Borrow: for our "why" probe (WhyProbeService): ask the learner to explain before showing the rule. [B]. They are general study modes, not language-specific; no language evidence found. |
| **Praktika** | Review dated 23 Jun 2026 (metadata 2 Dec 2026): animated avatars, paths by CEFR A1-C1, about 140 topics; feedback button on every line even with no error; no end-of-lesson error summary; saved words never return (no SRS); rigid goals, changing goals resets progress; reviewer tested Spanish and French only, so Japanese is unconfirmed [V-comp: LanguaTalk, which sells Langua]. | Avatar tutor. | LLM. | Avoid the rigid path and missing error summary. Borrow nothing new. |
| **Talkio AI** | One review: 400+ AI tutors with different personalities, word-level pronunciation scoring (accuracy, fluency, completeness), "100+" or "134" languages (inconsistent), wordbook; Basic 15 USD/month, Standard 19; recognition errors reported [V-comp: MSPoweruser review, single source]. | Many tutor personas. | Audio models for scoring. | Borrow: persona = register and topic profile (formal clerk, friendly neighbour) for roleplays [B?] (register service). Avoid: unreliable scoring shown as a number. |
| **Langua** | Site: over 20 languages (16 listed for the tutor, incl. Japanese), instant corrections, "Guided Mode" suggesting replies, hands-free mode, saved words woven into flashcards, stories and conversations; two plans, all languages included; speak native language when stuck [V-vendor]. Prior notes in W12 (five correction modes, editable AI memory) were from a reviewer and are not on the site. | Saved words recycled into later conversations and stories. | LLM voice. | Borrow: saved words reappear inside generated stories and dialogues (our Story module). [B?] |
| **Talkpal** | App Store: GPT-powered; 80+ languages; Chat, Word, Sentence, Dialogue, Call, Roleplays, Characters, Debates, Photo mode and AI-generated courses; reviewers cite nonsensical exercises and limited free access, and a very weak Galician course [V-vendor and reviews on listing]. | Breadth of modes. | GPT. | Avoid: breadth without QC of rare languages; confirms our per-language capability tiers. |
| **Duolingo-style "story" apps (new)** | App Store results for Stories, LibroAI, Lingual Story, TaleGPT, Talely and a Graded Reader app appeared in search; I did not open any of them [search snippet only]. | AI-generated graded stories. | Generative. | [unverified]; general pattern only. Risk: AI stories at the wrong difficulty; our pack uses curated, graded, QC'd texts with a coverage check. |
| **Quizlet + Coconote** (W12) | Unchanged. | Any source to cards. | AI. | Already W12. |

Not found or not verified: any 2026 Speak feature beyond the winter release; Duolingo "Adventures" updates after 2024; OpenAI/Anthropic language-specific study modes.

---

## 7. Consolidated mechanics map (all of W2, W12, W20, W21)

Source codes: W2 = W2_apps.md section 5 numbers (W2#n); W12 = W12 table numbers (W12#n); W20 = W20 table numbers (W20#n); W21 = this file (BBn, Tn).
Status: [B] verified in spec by keyword (FSRS and facets, ErrorBank, ImmersionFloor, BacklogGuard, NewItemBudget, LapseRescue, WhyProbe, PlateauDetector, CoverageEstimator, StorySeason/Quest/Collectible, CalmMode, mock exams, shadowing, placement, cloze, headset grading, pitch scorer, transfer engine, repertoire). [B?] = earlier W-file item that is plausibly adopted; [N] = new suggestion (the items marked N are only new relative to my reading of the spec, so please check).

### Review
| Mechanic | Source | Status |
|---|---|---|
| FSRS with retention knob | W2#6, W20#1 | [B] |
| Review log, replay | (spec) | [B] |
| Two facets (form/meaning) per item | W20#2 | [B] |
| Auto-throttle new items by backlog | W20#3 | [B] |
| Hint ladder, hints cap grade | W20#5 | [B?] |
| Mistake notebook with cause tags, exit by delayed retest | W20#12, W12#3 | [B] (ErrorBank) |
| Mistake Repair drills | W12#1 | [B] |
| Item detail screen (accuracy, times seen, next due) | W12#26 | [B?] |
| Card notes hidden until revealed | W12#25 | [B?] |
| Paired directions deleted together | W12#27 | [B?] |
| Unit refreshers after a break | W12#23 | [B?] |
| Auto-add taught items to review | BB3 | [B] |
| Card links back to source passage | RemNote (section 4) | [B?] |
| Retention calculator: show daily load implied | RemNote, W20#1 | [B?] |
| "Mine vs preset" mnemonic replace | W20#4 | [B?] |

### Story
| Mechanic | Source | Status |
|---|---|---|
| 1-3 minute story episodes recycling patterns | W20#18 | [B] (StorySeason) |
| Daily mission storyline | W12 Univerbal | [B?] |
| Saved words woven into later stories | Langua (sec 6) | [N] |
| Branching audio story | BB8 (Babbel mystery podcast) | [N] |
| Scene with a task (Adventures) | Duolingo | [B?] |
| Culture route map | W12#19 | [B?] |

### Reader
| Mechanic | Source | Status |
|---|---|---|
| Known-word coverage before reading | W2#2, W2#3, W12#12 | [B] |
| Tap to capture word into SRS | W2#4 | [B] |
| Furigana toggle, per-kanji hiding | W2#22, W12#28 | [B?] |
| Own text/PDF import | W12#30 | [B?] |
| i+1 sentence selector | W12#9 | [B?] |
| Parallel L1 layer, tap to show | Beelinguapp | [N] |
| Efficiency set with coverage numbers | W20#22 | [B?] |
| Daily graded news per level | W20#24 | [B?] |
| Inline culture note on the line | Mango | [N] |

### Listening
| Mechanic | Source | Status |
|---|---|---|
| Listening-first with hidden translation | W12#10 | [B?] |
| Frequency/known highlighting in subtitles | W12#10-11 | [B?] |
| Minimal-pair ear training | W12#29 | [B] |
| Dictation | W2 (Kwiziq), W20#17 | [B] |
| Tap the words you heard | Google Translate practice | [N] |
| Pre-baked comment layer at timestamps | W20#16 | [B?] |

### Speaking
| Mechanic | Source | Status |
|---|---|---|
| Shadowing in chunks | W2#11, W20#9 | [B] |
| Smart turn detection, no cut-offs | W2#12 | [B?] |
| Post-conversation report | W2#13, Promova | [B?] |
| Drills from your conversation mistakes | W2#14, W12#2 | [B] |
| Corrected sentence read-aloud | W12#2 | [B?] |
| Bridge mode: reply in own language | W12#8, Langua | [B?] |
| Task-bound scenarios with progress bar | W12#18 | [B?] |
| Fluency report, speaking speed | W12#20 | [B?] |
| Pitch/phoneme visual aid | W2#23, W20#11 | [B] |
| Voice comparison with native line | Mango | [B?] |
| Turn cue, pause-for-me | BB10 | [N] |
| Persona = register profile | Talkio | [B?] |
| Describe a situation, get a micro-lesson | Google Tiny Lesson | [N] |
| Recorded conversation for replay | TalkAbroad | [N] |

### Writing
| Mechanic | Source | Status |
|---|---|---|
| Weekly writing challenge | W2#18 | [B?] |
| Typed production of grammar points | W2#21 | [B] |
| Native correction (human) | W2#19 | out of scope (offline) |
| L1-cue translation back into target | Assimil (wave 2) | [N] |

### Grammar map
| Mechanic | Source | Status |
|---|---|---|
| Adaptive diagnostic, per-point score, ranked plan | W2#16-17 | [B] |
| Grammar after audio exposure | W20#15 | [B] |
| Contrast tips per known language, switchable | BB1 | [B] engine, [N] switcher |
| Gate set of 10 items at 100% | W20#25 | [B?] |
| Keigo/register as named module | Bunpo | [B] (RegisterService) |
| Grammar tip chips (one line) | BB6 | [N] |

### Commute
| Mechanic | Source | Status |
|---|---|---|
| Graduated-interval audio recall | W2#7-8 | [B] |
| Hands-free call mode | W12#6 | [B] (headset) |
| Podcast pairs bilingual/monolingual | BB7 | [N] |
| Pattern-repetition audio | W2#10 | [B?] |

### Library
| Mechanic | Source | Status |
|---|---|---|
| Items linked to course books | W20#19 | [B?] |
| Pack authoring: one fact many drill forms | W20#20 | [B] |
| Content picker by known-word coverage | W12#11 | [B] |
| Label "human-made core vs AI supplement" | Mango | [N] |

### Exam room
| Mechanic | Source | Status |
|---|---|---|
| Mock exams isolated from mastery | (spec ADR-0005) | [B] |
| Mastery threshold per level | W2#17 | [B?] |
| Perfect-score gate | W20#25 | [B?] |

### Progress
| Mechanic | Source | Status |
|---|---|---|
| Known-word counter | W2#25 | [B] |
| Read/heard/said per modality | W12#17 | [B] (minutes ledger) |
| Ability radar, only confident facets | W20#10 | [B?] |
| Study log by material and minutes | W20#21 | [B] |
| Shareable level card, ranges | W20#14 | [B?] |
| Weekly self-generated supervisor report | W20#13 | [B] (weekly card) |
| Hours-to-milestone estimates as ranges | BB13 | [B] |
| Stage roadmap | Refold | [N] |
| Personal progress card, no "certificate" | BB AVOID | [N] |

### Fun layer
| Mechanic | Source | Status |
|---|---|---|
| Season completion medal, no loss framing | W20#7 | [B] |
| Streak freeze/repair, comeback session | Speak | [B?] |
| Vocabulary side quests | W12#24 | [B?] |
| Weekly catch-up window, trophy cabinet | W20#23 | [B?] |
| Opt-in partner pact | W20#6 | dropped (ADR-0009) |
| 5-minute hard cap session | Drops | [B] (picker has 5 min) |
| Chess/music side modes | Duolingo | not suitable |

### Culture
| Mechanic | Source | Status |
|---|---|---|
| Culture capsules and calendar | (spec) | [B] |
| Inline culture notes at the line | Mango | [N] |
| Slang/real-speech conversation | Google Slang Hang | [N] |
| Culture route map | W12#19 | [B?] |

### Immersion
| Mechanic | Source | Status |
|---|---|---|
| Immersion floor | (spec) | [B] |
| Word blending on pasted articles | Lingoku | [N] |
| Own subtitle files | W12#13 | [B?] |
| Video clip as card with context | Migaku, DuoCards | [B?] |
| "Browse in target" browser layer | Toucan, Lingoku | out of scope for a PWA |

### Cross-cutting: known-language handling
| Mechanic | Source | Status |
|---|---|---|
| Repertoire of all known languages, ordered support languages | (spec ADR-0022) | [B] |
| Transfer engine: distance, level weights, cognates, false friends, interference watch | (spec section 23) | [B] |
| L2-status/recency flag and error-log override of priors | section 3.3 | [N] |
| Visible "tips for speakers of X" with switcher | BB1 | [N] |
| Cue language choice for translation-back drills | section 5 | [N] |

---

## 8. Open items and risks

1. Babbel's full source x target matrix and authoring workflow are not public; verify only by creating an account (not done).
2. Babbel Speak languages in 2026 and feedback format are unconfirmed beyond the Sept 2025 press release.
3. Duolingo Max shutdown rests on two secondary reports; verify against the earnings letter before citing.
4. L3 transfer research: only abstracts and two review chapters were read; Rothman 2015 full text and Bardel and Falk full text were not accessible. Do not cite effect sizes.
5. Assimil: no independent efficacy research found; the claim that this absence is final is limited to this session's search.
6. Reddit opinions were not reachable; "per reviews and Reddit" is covered only by competitor reviews and the App Store review summary.
7. Seedlang, Fluently, Andy, Lingostar (beyond a listing), Games at Babbel: [unverified].

## 9. URLs

Babbel
- https://www.babbel.com/the-babbel-method
- https://www.babbel.com/how-babbel-works
- https://www.babbel.com/babbel-language-experts
- https://support.babbel.com/hc/articles/205600508 (Available languages)
- https://support.babbel.com/hc/en-us/articles/360037496932-Memorizing-vocabulary
- https://support.babbel.com/hc/en-us/articles/19086073375890-Course-certificates
- https://www.babbel.com/press/en-us/releases/babbel-speak
- https://www.babbel.com/en/magazine/from-hackathon-to-home-screen-the-story-behind-babbel-speak
- https://www.babbel.com/press/en-us/releases/learn-with-your-own-voice-babbel-launches-two-new-speech-based-features-us
- https://www.babbel.com/podcasts
- https://www.babbel.com/en/magazine
- https://www.babbel.com/press/en-us/releases/2016-09-29-Efficacy_Study.html
- https://www.babbel.com/magazine/babbel-verified
- https://cal.msu.edu/news/do-language-learning-apps-really-work/
- https://apps.apple.com/us/app/babbel/id829587759
- https://strommeninc.com/why-babbel-live-shut-down-and-what-to-use-instead-2025/
- https://www.italki.com/en/blog/babbel-french-review
- https://www.lingq.com/blog/babbel-review/
- https://www.alllanguageresources.com/babbel-japanese/

Source-language and L3
- https://en.wikipedia.org/wiki/Duolingo
- https://www.lingq.com/en/languages/
- https://ai.glossika.com/
- https://languatalk.com/
- https://blog.google/products-and-platforms/products/translate/language-learning-live-translate/
- https://eric.ed.gov/?id=EJ778032 (Bardel and Falk 2007)
- https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S136672891300059X (Rothman 2015)
- https://munin.uit.no/bitstream/handle/10037/10314/article.pdf?sequence=1 (Cabrelli Amaro, Amaro, Rothman 2015)
- https://eprints.soton.ac.uk/390198/1/The_Scalpel_Model.pdf (Slabakova 2016)

Sweep and newcomers
- https://www.assimil.com/en/articles/5-la-methode-assimil and https://www.mezzoguild.com/assimil-review/ and https://www.open.edu/openlearncreate/mod/page/view.php?id=246748
- https://www.rocketlanguages.com/ , https://mangolanguages.com/ , https://languagedrops.com/ , https://promova.com/ , https://bunpo.app/ , https://mochi.cards/ , https://remnote.com/ , https://www.duocards.com/ , https://refold.la/ , https://www.beelinguapp.com/ , https://talkabroad.com/
- https://chromewebstore.google.com/detail/lingoku-immersive-ai-lang/pmiebjobnadehkmjgkbkapkcbkmjefkg
- https://www.producthunt.com/products/lingostar-ai/reviews
- https://seekingalpha.com/pr/19856480-duolingo-introduces-ai-powered-innovations-at-duocon-2024
- https://www.marketscreener.com/news/duolingo-unveils-major-product-updates-that-turn-learning-into-real-world-power-at-duocon-2025-ce7d58dbdd88f226
- https://www.customerexperiencedive.com/news/duolingo-ceo-monetize-without-degrading-free-user-experience/873877/
- https://www.businessinsider.jp/article/2611-earnings-duolingo-inc-q3-2026-earnings-call-summary/
- https://www.speak.com/blog/winter-2025 and https://apps.apple.com/us/app/-/id1286609883
- https://blog.google/outreach-initiatives/education/little-language-lessons/
- https://techcrunch.com/2025/08/06/google-takes-on-chatgpts-study-mode-with-new-guided-learning-tool-in-gemini/
- https://languatalk.com/blog/praktika-review/ , https://mspoweruser.com/talkio-ai-review , https://apps.apple.com/us/app/-/id6468219825
