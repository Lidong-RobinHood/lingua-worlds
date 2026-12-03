# W9 – Japanese curriculum map (N2 → N1 / C1, all four skills)

Scope: planning only, no app code. Learner: native Chinese, German, English; Japanese at JLPT N2; goal is to brush up, close gaps and reach N1 (about C1) in reading, listening, speaking and writing. This file builds on W6 (transfer and gaps), W3 (materials and licences) and W1 (learning science) and does not repeat their arguments; it cites them as "W6 A4" etc.

## 0. Method, verification status and caveats

- Verified in this run (pages opened). The official JLPT site (jlpt.jp) was down for maintenance during this session, so official-source verification FAILED for sections, timings and scoring. I used these secondary sources instead:
  - Wikibooks "JLPT Guide/About JLPT" (community edited, may be outdated): N1 language knowledge + reading 110 min; listening 60 min; total 170 min; N2 105 + 50 = 155 min; scale 0-180; pass mark N1 100 and N2 90; minimum 19 of 60 in each of three sections. https://en.wikibooks.org/wiki/JLPT_Guide/About_JLPT
  - Wikipedia "Japanese-Language Proficiency Test": N1 110 + listening 55 = 165 min; 100/180 overall, 19/60 per section, scaled scoring via item-response theory (raw scores are not used for pass/fail); a CEFR table where N1 band 142-180 is C1 (table layout garbled in my fetch; the page says CEFR indications will appear on score reports from December 2025). https://en.wikipedia.org/wiki/Japanese-Language_Proficiency_Test
  - migii.net timing page: N1 110 + 55 = 165 min, N2 105 + 50 = 155 min. https://migii.net/en/blog/jlpt-time-information
  - CONFLICT: N1 listening is 60 min in older and community sources and 55 min in the other two. Treat 55 min as the likely current figure and 60 as the legacy figure; the app should let the user set the mock-test length and should re-check jlpt.jp or https://info.jees-jlpt.jp/ (reachable; it lists the 2nd JLPT 2026 on 6 December 2026) when the site is back.
  - Official level summaries (as quoted by Wikipedia, under 15 words each): N1 = understanding Japanese used in a variety of circumstances; N2 = everyday situations plus a variety of circumstances to a certain degree.
- NOT verified (official pages unavailable; from my own knowledge of the post-2010 format): the names and order of N1 task types (section 5.5, 8 and the reading list in 1.4), and every number marked "(estimate)". The app should treat them as design assumptions.
- No official vocabulary, kanji or grammar lists exist since 2010 (W3 section 1.1). All grammar, kanji and word "levels" below are community-style approximations. I used community lists (Bunpro, JLPT Sensei, Nihongo no Mori, Makino and Tsutsui dictionary structure) only as a checklist of pattern names. All meanings, confusion notes and any example ideas are my own wording; the example sentences are to be LLM-generated at build time (W3 section 4), never copied.
- Chinese-native effects: rely on W6 A1-A6. Nothing here repeats the false-friend list of W6 A2; new false-friend cards in section 4 extend it.
- Numeric targets below (characters per minute, mora per second, session counts) are planning estimates, not published norms.

---

## 1. Level model: N2 → N1 ladder, per skill

### 1.1 Four stages

| Stage | Label | Approx. proficiency | Entry evidence |
|---|---|---|---|
| S0 | N2 solid | N2 pass with margin; weaker on N1 content | Diagnostic: N2-level items ≥ 80 %, N1 items 30-50 % |
| S1 | N2+ | Bridging; understands N1 material with help | N1 items 50-65 %; can read news with a dictionary every sentence |
| S2 | N1 entry | Comfortably around the N1 pass line (100/180, no section under 19) | N1 mock sections 60-70 % |
| S3 | N1 secure / C1 | Consistent N1 passing; C1 descriptors met in all four skills | N1 mock ≥ 75 %, OPI-style Advanced High, performance tasks below |

The JLPT checks only language knowledge, reading and listening (multiple choice). Speaking and writing therefore need separate, performance-based checkpoints (W1 section 11, W6 A5). The stage names below are the app's own; the CEFR mapping is approximate (N2 ≈ B2, N1 ≈ C1 per Wikipedia and W1).

### 1.2 Reading ladder

| Stage | Text and speed target (estimate) | Comprehension checkpoint | Vocabulary coverage needed | Typical focus |
|---|---|---|---|---|
| S0 | 800-1,000 字 news or essay at ≥ 250 characters/min | 4 questions (main idea, reason, inference, attitude) ≥ 70 % | 95 % known | N1 connectives, nominal style, kango abstraction |
| S1 | 1,200-1,500 字 editorial at ≥ 300 chars/min | ≥ 70 % on "author's claim / paraphrase" questions | 95-96 % | Long sentence parsing, embedded clauses, contrastive structure |
| S2 | 2,000+ 字 argumentative text at ≥ 350 chars/min; 2-text integration | ≥ 75 %; can state the argument structure in 3 sentences | 96-97 % | Integration across two texts, implicit stance, information retrieval from flyers/tables in ≤ 2 min |
| S3 | Editorials, essays, light literature (Aozora modern-spelling), business documents at 400-450 chars/min first pass; skim at 700+ chars/min for information retrieval | ≥ 80 % inference; summary of 1,500 字 in 150-200 字 with correct claim hierarchy | 97-98 % | Style sensitivity (hedging, irony), reading without translating, historical kana basics |

Reference: native adult silent reading speed is often quoted at roughly 400-600 characters/min (estimate; no cited benchmark). Measure speed only on texts where comprehension ≥ 70 % and vocabulary coverage is within the band (W1 section 3, coverage thresholds).
Reading can-do (C1 equivalents, paraphrased): can understand long, complex non-fiction and literary texts, appreciate stylistic differences, and grasp implicit attitudes without a dictionary; can scan quickly for details in long documents.

### 1.3 Listening ladder

| Stage | Material and speed | Checkpoint | Notes |
|---|---|---|---|
| S0 | N2 mock listening at natural speed; news with the transcript visible | N2 mock ≥ 70 %; dictation of 60-second news clip ≥ 85 % words | Learner relies on kanji recognition; train the sound form |
| S1 | N1-style monologues, interviews (single speaker, standard Tokyo speech), 1.0× with one replay | N1-style task items ≥ 60 % on first hearing | Introduce fillers, hedges, contractions |
| S2 | N1 mock at 1.0×, no pausing; unscripted two-speaker conversation (casual, reduced) | ≥ 65 % first hearing; casual-speech dictation ≥ 75 % | Add Kansai exposure and variety-show speech |
| S3 | 1.0× and 1.15× rapid news, panel discussions, lectures 10-20 min, drama with dialect | N1 mock ≥ 75 % in the first hearing; can summarise a 5-minute talk and state the speaker's implicit position; shadowing at 1.1× with ≥ 90 % mora accuracy | Cover inference tasks: irony, refusals, hedged decisions |

Speech-rate planning figures (estimate, not verified): careful broadcast speech often falls in the region of 5-6.5 mora/s; casual conversation 7-8+ mora/s with heavy reduction. The app should compute mora/s from the TTS or transcript for each clip and tag it, rather than trust these numbers.
Listening can-do (C1 equivalent): can follow extended speech even when not clearly structured and when relationships are implicit; can understand a wide range of idiomatic and colloquial expressions.

### 1.4 Speaking ladder (OPI-style bands, self- and AI-assessed)

Reference frame: ACTFL OPI levels (Intermediate / Advanced / Superior). The mapping to CEFR is approximate (Advanced Mid ≈ B2, Advanced High ≈ B2+/C1, Superior ≈ C1/C2); I did not verify the ACTFL-CEFR crosswalk here. A common N2 profile with native-level other languages is a strong receptive skill and a weaker spoken one (W6 A3, A6 item 18).

| Stage | OPI-style band | Fluency indicators (estimate) | Checkpoint task |
|---|---|---|---|
| S0 | Intermediate High → Advanced Low | 2-minute monologue with ≤ 8 filled/long pauses; mostly です/ます; limited connectives | Describe a past event and give an opinion with two reasons |
| S1 | Advanced Mid | Mean length of run ≥ 8 words; sustained paragraph-length speech; some register slips | Explain a news item; handle one complication |
| S2 | Advanced High | Pause ratio ≤ 20 %; manages 4-minute talk with hypotheticals, abstract topics; keigo mostly correct | 3-minute presentation + 3 follow-up questions; persuasion/refusal role-play |
| S3 | Superior | Supports opinion on abstract topics with hypotheses; register shifts (plain/polite/keigo) on cue; pitch-accent comprehensible-native with ≤ 1 notable accent error per 100 words | 5-minute discussion; meeting simulation; spontaneous register switch |

Speaking can-do (C1 equivalent): expresses ideas fluently and spontaneously with little searching; uses language flexibly for social and professional purposes; shapes clear, well-structured speech with controlled connectors.

### 1.5 Writing ladder

| Stage | Register and length target | Quality checkpoint |
|---|---|---|
| S0 | です/ます paragraph 200-300 字 in 15 min; short business email (5 lines) | ≤ 4 tagged errors per 200 字; correct basic keigo in fixed formulas |
| S1 | 400字 opinion essay (だ/である) in 35 min; 150-200 字 summary of a 1,000 字 article | ≤ 3 errors per 200 字; one connective per paragraph shift; no translation-ese chains |
| S2 | 600字 essay; formal email with request/apology/refusal; incident report | ≤ 2 errors/200 字; consistent register (0 slips); uses ≥ 5 distinct connectives |
| S3 | 800字 essay with counterargument in 45 min; business email thread; report with headings; register switch on cue (casual LINE ↔ business) | ≤ 1 error per 200 字; natural collocations; hedging and nominal style used appropriately; native reviewer or LLM judge ≥ "natural" |

Writing can-do (C1 equivalent): clear, well-structured texts on complex subjects, expanding with reasons and examples, and choosing style suited to the reader.

### 1.6 Checkpoint governance
- Each stage change requires three conditions: (1) a skill-specific performance task passed (not a streak); (2) the relevant heat map cells ≥ 80 % retrievability; (3) a mini-diagnostic (10 minutes) within the last 4-6 weeks (W6 D3).
- Stages are per skill: reading S2 with speaking S0 is expected.
- Heat map axes: skill (R/L/S/W) × cluster (grammar clusters in section 2, vocab domains in 3, kanji in 4).
- The N1 mock-test mode follows the official shape: one 110-minute block (vocabulary/grammar/reading) and one 55/60-minute listening block, with the 100-point and 19-point rules; the app should show "pass probability" only as an estimate.

---

## 2. Grammar syllabus (N2 + N1)

Columns: id | pattern | meaning (my wording) | reg = register (W written, S spoken, F formal/business, L literary/stiff, N neutral) | commonly confused with | pri = priority for this learner (A = high-yield for N1 and for production, B = must recognise, may produce, C = low frequency, recognition only) | lv = approximate level (community lists: N2 or N1).
Priority logic: A = frequent in N1 reading/listening and in news/business writing, or a documented gap for Chinese natives (W6 A4); C = literary or rare. Target counts: see the end of this section.
Conjugation notation: V = verb, N = noun, A = adjective, Vない = negative stem, Vる = dictionary form.
Card guidance: grammar cards are never "recognise the meaning" only. For each item the app generates (a) cloze production, (b) minimal-pair choice against the "confused with" item, and (c) register rewrite (see section 8).

### C01 Cause and reason

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G001 | Vた/Nの + ばかりに | unfortunate result caused by one thing | N | せいで, ばかり(only) | B | N2 |
| G002 | Vる/N + あまり(に) | so much of X that a bad result follows | W | ばかりに, すぎて | B | N2 |
| G003 | ~ことから | grounds for a conclusion or origin of a name | W | ので, ところから | B | N2 |
| G004 | ~だけに | precisely because X, as expected | N | だけあって, ゆえに | A | N2 |
| G005 | ~だけあって | worthy of X, result fits expectation | N | だけに, だけのことはある | B | N2 |
| G006 | ~とあって | given the special situation of X | W | とあれば, ので | B | N1 |
| G007 | ~ものだから/もので | explaining a cause apologetically | S | ので, から | A | N2 |
| G008 | ~ことだし | giving light grounds for a suggestion | S | から, し | B | N2 |
| G009 | ~ゆえ(に) / ~がゆえに | because of (formal, noun-leaning) | L/W | ので, ために | B | N1 |
| G010 | ~からこそ | precisely for the reason that | N | だけに, ばこそ | A | N2 |
| G011 | ~ばこそ | exactly because (emphasised, positive) | L | からこそ | C | N1 |
| G012 | ~につき | because of / regarding (notice style) | F/W | によって, ので | B | N1 |
| G013 | ~(の)をもって | by means of / at the point of (formal) | F | によって, で | B | N1 |

### C02 Commitment and premise

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G014 | ~からには | since it is so, one must follow through | N | 以上は, からこそ | B | N2 |
| G015 | ~以上(は) | given that, as long as that is the situation | W | からには, 上は | A | N2 |
| G016 | ~上は | now that, so the only course is | F | 以上は | B | N1 |
| G017 | ~手前 | out of consideration for how it looks | N | 以上, からには | C | N1 |
| G018 | ~とあれば | if it is for X (willing to) | W | ならば, とあって | C | N1 |

### C03 Concession and contrast

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G019 | ~にもかかわらず | despite | W/F | のに, ながら | A | N2 |
| G020 | ~ものの | although (admits fact, but...) | W | けれども, とはいえ | A | N2 |
| G021 | ~とはいえ | even so, granted that | W | といっても, ものの | A | N1 |
| G022 | ~といえども | even if (stiff concession) | L | としても, といっても | B | N1 |
| G023 | ~といっても | although it is said X, actually | N | とはいえ, からといって | B | N2 |
| G024 | ~からといって~ない | just because X does not mean | N | といっても, ので | A | N2 |
| G025 | ~ながら(も) | while/although (same subject) | W | つつ, のに | B | N2 |
| G026 | ~つつ(も) | while/although (written) | W | ながら | B | N1 |
| G027 | ~くせに | though (with blame) | S | のに, にもかかわらず | A | N2 |
| G028 | ~にしては | considering that; unexpectedly | N | わりには, として | B | N2 |
| G029 | ~わりに(は) | out of proportion to | N | にしては, のに | B | N2 |
| G030 | ~ものを | regretful, contrary-to-expectation (ending) | L/S | のに, ものの | C | N1 |
| G031 | ~たところで~ない | even if X, it will be in vain | N | ても, としても | A | N1 |
| G032 | ~かと思いきや / ~と思いきや | expected X, but surprisingly Y | W | と思ったら, かと思うと | B | N1 |
| G033 | ~にせよ / ~にしろ / ~にしても | even if / whichever way | N | としても, ても | A | N1 |
| G034 | ~といったところで | even if you say so | N | たところで | C | N1 |
| G035 | ~とはいうものの | all the same (sentence-initial) | W | とはいえ | B | N1 |
| G036 | ~ながらも / ~ところを | in spite of the situation (formal concessive) | F | にもかかわらず | B | N1 |

### C04 Conditional and hypothetical

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G037 | ~ようものなら | if X ever happened (bad outcome) | N | ものなら, たら | B | N1 |
| G038 | ~ものなら | if it were possible / if you dare | N | ようものなら | B | N1 |
| G039 | ~としたら / ~とすれば / ~とすると | supposing, if it is the case | N | たら, なら | B | N2 |
| G040 | Vたら最後 / Vたが最後 | once X happens, there is no way back | W | たら, が早いか | B | N1 |
| G041 | ~(よ)うが / ~(よ)うと | no matter whether | W | ても, にせよ | A | N1 |
| G042 | ~(よ)うと~まいと / ~(よ)うが~まいが | whether or not | W | にかかわらず | B | N1 |
| G043 | ~ともなると / ~ともなれば | when it comes to being X (high stage) | N | となると, ならば | A | N1 |
| G044 | ~ない限り | unless; as long as not | N | ないかぎりでは, なければ | B | N2 |
| G045 | ~さえ~ば | if only X is satisfied | N | だけ~ば | B | N2 |
| G046 | ~なくして(は) | without, (nothing can happen) | W/F | ないで, なければ | B | N1 |
| G047 | ~ないことには | unless X is done, Y cannot | N | なければ, ない限り | B | N1 |
| G048 | ~いかんでは / ~いかんによっては | depending on how | F/W | によって, 次第で | B | N1 |
| G049 | ~次第で(は) | depending on | N | によって, いかんで | B | N2 |
| G050 | ~てからでないと / ~てからでなければ | not until after X | N | たあとで, ないと | B | N2 |
| G051 | ~ようでは | if one is like that (negative judgement) | N | なら, たら | B | N2 |
| G052 | ~をもってすれば | with X as the means (even hard things are possible) | L | によって | C | N1 |
| G053 | ~ないまでも | even if not as far as X at least | N | までもない | B | N1 |

### C05 Limitation and scope

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G054 | ~に限って | of all times/people, just X (unlucky/trust) | N | だけ, に限り | A | N2 |
| G055 | ~に限り | limited to X (notice style) | F | に限って, のみ | B | N2 |
| G056 | ~に限らず | not limited to | N | のみならず, だけでなく | B | N2 |
| G057 | ~かぎり(は) | as far as; so long as | N | ない限り, 限りでは | B | N2 |
| G058 | ~かぎりでは | to the extent of (knowledge/evidence) | N | かぎり | B | N2 |
| G059 | ~にとどまらず | not stopping at | W | に限らず | B | N1 |
| G060 | ~に至るまで | all the way to | W | まで, にわたって | B | N2 |
| G061 | ~にわたって | spanning (time/range) | W | を通じて, にかけて | B | N2 |
| G062 | ~を通じて / ~を通して | throughout; through the medium of | N | にわたって, によって | B | N2 |
| G063 | ~にかけては | when it comes to skill in | N | に関しては, なら | B | N1 |
| G064 | ~だけは | at least that much | N | ぐらい, だけ | B | N2 |
| G065 | ~なりに | in a way suited to the person's level | N | らしく, として | B | N2 |
| G066 | ~ほどの/~ほどでもない | extent; not even to the degree of | N | くらい | B | N2 |

### C06 Addition and "not only"

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G067 | ~のみならず | not only (formal) | W | ばかりか, だけでなく | A | N1 |
| G068 | ~ばかりか | not only, and even | N | ばかりでなく | B | N2 |
| G069 | ~ばかりでなく | not only | N | のみならず | B | N2 |
| G070 | ~はおろか | let alone (extreme case omitted) | W | はもちろん, どころか | A | N1 |
| G071 | ~もさることながら | X is of course so, but Y even more | W | もちろん, はもとより | A | N1 |
| G072 | ~はもとより | needless to say X, also Y | W | はもちろん | A | N1 |
| G073 | ~上に | in addition to | N | うえで, ばかりか | B | N2 |
| G074 | ~に加えて / ~に加え | in addition to | W/F | ほか, うえに | B | N2 |
| G075 | ~のみか | not only (literary) | L | のみならず | C | N1 |

### C07 Emphasis, extremes, minima

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G076 | ~さえ | even (extreme example); only need | N | すら, まで | B | N2 |
| G077 | ~すら | even (stiffer than さえ) | W | さえ, だに | B | N1 |
| G078 | ~だに | even; (can't) even imagine | L | すら | C | N1 |
| G079 | ~こそ | precisely X (emphasis) | N | からこそ | B | N2 |
| G080 | ~ならでは | possible only for X, unique | W | らしい, にしかできない | A | N1 |
| G081 | ~てはじめて | only when, not until | N | たあとで, てから | A | N2 |
| G082 | ~ことといったら / ~といったらない | extremely, beyond words | S/N | ことは, ほど | B | N1 |
| G083 | ~極まりない / ~極まる | extremely (negative nuance) | W | の至り, といったらない | A | N1 |
| G084 | ~の至り | utmost (self-feeling, formal) | F | きわまりない | B | N1 |
| G085 | ~たりとも~ない | not even one (minimum) | L/W | も, すら | B | N1 |
| G086 | Nとして~ない | no X whatsoever | W | ない, も | B | N1 |
| G087 | ~をおいて他に~ない | no other than | W | しか~ない | B | N1 |
| G088 | ~に限る | nothing beats; best to do | S/N | がいい, 限り | B | N2 |
| G089 | ~まで(が/も) | even go as far as | N | さえ | B | N2 |

### C08 Emotion and spontaneous feeling

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G090 | ~てやまない | keep feeling strongly (hope, love) | W | てならない | B | N1 |
| G091 | ~てならない | can't help feeling | N | てたまらない, てしかたがない | B | N2 |
| G092 | ~てたまらない | unbearably | S | てならない | B | N2 |
| G093 | ~てしかたがない / ~てしょうがない | extremely | S | てならない | B | N2 |
| G094 | ~ずにはいられない / ~ないではいられない | cannot help doing | N | ざるを得ない | A | N2 |
| G095 | ~ずにはおかない / ~ないではおかない | will surely cause / compel | W | ずにはいられない | B | N1 |
| G096 | ~を禁じえない | cannot suppress (emotion) | L/W | ずにはいられない | B | N1 |
| G097 | ~かぎりだ | extremely (feeling) | N | きわまりない | B | N1 |
| G098 | ~ことか | how very (exclamative) | N | ことだ | B | N1 |
| G099 | ~にたえない / ~にたえる | cannot bear / worth doing | W | てたまらない | C | N1 |

### C09 Obligation, inevitability, necessity

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G100 | ~ざるを得ない | have no choice but | W/N | ないわけにはいかない, しかない | A | N1 |
| G101 | ~ないわけにはいかない | cannot avoid doing | N | ざるを得ない, わけにはいかない | A | N2 |
| G102 | ~わけにはいかない | cannot (for social/moral reasons) | N | ことができない | A | N2 |
| G103 | ~ずにはすまない / ~ないではすまない | will not end without doing | W | ずにはおかない | B | N1 |
| G104 | ~を余儀なくされる | forced into | W/F | させられる | A | N1 |
| G105 | ~よりほかない / ~ほかない | only way is | N | しかない, ざるを得ない | B | N2 |
| G106 | ~べきだ / ~べきではない | ought | N | なければならない | B | N2 |
| G107 | ~べく | in order to (formal) | W | ために, ように | B | N1 |
| G108 | ~べからず / ~べからざる | must not (signs) | L | てはいけない | C | N1 |
| G109 | ~ねばならない | must (stiff) | W | なければならない | B | N2 |
| G110 | ~までもない | no need to go as far as | N | ことはない | B | N2 |
| G111 | ~ことはない | no need to | N | までもない, には及ばない | B | N2 |
| G112 | ~には及ばない | no need (formal) | F | ことはない | B | N1 |
| G113 | ~んがため(に) | in order to (strong will; literary) | L | ために | C | N1 |

### C10 Impossibility, negation, denial

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G114 | ~わけがない / ~はずがない | there is no way | N | わけではない | A | N2 |
| G115 | ~わけではない | it doesn't mean (partial negation) | N | わけがない, とは限らない | A | N2 |
| G116 | ~ようがない | no way to (no means) | N | わけがない, ことができない | A | N2 |
| G117 | ~かねる | unable (for subjective reasons; polite refusal) | F | ようがない | A | N1 |
| G118 | ~かねない | could well (bad outcome) | N | かねる | A | N1 |
| G119 | ~得ない / ~えない | cannot possibly | W | かねる | A | N1 |
| G120 | ~っこない | no chance (colloquial) | S | わけがない | B | N2 |
| G121 | ~どころではない | not the time/situation for | N | どころか | A | N2 |
| G122 | ~どころか | far from; on the contrary | N | ばかりか, どころではない | A | N2 |
| G123 | ~ものか / ~もんか | emphatic denial | S | わけがない | B | N2 |
| G124 | ~とは限らない | not necessarily | N | わけではない | A | N2 |
| G125 | ~ないことはない / ~なくはない | not that it isn't (weak affirmation) | N | わけではない | A | N2 |
| G126 | ~ようにも~ない | want to but cannot | N | ようがない | B | N1 |
| G127 | ~べくもない | no chance of | L | ようがない | C | N1 |
| G128 | ~にあたらない | is not worth (making a fuss of) | W | ことはない | C | N1 |
| G129 | ~までもなく | without needing to | N | までもない | B | N2 |
| G130 | ~まじき | unbefitting | L | べからざる | C | N1 |

### C11 Judgement, inference, appearance

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G131 | ~に違いない / ~に相違ない | surely | W | はずだ, だろう | A | N2 |
| G132 | ~にほかならない | nothing other than | W | に違いない | A | N1 |
| G133 | ~に決まっている | it's obvious/certain | S | に違いない | B | N2 |
| G134 | ~らしい | apparently (hearsay); typical of | N | ようだ, そうだ | A | N2 |
| G135 | ~かのようだ | as if | N | ようだ, みたいだ | B | N2 |
| G136 | ~というものだ | that's what X is (judgement) | N | ことだ, ものだ | B | N1 |
| G137 | ~というものではない | it's not simply so | N | わけではない | A | N1 |
| G138 | ~ものと見られる/思われる | is thought to be (report style) | W | と思う | B | N1 |
| G139 | ~と考えられる / ~とみられる | is considered | W | と思う | B | N2 |
| G140 | ~まい | probably won't / won't (will) | W/L | ないだろう, ないつもり | B | N1 |
| G141 | ~はずだ / ~はずがない | should be (reasoned) | N | わけだ, に違いない | B | N2 |
| G142 | ~わけだ | no wonder; that is why | N | はずだ, のだ | A | N2 |
| G143 | ~といっていい / ~と言っても過言ではない | one may say; not an exaggeration | W | とは限らない | A | N1 |

### C12 Tendency, state, degree

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G144 | ~がち | tends to (bad tendency) | N | っぽい, ぎみ | B | N2 |
| G145 | ~気味 | slight tendency, feeling | N | がち | B | N2 |
| G146 | ~げ | looking as if (feeling) | W | らしい | B | N1 |
| G147 | ~っぽい | -ish, prone to | S | らしい, がち | B | N2 |
| G148 | ~まみれ | smeared with | N | だらけ | B | N1 |
| G149 | ~だらけ | full of (usually bad) | N | まみれ, ばかり | B | N2 |
| G150 | ~ずくめ | all X, entirely | N | だらけ | B | N1 |
| G151 | ~めく | takes on the air of | L | らしい | C | N1 |
| G152 | ~ぶり | way of doing; after a gap | N | っぷり | B | N2 |
| G153 | ~きり / ~っきり | since then, only (no further) | N | たまま | B | N2 |
| G154 | ~っぱなし | left in a state | S/N | まま | B | N2 |
| G155 | ~がたい | hard to (emotional/abstract) | W | にくい, づらい | A | N1 |
| G156 | ~づらい / ~にくい | hard to do (psych. / physical) | N | がたい | B | N2 |
| G157 | ~かけ / ~かける | half-done | N | っぱなし | B | N2 |

### C13 Immediate sequence and time relations

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G158 | ~が早いか / ~や否や | as soon as | W | とたん, なり | B | N1 |
| G159 | ~なり | no sooner than | L | や否や | C | N1 |
| G160 | ~そばから | as soon as done, undone again | N | たとたん | B | N1 |
| G161 | ~とたん(に) | the moment (surprise) | N | が早いか | A | N2 |
| G162 | ~て以来 | ever since | W | てから | B | N2 |
| G163 | ~てからというもの | ever since (change) | W | て以来 | B | N1 |
| G164 | ~を境に | taking X as the boundary | W | てから | A | N1 |
| G165 | ~(か)と思うと / ~かと思えば | no sooner than; and then | N | とたん | B | N2 |
| G166 | ~か~ないかのうちに | just as X is barely over | N | とたん | B | N1 |
| G167 | ~次第 | as soon as (will do) | F | とたん, てから | B | N2 |
| G168 | ~ながらにして | while remaining as is | W | ながら | C | N1 |
| G169 | ~うちに | while / before it changes | N | あいだに | B | N2 |
| G170 | ~最中に | right in the middle of | N | うちに | B | N2 |
| G171 | ~つつある | is in the process of | W | ている | B | N2 |

### C14 Occasion, trigger, stage

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G172 | ~にあたって / ~にあたり | on the occasion of (starting) | F | に際して | B | N2 |
| G173 | ~に際して / ~に際し | on the occasion of | F | にあたって | B | N2 |
| G174 | ~をきっかけに(して) | triggered by | N | をはじめ, を契機に | A | N2 |
| G175 | ~を契機に | taking X as the turning point | W/F | きっかけに | A | N1 |
| G176 | ~に先立って | prior to | F/W | まえに | B | N2 |
| G177 | ~に伴って / ~に伴い | accompanying a change | W | につれて, とともに | B | N2 |
| G178 | ~につれて / ~にしたがって | gradually as | N | とともに | B | N2 |
| G179 | ~とともに | together with; as | N | に伴い, につれて | B | N2 |
| G180 | ~折に / ~折には | on the occasion | F | ときに | B | N1 |
| G181 | ~に至って / ~に至っては | only when it reached such a stage | W | に至るまで | B | N1 |
| G182 | ~ともなく / ~ともなしに | without particular intent | W | ながら | C | N1 |
| G183 | ~かたがた | doing X as well (visit etc.) | F | がてら | C | N1 |
| G184 | ~がてら | while doing (outing) | N | ついでに, かたがた | B | N1 |

### C15 Topic, relation, viewpoint

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G185 | ~に関して / ~に関する | regarding | W/F | について, に対して | B | N2 |
| G186 | ~をめぐって | surrounding (dispute) | W | について | A | N2 |
| G187 | ~に対して | toward; in contrast | N | について, にとって | A | N2 |
| G188 | ~に関わる | concerns, affects | N | に関して | B | N2 |
| G189 | ~にとって | for (viewpoint) | N | に対して, には | B | N2 |
| G190 | ~としては | in the capacity of; as for | N | にとって, として | B | N2 |
| G191 | ~からすると / ~からすれば / ~から見て | judging from | N | からいうと, によると | B | N2 |
| G192 | ~にしてみれば / ~にしたら | from X's own standpoint | N | にとって | A | N1 |
| G193 | ~ときたら | as for X (complaint topic) | S | は, といえば | B | N1 |
| G194 | ~というと / ~といえば | speaking of | N | ときたら | B | N2 |
| G195 | ~においては / ~において | at, in (formal place/time) | F/W | で | B | N2 |
| G196 | ~に至っては | as for X (extreme case) | W | ときたら | B | N1 |
| G197 | ~ひいては | and by extension | W | さらに | B | N1 |

### C16 Basis, correspondence, disregard

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G198 | ~に基づいて / ~に基づく | based on | W/F | をもとに | A | N2 |
| G199 | ~をもとに(して) | using as material | N | に基づいて | B | N2 |
| G200 | ~を踏まえて | taking into account | W/F | に基づいて | A | N1 |
| G201 | ~に即して | in line with facts/rules | W | に沿って | B | N1 |
| G202 | ~に沿って | along (plan/policy) | N | に即して | B | N2 |
| G203 | ~に応じて | in accordance with changes | N | によって | A | N2 |
| G204 | ~に反して / ~に反し | contrary to | W | に対して | B | N2 |
| G205 | ~に応えて | answering (expectation) | W | に応じて | B | N2 |
| G206 | ~をよそに | ignoring (concern) | W | にもかかわらず | A | N1 |
| G207 | ~をものともせず | defying | W | にもかかわらず | B | N1 |
| G208 | ~を問わず | regardless of | N/W | にかかわらず | A | N2 |
| G209 | ~にかかわらず / ~にかかわりなく | regardless | N | を問わず | A | N2 |
| G210 | ~はともかく / ~はさておき | leaving aside | N | はもとより | B | N2 |
| G211 | ~を前提に | on the premise that | W | をもとに | B | N1 |
| G212 | ~抜きで / ~を抜きにして | without, setting aside | N | なしで | B | N2 |
| G213 | ~いかんにかかわらず / ~いかんによらず | whatever X turns out | F | にかかわらず | B | N1 |

### C17 Comparison, contrast, proportion

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G214 | ~にひきかえ | in contrast to | W | に対して | B | N1 |
| G215 | ~反面 / ~一方(で) | on the other hand | W | が, ところが | A | N2 |
| G216 | ~かわりに | instead; in return | N | 一方で | B | N2 |
| G217 | ~にもまして | even more than | W | よりも | B | N1 |
| G218 | ~ほど~はない | nothing is as ... as | N | ほど~ない | A | N2 |
| G219 | ~に越したことはない | best is to | N | に限る | A | N1 |
| G220 | ~にひとしい / ~も同然 | is equal to | W/N | にほかならない | B | N1 |
| G221 | ~というより | rather than | N | よりむしろ | A | N2 |
| G222 | ~くらいなら / ~ぐらいなら | rather than doing such a thing | S | よりは | B | N2 |
| G223 | ~ば~ほど | the more ... the more | N | につれて | B | N2 |

### C18 Listing, quotation, naming, analogy

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G224 | ~やら~やら | and so on (mixed feelings/ items) | S/N | とか, たり | B | N1 |
| G225 | ~なり~なり | either (choose one) | N | か | B | N1 |
| G226 | ~だの~だの | and so on (complaint listing) | S | やら | B | N1 |
| G227 | ~といった | such as | N | のような | B | N2 |
| G228 | ~をはじめ | starting with | N | はもとより | B | N2 |
| G229 | ~と称する / ~と呼ばれる | called/so-called | W | という | B | N1 |
| G230 | ~とされる | is regarded as | W | と言われる | B | N2 |
| G231 | ~と言われている | it is said | N | とされる | B | N2 |
| G232 | ~とばかりに / ~んばかりに | as if to say; nearly | W | かのように | B | N1 |
| G233 | ~かのごとく | as if (stiff) | L | かのように | C | N1 |
| G234 | ~と相まって | combined with | W | とともに | B | N1 |
| G235 | ~ともども | together | W | とともに | C | N1 |

### C19 Literary and formal-written forms

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G236 | ~である / ~であろう | copula/ probability (essay style) | W | だ, でしょう | B | N2 |
| G237 | ~ず / ~ぬ / ~ざる | negative (old form) | L | ない | B | N1 |
| G238 | ~ず(に)済む | manage without | N | なくて済む | B | N2 |
| G239 | ~ずじまい | ended without ever | N | ないまま | B | N1 |
| G240 | ~たる | being (a status), as | L | である | C | N1 |
| G241 | ~ごとし / ~ごとく / ~ごとき | like (archaic) | L | ように, みたいな | B | N1 |
| G242 | ~でなくてなんだろう | can only be | L | にほかならない | C | N1 |
| G243 | ~ならいざしらず | it would be one thing if | W | はともかく | B | N1 |
| G244 | ~をもってしても | even with | L | をもってすれば | C | N1 |
| G245 | ~にして | at the stage of (one's own) | L | で | B | N1 |
| G246 | ~にあって | in the position of | W | において | B | N1 |
| G247 | ~なしに(は) | without | W | なくて, ないで | A | N1 |
| G248 | ~ことなく | without (ever) doing | W | ないで | A | N1 |
| G249 | ~ところを | in spite of (humble apology) | F | にもかかわらず | A | N1 |

### C20 Nominal and modality sentence endings

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G250 | ~ものだ (general/ nostalgia) | general truth; nostalgic; should | N | ことだ | A | N2 |
| G251 | ~ことだ | advice: you should | N | べきだ, ものだ | A | N2 |
| G252 | ~ものがある | there's something (impression) | N | ことがある | A | N1 |
| G253 | ~というものではない | not necessarily so | N | わけではない | A | N1 |
| G254 | ~に過ぎない | is no more than | W | だけだ, にほかならない | A | N2 |
| G255 | ~ことになっている / ~ことにしている | rule; personal policy | N | ことになる/ことにする | B | N2 |
| G256 | ~ものではない | should not (or can't be) | N | ことではない | B | N1 |
| G257 | ~ものとする | shall be treated as | F | ことにする | B | N1 |
| G258 | ~(の)ではないだろうか | I wonder if it is not (hedge) | W | でしょう | B | N2 |
| G259 | ~と言える / ~といえよう | one can say | W | と思う | B | N2 |
| G260 | ~ことは~が | it's true that but (concession) | N | けれど | B | N2 |
| G261 | ~にほかならない (essay) | none other than | W | に過ぎない | B | N1 |

### C21 Voice, giving/receiving, aspect and spontaneity

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G262 | ~(さ)せられる | made to do | N | される | A | N2 |
| G263 | ~(さ)せていただく | let me (humble) | F | させてもらう | A | N2 |
| G264 | ~られる (adversity passive) | suffering passive | N | 受身 | A | N2 |
| G265 | ~ておく | do in advance | N | てある | B | N2 |
| G266 | ~てある | resultant state | N | ている | B | N2 |
| G267 | ~てもらう / ~ていただく | have someone do | N/F | てくれる | A | N2 |
| G268 | ~てくる / ~ていく (change) | trend toward/ away | N | ようになる | B | N2 |
| G269 | ~ようになる / ~ことになる | change of state vs decision | N | ことにする | A | N2 |
| G270 | ~てしまう (regret/ completion) | completion with regret | N | ておく | A | N2 |
| G271 | ~てみせる | demonstrate; show resolve | N | てみる | C | N1 |

### C22 Spoken and colloquial (details in section 5)

| id | pattern | meaning | reg | confused with | pri | lv |
|---|---|---|---|---|---|---|
| G272 | ~ちゃう / ~じゃう | contraction of てしまう | S | ている→てる | A | N2 |
| G273 | ~てる / ~とく / ~てく | contraction of ている / ておく / ていく | S | ちゃう | A | N2 |
| G274 | ~んで | contraction of ので | S | のに, んだ | A | N2 |
| G275 | ~じゃん / ~じゃない? | tag: don't you know; isn't it | S | でしょ, よね | A | N2 |
| G276 | ~っけ | recalling something | S | かな | A | N2 |
| G277 | ~っす | casual polite です | S | です | A | N1 |
| G278 | ~って(quotation/topic) | contraction of と/という | S | は, という | A | N2 |
| G279 | ~ってば / ~ったら | insisting, impatience | S | って | B | N1 |
| G280 | ~もん / ~もの | because (cute/ defensive) | S | ものだから | B | N2 |
| G281 | ~みたいな / ~的な | like (vague) | S | ような | A | N2 |
| G282 | ~ていうか / ~というか | or rather (reframing) | S | っていうより | A | N2 |
| G283 | ~やん / ~へん / ~ねん / ~はる (Kansai) | Kansai tag/negation/emphasis/honorific | S | じゃん, ない, んだ | B | N1 |
| G284 | ~かな / ~かしら / ~だろ | self-address, soft question | S | かも | A | N2 |
| G285 | ~わけ / ~わけよ | explaining background (rhetorical) | S | のだ | B | N1 |

### 2.1 Grammar syllabus statistics and rules of use

- Total rows: 285 (G001-G285). Several rows are paired variants (for example にあたって / に際して, ~よりほかない / ~ほかない), so the number of distinct "families" is nearer 240. Priority counts: A 84, B 176, C 25. Level counts (community-style approximation): N2 about 150, N1 about 135.
- Priority rule used: N1-level patterns that are frequent in news, essays and business writing, plus the N2 patterns with documented trouble for Chinese/German/English natives, got A. N2 patterns a learner at N2 should already know got B (the diagnostic can promote them to A when failed). C = rare or literary; show passively in reading and never as production cards unless the learner opts in.
- Sequencing order for new patterns (Grow profile): cluster by cluster in this order, because later clusters presuppose earlier ones: C03, C05/C06, C09, C10, C07/C08, C04, C01/C02, C13/C14, C15/C16, C17, C11, C12, C18, C20, C21, C19, C22 (C22 runs in parallel from week 1 through the listening syllabus).
- Teach "confusable pairs" together once both members are learned (interleaving of contrasts, W1 principle 12), but introduce each new member alone first. The app should create a "contrast card" for each confused-with relation whose partner is already known.
- Chinese-native specific traps (W6 A3, UNVERIFIED practitioner view; use as hypotheses): ~に対して / ~について / ~に関して confusion; passive/causative-passive (G262-264); particle choice with formal patterns; over-use of formal G-forms (ならでは, 極まりない) in speech. The app should tag "register-inappropriate" errors separately from "wrong pattern".

### 2.2 Keigo module (separate from the cluster list)

Keigo is a documented gap for Chinese natives even at N2 (W6 A3, A6 item 5; UNVERIFIED practitioner view). Because JLPT hardly tests production, this module is a production-first track. Organise it as five sub-modules, each with the card types K1-K8 in section 8.

**K-A. The three systems and the social map**
- Sonkeigo (honorific, raises the other person's actions), kenjōgo (humble, lowers one's own actions, divided into kenjōgo I that has a recipient and kenjōgo II / teichōgo that does not), teineigo (polite style です/ます/ございます), bikago (お/ご prefix).
- Social map the app uses for role-play: uchi/soto (in-group vs out-group; when speaking to a client you lower your own manager), superior/subordinate, familiarity, and setting (meeting, email, phone, counter service).

**K-B. Core verb pairs (production list, about 40 verbs; learner must be able to produce both directions)**

| Neutral | Sonkeigo | Kenjōgo | Notes |
|---|---|---|---|
| する | なさる | いたす | ご~なさる / ご~いたす |
| 行く | いらっしゃる / お越しになる | 参る / 伺う | 伺う also = visit/ask; destination has a humble object |
| 来る | いらっしゃる / お見えになる / お越しになる | 参る | |
| いる | いらっしゃる | おる | おります is the common business form |
| 言う | おっしゃる | 申す / 申し上げる | 申し上げる when the listener is the superior |
| 見る | ご覧になる | 拝見する | |
| 食べる / 飲む | 召し上がる | いただく | |
| 知っている | ご存じだ | 存じている / 存じ上げる | 存じ上げる mostly for people |
| 聞く | お聞きになる | 伺う / 承る | 承る for orders/requests |
| もらう | お受け取りになる | いただく / 頂戴する | |
| あげる / くれる | くださる | 差し上げる | |
| 会う | お会いになる | お目にかかる | |
| 思う | お考えになる | 存じる | 存じます for opinions |
| わかる | おわかりになる | かしこまる / 承知する | 承知いたしました; 了解 is not for superiors (usage rule, not a law) |
| 見せる | お見せになる | お目にかける / ご覧に入れる | |
| 着る / 寝る / 死ぬ / くれる | お召しになる / お休みになる / お亡くなりになる | (no common humble) | Mark irregular |
| ある / です | (おありだ) | ございます / でございます | |
| 持つ / 読む / 書く | お持ちになる / お読みになる / お書きになる | お持ちする / 拝読する / 書かせていただく | Regular お~になる / お~する |

**K-C. Productive patterns (formation drills)**
- Sonkeigo: お/ご + V stem + になる; V-(ら)れる (lighter, can be ambiguous with passive); お/ご ~ くださる; お/ご ~ ください (request); お/ご + N (お名前, ご意見).
- Kenjōgo: お/ご + V stem + する/いたす; ~(さ)せていただく (permission-based); ~ていただく; ~てまいります.
- Teineigo upgrade: ~でございます, ~ております, ~ございません; contrast with ~ありません.
- Compound mistakes the tagger must detect: double honorifics (お召し上がりになられる, おっしゃられる; some are conventionally accepted, e.g. お見えになる / おっしゃる + られる debated: the app should mark them "avoid" with a note rather than "wrong"), honorific for own side (社長がおっしゃいました said by a junior to a client about their own president: rule of in-group lowering), humble for the other person's action, misuse of ~させていただく for things not needing permission, 参考にさせていただきます vs ご参考になります, バイト敬語 (~になります, ~のほうが, 1000円からお預かり), 「お」 attached to loanwords (おビール is accepted; おコーヒー is not widely so), missing お/ご with Chinese-origin nouns (ご連絡, ご確認) vs Yamato nouns (お名前, お電話) with exceptions (お電話 is kango with お; ご飯 is Yamato with ご).
- Source for rules: the Japanese Agency for Cultural Affairs' keigo guideline (敬語の指針, 2007) is the standard reference; I could not open it here, so UNVERIFIED. Link for the build stage: https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf (not fetched).

**K-D. Business email formulas (templates the LLM varies; each slot is a cloze)**
| Slot | Formula pattern (paraphrased) | Notes |
|---|---|---|
| Subject | 【お願い】/【ご連絡】 + concise topic | No full sentences; add deadline in brackets |
| Opening | いつもお世話になっております / お世話になっております (first contact: 初めてご連絡いたします) | Internal: お疲れ様です |
| Self-intro | ~社の~と申します | 申します is humble; use it even with clients and strangers |
| Purpose | 先日の~の件でご連絡いたしました | 件 formula |
| Request | ~していただけますでしょうか / ~いただければ幸いです / ~お願い申し上げます | ladder: お願いします < いただけますか < いただけますでしょうか < いただければ幸いです |
| Cushion | 恐れ入りますが / お忙しいところ恐縮ですが / 差し支えなければ | Before the request |
| Thanks | ご多忙の中、ありがとうございます / 厚く御礼申し上げます | |
| Apology | 申し訳ございません / お詫び申し上げます / ご迷惑をおかけし(て) | Escalating ladder |
| Refusal | ~いたしかねます / 今回は見送らせていただきます / 難しい状況でございます | Soft, no direct 無理 |
| Confirmation | ご確認のほど、よろしくお願いいたします | Use のほど as softener |
| Deadline | ~までにご返信いただけますと幸いです | |
| Closing | 今後ともよろしくお願い申し上げます | |
| Sign-off | 署名 (company, name, phone, address) | |
Letter-style formal salutation (拝啓/敬具, seasonal greeting) is outside email by default: teach recognition only (priority C).

**K-E. Phone and counter phrases (listening + speaking, audio-only friendly)**
- Receiving: はい、~(社名)でございます / 少々お待ちください / お待たせいたしました / ~はただいま席を外しております / 戻り次第、折り返しお電話させます / 失礼ですが、どちら様でしょうか / 伝言を承りましょうか / 念のため、お電話番号をお願いできますでしょうか。
- Calling: お世話になっております、~の~と申します / ~様はいらっしゃいますでしょうか / また改めてお電話いたします / 恐れ入りますが、少々お電話が遠いようです。
- Handling client complaints and delays: 誠に申し訳ございません / 確認の上、改めてご連絡いたします / ~の件、承知いたしました。
- Card types: phone-cloze (audio gaps), phone role-play with LLM acting as client (voice), keigo-transform (convert a plain sentence into the required register), and "who is raised, who is lowered" diagram card.

**K-F. Sequence and doses**
1. Week 1-2: teineigo upgrades + K-B top 15 verbs (recognition + cloze).
2. Week 3-4: K-C patterns, soto/uchi logic, 10 email formulas.
3. Week 5-8: email production with LLM feedback; phone listening; error tags (section 7.7).
4. Maintain profile: one K-card block per week plus one email per fortnight.

---

## 3. Vocabulary plan

### 3.1 Targets and frequency bands

Reference sizes (W6 A5): N2 about 6,000 words and N1 about 8,000-10,000 (unofficial; old 1-kyu spec 8,009 words). The gap is therefore roughly 3,000-5,000 words, and for this learner kango are the cheapest part (W6 A1). The app should compute its own frequency ranks at build time from CC BY-SA corpora (Wikipedia, Wikisource, Aozora) and JMdict priority tags (W3 section 1.1) and never ship third-party frequency lists.

| Band | Rank range (own corpus, estimate) | What it holds | Stage reached when ≥ 90 % known |
|---|---|---|---|
| B6 | 5,000-6,000 | N2 leftover: everyday Yamato verbs, mid-frequency kango | S0 |
| B7 | 6,000-7,000 | News and workplace words, first N1 items | S1 |
| B8 | 7,000-8,000 | N1 core: society, economy, abstract nouns | S1-S2 |
| B9 | 8,000-9,000 | N1 and educated-reading words, katakana business terms | S2 |
| B10 | 9,000-10,000 | Written-register, literary-leaning and low-frequency kango | S3 |
| B10+ | 10,000-12,000 (optional) | Rare words met in extensive reading; handled by lookup + one-tap capture | beyond N1 |

Diagnostic (section 10) estimates "known-ness" per band from yes/no sampling with pseudo-words (W1 section 11, W6 D1), and the adaptive new-item queue starts at the lowest band under 90 % known.
Principle: vocabulary is a breadth + depth + automaticity project. Each card therefore has four possible skill states (W1: FSRS per skill): R (recognise: kanji → meaning/reading), L (hear the word in context), S (produce aloud from meaning or cloze), W (type or write the word). See 3.7 for which items get which states.

### 3.2 Domains (thematic packs; each pack mixes bands B6-B10)

| Domain | Typical content | Source and generation note |
|---|---|---|
| News and politics | 政府, 与野党, 法案, 可決, 閣議, 首相, 声明, 見通し, 影響, 懸念 | LLM-written original bulletins; real headlines linked, not copied (W3 NHK note) |
| Economy and business | 業績, 収益, 景気, 為替, 金利, 契約, 納期, 見積, 稟議, 根回し | Business scenarios; ties to keigo module K-D |
| Society and law | 少子高齢化, 格差, 雇用, 規制, 条例, 訴訟, 慣行, 同調圧力 | Essays and debates |
| Science and technology | 仮説, 検証, 因果関係, 実験, 開発, 人工知能, 普及, 技術革新 | Explanatory articles |
| Environment and health | 温暖化, 持続可能, 医療, 予防, 副作用, 診断 | Health notices |
| Culture and arts | 伝統, 風習, 作風, 巧み, 趣, 風情 | Reviews and essays |
| Everyday and emotion | 気まずい, 照れる, むなしい, 後ろめたい, 気が引ける, 腹が立つ | Casual dialogue; strong link to mimetics |
| Work and school life | 残業, 打ち合わせ, 異動, 昇進, 研修, 引き継ぎ | Workplace dialogues |
Domain packs rotate weekly; each week mixes one "input domain" with one "output domain" so the learner both reads and speaks within a theme (narrow input; W1 principle 11).

### 3.3 Daily new-item budgets (Grow vs Maintain profiles)

Assumptions: FSRS with a desired retention near 0.90 (W1 principle 2); micro sessions 2-5 minutes and one deep session of 30-60 minutes per day at most; answer time of 5-8 s per review for recognition, 15-30 s for production/typed. The review-to-new ratio at steady state is highly uncertain; I treat "about 8-10 reviews per new card within the first year at 0.90 retention" as a planning estimate (UNVERIFIED; the app's own review log should replace it after 4-6 weeks).

| Item type | Grow profile new/day | Maintain profile new/day | Notes |
|---|---|---|---|
| Vocabulary (words) | 12-15 (cap 18) | 3-5 | Grow: about 1,100-1,300 words in 12 weeks; about 4,500 in a year, which covers the 3,000-5,000 gap |
| Grammar patterns | 3 (G-cards, with 3 card forms each) | 1 | 285 items finish in about 14 weeks (Grow) and about 40 weeks (Maintain, A/B only) |
| Kanji-reading items (word-level) | 4-6 | 1-2 | Count words with irregular/ambiguous readings only |
| Mimetics | 3 | 1 | 150 items in 7 weeks (Grow) |
| Yojijukugo / idioms | 2 | 1 | 100 items in 7 weeks (Grow) |
| Collocations / set phrases | 5 | 2 | Linked to vocab, not stand-alone |
| Pitch-accent patterns | derived (no separate new count) | derived | Every vocab card carries accent; see 6.3 |
| Review ceiling per day | 150 reviews (R+L+S+W summed) | 60 | If the due queue exceeds the ceiling, FSRS backlog policy: halve new items, never skip due items older than 3 days |
| Daily time (estimate) | 35-60 minutes in total | 10-20 minutes | The audio-only block counts as time |

Skill-state allocation per vocab item (to stop review counts from multiplying by four):
- Every item: R and L (reading and listening recognition).
- S state: only for items the learner flags or the app promotes as "active vocabulary" (target about 40 % of items; those whose cloze production in a spoken or written sentence is useful: verbs, nouns with collocates, connectives).
- W state: only for (a) items from the keigo module, (b) formulaic email phrases, (c) items the learner mistyped; kanji handwriting is optional, since IME typing is the real output (W1 section 8).
- Retire an item to "maintenance only" when stability exceeds about 180 days in all of its active skill states.

### 3.4 Onomatopoeia and mimetics: 150 high-value items by category

Chinese has few direct equivalents, and these items are frequent in N1 reading, comics, dialogue and food/body talk (W6 A4 item 5, A6 item 6). Priority is for natural usage; the first two letters give the reading. Glosses are my own short paraphrases. Card forms: reading-first (kana only), audio-to-image (describe the scene), "choose the mimetic that fits" cloze with a two-option contrast (ざあざあ vs しとしと), and a production prompt ("describe the situation with one of these words").

**A. Weather and nature (12)**
しとしと = soft steady rain; ざあざあ = heavy rain; ぱらぱら = sparse drops; どんより = gloomy overcast; からっと = dry and clear; じめじめ = damp; むしむし = sticky heat; ぽかぽか = pleasantly warm; ひんやり = pleasantly cool; ぎらぎら = glaring sun; きらきら = sparkling; そよそよ = gentle breeze

**B. Body and sensation (22)**
ずきずき = throbbing pain; ちくちく = prickling; ひりひり = stinging; がんがん = pounding head; ふらふら = unsteady; くらくら = dizzy; ぞくぞく = shivery; ぐったり = limp, exhausted; へとへと = worn out; くたくた = very tired; ぐっすり = sound sleep; うとうと = dozing; ぼんやり = vaguely; ごくごく = gulping; ぺこぺこ = very hungry; ぐうぐう = stomach/snore sound; むかむか = nausea or anger; ぞっと = shudder; ごろごろ = lounge about/ rumble; カラカラ = parched; ひやひや = anxious feeling; ほっと = relief

**C. Texture, taste, food (20)**
さらさら = smooth, flowing; べたべた = sticky; つるつる = slippery; ざらざら = rough; ふかふか = soft and fluffy; ふわふわ = fluffy; もちもち = chewy; ぱりぱり = crisp; さくさく = crunchy light; とろとろ = melty; ほくほく = floury hot; ぷりぷり = springy; ねばねば = gooey; ぱさぱさ = dry crumbly; かさかさ = dry skin; しっとり = moist; こってり = rich; あっさり = light; ほかほか = steaming warm; じゅうじゅう = sizzling

**D. Emotion and mind (30)**
どきどき = heart pounding; わくわく = excited; うきうき = cheerful; いらいら = irritated; むしゃくしゃ = moody fury; もやもや = vague lingering unease; すっきり = refreshed; さっぱり = clean / not at all; うんざり = fed up; がっかり = disappointed; しょんぼり = dejected; くよくよ = brooding; めそめそ = whimpering; おろおろ = flustered; そわそわ = restless; どぎまぎ = rattled; びくびく = timid; おどおど = nervously; はらはら = suspense; のんびり = leisurely; ゆったり = relaxed; のびのび = free and easy; しみじみ = deeply felt; つくづく = keenly; うっかり = carelessly; ぼんやり = absent-minded; ぎくっと = start; ぎょっと = shocked; じーんと = touched; かんかん = furious

**E. Movement and manner (30)**
ぶらぶら = stroll idly; うろうろ = wander; ふらっと = drop in; のろのろ = slow; てくてく = trudge; すたすた = brisk walk; とぼとぼ = plod; よろよろ = stagger; ちょこちょこ = scurry; ぐるぐる = around and around; くるくる = spin lightly; ころころ = roll; ばたばた = bustle; ばらばら = scattered; ぞろぞろ = in a stream; どっと = all at once; さっと = swiftly; ぱっと = suddenly; ひらひら = flutter; ぐんぐん = rapidly growing; ずるずる = drag along; だらだら = sluggish; ぐずぐず = dawdle; のそのそ = lumber; こそこそ = sneak; きょろきょろ = look around; じろじろ = stare; ちらちら = glance; じっと = fixedly; ぎゅっと = tightly

**F. Speech and sound (14)**
ぺらぺら = fluent; ぶつぶつ = grumble; ひそひそ = whisper; ぼそぼそ = mumble; べらべら = chatter; ぺちゃくちゃ = babble; はきはき = clear and brisk; ぐちぐち = complain; げらげら = loud laugh; くすくす = giggle; にこにこ = smiling; にやにや = smirking; ごにょごにょ = trail off; がやがや = hubbub

**G. State, degree and adverbial (22)**
すっかり = completely; ちゃんと = properly; きちんと = neatly; しっかり = firmly; はっきり = clearly; ぴったり = exactly; ぎりぎり = just barely; ぎっしり = packed; そっくり = identical; たっぷり = plenty; ずっしり = heavy; ぐらぐら = wobbly; ごちゃごちゃ = messy; めちゃくちゃ = chaotic; ぼろぼろ = tattered; どろどろ = muddy/thick; ぺしゃんこ = flat; きっぱり = flatly; あっさり = simply; こっそり = secretly; ひっそり = quietly; じっくり = thoroughly

Counting rule: the app should store each mimetic as a word with a flag `mimetic`, a category, an image/scene prompt for the LLM, and accent data (many mimetics are heiban or accent on a mid mora, so accent is also a drill). Extension (to ~250) after week 7: derive from "Nihongo Giongo/Gitaigo" sources, in free reading.

### 3.5 Katakana loanwords, wasei-eigo and German-origin words

Aim: 80 items across three sets. Chinese natives have no transparent link (W6 A2); German natives get a bonus on German-origin loans. English natives pronounce English-origin loans wrongly in a "true English" way, so pitch and mora form need drills (long vowels, geminates, vowel devoicing).

| Set | Items (examples) | Trap or point |
|---|---|---|
| Wasei-eigo (Japan-made English; 30) | マンション (condominium), ハンドル (steering wheel), コンセント (power socket), クレーム (complaint), サービス (free of charge), テンション (mood), スマート (slim), ナイーブ (sensitive), パンク (flat tyre), リフォーム (renovation), リストラ (layoffs), ベビーカー (pram), ホチキス (stapler), シャープペン (mechanical pencil), ペットボトル, ノートパソコン, ガソリンスタンド, サラリーマン, フリーサイズ, ワンパターン, スキンシップ, コストパフォーマンス, アップ/ダウン (rise/fall), キャッチボール, ミシン (sewing machine) | Meaning shifts away from the English word; the English native should not guess |
| Business and media katakana (30) | エビデンス, アジェンダ, コンプライアンス, ステークホルダー, スキーム, リソース, キャパ, フィードバック, ブラッシュアップ, エスカレーション, コンセンサス, イニシアチブ, ガバナンス, レジリエンス, サステナブル, ダイバーシティ, インフラ, ニーズ, ターゲット, リスケ, アポ, ジレンマ, アイデンティティ, リテラシー, パラダイム, ブレイクスルー, ボトルネック, メリット/デメリット, プライオリティ, マイルストーン | Frequent in news and workplace speech; clipping (リスケ, アポ) |
| German-origin loans (20) | アルバイト (Arbeit), エネルギー, テーマ, カルテ (Karte), ゲレンデ, ノイローゼ, ゼミ, リュック (Rucksack), ヒュッテ, ワンダーフォーゲル, アレルギー, イデオロギー, メッセ, ザイル, ピッケル, ガーゼ, ルンペン, レントゲン, ホルモン, ワクチン (check origin per entry) | Bonus for the German-native learner; mark etymology as hint (verify with JMdict lsource tags) |
Origin data: JMdict has loan-source tags (lsource) for many katakana words (JMdict is CC BY-SA 4.0; W3). Use them to auto-label origin and generate an "English/German/other → Japanese form" card where the learner supplies the likely Japanese pronunciation first (productive, generation effect).
Pitch and sound card: loans often have accent 0 or accent on the third mora from the end (the "antepenultimate" tendency, a general pattern in loanwords). The app should rely on accent data and not on this rule (section 6).

### 3.6 Yojijukugo: 100 most useful (with Chinese-link tag)

Tag "ZH": s = same or near-same 成语 exists in Chinese; d = similar idea, different wording; J = Japan-specific use or origin. Tags are my judgement, UNVERIFIED individually. Reading is given because the learner needs reading-first cards. Domain: B = business, S = society/ news, P = personal/ everyday, L = literary.

| # | Yojijukugo | Reading | Gloss | Domain | ZH |
|---|---|---|---|---|---|
| 1 | 一期一会 | いちごいちえ | treasure each encounter | P | J |
| 2 | 一石二鳥 | いっせきにちょう | two gains from one act | P | s |
| 3 | 一朝一夕 | いっちょういっせき | in a day or two | P | s |
| 4 | 一目瞭然 | いちもくりょうぜん | obvious at a glance | B | s |
| 5 | 一心同体 | いっしんどうたい | one in heart | P | s |
| 6 | 一生懸命 | いっしょうけんめい | with all one's effort | P | J |
| 7 | 一長一短 | いっちょういったん | pros and cons | B | s |
| 8 | 一部始終 | いちぶしじゅう | the whole story | S | s |
| 9 | 一挙一動 | いっきょいちどう | every move | S | s |
| 10 | 一喜一憂 | いっきいちゆう | swinging between joy and worry | P | s |
| 11 | 異口同音 | いくどうおん | speaking with one voice | S | s |
| 12 | 以心伝心 | いしんでんしん | understanding without words | P | d |
| 13 | 意味深長 | いみしんちょう | full of hidden meaning | L | s |
| 14 | 因果応報 | いんがおうほう | karma | L | s |
| 15 | 悪戦苦闘 | あくせんくとう | hard struggle | S | s |
| 16 | 暗中模索 | あんちゅうもさく | groping in the dark | B | s |
| 17 | 右往左往 | うおうさおう | milling about in confusion | S | s |
| 18 | 内憂外患 | ないゆうがいかん | troubles at home and abroad | S | s |
| 19 | 十人十色 | じゅうにんといろ | each person differs | P | d |
| 20 | 四苦八苦 | しくはっく | struggling greatly | P | J |
| 21 | 七転八倒 | しちてんばっとう | writhing | P | s |
| 22 | 自画自賛 | じがじさん | self-praise | P | s |
| 23 | 自給自足 | じきゅうじそく | self-sufficiency | S | s |
| 24 | 自業自得 | じごうじとく | one reaps what one sows | P | s |
| 25 | 弱肉強食 | じゃくにくきょうしょく | survival of the fittest | S | s |
| 26 | 臨機応変 | りんきおうへん | adapt to circumstances | B | d |
| 27 | 適材適所 | てきざいてきしょ | right person, right place | B | J |
| 28 | 取捨選択 | しゅしゃせんたく | pick and choose | B | s |
| 29 | 試行錯誤 | しこうさくご | trial and error | B | d |
| 30 | 温故知新 | おんこちしん | learn from the past | L | s |
| 31 | 公明正大 | こうめいせいだい | fair and aboveboard | B | s |
| 32 | 大同小異 | だいどうしょうい | much the same | B | s |
| 33 | 大義名分 | たいぎめいぶん | justification | S | s |
| 34 | 千差万別 | せんさばんべつ | infinitely varied | S | s |
| 35 | 前代未聞 | ぜんだいみもん | unheard of | S | s |
| 36 | 空前絶後 | くうぜんぜつご | unprecedented | S | s |
| 37 | 半信半疑 | はんしんはんぎ | half in doubt | P | s |
| 38 | 本末転倒 | ほんまつてんとう | putting the cart before the horse | B | s |
| 39 | 付和雷同 | ふわらいどう | following the crowd | S | s |
| 40 | 優柔不断 | ゆうじゅうふだん | indecisive | P | s |
| 41 | 不言実行 | ふげんじっこう | act without talking | B | J |
| 42 | 有言実行 | ゆうげんじっこう | do what you say | B | J |
| 43 | 勧善懲悪 | かんぜんちょうあく | reward good, punish evil | L | s |
| 44 | 起承転結 | きしょうてんけつ | four-part structure | B | s |
| 45 | 起死回生 | きしかいせい | comeback | S | s |
| 46 | 東奔西走 | とうほんせいそう | rushing about | B | s |
| 47 | 傍若無人 | ぼうじゃくぶじん | behaving without regard for others | S | s |
| 48 | 紆余曲折 | うよきょくせつ | twists and turns | S | s |
| 49 | 順風満帆 | じゅんぷうまんぱん | smooth sailing | P | s |
| 50 | 支離滅裂 | しりめつれつ | incoherent | P | s |
| 51 | 疑心暗鬼 | ぎしんあんき | suspicion breeds fear | P | s |
| 52 | 五里霧中 | ごりむちゅう | lost in fog | B | s |
| 53 | 呉越同舟 | ごえつどうしゅう | enemies in the same boat | S | s |
| 54 | 孤立無援 | こりつむえん | isolated and without help | S | s |
| 55 | 切磋琢磨 | せっさたくま | improving by mutual effort | B | s |
| 56 | 針小棒大 | しんしょうぼうだい | exaggeration | S | J |
| 57 | 清廉潔白 | せいれんけっぱく | spotlessly honest | S | s |
| 58 | 責任転嫁 | せきにんてんか | shifting blame | B | s |
| 59 | 全身全霊 | ぜんしんぜんれい | with body and soul | P | J |
| 60 | 理路整然 | りろせいぜん | logically organised | B | s |
| 61 | 用意周到 | よういしゅうとう | thorough preparation | B | s |
| 62 | 朝令暮改 | ちょうれいぼかい | constant changes of policy | B | s |
| 63 | 日進月歩 | にっしんげっぽ | rapid progress | S | s |
| 64 | 離合集散 | りごうしゅうさん | coming together and splitting | S | s |
| 65 | 老若男女 | ろうにゃくなんにょ | people of all ages | S | s |
| 66 | 我田引水 | がでんいんすい | self-serving argument | S | s |
| 67 | 自暴自棄 | じぼうじき | despair, self-destruction | P | s |
| 68 | 青息吐息 | あおいきといき | sighing in distress | P | J |
| 69 | 油断大敵 | ゆだんたいてき | carelessness is the enemy | P | J |
| 70 | 危機一髪 | ききいっぱつ | by a hair's breadth | S | s |
| 71 | 四面楚歌 | しめんそか | surrounded by enemies | S | s |
| 72 | 面目躍如 | めんぼくやくじょ | living up to one's reputation | S | J |
| 73 | 厚顔無恥 | こうがんむち | shameless | P | s |
| 74 | 自問自答 | じもんじとう | asking oneself | P | s |
| 75 | 縦横無尽 | じゅうおうむじん | freely, in all directions | S | s |
| 76 | 唯我独尊 | ゆいがどくそん | self-important | P | s |
| 77 | 一進一退 | いっしんいったい | seesaw | S | s |
| 78 | 一網打尽 | いちもうだじん | catch all at once | S | s |
| 79 | 一刀両断 | いっとうりょうだん | cut decisively | S | s |
| 80 | 一攫千金 | いっかくせんきん | get rich quick | P | s |
| 81 | 一触即発 | いっしょくそくはつ | on the verge of exploding | S | s |
| 82 | 一念発起 | いちねんほっき | resolve to start | P | J |
| 83 | 玉石混交 | ぎょくせきこんこう | good and bad mixed | S | s |
| 84 | 完全無欠 | かんぜんむけつ | flawless | P | s |
| 85 | 不平不満 | ふへいふまん | grumbling | P | J |
| 86 | 朝三暮四 | ちょうさんぼし | trick with words | L | s |
| 87 | 画竜点睛 | がりょうてんせい | the finishing touch | L | s |
| 88 | 臥薪嘗胆 | がしんしょうたん | endure hardship for revenge | L | s |
| 89 | 森羅万象 | しんらばんしょう | all things in nature | L | s |
| 90 | 花鳥風月 | かちょうふうげつ | beauties of nature | L | s |
| 91 | 有名無実 | ゆうめいむじつ | in name only | S | s |
| 92 | 無我夢中 | むがむちゅう | absorbed | P | s |
| 93 | 無味乾燥 | むみかんそう | dull | P | s |
| 94 | 無病息災 | むびょうそくさい | good health | P | J |
| 95 | 満場一致 | まんじょういっち | unanimous | B | s |
| 96 | 意気投合 | いきとうごう | hitting it off | P | s |
| 97 | 意気消沈 | いきしょうちん | dispirited | P | s |
| 98 | 公私混同 | こうしこんどう | mixing public and private | B | s |
| 99 | 言語道断 | ごんごどうだん | outrageous | S | s |
| 100 | 前途多難 | ぜんとたなん | difficulties ahead | S | s |
| 101 | 八方美人 | はっぽうびじん | pleasing everybody (negative) | P | J |
| 102 | 三日坊主 | みっかぼうず | quitter after three days | P | J |
| 103 | 他力本願 | たりきほんがん | relying on others | S | J |
| 104 | 唯一無二 | ゆいいつむに | one of a kind | B | J |
| 105 | 周知徹底 | しゅうちてってい | make sure everyone knows | B | J |
| 106 | 現状維持 | げんじょういじ | status quo | B | J |
| 107 | 年功序列 | ねんこうじょれつ | seniority system | B | J |
| 108 | 質実剛健 | しつじつごうけん | simple and sturdy | S | s |
Note: the list has 108 items; the first 100 by "usefulness" are the launch set, rows 101-108 are Japan-specific work-life extras. Card forms: reading-first (kanji → kana), meaning-in-context cloze, and an "ZH trap" card where the learner decides whether the Chinese reading of the same four characters works in Japanese. Priority: items tagged B or S first; L items last; J-tagged items get an example sentence in a production prompt.

### 3.7 Collocations (verb-noun pairs), 120-item launch plan

Method: the build step takes the top-1,500 verbs and nouns by own-corpus frequency, extracts verb-object and adjective-noun pairs with a tokenizer (Sudachi/UniDic, W3 section 1.5), keeps pairs with a strong association score, and asks the LLM to label register. Chinese-native gaps: Yamato verbs with many senses (取る, 持つ, 掛ける, 付く, 出す, 打つ, 立つ, 上げる; W6 A4 item 4). Launch seeds (each is a card pattern: given the noun, produce the verb):
- 掛ける: 迷惑を掛ける, 電話を掛ける, 時間を掛ける, 眼鏡を掛ける, 鍵を掛ける, 声を掛ける, 期待を掛ける
- 取る: 連絡を取る, 休みを取る, 責任を取る, メモを取る, 手続きを取る, バランスを取る, 年を取る, 時間を取る
- 打つ: 手を打つ, 注射を打つ, 相づちを打つ, 電報を打つ, 心を打つ
- 持つ: 責任を持つ, 興味を持つ, 関心を持つ, 疑問を持つ, 自信を持つ
- 出す: 結果を出す, 提案を出す, 意見を出す, 声を出す, 手を出す, 力を出す
- 付ける: 気を付ける, 自信を付ける, 決着を付ける, 順位を付ける, 傷を付ける
- 立つ: 役に立つ, 腹が立つ, 見通しが立つ, 噂が立つ, 目に立つ
- 上げる / 下げる: 成果を上げる, 効果を上げる, 頭を下げる, 声を上げる, 値段を上げる, 例を挙げる
- 抱く / 負う / 払う: 不安を抱く, 責任を負う, 注意を払う, 敬意を払う, 犠牲を払う
- 果たす / 収める / 保つ: 役割を果たす, 成功を収める, 距離を保つ, 秩序を保つ
- 招く / 示す: 誤解を招く, 混乱を招く, 関心を示す, 態度を示す, 反応を示す
- 下す / 訴える / 唱える: 判断を下す, 決断を下す, 不満を訴える, 異議を唱える
- 脚光を浴びる, 批判を浴びる, 反発を買う, 恨みを買う, 疑いをかける, 波紋を呼ぶ, 物議を醸す, 話題を呼ぶ
Generation: seeds are expanded to about 120 cards at build time with 3 LLM-generated sentences each and an English/German/Chinese gloss for the collocate. Cards test the verb given the noun (production) and spot an incorrect verb (error-spotting).

### 3.8 Set phrases and routine formulae (130-item launch plan)

Categories and examples (each becomes a cloze or listening card):
- Social fixed phrases (30): お先に失礼します, お疲れ様です, お世話になっております, よろしくお願いいたします, お手数ですが, ご無沙汰しております, お気遣いなく, 恐れ入ります, 失礼いたします, お構いなく, お言葉に甘えて, ご都合はいかがでしょうか, 差し支えなければ
- Hedging and discourse (30): ~かもしれません, ~と言えなくもない, あくまで私の考えですが, どちらかといえば, 一概には言えません, とは言い切れない, 言ってみれば, 要するに, 言い換えれば, 例えば, 逆に言えば, その一方で, ちなみに, ところで, さて
- Opinion and argument frames (25): 私は~と考えます, ~という点で, ~の観点から, ~に反対です, 確かに~が、しかし, ~という意見もあるが, ~と言わざるを得ない, 結論から言うと, 理由は二つあります, まず第一に
- Idioms (慣用句) (30): 顔が広い, 腹を割る, 耳が痛い, 目に余る, 手に負えない, 足を引っ張る, 肩を持つ, 口が堅い, 水に流す, 骨が折れる, 猫の手も借りたい, 渡りに船, 棚に上げる, 揚げ足を取る, 煮え切らない
- Proverbs (15): 急がば回れ, 七転び八起き, 習うより慣れよ, 石の上にも三年, 馬の耳に念仏 (Chinese 对牛弹琴: same idea, different wording), 猿も木から落ちる, 灯台下暗し, 花より団子, 犬も歩けば棒に当たる, 後悔先に立たず
Card forms: situation → phrase (production), phrase → situation (recognition), and an audio-only "which sounds appropriate here?" choice.
Chinese-link flag: idioms and proverbs often match a Chinese 成语 in image but not in wording; the app should present a "same idea, different wording" tag.

### 3.9 Vocabulary card design (summary)

| Card | Front | Back | Skill states |
|---|---|---|---|
| V1 recognition | kanji word in a sentence | meaning, reading, audio, accent | R |
| V2 listening | audio sentence without text | transcript, gloss, which word | L |
| V3 production cloze | sentence with blank and meaning hint | answer + accent + collocates | S/W |
| V4 contrast | two near-synonyms in two sentences (e.g. 緩む/緩やか) | which fits, with a rule | R |
| V5 collocation | noun → verb (3.7) | verb + example | S |
Every card shows accent marks on request (6.3) and has an optional Chinese-link tag (same / shifted / unrelated, W6 A2 teaching pattern).

---

## 4. Kanji plan (N1 kanji beyond N2, for a Chinese native)

### 4.1 Scope and principle

- Size (unofficial, W6 A5): N2 about 1,000 kanji, N1 about 2,000 (old spec: 1-kyu 1,926; 2-kyu 1,023). The N1-only set is therefore about 1,000 kanji. The jōyō list has 2,136 characters (my memory; UNVERIFIED here).
- For this learner the meaning and form of nearly all of them are known (W6 A1). The work is: (1) readings (on and kun) and their selection in compounds; (2) jukujikun and rendaku; (3) which form to write (shinjitai vs simplified/traditional) when typing with an IME or writing by hand; (4) same-character-different-meaning words and Japan-only words (W6 A2).
- Unit of study: the word, not the character. The app tracks kanji coverage as "kanji X read correctly in at least two words" but schedules WORD cards. Build a "reading-risk" list at build time: all words from bands B6-B10 whose reading is not obtainable from the most frequent reading of each character (kun readings, rendaku, jukujikun, irregular on, long-vowel/geminate patterns). Estimated size: about 1,500 words (estimate); Grow profile works through 4-6 per day (400 in 12 weeks).
- Handwriting: optional. The learner's real output is typing, so the writing skill here means "choose the right kanji when converting from kana" (homophone selection) plus recall of the reading from a kanji. A handwriting mode (KanjiVG stroke order, W3) can be switched on per kanji set.

### 4.2 Card designs

| Id | Card | Front | Back / answer | Skill states | Auto-grade |
|---|---|---|---|---|---|
| KJ1 | Reading-first | Word in kanji inside a short sentence; learner types or says the reading (no audio yet) | kana, audio, accent, on/kun flag | R (+S when spoken) | yes (typed kana) |
| KJ2 | Audio-to-kanji | Hear a word; choose among 3-4 kanji spellings (homophone distractors) | correct spelling + meaning | L→R | yes |
| KJ3 | Sound-family hint | Kanji with a Mandarin or Cantonese reading hint (W6 A1b table) and the learner predicts the on-reading class (e.g. -n → ン, -ng → ウ/イ, final stop → ク/キ/ツ/チ) | actual on-reading, exceptions flagged | R | yes (choice) |
| KJ4 | Okurigana and kun | Choose the correct okurigana/word: 表す/表れる, 現す/現れる, 行う/行く, 断る, 著しい | correct form + usage | R, W | yes |
| KJ5 | Jukujikun | Word in kanji → kana (list in 4.4) | reading + the "why" (etymology note) | R | yes |
| KJ6 | Rendaku predictor | Two elements; learner decides voiced or not, then types the reading (see 4.5) | reading + rule note | R | yes |
| KJ7 | Heteronym in context | Sentence with a kanji word that has two readings (e.g. 一日, 上手, 人気, 市場, 方, 生) | the reading chosen by context | R | yes |
| KJ8 | Same character, different meaning | A Japanese word shown with the Mandarin meaning as a trap (see 4.7) | Japanese meaning + Chinese difference | R | yes (choice) |
| KJ9 | Shinjitai-vs-hanzi form | Show shinjitai, simplified and traditional variants; choose the Japanese one or spot the wrong component (see 4.6) | correct form + component note | R, W | yes |
| KJ10 | IME homophone | Type the kana and choose, in a sentence, the correct kanji of a homophone set (保証/保障/補償) | correct choice + distinction rule | W | yes |
| KJ11 | Kokuji / Japan-only | Words/characters that exist only in Japan (働, 峠, 畑, 込, 辻) and Japan-only word forms | meaning + reading | R | yes |
| KJ12 | Name and place reading | Reading of place and person names from news (JMnedict, W3) | reading | R | yes |
Scheduling: KJ1, KJ5, KJ6, KJ7 are "reading debts" and get the shortest learning-step interval and a leech threshold of 8 lapses (W1 FSRS: leeches handled by re-encoding with an explanatory note).

### 4.3 Readings: on-yomi and kun-yomi emphasis

- On-yomi: layered strata (go-on, kan-on, tō-on) explain pairs like 明 ミョウ/メイ, 行 ギョウ/コウ, 京 キョウ/ケイ, 生 ショウ/セイ (W6 A1b). Teach strata only as hints. The key predictable features for a Chinese native: nasal finals (-n → ン, -ng → long vowel), Mandarin gaps for stop endings (ク/キ/ツ/チ, cannot be predicted; geminate before voiceless consonant: 学校 がっこう, 日本 にっぽん, 発表 はっぴょう, 結果 けっか).
- Long vowels: on-yomi ends in ウ/イ in most -ng and -ao syllables (東京, 学生). Dictation must check long vowels. Long/short minimal pairs for the sound drills (section 5, 6.3) come from the dictionary data (for example おばさん/おばあさん, ビル/ビール), not from hand-made lists.
- Kun-yomi: Yamato verbs and adjectives with okurigana contrasts (KJ4). Frequently misread N1 kun: 著しい いちじるしい, 甚だしい はなはだしい, 恐れる おそれる, 慎む つつしむ, 促す うながす, 偽る いつわる, 覆う おおう, 阻む はばむ, 凌ぐ しのぐ, 挑む いどむ, 退く しりぞく/ひく, 免れる まぬかれる, 担う になう, 賄う まかなう, 戒める いましめる, 培う つちかう, 賜る たまわる, 貫く つらぬく, 潜む ひそむ, 称える たたえる, 憩う いこう, 営む いとなむ, 紛れる まぎれる, 弁える わきまえる.
- Pitch accent attached to every reading card: the answer face plays audio with accent graph (OJAD-style, data from UniDic/Kanjium after the licence check, W3 section 1.2).

### 4.4 Jukujikun (about 45 high-value items; reading-first cards)

明日 あした; 今日 きょう; 昨日 きのう; 今朝 けさ; 今年 ことし; 大人 おとな; 子供 こども; 眼鏡 めがね; 景色 けしき; 果物 くだもの; 時計 とけい; 梅雨 つゆ; 紅葉 もみじ; 浴衣 ゆかた; 土産 みやげ; 相撲 すもう; 迷子 まいご; 田舎 いなか; 海老 えび; 吹雪 ふぶき; 為替 かわせ; 五月雨 さみだれ; 八百屋 やおや; 一人 ひとり; 二人 ふたり; 二十歳 はたち; 二日 ふつか; 若者 わかもの; 清々しい すがすがしい; 蝶々 ちょうちょう; 部屋 へや; 真面目 まじめ; 山車 だし; 竹刀 しない; 老舗 しにせ; 玄人 くろうと; 素人 しろうと; 友達 ともだち; 師走 しわす; 築山 つきやま; 仮名 かな; 硫黄 いおう; 雪崩 なだれ; 小豆 あずき; 名残 なごり; 煙草 たばこ; 意気地 いくじ; 大和 やまと.
Card note: show the reason in two lines (historical, semantic reading of the characters) so the learner builds a story and not a bare mapping. About half of these are N2-N1 common words; the app should only schedule those found in the learner's reading log or in the top-10,000 band.

### 4.5 Rendaku (sequential voicing) module

Rules to teach as tendencies (standard descriptions; the app's data decides the actual reading):
1. In native (Yamato) compounds, the first consonant of the second element tends to become voiced: 手紙 てがみ, 星空 ほしぞら, 人々 ひとびと, 手作り てづくり, 横顔 よこがお, 腕時計 うでどけい.
2. Lyman's Law (blocking): if the second element already contains a voiced obstruent (b, d, g, z), rendaku usually does not apply. I give only the rule here; examples are taken from JMdict/UniDic data at build time so that no wrong example enters.
3. Often blocked in Sino-Japanese compounds and in coordinate compounds (山川 やまかわ); there are many exceptions (酒屋 さかや has none) and variation, so the card shows "tendency" and the data answer. Rendaku also varies in surnames.
4. Mora and accent shift: rendaku compounds often change accent type (see 6.3).
Card design (KJ6): prompt = two components plus a part-of-speech hint; the learner predicts the reading; feedback states the rule or "exception". Source for evaluation: data from JMdict readings; the LLM must not invent a reading (validation: compare with JMdict/UniDic output before showing).

### 4.6 Shinjitai vs simplified vs traditional (production and recognition)

The three scripts differ at the component level, so the learner needs only a short rule table (W6 A1 items 3-4). Selected pairs (JA shinjitai / simplified / traditional), UNVERIFIED individually but standard:
| Shinjitai | Simplified | Traditional | Note |
|---|---|---|---|
| 国 | 国 | 國 | JA=SC here |
| 学 | 学 | 學 | JA=SC |
| 体 | 体 | 體 | JA=SC |
| 医 | 医 | 醫 | JA=SC |
| 駅 | 驿 | 驛 | JA keeps the 馬 component; SC writes 马 (驿) |
| 売 | 卖 | 賣 | three variants |
| 声 | 声 | 聲 | JA=SC |
| 辺 | 边 | 邊 | three variants |
| 気 | 气 | 氣 | three variants |
| 画 | 画 | 畫 | JA=SC |
| 対 | 对 | 對 | three variants |
| 発 | 发 | 發 | three variants |
| 続 | 续 | 續 | 糸 vs 纟 |
| 経 | 经 | 經 | 糸 vs 纟 |
| 関 | 关 | 關 | 門 vs 门 |
| 戦 | 战 | 戰 | 単 vs 单 (and 戦 vs 战 share the left component) |
| 験 | 验 | 驗 | 馬 vs 马 |
| 点 | 点 | 點 | JA=SC |
| 当 | 当 | 當 | JA=SC |
| 読 | 读 | 讀 | 言 vs 讠 |
| 飲 | 饮 | 飲 | 食 vs 饣 |
Rules: (1) JA often equals traditional minus the Japanese simplification set; (2) components 言/讠, 糸/纟, 食/饣, 門/门, 車/车, 貝/贝, 見/见, 馬/马, 魚/鱼, 金/钅 are the standard difference classes; (3) when typing with a Japanese IME the learner cannot produce simplified forms by mistake; the risk is only in handwriting, in names, and in recognising the Japanese form on screens. Therefore: KJ9 is recognition-first with a small handwriting option.

### 4.7 Same character, different meaning: new false-friend and divergence set (beyond W6 A2)

Method: W6 A2 already lists 30 items. This extension adds categories and a pipeline. Items below are my own judgement (UNVERIFIED individually).
- Shifted meaning (12): 小心 (timid) vs Mandarin 小心 (careful); 熱心 (zealous, diligent) vs 热心 (warm-hearted/helpful); 出世 (career success) vs 出世 (be born/ leave the world); 放心 (absent-minded, rare) vs 放心 (rest assured); 喧嘩 (quarrel) vs 喧哗 (noise); 大変 (very/serious trouble) vs 大变 (big change); 結局 (in the end) vs 结局 (outcome); 全然 (not at all, with negation) vs 全然 (completely, written); 神経 (nerves; 神経質) vs 神经 (nerve, also "crazy" in 神经病); 失礼 (rude/ excuse me) vs 失礼 (formal apology); 反省 (regret, reflect) vs 反省 (introspect); 平気 (unbothered) vs the weaker Mandarin counterpart.
- Same meaning, different word (12): 無料 / 免费; 切手 / 邮票; 見学 / 参观; 出張 / 出差; 自動車 / 汽车; 台所 / 厨房; 手紙 / 信; 勉強 / 学习; 自分 / 自己; 切符 / 车票; 返事 / 回信 or 答复; 窓口 / 窗口 (partial).
- Japan-only words (10): 面倒; 機嫌; 都合; 受付; 老舗; 立派; 余計; 苦手; 邪魔; 世話.
- Pipeline for the full set (build time): align JMdict headwords with the same string in a Chinese dictionary (CC-CEDICT is CC BY-SA, as I recall: verify before use), flag pairs whose English glosses have low overlap, let an LLM propose the difference, validate with a human pass. Cards: KJ8 (choose the Japanese meaning), and a reverse card where the learner has to explain the Chinese difference in Japanese (spoken, S state).
- Wasei-kango and Japan-made terms that entered Chinese (経済, 社会) are classed "safe" and receive no card (W6 A2).

### 4.8 Homophone families for writing and IME (120-item plan; examples)

保証/保障/補償; 異動/移動; 意志/意思; 追求/追及/追究; 回答/解答; 作成/作製; 製作/制作; 対象/対照/対称; 以外/意外; 機会/機械; 現象/現状; 成長/生長; 変換/返還; 特長/特徴; 開放/解放; 過程/課程; 観賞/鑑賞; 収める/納める/治める/修める; 測る/計る/量る; 暑い/熱い; 異常/以上; 公正/構成/校正/厚生/更生 (W6 A3 also used this set for listening). Card KJ10 shows the sentence with a blank, and the LLM produces a correct and an incorrect variant with the rule.

### 4.9 Dose

| Profile | KJ1/KJ5-7 reading words per day | KJ8-KJ12 per week | Kanji coverage target at week 12 |
|---|---|---|---|
| Grow | 4-6 | 20 | ≥ 70 % of N1-only kanji readable in common words |
| Maintain | 1-2 | 6 | ≥ 45 % |

---

## 5. Listening syllabus

### 5.1 Principles (building on W1 sections 3, 7, 8 and W4 offscreen UX)

- Bottom-up decoding is the main gap for an advanced learner who reads well (W1 section 8, Field 2008; W6 A3 on kanji-heavy learners hearing less). Chinese natives recognise 経済 by sight but not as /keːzai/ at speed (W6 A3, UNVERIFIED hypothesis).
- Material is a mix of (a) LLM-written original scripts voiced with TTS at three speeds and several voices, and (b) real audio linked or played from public RSS feeds without rehosting (W3 section 1.4: NHK, podcast feeds, YouTube embed only; JLPT official samples for personal use).
- Three-pass cycle on every deep-session item: gist → details → transcript comparison (W1). In audio-only mode the cycle uses spoken prompts and a two-tap response (W4).
- Coverage: transcripts for training items are generated at 95-98 % known vocabulary relative to the learner's profile, except for "challenge" items where unknown words are flagged in advance.

### 5.2 Genres and progression

| Genre | Typical features | Stage entry | Source and mode |
|---|---|---|---|
| News bulletin (ニュース) | Dense kango, short sentences, fixed phrases (~とみられる, ~と発表), 5-6 mora/s (estimate), one speaker | S0 | LLM scripts; NHK as link-only |
| Interview / talk (インタビュー) | Two speakers, fillers, hedges, embedded questions | S1 | LLM dialogues, two voices; podcasts via RSS |
| Lecture / explanation (講義) | Long utterances, topic markers, discourse organisers (まず, 次に, つまり) | S1 | LLM, 5-12 min; link-only university open lectures |
| Casual conversation (雑談) | Contractions, drop of particles, overlapping, aizuchi | S0-S3 | LLM two/three-person dialogue; TTS with casual prosody (limited); real clips as links |
| Business meeting / phone | Keigo, indirect refusal, set phrases | S1 | LLM role-plays; keigo module K-E |
| Drama / anime-style speech | Slang, masculine/feminine speech, dialect, fast | S2 | Links only; LLM imitation for training |
| Podcasts and radio | Free talk, regional accents | S2-S3 | RSS (no rehost) |
| Presentations / debates | Structured argument, counter-argument | S2-S3 | LLM scripts with two sides |
TTS caveat (W3 section 1.5): cloud neural voices have the best accent, free options exist (VOICEVOX, Kokoro) but with accent quality limits; casual reduced speech from TTS is not authentic. Therefore the casual-speech syllabus must rely on real recordings (linked) plus TTS only for explicit "slow vs reduced" contrast exercises.

### 5.3 Features to train

**A. Contractions and reductions (spoken forms; map to grammar cluster C22)**
| Full form | Spoken form | Example idea | Hardest for |
|---|---|---|---|
| ~ている | ~てる (~てん before ん) | 食べてる | speed |
| ~ておく | ~とく | 置いとく | decode as one unit |
| ~てしまう | ~ちゃう / ~じゃう | 忘れちゃった | N2 knowledge but slow |
| ~ていく | ~てく | 持ってく | |
| ~では / ~ては | ~じゃ / ~ちゃ | だめじゃ ない; 行っちゃ だめ | |
| ~れば | ~りゃ | 食べりゃいい | |
| ~なければ / ~なくては | ~なきゃ / ~なくちゃ | 行かなきゃ | |
| ~のだ / ~のです | ~んだ / ~んです | 行くんだ | |
| ~ので | ~んで | 遅れたんで | |
| ~という | ~って / ~ってゆう | 何って言った | quotation |
| わからない | わかんない | | |
| ら抜き / い抜き | 食べれる / 見れる / してる | | |
| ~だろう / ~でしょう | ~だろ / ~でしょ | | |
| ~けれども | ~けど / ~けども | | |
| すごい / やはり | すげえ / やっぱ | | |
| ~ない (m.) | ~ねえ / ~ねー | 知らねえ | |
| です (casual polite) | ~っす | そうっす | sounds like a different word |
| ところ / とこ | とこ | 行ったとこ | |
| あまり | あんまり / あんま | | |
Chinese-native note: contractions are not documented as especially hard, but they create ambiguity where kanji is invisible (W6 A3 UNVERIFIED), so every contraction card has an audio-first design.

**B. Speed.** Ladder per skill stage (1.3): 0.85× → 1.0× → 1.15×. Item metadata includes mora/s; speed ladder promotion rule: ≥ 85 % accuracy on three consecutive items.

**C. Fillers and discourse markers.** えーと, あのー, ええと, まあ, なんか, その, ていうか, あれ, ほら, やっぱり/やっぱ, ま, さて, ですから, だから (turn-taking). Training: strip-filler dictation (listen, type content only), and "which function is this filler?" (thinking, hedging, turn-holding).

**D. Sentence-final particles and tags.** よ, ね, よね, さ, ぞ/ぜ, わ, かな, かしら, じゃん, っけ, の, もん, だろ, じゃない?, でしょ. Cards: audio-only "speaker intent" choice (assertion, seeking agreement, new information, softening). Intonation matters (rising vs falling ね/よ); this links to speaking 6.3.

**E. Backchannel / aizuchi.** はい, ええ, うん, そうですね, なるほど, へえ, ほんと(に)?, まじ?, そっか, ふーん, あー, 確かに, いやいや, そうなんですね. Cards: (1) aizuchi listening: choose the function (agreement, surprise, hesitation, polite non-commitment, doubt), (2) aizuchi production: insert aizuchi at marked pauses in a recorded monologue (S), (3) detect "polite non-agreement" (はい does not mean yes).

**F. Kansai basics (recognition and light production).**
- Lexicon: おおきに, ほんま(に), あかん, ええ(good), せや/そや, ちゃう(no, different), めっちゃ, しんどい, なんでやねん, 自分 (=you), アホ, おもろい, ~さかい, ~ねん, ~やん, ~へん (negation), ~はる (honorific), ~とる / ~よる (aspect), ~かいな.
- Accent: Kansai (Keihan) accent often differs from Tokyo accent in pattern, so pitch-accent cards from Tokyo data must not be used on Kansai audio; mark Kansai items "recognition only" (the learner does not produce Kansai pitch).
- Dose: 20 high-value items, 3 per week, Maintain profile 1 per week.
Other varieties (Tohoku, Hakata, Kyushu) are recognition-by-exposure only (priority C).

**G. Homophone and segmentation.** Dictate sentences with homophone traps (W6 A3: こうせい family). Use "what could it be?" cards where the learner names alternatives before the context decides.

**H. Pragmatic inference.** Refusals that never say no, hedged decisions (検討します, 難しいですね), irony, understatement (ちょっと…). Cards: "what does the speaker actually mean?" (choice) and "what would a polite next move be?".

### 5.4 Dictation progression

| Step | Task | Material | Scoring |
|---|---|---|---|
| D1 | Cloze dictation: fill 3-5 blanks (particles, verb endings) | 20-40 s clip, 0.85× | auto (string match on kana/ kanji accepted) |
| D2 | Partial dictation: key content words only | 30-60 s news | auto (keyword set) |
| D3 | Full dictation of clean speech | 15-30 s | auto + LLM diff for homophone errors |
| D4 | Dictation of reduced casual speech (contractions; learner types full form) | 10-20 s | auto with normalisation table (てる/ている) |
| D5 | Dictation at 1.15× with background noise | 15-30 s | auto |
| D6 | Fix-the-transcript: transcript with 4-6 planted errors | 30-60 s | auto |
Scoring notes: accept kana or kanji; ignore punctuation; give the error classes "particle", "homophone", "long vowel/geminate", "contraction", "segmentation" (W1 section 8: error classes drive training).

### 5.5 Shadowing progression

Sequence (W1 section 7, Kadota-style): listen → read the script → check vocabulary/meaning → prosody reading → shadow with script → shadow without script. Stages:
1. Sh1 - echo: listen then repeat short phrases (audio-only, 5-10 s) with a pause (pause shadowing).
2. Sh2 - lag shadowing: repeat with a 1-2 s delay, no pause.
3. Sh3 - contour shadowing: shadow while the screen shows the reference pitch contour and learner contour (needs pitch tracking; ASR not required). Use a pitch algorithm in the browser and a visual overlay; accent errors are shown as divergence markers, not a score (W1 caution on ASR).
4. Sh4 - speed ladder: 1.0× → 1.1× → 1.2×.
5. Sh5 - content shadowing: shadow then summarise (speaking S state).
Audio-only mode (W4): spoken prompts "listen... now say it..." with auto-pauses; the learner's attempt is recorded and compared later on the screen.
Dose: Grow 3 sessions/week × 10-15 min; Maintain 1 session/week × 10 min.

### 5.6 JLPT N1 listening task types (for mock mode)

Status: from my knowledge of the post-2010 format; the official pages were down (section 0). The app can model five types:
1. Task-based comprehension (課題理解): choose the next action after a conversation.
2. Point comprehension (ポイント理解): choose the main reason or point after reading the question first.
3. Summary comprehension (概要理解): grasp the speaker's main idea without a stated question.
4. Quick response (即時応答): choose the natural reply to a short utterance.
5. Integrated comprehension (統合理解): compare information from a longer talk or several speakers.
Mock design: sections follow the order above with approximate counts of 5-6, 6, 5, 11-12 and 3-4 items (estimate from memory; UNVERIFIED). Total time 55-60 minutes (section 0 conflict). Strategy cards from W1 (predict, then listen, check).

### 5.7 Session architecture for listening

| Session | Content | Length |
|---|---|---|
| Micro (2-5 min) | 3-5 quick-response items, a contraction card set, one aizuchi item, or 30 s dictation | 2-5 min |
| Deep (30-60 min) | 1 gist-details-compare cycle on a 5-10 min talk + dictation D2-D4 + shadowing Sh3 | 30-60 min |
| Audio-only episode (walk, car, gym, chores) | A 15-25 min episode: 3-minute talk (twice: 1.0×, 1.15×), spoken comprehension questions, spoken SRS of contractions/ aizuchi, shadowing (Sh1/Sh2), closing recap | 15-30 min |

---

## 6. Speaking syllabus

### 6.1 Functions (task-based, each with success criteria)

| Function | Typical task | Language resources (links to grammar clusters) |
|---|---|---|
| Opinion and agreement/disagreement | State a position with two reasons | ~と思います/~と考えます, ~からです, C03 concession, C07 emphasis |
| Explanation and description | Explain a process or a news item | C13 sequence, C14 occasion, C16 basis, ~というのは |
| Persuasion | Convince a sceptical listener | C04 conditional, C17 comparison, ~に越したことはない, ~べきだ |
| Polite refusal and indirect requests | Decline an invitation or request | G117 かねる, ~は難しい, cushion words (K-D) |
| Small talk and social niceties | Greet, compliment, deflect | Set phrases 3.8, aizuchi, C22 |
| Apology and complaint | Apologise to a client, complain politely | K-D/K-E, ところを, ~ものですから |
| Meetings | Report, propose, object, summarise | C20 modality, discourse markers, keigo |
| Presentations | 3-5 minute talk with structure | 起承転結, 結論から言うと, connectives (7.5) |
| Narration and retell | Retell an article or a story | C13, C18 quotation, mimetics 3.4 |
| Hypotheticals and abstract topics | Discuss society, values | C04, C16, C11 |

### 6.2 Fluency drills (W1 section 5, De Jong and Perfetti 2011)

| Drill | Procedure | Metric tracked |
|---|---|---|
| 4/3/2 solo | Record 90 s on a topic; re-record in 60 s; then 45 s; same content | words/min, mora/min, pause ratio |
| Retell | Listen/read 150-300字, retell in 60 s, then compare with key points | key-point recall %, mean length of run |
| Shadow-then-summarise | Shadow, then give a 30 s summary | summary coverage |
| Picture/scene description | Describe an LLM-generated scene using 5 target mimetics/collocations | target words used, accuracy |
| Role-play (LLM partner) | Voice conversation under a scenario with a goal | task success, register errors |
| Opinion in 2 minutes with PREP | Point, reason, example, point | structure completeness |
| Repeat task with variation | Same scenario, different details | complexity, accuracy |
| Speed reading aloud | Read a 300字 passage aloud at target mora/s | mora/s, accent errors |
Measures from audio (Whisper-based ASR, W3 section 1.5): words/min, silent pause ratio, filler rate, mean length of run, ASR-confidence as a rough intelligibility signal. ASR scores are signals to be shown with the waveform, not grades (W1 section 7 caution).

### 6.3 Pitch-accent progression (Tokyo standard)

Why: a Chinese native perceives pitch well but may transfer lexical-tone habits (rise/fall on each syllable). Japanese pitch is a word-level property, one fall at most, and no rise after the fall. The evidence in W1/W6 is limited (Yuan 2006 preliminary; Guo 2014; Hirata studies), so the progression is practical and not research-derived.

| Stage | Goal | Method | Card or task type |
|---|---|---|---|
| P1 | Four accent types | Heiban [0] (no fall), atamadaka [1] (fall after first mora), nakadaka [2..n-1], odaka [n] (fall after last mora, visible with a particle). Test with a particle (は/が/の): heiban stays high on the particle, odaka falls on it | Pitch-pattern card (T07), accent-type identification |
| P2 | Perception of contrasts (HVPT) | Multi-speaker minimal pairs: 橋 [2] / 箸 [1] / 端 [0]; 雨 [1] / 飴 [0]; 花 [2] / 鼻 [0]; 神 [1] / 紙 [2]; 秋 [1] / 飽き [0] (numbers to be verified against data before use) | Minimal-pair identification (T08) |
| P3 | Word production with feedback | Say the word and word+が, compare contour with the reference | Contour card (T09), accent shadowing |
| P4 | Verb and adjective accent | Verbs: two classes, accented (nucleus on the second-to-last mora of the dictionary form) and unaccented (heiban). Accented verbs keep the nucleus mora counted from the end in many forms; ます always carries the nucleus on ま; i-adjectives: accent 0 or second-to-last mora. Use OJAD-style tables | Conjugation-accent card (T10) |
| P5 | Compound and suffix accent | Compound nouns shift accent by regularities that depend on the length and accent of the second member; suffix classes (〜性, 〜的, 〜化, 〜者, 〜中) behave systematically. The app uses data-derived accent from UniDic (aType/aConType) and does not hard-code rules; the explanation layer simply names the class | Compound-accent card (T11) |
| P6 | Phrase level | Accent phrases, downstep, catathesis (later accents compress after an earlier fall), phrase boundary pitch reset; sentence-final intonation of ね/よ/か; focus (pitch range expansion) | Phrase-contour shadowing (T12), minimal-sentence pairs |
| P7 | Free speech | Self-check recordings with spot-checks of 10 target words; focus on lexical accent for A-priority items | Speech sample + checked words (T13) |
Data: every vocabulary card carries accent from UniDic/Kanjium after the licence check (W3 section 1.2); Wadoku accent for German-gloss cards; OJAD for link-outs. Vowel devoicing (です, ます, 好き) and mora timing (long vowels, geminates, moraic nasal) are treated as sound drills before P6 (W6 A3 phonology: documented Chinese-L1 difficulty for geminates and long vowels, Guo 2014 and Ren 2022).
Tone-transfer warning card: "Don't rise on each syllable" with before/after recordings (LLM TTS cannot show it reliably; use human-quality examples as link or TTS with phoneme control).

### 6.4 OPI-style self-test rubric (every 4-6 weeks, 10-12 minutes)

Protocol (ACTFL-OPI-like structure, paraphrased from general knowledge; the actual ACTFL protocol was not opened): warm-up (2 min), level check (3-4 min, Advanced tasks: narrate in past, describe, compare), probe (3-4 min, Superior tasks: hypotheses, support an opinion on an abstract topic, handle unfamiliar problem), wind-down (1 min). The app runs it as a voice conversation with an LLM interlocutor, records, transcribes, and produces rubric ratings with evidence timestamps, which the learner can override. Treat results as a self-test, not a certificate.

| Dimension | Intermediate High | Advanced Low/Mid | Advanced High | Superior |
|---|---|---|---|---|
| Task and function | Narrates in simple paragraphs, with gaps | Narrates and describes in major time frames | Narrates and describes in detail; handles a complication | Discusses abstract topics, hypothesises, supports opinions |
| Content | Everyday, personal | Concrete, some work/ society | Wider social and work topics | Abstract, professional, current affairs |
| Discourse | Sentences strung with て/から | Cohesive paragraphs with basic connectives | Varied connectives, topic chaining | Extended structured discourse, rhetorical devices |
| Accuracy (grammar/ particles/ keigo) | Frequent errors, understood by sympathetic listener | Errors in complex structures, basic keigo | Rare errors, keigo mostly correct | Errors do not interfere; native-like register control |
| Vocabulary | General vocabulary, paraphrase | Broader, some circumlocution | Precise, some collocations/ idioms | Wide, precise, idiomatic, domain terms |
| Fluency/ pronunciation | Hesitations, accent interferes sometimes | Mostly smooth; accent noticeable | Smooth; accent rarely interferes | Natural pace; accent minor |
| Register | Mostly one register | Polite style stable | Shifts with cues; occasional slips | Switches fluently (plain, polite, keigo) |
Scoring output: one band per skill dimension, a global band (the lowest of function/accuracy/fluency, rounded down), plus a list of "to fix next" tags that feed the error bank (section 7.7).
Mapping (approximate): Advanced Mid ≈ B2, Advanced High ≈ C1-lower, Superior ≈ C1 and above (UNVERIFIED, see 1.4).

---

## 7. Writing syllabus

### 7.1 Register ladder

| Rung | Register | Features the learner must control | Typical task | Checks |
|---|---|---|---|---|
| R1 | Casual (LINE, friends) | Plain form, contractions (ちゃう, じゃん), sentence-final particles (ね, よ, かな), short sentences, emoji/ wording like (笑), no keigo | 3-5 message exchange, reply to an invitation | Naturalness; not too stiff; reduced forms correct |
| R2 | です/ます (polite everyday; blog, notice, social media, formal-neutral email) | Polite endings, moderate connectives, softening, ~と思います, 敬体 consistency | 200-300字 blog/ review; neutral email | No plain/polite mix; correct particles |
| R3 | だ/である (essay, editorial, report, 常体 written) | 論文調 (である style), nominalisation, passives for objectivity, ~と考えられる, ~ではないだろうか, no spoken contractions, no first-person assertion overload | 400-800字 opinion essay; 150-250字 summary | Style consistency; connectives; argument structure |
| R4 | Business email/letter (keigo + formula) | Sonkeigo/ kenjōgo, cushion words, formula slots (K-D), subject line, signature, concise structure | Request, apology, refusal, confirmation, follow-up email | Keigo errors; formula completeness; appropriateness to rank |
Register rewrite is the backbone exercise: the same content rewritten R1 ↔ R2 ↔ R3 ↔ R4 (T18). W6 A3 flags the Chinese-native tendency toward bookish kango-heavy writing and too many ~ことができる/~ている chains (UNVERIFIED practitioner view), so the tagger watches "over-kango" and "nominal chain" tags.

### 7.2 Genres and targets

| Genre | Length and time | Structure | Stage |
|---|---|---|---|
| Message (LINE/Slack) | 1-3 lines | Fast, informal | S0 |
| Business email | 80-200字, 10 min | Subject, greeting, purpose, details, request, closing, signature | S0-S3 |
| Opinion essay (意見文) | 400字 → 600字 → 800字; 35-50 min | Intro (position) → reasons/ examples → counter-argument (S2+) → conclusion (起承転結 or 序論・本論・結論) | S1-S3 |
| Summary (要約) | 150-250字 from 1,000-1,500字 | Thesis → key support → conclusion; no opinion; paraphrase not copy | S1-S3 |
| Report (報告書) | 300-600字 | Conclusion first, facts vs opinion, headings | S2-S3 |
| Description of a graph/ data | 200-300字 | Trend verbs, comparison patterns (C17) | S2 |
| Free writing journal | 3-5 sentences daily micro | Any | all |
Prompt design: LLM-generated topic with a role, an audience, a length and a deadline; model answer produced after the learner's draft (W1 section 8: model-text and rewrite).

### 7.3 Genkō yōshi conventions (manuscript paper; for the optional paper modality and for the "genkō-aware" typed essay)

Standard conventions (paraphrased from common teaching rules; UNVERIFIED against an official source):
- Paper: 400 squares (20×20) in the classic format; a title occupies the first line (start 2-3 squares in), the writer's name the second line (right-aligned, one square left at the end); the body starts on the line after (or one line later).
- Each paragraph begins with one empty square (indent).
- Each punctuation mark takes one square; a line must not begin with 、。」）, so move the mark to the final square of the previous line (or in the margin) (kinsoku rule).
- Horizontal writing: Arabic numerals (two digits per square) are normal; vertical writing uses kanji numerals.
- Small kana (っ, ゃ, ゅ, ょ) take their own square, in the upper right corner of a square in vertical writing and lower left in horizontal writing (rule varies by format).
- Dialogue in 「」 starts a new line; a quote inside 「」 uses 『』; ellipsis occupies two squares (……), dash two squares (――).
- Question and exclamation marks are normally avoided in formal essays; if used, followed by a blank square.
- Long vowel mark ー in horizontal writing; in vertical writing it is written vertically.
App implications: a typed "genkō grid" view for 400/800字 essays with automatic kinsoku and a counter that reports character count the way exam rubrics count (spaces and punctuation counted). The app should treat the paper modality as optional: handwritten kanji is not required (4.1).

### 7.4 Punctuation and typography

- Use 、 and 。 as the default in horizontal writing, except in scientific documents that conventionally use ， and ． (point out the difference, not teach both).
- Place 、 after a conjunctive adverb at the head of a sentence (しかし、), after long adverbial clauses and before a long main clause, and to avoid misreading (comma-before-and-after in strings of hiragana). Do not insert 、 mechanically at every clause boundary (common in translation-ese).
- Parentheses full-width in formal writing; numbers and Latin letters half-width in horizontal writing; avoid the "!" and "?" in essays; no emoji in R3/R4.
- Quotation: 「」 with the reporting verb afterwards (と述べた), never with Western quotation marks in R3.
- Lists: ・ or numbered (1)(2) for report; sentence endings of items consistent.

### 7.5 Connective bank (spoken vs written equivalents; teach pairs)

| Function | Spoken / casual | Written / formal | Notes |
|---|---|---|---|
| Contrast | でも, だけど, けど | しかし, だが, ところが, 一方, とはいえ | ところが = surprising contrast |
| Addition | それに, あと | また, さらに, しかも, そのうえ, なお | |
| Reason | だから, なので | したがって, そのため, ゆえに, なぜなら~からだ, というのも~からだ | |
| Concession | たしかに~けど | たしかに~が、しかし, もちろん~が | cluster C03 |
| Result | それで | その結果, こうして | |
| Conversion | ところで, じゃあ | さて, では, ところで | |
| Summary | つまり, 要は | 要するに, 結局, このように, 以上のように | |
| Example | たとえば | 例えば, いわば, すなわち | |
| Emphasis | とくに | とりわけ, なかでも, 特に | |
| Hypothesis | もし, もしも | 仮に, 万が一 | |
| Order | まず, 次に, それから | まず第一に, 第二に, 最後に | |
Cards: connective cloze (choose), connective repair (the paragraph has the wrong logic marker), and "connective count" audits for essays (minimum 5 distinct connectives at S2).

### 7.6 Writing task feedback design (W1 sections 4 and 8)

- LLM feedback is focused: at most 3 error categories per piece, with a metalinguistic note (rule), a corrected example, and a required revision (W1 principle 5).
- A "model answer" is shown after the learner's revision. The learner can re-write one paragraph at a different register (T18).
- Each tagged error spawns an error-bank item (a cloze version of the learner's own sentence) scheduled by FSRS in the W state.
- Plateau detector (W1 section 6): if the same tag recurs in more than 3 pieces, escalate to a targeted drill (cluster cards or grammar contrast) and note it on the heat map.

### 7.7 Error categories for tagging (app taxonomy, 32 tags)

| Group | Tag | Example idea |
|---|---|---|
| Orthography | OR-kanji-choice | wrong kanji for a homophone (保証/保障) |
| | OR-okurigana | 行なう vs 行う; 表わす vs 表す (variants listed by the standard) |
| | OR-simplified | simplified or traditional form used (e.g. 门, 书, 车) |
| | OR-kana | wrong kana usage, e.g. long vowel (おう/おお), じ/ぢ, づ |
| | OR-katakana | loanword spelling (ヴァ, ウィ; long vowel) |
| | OR-ime | IME conversion error left uncorrected |
| Punctuation | PU-comma | comma overuse/ misplaced |
| | PU-format | wrong punctuation or quotation marks |
| Grammar | GR-particle | は/が, に/で, を with intransitive |
| | GR-conj | conjugation error, te-form, potential |
| | GR-trans | transitive/intransitive mismatch (開く/開ける) |
| | GR-voice | passive/ causative/ causative-passive misuse |
| | GR-aspect | ている/ てある/ ておく misuse |
| | GR-pattern | wrong or unnatural N2/N1 pattern (tag with G-id, e.g. G054) |
| | GR-nominal | の/こと nominalisation; noun-phrase chain too long |
| | GR-tense | tense/ mood mismatch in subordinate clauses |
| Lexis | LX-collocation | verb-noun mismatch (3.7) |
| | LX-false-friend-zh | Chinese hanzi meaning transfer (4.7) |
| | LX-wasei | English/German-based loan misuse (3.5) |
| | LX-register-word | word too casual/ too bookish for the register |
| | LX-over-kango | stacked kango where a verb phrase is natural |
| Register / style | RG-mix | plain/polite mixing within a text |
| | RG-keigo-wrong | sonkeigo/ kenjōgo confusion |
| | RG-keigo-double | double honorific |
| | RG-casual-in-formal | spoken contraction in formal writing |
| | RG-stiff-in-casual | overly formal in casual message |
| Cohesion and discourse | CD-connective | missing/ wrong logical connector |
| | CD-translation | translation-ese order or phrasing |
| | CD-ellipsis | ambiguous omitted subject/topic |
| | CD-structure | paragraph structure, no claim hierarchy |
| Pragmatics | PR-directness | refusal/ request too direct; missing cushion |
| Task | TK-length-or-content | under/over length; off-topic |
The same tags are used for spoken errors (transcribed) with the prefix SP- for pronunciation (SP-accent, SP-mora, SP-devoice), which feed pitch/mora drills.

---

## 8. Task-type catalogue (about 50 types)

Legend: Skill = R (reading), L (listening), S (speaking), W (writing). Modality = screen, audio-only (hands-free), paper (handwriting/ genkō). Session = micro (2-5 min), deep (30-60 min), both. Auto = auto-gradable: yes (deterministic), partial (needs ASR/LLM or self-rating step), no (human/ self-rated). Items marked * are Chinese-native priorities (W6 A4).

| Id | Task type | Skill | Modality | Session | Auto | Notes |
|---|---|---|---|---|---|---|
| T01 | Reading-first kanji card (KJ1)* | R (S) | screen; audio-only variant by speaking | micro | yes | typed kana or spoken; accent shown on reveal |
| T02 | Audio-to-kanji choice (KJ2) | L→R | screen | micro | yes | homophone distractors |
| T03 | Jukujikun / rendaku reading (KJ5-6)* | R | screen | micro | yes | rule note on reveal |
| T04 | Heteronym in context (KJ7)* | R | screen | micro | yes | |
| T05 | Vocabulary recognition in sentence (V1) | R | screen | micro | yes | |
| T06 | Vocabulary listening card (V2) | L | audio-only, screen | micro | yes | |
| T07 | Pitch-pattern card (choose type, mark drop)* | L/S | screen, audio-only choice | micro | yes | particle test |
| T08 | Minimal-pair identification (HVPT)* | L | audio-only, screen | micro | yes | pitch, long/short, geminate; multi-voice |
| T09 | Contour card: say the word, compare contour* | S | screen | micro | partial | pitch track overlay; feedback not a score |
| T10 | Conjugation-accent card | S/R | screen | micro | partial | uses accent data |
| T11 | Compound-accent card | S/R | screen | micro | partial | data-derived |
| T12 | Phrase-contour shadowing | S | screen | both | partial | Sh3 |
| T13 | Speech sample with checked words | S | screen, audio-only | deep | partial | ASR + 10 target words |
| T14 | Cloze grammar production (typed) | W/R | screen | micro | yes | G-id tagged; accepts alternates |
| T15 | Contrast pair choice (confused-with)* | R | screen | micro | yes | e.g. G001 vs G002 |
| T16 | Sentence ordering with ★ blank | R/W | screen | micro | yes | N1 sentence-composition style |
| T17 | Keigo transform (K2) | W/S | screen, audio-only | both | partial | LLM checks; rule-based for core pairs |
| T18 | Register rewrite (R1↔R4) | W | screen | deep | partial | LLM judge + rubric |
| T19 | Error spotting and fixing | R/W | screen | micro | yes | one planted error |
| T20 | Collocation production (noun→verb) | W/S | screen | micro | yes | |
| T21 | Mimetic scene card* | R/S | screen, audio-only | micro | partial | choose, then describe |
| T22 | Yojijukugo reading/ cloze | R | screen | micro | yes | |
| T23 | Katakana loan production (source language → JA form) | W/S | screen | micro | yes | German/English hint |
| T24 | Dictation (D1-D6)* | L/W | screen | both | yes | normalisation table |
| T25 | Fix-the-transcript | L/R | screen | deep | yes | |
| T26 | Quick response (即時応答 style) | L | audio-only, screen | micro | yes | pick the natural reply |
| T27 | Aizuchi listening (function identification)* | L | audio-only, screen | micro | yes | |
| T28 | Aizuchi production (insert at pauses) | S/L | audio-only | micro | partial | recorded response |
| T29 | Contraction decoding (spoken→full form) | L/W | audio-only, screen | micro | yes | |
| T30 | Pragmatic inference listening | L | audio-only, screen | both | yes | |
| T31 | Pause-shadowing / lag shadowing (Sh1-2) | S/L | audio-only | both | no | self-rated or ASR proximity |
| T32 | Timed reading with comprehension | R | screen | deep | yes | chars/min plus questions |
| T33 | Information retrieval (flyer/table) | R | screen | micro | yes | JLPT 情報検索 style |
| T34 | Integrated reading (two texts) | R | screen | deep | yes | |
| T35 | Summary in 3 sentences | R/W | screen | deep | partial | LLM + key-point match |
| T36 | Retell in 60 s | S/R | audio-only, screen | both | partial | key-point coverage by LLM |
| T37 | 4/3/2 solo | S | audio-only | both | partial | WPM and pause metrics |
| T38 | Opinion monologue (PREP, 2 min) | S | audio-only, screen | both | partial | rubric 6.4 |
| T39 | LLM role-play (voice): refusal, persuasion, meeting | S/L | audio-only, screen | deep | partial | goal-based success |
| T40 | Phone role-play and phone cloze | S/L | audio-only | both | partial | K-E |
| T41 | Business email writing with feedback | W | screen | deep | partial | slots K-D |
| T42 | Opinion essay 400-800字 | W | screen, paper | deep | partial | genkō counter; 3 tags per piece |
| T43 | Genkō formatting card (kinsoku, indent) | W | screen, paper | micro | yes | |
| T44 | Connective choice / repair | W/R | screen | micro | yes | |
| T45 | IME homophone selection (KJ10)* | W | screen | micro | yes | |
| T46 | Same-character-different-meaning (KJ8) and shinjitai trap (KJ9)* | R | screen | micro | yes | |
| T47 | N1 mock section (timed, JLPT shape) | R/L | screen | deep | yes | sections per 0 and 5.6 |
| T48 | Error-bank re-test (learner's own errors) | W/S | screen | micro | partial | cloze from own sentences |
| T49 | Extensive reading with one-tap capture | R | screen | deep | no | adds cards; reading log |
| T50 | Extensive listening episode (audio-only) | L | audio-only | deep | no | 15-30 min; spoken checks |
Keigo card subset (K1-K8, supplements the list): K1 verb-pair production, K2 keigo transform (= T17), K3 who-is-raised/ who-is-lowered diagram choice, K4 email-slot cloze, K5 phone cloze (audio), K6 double-honorific error spotting, K7 role-play (= T39), K8 cushion-phrase selection.
Auto-grading notes: yes = string or choice match with normalisation tables (kana/ kanji variants, contractions); partial = auto pre-check plus LLM/ASR judgement with learner override; no = no grading, only logging. For FSRS the rating in partial tasks is derived from rubric thresholds, and the learner may adjust the rating (W1: no overconfidence in AI scoring).

---

## 9. Twelve-week sample plans

### 9.1 Shared calendar of focus (both profiles; Grow goes deeper)

| Wk | Grammar clusters (ids) | Vocab domain / mimetic set / kanji | Listening | Speaking | Writing | Milestone |
|---|---|---|---|---|---|---|
| 1 | C03 concession (G019-G036), keigo K-A/K-B | News and politics; mimetics A+B; jukujikun set 1 | Contractions set 1 (T29), N2→N1 level check | P1 accent types; 4/3/2 first run | R2 email (です/ます), error tags baseline | Diagnostic done; heat map set |
| 2 | C05+C06 (G054-G075) | Economy; mimetics C; rendaku intro | News dictation D1-D2 | Opinion with 2 reasons (T38) | 400字 draft (R3) | First essay feedback loop |
| 3 | C09 obligation (G100-G113), K-C | Society and law; yojijukugo 1-25 | Interviews; fillers | P2 minimal pairs; retell | Summary 150字 | Keigo core 15 verbs produced |
| 4 | C10 negation (G114-G130) | Science; mimetics D1 (emotion); heteronyms | Aizuchi set; Kansai 1 | Polite refusal role-play | Refusal email (R4) | Mini-diagnostic (10 min) |
| 5 | C07 + C08 emphasis, feeling (G076-G099) | Culture; mimetics D2; yojijukugo 26-50 | Lectures 5-8 min | P3/P4 contour + verb accent | 600字 essay | Lecture summary ≥ 70 % |
| 6 | C04 conditional (G037-G053) | Business; katakana business set | Casual conversation, contractions set 2 | Persuasion role-play | Report 300字 | N1 mock reading (timed) |
| 7 | C01 + C02 cause, premise (G001-G018) | Everyday and emotion; collocations 40 | Phone calls (K-E), dictation D3-D4 | P5 compound accent; presentation 2 min | Email thread (R4) | Phone role-play passed |
| 8 | C13 + C14 sequence, occasion (G158-G184) | Environment, health; yojijukugo 51-80 | Podcast excerpts; Kansai 2 | Mid OPI-style self-test | 600-800字 essay | Mini-diagnostic; OPI self-test 1 |
| 9 | C15 + C16 topic, basis (G185-G213) | Work and school; collocations 40 | News at 1.15×; D5 | P6 phrase contour; retell 90 s | Summary 200字 + critique | Reading 350 chars/min on editorial |
| 10 | C17 + C18 + C20 (G214-G235, G250-G261) | Mimetics E+F+G; yojijukugo 81-108 | Drama-style speech; pragmatic inference | 3-min presentation + Q&A | 800字 essay with counterargument | Essay at S2 criteria |
| 11 | C11 + C12 + C21 (G131-G157, G262-G271), C19 recognition (G236-G249) | Katakana set 3; collocations 40 | N1 mock listening (timed) | Meeting simulation | Register rewrite R1-R4 | Mock listening ≥ 65 % |
| 12 | Review of all A items; contrast cards | Own weak bands | Full dictation D6 | OPI self-test 2 | Portfolio piece (R3 + R4) | Full N1-style mock, diagnostic re-run |
Cluster ids refer to section 2. Grammar items are drawn from each cluster by priority (A first). At 3 new patterns per day Grow introduces about 250 of the 285 items in 12 weeks (the calendar above maps all clusters except C22, which runs in parallel from week 1 via the listening track); Maintain at 1 per day introduces about 80 (A items first), so it covers the calendar's clusters only through their A items and continues in the next block.

### 9.2 Weekly minutes per skill (SRS time included in the skill that the card trains)

Grow-to-N1 profile (about 7.0 h per week; 60 min/day average with two deep sessions of 45-60 min and daily micro-blocks):
| Wk | R | L | S | W | Mock/ review | Total (min) |
|---|---|---|---|---|---|---|
| 1-3 | 110 | 120 | 80 | 60 | 50 | 420 |
| 4 | 100 | 120 | 90 | 60 | 50 (mini-diagnostic) | 420 |
| 5 | 110 | 110 | 90 | 70 | 40 | 420 |
| 6 | 120 | 110 | 80 | 60 | 60 (mock reading) | 430 |
| 7 | 100 | 120 | 90 | 70 | 40 | 420 |
| 8 | 100 | 110 | 100 | 70 | 50 (OPI self-test) | 430 |
| 9 | 110 | 120 | 90 | 60 | 40 | 420 |
| 10 | 100 | 110 | 90 | 80 | 40 | 420 |
| 11 | 100 | 120 | 90 | 60 | 60 (mock listening) | 430 |
| 12 | 100 | 100 | 100 | 70 | 80 (full mock, diagnostic) | 450 |
Skill-time split rationale: listening and speaking get the larger shares because the documented gap for this profile is receptive speech decoding and spoken production (W6 A6), and reading gets less because kanji transfer is strong; SRS time is part of these numbers (W1 four-strands balance, W1 principle 6).

Maintain profile (about 2.3 h per week; 20 min/day average, one 30-minute deep session):
| Wk | R | L | S | W | Mock/ review | Total (min) |
|---|---|---|---|---|---|---|
| 1-3 | 30 | 45 | 25 | 20 | 20 | 140 |
| 4 | 30 | 40 | 25 | 15 | 30 (mini-diagnostic) | 140 |
| 5-7 | 30 | 45 | 30 | 20 | 15 | 140 |
| 8 | 25 | 40 | 35 | 20 | 20 (OPI self-test) | 140 |
| 9-10 | 30 | 45 | 30 | 20 | 15 | 140 |
| 11 | 25 | 50 | 30 | 20 | 15 (mock listening, 20 min part) | 140 |
| 12 | 25 | 40 | 30 | 20 | 25 (half-mock, diagnostic) | 140 |
Maintain rules: new items per day 3-5 vocab and 1 grammar (3.3); skip C and most B grammar; only one writing piece every 10 days; micro sessions guaranteed completable in 2-5 minutes; audio-only episodes replace screen listening when possible (W4).
Daily shape (Grow): 1) morning micro: SRS reviews (10-15 min); 2) commute/ gym audio-only episode (20-30 min); 3) evening deep session (45-60 min) with a rotating skill emphasis (Mon: reading/ vocabulary, Tue: listening, Wed: speaking, Thu: writing, Fri: mixed + review, weekend: mock/ extensive input).
Progress rule: if a cluster's cells drop below 80 % retrievability, the app pauses new items in that cluster and schedules contrast cards (W1 interleaving).

---

## 10. Diagnostic: 40-minute placement test blueprint

Aim: estimate skill × cluster states for the heat map and the starting stage (S0-S3) and seed FSRS. This extends W6 D1 (which lists the same six sections) and gives item counts, adaptive rules and scoring. Optional pre-step (2 minutes, not counted): 12 can-do self-ratings (3 per skill).

### 10.1 Sections

| # | Section | Minutes | Items | Content |
|---|---|---|---|---|
| 1 | Vocabulary breadth (yes/no with pseudo-words) | 5 | 60 (48 real words across B6-B10, 12 pseudo-words) | Tap "know / don't know"; 12 items per band (B6-B10); pseudo-words detect over-claiming |
| 2 | Kanji reading and homophones | 4 | 16 | 4 reading-first, 4 jukujikun/ rendaku, 4 heteronym-in-context, 4 IME homophone |
| 3 | Grammar and keigo | 8 | 24 | Level A: 12 N2-type items (cloze/ choice/ ordering); Level B: 12 N1-type items; includes 6 contrast items, 4 ★ ordering, 2 keigo transform choices, tagged by cluster |
| 4 | Reading (speed and comprehension) | 7 | 1 passage + 5 questions + 1 retrieval item | Passage 900-1,100字 chosen by branch (N2-level or N1-level); 4 content questions + 1 inference; measures chars/min; 1 flyer retrieval item (60 s) |
| 5 | Listening | 8 | 12 items + 1 dictation | 3 quick-response, 2 point comprehension, 1 summary comprehension, 4 minimal-pair/ pitch/ long-short, 2 casual reduced speech items (contractions), plus a 10-second dictation of reduced speech |
| 6 | Speaking (recorded) | 5 | 3 read-aloud sentences + 1 prompt | Read-aloud: rendaku, long vowels, geminates, accent; 60 s opinion prompt; ASR + rubric (6.4) |
| 7 | Writing | 3 | 3 | 2 register rewrites (translation-ese → natural; casual → polite) and a 3-sentence email opening in keigo |
Total 40 minutes; no breaks; each section has a timer and a "skip" with a penalty. A voice-first path exists for users in audio-only mode (sections 1, 5, 6 can be done hands-free).

### 10.2 Adaptive rules

- Section 1: staircase over bands. Start at B7; if ≥ 10 of 12 real-word claims at the band are "known" and pseudo-word false-alarm rate < 2 of 12, go up a band for the next 12 words; if ≤ 6 of 12, go down. Stop when two bands have been probed in both directions, then estimate the "90 % known" band edge. Remaining items are filled from the nearest band.
- Section 3: start with 4 N2-type items. If ≥ 3 of 4 correct, move to N1-type items (A-priority clusters first). If ≤ 1 of 4 correct, stay at N2 and add 4 "contrast" items for the learner's failed clusters. Early stop at the level: after 3 consecutive wrong at one level, stop that cluster branch.
- Section 4: pick the passage by a composite of sections 1 and 3 (above 65 % → N1 editorial, otherwise N2-level essay). Speed is recorded as time to first "done" tap; comprehension counted separately; speed counts only if comprehension ≥ 60 %.
- Section 5: start with N2-speed items (0.9×). If the first 3 items are ≥ 2 correct, step to N1 speed (1.0×) and add fast items (1.15×); if the learner plays any audio twice, mark "replay used" (counted at half credit). Use at most 2 replays in the whole section.
- Section 6: if the read-aloud ASR confidence is below a threshold on all 3 sentences, mark S0 and skip the opinion prompt complexity (use a simpler prompt).
- Global: a no-answer ("I don't know") is allowed and is scored as 0 but not as a penalty on speed. Item order is randomised within the section, except for the staircase flow.

### 10.3 Scoring to the heat map

- Every item carries (skill, cluster, band, level, task id, expected time). A response yields (correct, time, confidence/replay flags).
- Cell posterior: for each (skill × cluster) the app keeps a Beta posterior; prior from can-do self-rating (weak prior, equivalent to 2 pseudo-observations). Each item updates it with weight 1 (full), 0.5 (replay or low confidence). A cell with fewer than 2 observations shows as "unknown" (hatched), and gets probed in the next mini-diagnostic.
- Stage assignment per skill: the highest stage whose threshold cells are met: S1 if N2-level accuracy ≥ 80 % and N1-level accuracy ≥ 45 %; S2 if N1-level accuracy ≥ 60 % and speed target for S1 met (reading ≥ 300 chars/min with ≥ 70 % comprehension); S3 if N1-level accuracy ≥ 75 %, S2 speed met and no A-cluster below 60 %. Speaking and writing stages come from the rubric (6.4, 1.5) with a conservative rule: the stage is the minimum of the AI rating and the self-rating plus one.
- FSRS seeding: items answered correctly and quickly (≤ 6 s for recognition) start with stability about 30 days (estimate); correct but slow (> 12 s) about 10 days; wrong → new. Mark seeded items "diagnostic-seeded" so that their intervals can be revised after the first real review (W1: FSRS parameters re-fit from the learner's log).
- Output: heat map (skill × cluster), vocabulary band estimate (the lowest band with < 90 % known), a reading speed value, a ranked gap list (A-priority cells first), and a recommended profile (Grow or Maintain) with a suggested stage.
- Retest: 10-minute mini-diagnostic every 4 weeks (sections 1, 3, 5 shortened, plus 1 writing item), full re-test at week 12.

---

## 11. Sources, URL list and open issues

URLs actually opened in this run (status):
- Wikibooks JLPT guide (community, possibly outdated; N1 listening 60 min and 170 min total): https://en.wikibooks.org/wiki/JLPT_Guide/About_JLPT
- Wikipedia JLPT page (N1 110 + 55 = 165 min; 100/180, 19/60 per section; IRT scaled scores; CEFR table, N1 142-180 = C1; garbled table): https://en.wikipedia.org/wiki/Japanese-Language_Proficiency_Test
- migii JLPT timing page (N1 165 min, N2 155 min): https://migii.net/en/blog/jlpt-time-information
- italki N1 page (N1 110 + 60 = 170 min; descriptive only; no task names): https://www.italki.com/en/blog/jlpt-n1
- JEES JLPT site (reachable; lists the 2nd JLPT 2026 on 6 December 2026 and links to test info): https://info.jees-jlpt.jp/ ; pages at https://info.jees-jlpt.jp/what and https://info.jees-jlpt.jp/info/2026-2jisshiannai.html (second not opened).
- Official JLPT pages (all returned a maintenance notice, so nothing could be verified): https://www.jlpt.jp/e/about/outline.html ; https://jlpt.jp/e/guideline/testsections.html ; https://jlpt.jp/e/guideline/results.html ; https://www.jlpt.jp/samples/forlearners.html ; https://www.JLPT.jp/samples/sample2018/pdf/N1L.pdf
- Not fetched, recommended for the build stage: Agency for Cultural Affairs keigo guideline (K-C); JF Standard (W6 note: blocked); ACTFL OPI guidelines and crosswalk to CEFR; Makino and Tsutsui Dictionary of Advanced Japanese Grammar as a checklist (W3 section 1.3).

Open issues the app builder should resolve before relying on figures:
1. N1 listening duration (55 vs 60 min) and the sample distribution of task items; re-check jlpt.jp or JEES.
2. All speed numbers (chars/min, mora/s) and all review-ratio estimates (3.3): measure from the learner's own logs after 4-6 weeks.
3. Accent data licensing (W3 section 1.2): the example accent numbers in 6.3 (橋, 箸, 端, 雨, 飴, 花, 鼻, 神, 紙, 秋, 飽き) must be verified against the dictionary data before they appear in cards.
4. Yojijukugo ZH tags, jukujikun, false-friend and homophone lists: my judgement; a validation step (JMdict + a second dictionary + human review) is needed.
5. Grammar list levels (N2/N1) are approximate; there is no official list since 2010.
6. The OPI rubric is paraphrased from general knowledge of the ACTFL framework and has not been checked against the official guidelines.

Facts about the user from memory used here: none beyond the brief (profile and goals as provided).
