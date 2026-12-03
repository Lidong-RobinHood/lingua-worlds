# W13: Fun, engaging and easy to memorise (encoding aids + engagement layer)
Date: 2026-12-02. Scope: JA (N2->N1), FR (B1->B2), learner with native Chinese/German/English. Builds on W1 sections 2 and 10 and W4 habit design (not repeated: testing effect, FSRS, SDT basics, Sailer & Homner headline numbers, Lally, streak A/B).
Evidence tags: [V] = verified this session by fetching a page (URL given); [U] = from memory/not verified, treat with caution. PMC/PubMed/Nature pages were mostly blocked (captcha), so some primary papers were read via mirrors or reports.

---
## 0. Key findings in one screen
1. Mnemonics (keyword, loci, imagery) work, but mostly for novices and for concrete, arbitrary form-meaning links. For an N2/B1 learner the real gain is on the stubborn minority: leech items, abstract words, readings, gender, false friends. So: attach mnemonics selectively (first encounter for known-hard categories, otherwise after lapses), not on every card.
2. Mnemonics and retrieval are complementary, not alternatives. Miyatsu & McDaniel 2019 found two rounds of retrieval practice did not beat restudy for Lithuanian-English pairs unless combined with a keyword mnemonic [V]. So: mnemonic + spaced retrieval, always.
3. Self-made beats supplied. WordCraft (2026 preprint, N=48 and N=20): self-generated cues were recalled better than peer-made after 7 days (free recall 6.25 vs 4.20) [V]. LLM-generated cues alone are roughly as good as manual ones in a small study but not better (SmartPhone) [V]. Design: LLM proposes 3 options, learner picks/edits/writes; this keeps the generation effect.
4. Self-reference (personal sentences) is one of the cheapest big wins: d = 0.65 vs semantic encoding, 0.35 vs other-person reference (Symons & Johnson 1997) [V].
5. Gamification: small positive overall; points/levels/leaderboards raise quantity not quality or intrinsic motivation (Mekler 2017) [V]; in Sailer & Homner 2020 the fiction moderator was significant only for behavioural outcomes, social interaction for motivational (subsplit) and behavioural [V]. So: put fun in story, content variety, collection and play formats, not in point inflation.
6. The "85% rule" is a mathematical result for binary-classification learners trained with gradient descent; the authors state testing it in humans is future work [V]. Use ~80-90% success as a sensible heuristic, not a law; FSRS default retention (0.9) already lands there for reviews.
7. A story is the best vehicle for fun in a solo, screen-light app: it carries the audio episodes, the personal-sentence slots, the mascot and the collection layer, and it gives curiosity gaps ("what happens next?") that do not rely on streak guilt.

---
## 1. EVIDENCE TABLE (technique -> effect / strength -> best use -> caveats)
Strength scale: S strong (meta-analysis/replicated), M moderate, W weak/preliminary, C contested.

| Technique | Effect / evidence | Strength | Best use in this app | Caveats |
|---|---|---|---|---|
| Keyword method (Atkinson & Raugh 1975) | Russian vocab, 52 undergrads, keyword vs control: immediate 72% vs 46%; delayed (30-60 d, mean 43 d) approx 43% vs 28% (scanned table partly garbled) [V] https://apps.dtic.mil/sti/pdfs/AD0787843.pdf (the 1974 technical report; journal version 1975 J Exp Psych: Human Learning & Memory 104(2)). | S for novices, concrete words | FR/JA new words with arbitrary sound-meaning link; kun'yomi of jukujikun-like oddities; French false friends via a story | Lab, adult novices, short delay. Works worse for abstract words, and when the learner already has a rich semantic network (intermediate+) [U for exact moderator sizes]. Mnemonic is a scaffold to retrieval, not a replacement. |
| Keyword + retrieval practice | Keyword mnemonic made retrieval practice effective at 48 h / 1 week; keyword-mediated retrieval more accurate [V] Miyatsu & McDaniel 2019, Memory & Cognition 47:1328 https://link.springer.com/content/pdf/10.3758/s13421-019-00936-2.pdf | M (3 experiments) | Pair mnemonic with the first 2-4 spaced retrievals | 40 Lithuanian pairs, novices. |
| Laboratory L2 vocab training review | Training that only links L1 to L2 form (massed repetition) is generally ineffective; becomes effective when paired with form-meaning strengthening e.g. spaced retrieval or learner-produced semantic elaboration [V] Rice & Tokowicz 2020, SSLA 42(2) https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/review-of-laboratory-studies-of-adult-second-language-vocabulary-training/18F0A5D1FFC829CE05931B2EEE83124A | M-S | Justifies "elaborate then retrieve" | Abstract only read. |
| Method of loci / memory palace | Stanford/Donders (Dresler et al., Neuron 2017): 51 non-athletes, 6 weeks of daily online training, recalled almost as many words as memory athletes; effect similar at 4 months [V] https://med.stanford.edu/news/all-news/2017/03/memorization-tool-bulks-up-brains-internal-connections.html | M for ordered lists of words | Ordered sets: months/days/counters lists, 20-word thematic sets, JLPT grammar-pattern families, French irregular verb families | Evidence is for native-language word lists, not L2 form-meaning links per se. Costly setup (building palaces); use as optional "Palace Mode" for a set, not default. |
| Dual coding / imagery (Paivio) | Concrete, imageable words are remembered better than abstract; word+picture beats word alone [U: Paivio 1971/1986; widely replicated] | S (concrete nouns) | Picture-word cards for concrete nouns; image for scenes of abstract words (a scene, not an icon) | Little extra gain for abstract words; a mismatched picture can hurt. Fluent Forever (Wyner) popularised picture-only cards [U]; evidence is practitioner-level for this exact format. |
| Self-reference effect | Meta-analysis: self-reference vs semantic encoding d = 0.65; vs other-reference d = 0.35; mechanism: elaboration plus organisation [V] Symons & Johnson 1997, Psych Bull 121(3) (read via https://scispace.com/pdf/the-self-reference-effect-in-memory-a-meta-analysis-420gaemnqu.pdf) | S | "My sentence" slot: personal example using the learner's own job (procurement, matcha), people, places, plans | Smaller when comparison task already elaborates; relies on well-formed target sentence (LLM must check grammar). |
| Generation effect | g approx. 0.40 across 86 studies (Bertsch 2007, quoted in W1) [W1] | S | Learner fills the mnemonic, completes cloze, picks image; typed answers | Only helps if generation succeeds; errors need feedback. |
| Elaborative encoding / depth | Levels of processing (Craik & Lockhart 1972) and elaborative interrogation: why/how questions improve retention [U] | M-S | "Why does this fit?" mini-prompt on nuance pairs (JA: に/で; FR: imparfait/passé composé) | Slows reviews; use at first encounter and after lapse only. |
| Testing + feedback loop | See W1 s2. Hypercorrection: confident errors are corrected well [W1] | S | Confidence tap before feedback; surprise feedback ("you were sure, but...") | Already in spec. |
| Bizarreness / humour | Bizarre imagery helps only with mixed lists (distinctiveness), not when all items bizarre; some work finds no effect [V, overview page only] https://en.wikipedia.org/wiki/Bizarreness_effect ; McDaniel & Einstein 1986 distinctiveness account [V via same page] | W-C | Use sparingly: one surprising/funny image per set; humour in mnemonics mainly aids motivation and attention | Do not rely on shock imagery. Humour benefits for L2 vocabulary are [U]. |
| Emotional arousal | Emotionally arousing items often remembered better (enhancement via amygdala-hippocampal modulation) [U for L2-specific effect sizes] | M | Stories with stakes (mystery, awkward dating, missing the last train) | Negative arousal can narrow attention; keep mild and playful. Arousal helps the arousing item, not neighbours. |
| Song / rhythm | Ludke, Ferreira & Overy 2014 (Memory & Cognition 42:41): N=60, 20 Hungarian phrases, singing vs speaking d=0.75 on immediate spoken recall, vs rhythmic speaking d=0.95 on a 20-min delayed conversation task; no differences on recognition/English recall; MANOVA p=.07; adult beginners [V] https://ferreiralab.faculty.ucdavis.edu/wp-content/uploads/sites/222/2015/05/Ludke-et-al.-2014_SingingForeignLanguage_Mem-Cog.pdf | W-M | Short original jingles/chants for closed sets: JA counters, particles, kana-sound groups, FR verb endings, nasal contrasts, numbers 70-99 | Only 20-min delay; small N; phrases not words; do not generalise to every item. Not lyric reproduction: use original chants. |
| Gesture / enactment | Iconic gestures improved retention in short and long term (18 adults, 92 artificial words, free recall ~60 days) [V] Macedonia & Mueller 2016, Front Psychol 7:953 https://frontiersin.org/articles/10.3389/fpsyg.2016.00953/full ; German primary-school EFL: self-performed gestures improved translation and free recall, equal to pictures, benefits up to 6 months [V; authors/year not shown in fetch, J. Educational Psychology Review-style paper at https://link.springer.com/10.1007/s10648-020-09527-z] | M | Verbs, directions, emotion words; "Do the move" prompt for physical verbs (open, push, climb); optional | Artificial words/children; abstract-word gain mixed. Commuters may not gesture: make it opt-in "tiny gesture/finger trace". Kanji finger-tracing = writing enactment [U]. |
| Contextual / story-based learning | Narrative context aids organisation and recall [U general]; for L2, reading-while-listening stories and graded readers drive incidental acquisition [W1 s3]. Narrative game fiction: effect only on behavioural outcomes in Sailer & Homner [V] | M | Story arc ties words to a scene; mnemonic stories double as micro-narratives | Fiction value depends on quality and continuity; weak "dose" fails (Sailer 2017: story alone did not raise meaningfulness) [V]. |
| LLM-generated keyword mnemonics | SmartPhone (arXiv 2305.10436): GPT-3 verbal cues + DALL-E 2 images, 72 MTurk novices (English L1, German words), short-term only; no significant benefit of verbal cue over keyword alone (p=.96), no significant difference auto vs manual (p=.62) or with image (p=.35); authors: cannot yet match manual [V] https://arxiv.org/pdf/2305.10436 . Overgenerate-and-rank (arXiv 2409.13952): GPT-4 cues for 60 SAT words, 13 raters; LLM cues rated more imageable and coherent; ratings only, no memory test; low inter-rater agreement; learners' preferences highly individual [V] https://arxiv.org/html/2409.13952 . WordCraft (arXiv 2602.00762): scaffolding that keeps learner constructing cues beat chat-LLM and flashcards at 7 days; LLM issues: weak phonetic links, mismatched personal associations, safety filters blocking memorable violent imagery, image-gen mistakes [V] https://arxiv.org/pdf/2602.00762 | W (preliminary) | LLM = suggestion engine and checker, not authority | No evidence of long-term benefit for self-paced users; quality varies per word; hallucinated etymology risk. |
| Kanji component mnemonics (Heisig/WaniKani) | Wide user adoption; peer-reviewed controlled evidence thin [U]. Heisig (RTK) targets meaning + writing, explicitly postponing readings; RTK2 addresses readings via primitive/phonetic families [U from catalog: https://uhpress.hawaii.edu/product/remembering-the-kanji-2-a-systematic-guide-to-reading-the-japanese-characters/ , title only]. | W-M (practitioner) | For a Chinese native: skip meaning stories, use readings mnemonics (s. 2.3) | Learner already knows ~many hanzi; Heisig stories mostly redundant. Risk: story that hijacks shape-meaning already known. |
| Gender colour/imagery coding (FR) | Colour-coding gender is a practitioner method (Fluent Forever) [U]; direct experimental support for colour coding in FR gender is limited [U]. Learning gender with noun is the robust part. | W | Show noun with article, colour-tinted card edge; image for the first 100 high-frequency exceptions | Colour alone cannot carry gender after B1; use endings rules (-tion, -age...) and per-noun images only for exceptions; ensure colour-blind-safe (use also icon/shape). |
| Interleaving / blocking for new words | Blocking beat interleaving for words (g=-0.39, W1 [V]) | S | Group related mnemonic sets (e.g. one palace room) when first learning | Do not interleave near-synonyms among NEW items. |
| Flow / difficulty ~85% | Wilson et al. 2019, Nature Communications 10:4646: optimal error rate approx. 15.87% for binary-classification tasks under gradient-descent learning; optimal accuracy shifts with noise (about 82% Laplacian, 75% Cauchy); no direct human experiments; authors list testing engagement at 85% as future work [V via https://escholarship.org/content/qt0v22s4g4/qt0v22s4g4.pdf?t=sdxgqm] | W for humans (strong for models) | Target 80-90% success in drills and games via item selection (heuristic) | Model-based; multi-class, batch and human memory differ. Don't present as "science says 85%". |
| Gamification overall | Sailer & Homner 2020 (see W1) [W1]. Element level: game fiction (narrative/avatars/world) significant for behavioural, not for cognitive/motivational; social interaction (competition/collaboration) significant for behavioural and, in the high-rigor subsplit, motivational; points/badges/leaderboards not tested as moderators [V] https://link.springer.com/article/10.1007/s10648-019-09498-w | M | Choose story + (optional) collaboration framing | Behavioural outcomes may reflect measurement during play. |
| Points/levels/leaderboards | Mekler et al. 2017 (N=273): each increased task quantity (levels/leaderboard more than points); no effect on tag quality, intrinsic motivation or competence [V] https://glassmanlab.seas.harvard.edu/annotated_works/mekler17.pdf | M (single task) | Use as light feedback only | Single online task, short term. |
| Badges + leaderboard + graphs vs avatar+story+team | Sailer, Hense, Mayr & Mandl 2017 (N=331): badges/leaderboard/performance graph bundle raised competence and meaningfulness slightly; avatar+story+teammates bundle raised relatedness; effects small (partial eta2 .004-.032); story alone did not raise meaningfulness (dose) [V] https://opus.bibliothek.uni-augsburg.de/opus4/files/109059/109059.pdf | M-W | Performance graphs ("skill map") fit solo learner; avatar/story must be continuous | Bundle confounds; relatedness means oddly low (check original). |
| Overjustification | Expected tangible rewards undermine free-choice interest d=-0.36; verbal praise +0.33 (W1 [V]) | S | Reward through content and praise, not tokens tied to doing the activity | Applies to tangible/expected rewards; informational feedback is fine. |
| Meaningful gamification (Nicholson) | RECIPE: Reflection, Exposition, Choice, Information, Play, Engagement; non-reward elements for lasting change; rewards can backfire on intrinsic motivation [V, abstract only] https://link.springer.com/10.1007/978-3-319-10208-5_1 | M (conceptual) | Design principle: link to learner's goals (JLPT N1, French in Provence) | Conceptual framework, not an effect size. |

---
## 2. MEMORY TOOLKIT SPEC

### 2.1 Principles
- Core loop stays: typed/spoken retrieval + feedback + FSRS. Encoding aids sit around that loop.
- Three tiers of aid, increasing cost:
  Tier A (always cheap): audio (native TTS or recorded), example sentence, image where concrete.
  Tier B (selective): mnemonic story (keyword or component), personal sentence, gesture prompt.
  Tier C (rescue / opt-in): memory palace slot, chant/jingle, mini-scene video/illustration.
- Show Tier B at first encounter only for item classes that are known to be hard; otherwise only after a lapse (see 2.4).
- Every mnemonic is a card field with status: "mine / suggested / accepted / retired". Learner-written beats suggested; suggested must be one tap to edit.
- Aids fade: after 2 correct reviews with interval > 7 d the mnemonic hides behind a "hint" button (to preserve retrieval; the mnemonic is the scaffold, then removed).

### 2.2 Card-type matrix (when shown)
Legend: F = first encounter, L = after 2 lapses (rescue), H = on demand ("hint"), P = periodic (e.g. at 7-day review), - = not used.

| Card type | JA | FR | Image | Mnemonic story | Personal sentence | Audio | Gesture prompt | Notes |
|---|---|---|---|---|---|---|---|---|
| Concrete noun/verb vocabulary | yes | yes | F (always) | L | P (one per week, batch) | F + every review | H (physical verbs) | Image is scene-style, not clip-art; pair with audio first |
| Abstract vocab / nuance words | yes | yes | scene, F | F if flagged hard; else L | F (strong for abstract) | F | - | Self-reference is the main aid for abstract words |
| Kanji reading card (on'yomi/kun'yomi) | yes | - | - (not needed) | F for readings only (s. 2.3) | L | F | H (finger trace) | Meaning skipped: Chinese native |
| Kanji compounds (jukugo) | yes | - | - | L: connect to Chinese pronunciation difference | - | F | - | Show Chinese cognate reading contrast (Mandarin/Cantonese vs on'yomi) when helpful |
| Grammar pattern (JA N2/N1) | yes | - | - | - | F (own sentence) | F | - | Contrast cards: に/で etc.; interleave contrasts later |
| Grammar/tense (FR) | - | yes | - | L (chant for endings) | F | F | H (time-line gesture) | Passé composé vs imparfait: "photo vs film" scene images [mnemonic suggestion] |
| FR gender | - | yes | colour edge + F image if exception | L | - | F | - | Rule-based hint (ending) first; story second |
| FR nasals/pronunciation | - | yes | - | F (phonetic mnemonic) | - | F (minimal pairs) | H (mouth shape) | Original chants for an/on/in/un sets |
| False friends / faux amis (FR vs EN/DE) | - | yes | - | F (trap story) | L | F | - | Learner's L1s (DE, EN) make traps; show the trap sentence |
| Counters / irregular readings (JA) | yes | - | - | L | - | F + chant | - | Original rhythmic chant; palace option for ordered sets |
| Pitch accent | yes | - | pitch contour line | - | - | F | H (hand contour) | Contour drawing is itself an image aid |
| Listening/dictation items | yes | yes | - | - | - | core | - | No mnemonic; story context supplies cues |
| Collocations/chunks | yes | yes | - | L | F | F | - | Chunks, not single words, at N2/B2 |

### 2.3 Language-specific mnemonic design
Japanese for a Chinese native (readings focus)
- Meaning is known; skip Heisig-style meaning stories. Use "reading groups": phonetic components that predict on'yomi (e.g. families sharing a Sino-Japanese sound; many Chinese phonetic series map to the same on'yomi). Present a family card: "these characters share the same phonetic part and read as X". A Chinese native will recognise the phonetic component instantly; the app supplies the Japanese reading.
- Show the Mandarin reading beside the on'yomi only as a transfer bridge, with an exception flag ("sound drifted"). Warning: Mandarin and on'yomi diverge systematically (tones, finals); show Middle-Chinese-like patterns only if the learner finds them useful [U]. Prefer a rules-of-thumb table per family generated at build time and checked by script against a kanji dictionary.
- kun'yomi: short story or scene attached to the word (verbs with okurigana), plus audio; mnemonic = sentence with the compound and the Chinese word in the learner's mind ("this means X in Chinese but is read Y").
- Rendaku: small rule card with 6-8 example compounds and a "which sounds voiced?" quick game; no story needed (rule learning).
- Jukujikun and irregulars: palace or chant; flagged as irregular.
- Optional: "traps for Chinese speakers": kanji with different meaning/shape in Chinese vs Japanese (false friends in hanzi/kanji), explained once per item (e.g. "手紙" = letter) [U: general knowledge]. Evidence for specific Chinese-L1 instruction effects [U].

French
- Gender: tint the card edge by gender (use two colours plus a shape), show article + noun always; for exceptions use a scene image (feminine = e.g. a swirling scarf; masculine = e.g. a lantern) tied to the flâneur pigeon world. Fluent Forever's colour/imagery approach [U].
- Conjugation: original chants (6 short beats per tense) rather than rote tables; singing/rhythm evidence is modest (Ludke) [V], so use for closed paradigms only.
- Nasals: mouth-shape icon plus a one-line mnemonic ("an/en = open and nasal like a yawn through the nose") and minimal-pair listening. Chinese-German-English backgrounds give the learner both nasal vowels (Chinese -n/-ng) and German; reduce to contrast drills.
- Faux amis: for each trap, a 2-line story where the trap word goes wrong ("ils m'ont donné un 'journal'..." style) with the learner's own L1 (EN/DE) false cognate flagged.

### 2.4 Lapse rescue flow
Trigger: an item fails twice (two lapses within its current interval history or 2 fails in the same session after feedback).
1. Pause: "This one keeps escaping. Want a memory hook?" (never "you failed").
2. Offer three options in a card (learner picks one):
   a. Mnemonic: 3 LLM-generated suggestions (keyword/phonetic/component) from the build-time pool, each with an optional image.
   b. Personal sentence: prompt "Write a sentence about your own day/work using it"; LLM runtime check (free API) gives corrections; accept offline fallback = template with blank.
   c. Write your own hook: free text/voice note (generation effect), 20 seconds.
3. Confirm with a retrieval: same-session re-test after 3-5 other items (not immediately; keeps it a real retrieval).
4. Store the chosen aid on the card (status "mine"). Show it only as hint from then on.
5. If it still fails a third time (leech): suggest another route (split the item, simplify, or park for a week with explicit "park" button). Never keep re-showing the same failure (cap per day).
Guardrails: max 3 rescue prompts per session; skip if user is in an audio/micro session (queue for the next screen session); allow "never offer for this item".

### 2.5 LLM mnemonic quality control (build time and runtime)
- Build time (Claude Code): generate 3 candidates per hard item; constraints: sound-alike must be checked against a pronunciation (kana/IPA) by script; keyword must be a familiar L1 word (EN/DE/ZH); image prompt must depict an interaction, not isolated objects; no real-person or copyrighted characters.
- Automatic checks: phonetic similarity score; length limit (2 lines); not containing the target answer literally in a cloze; blocklist; second LLM pass as "critic" scoring imageability/coherence/accuracy (as in the overgenerate-and-rank paper [V]).
- Human spot check: learner can flag "bad hook" in one tap; flagged hooks are retired and candidate pool rotates.
- Risks seen in literature: weak phonetic links, mismatch with personal associations, image artefacts [V WordCraft]; no long-term evidence [V SmartPhone]. So label LLM hooks "suggested" and never claim they are proven.
- Never use a mnemonic that conveys wrong etymology; avoid folk-etymology claims: label as "memory hook, not etymology".

---
## 3. ENGAGEMENT LAYER SPEC

### 3.1 Design stance
- Fun comes from: story, choice, discovery, collection, play, and competence feedback. Not from loss framing.
- Autonomy first: the learner chooses mode, topic and length; every mechanic is skippable and can be turned off ("Calm mode").
- Reward informational feedback and effort that maps to learning (retrievals, minutes of input, can-do milestones) rather than raw points (W1 s10).
- Mascots: Kitsu-tan (study-fox, JA world), flâneur pigeon (FR world). Name for pigeon: placeholder "Pierrot" [mine, original; user to choose].

### 3.2 Twenty mechanics
Each: name -- how it works -- flavour -- guardrails.

1. **Stamp Book (Goshuin-style)** -- every completed session category (listening, reading, speaking, review, kanji) earns a stamp on a themed page; pages complete by weekly mix not volume. JA: shrine-stamp-style book with Kitsu-tan's paw seal. FR: passport stamps of Paris arrondissements/Provence villages. Guardrails: stamps never expire or disappear; only added, never removed; completing a page needs variety, not grind.
2. **Postcards (collect and read)** -- unlocked by finishing a story chapter; each is a short authentic-feel text (graded) with a vocabulary highlight; the learner can write a reply postcard (writing task, AI feedback). JA: illustrated postcards from fictional towns; FR: "cartes postales" from the story. Guardrails: collection is optional; no scarcity timers.
3. **Mascot wardrobe** -- outfits/props unlocked by milestones tied to skills (e.g. N2 grammar block cleared -> kimono scarf; B1 listening milestone -> beret). Guardrail: unlock by competence, not by streak; no "buy" or loss.
4. **Story chapters** (see 3.3) -- ongoing story unlocked by curriculum progress. Guardrail: chapters never gated by time-of-day; backlog stays unlocked.
5. **Choose-your-path dialogue** -- branching dialogue where the learner picks a reply (reading) or speaks it (speaking); branches differ in register (polite/casual in JA; tu/vous in FR). Autograded by option match or LLM judge. Guardrail: no "wrong ending"; all branches teach.
6. **Mystery of the day (FR)** -- a 3-minute whodunit clue: listen to a short statement, find the inconsistency, tap the culprit. Guardrail: daily is optional; archive available.
7. **Detective dictation** -- clues are dictation sentences; correct writing reveals a puzzle piece. Guardrails: partial credit; no timer by default.
8. **Quest board** -- 3 optional quests per week ("read one article", "do two speaking scenes", "clear a 10-leech rescue"); the learner picks. Guardrail: max 3 shown; no penalty for skipping; quests auto-refresh weekly without carrying debt.
9. **Boss battle / mock-exam raid** -- every 4-6 weeks a timed mini-mock of the target exam (JLPT N2/N1-style set, DELF B2-style tasks) framed as a boss; with a calm fallback "practice raid" untimed. Guardrail: result shown as skill map, no "defeat"; losing never costs content; recommended only after enough practice (not forced).
10. **Speed round** -- 60-90 seconds of high-confidence items (vocab, kana-sound pairs, counters) where speed is rewarded for fluency building. Guardrail: only items at >90% predicted recall; no timer pressure bars in red; excluded from FSRS scoring unless graded normally.
11. **Surprise bonus (Mystery postcard)** -- unannounced variable reward: occasional bonus content (a funny dialogue, a mascot cameo, a bonus mini-game) after a normal session. Evidence: variable rewards raise engagement in general [U]; risk: compulsive use. Guardrails: fixed ceiling (e.g. max 1/day), never triggered by dwell time, never to rescue a lapsed streak, hidden in Calm mode, no purchase or reroll.
12. **Curiosity gap cliffhanger** -- each audio episode ends with a question; the next chapter's first line is delivered offline as a hook. Guardrail: the resolution is available next session, no "come back in 4 hours".
13. **Skill map (Competence tree)** -- map of can-do statements with nodes lighting up from evidence (recall rate, listening comprehension %). Guardrail: honest numbers, show uncertainty.
14. **Weekly card ("Carnet / Stamp card")** -- shareable image summarising the week (minutes, stamps, one favourite new phrase); no rankings. Guardrails: privacy (opt-in, hide numbers option), no comparison language.
15. **Optional buddy** -- invite one person to read the same story chapter; each sees only completion and "I liked this line" reactions. Guardrail: no leaderboard; off by default; no notifications about the buddy's progress (relatedness need, Sailer 2017 avatar/story/teammate bundle raised relatedness [V]).
16. **Mascot companion lines** -- mascot reacts to learning events with warm, varied lines (praise for strategy, not intelligence). Guardrail: never guilt ("I'm sad you left"); no mascot "needs" (no virtual-pet starvation).
17. **Mnemonic gallery ("Hook wall")** -- the learner's own mnemonics as a gallery; vote favourite. Guardrail: private; edits freely.
18. **Rotation novelty** -- weekly "theme world" (JA: onsen town, festival; FR: marché, gare) that re-skins examples and mini-games while core cards continue. Guardrail: theme change never alters scheduling.
19. **Daily 2-minute starter ("Tiny Hook")** -- one fun item (riddle, tongue-twister, wordle) that counts as a full session if the learner wants. Guardrail: ties to W4 "tiny by default" principle.
20. **Level-up ceremony** -- on real milestones (e.g. 1,000 words retained, first 30 minutes of unscripted conversation) a short celebratory scene. Guardrail: milestone, not point thresholds; no continuous XP counter; optional.
21. **Calm mode switch** -- turns off surprise, wardrobe, quests; keeps story and skill map. Guardrail: persistent and reachable in 2 taps. (Counted as the meta-mechanic.)

Global guardrails: no streak loss messaging (use weekly rhythm 5 of 7 with auto-freeze, W4); no variable-ratio reward tied to dwell time; no real-money mechanics; no push guilt; all rewards informational or cosmetic; XP, if any, hidden by default; weekly "enough for today" screen that ends the session (anti-compulsion); expected tangible rewards (e.g. coins for doing a drill) avoided because of overjustification [W1 V d=-0.36].

### 3.3 Story-mode concepts (original characters/settings)
Structure for both: 12 chapters per "season", each chapter = 1 audio episode (8-12 min, commute), 1 reading scene, 1 choose-your-path dialogue, 1 listening-dictation "clue", 1 speaking scene, and a vocabulary/grammar set (15-25 targets from the curriculum plus 5-8 review items from FSRS). Unlock rule: finish the chapter's core retrieval set (>=80% recalled) or press "Skip to scene" (autonomy). Each chapter ends with a postcard and a curiosity gap. Season finale = boss/mock raid. Difficulty ramps (JA: N2 early chapters to N1 late; FR: B1 to B2).

**Japanese: "The Fox and the Last Bakery in Nagareyama-za" (working title, original)**
- Premise: a young translator (the learner's avatar, neutral) moves into a small riverside shopping street, "Yanagi-dori", in a fictional town. Kitsu-tan is the street's study-fox who appears only to the learner and "borrows" new words to keep the street's lanterns lit. A mystery runs through: who keeps leaving unsigned recipes at the bakery? (slice-of-life with light mystery).
- Cast (original): Haruna (bakery owner, rapid casual speech), Mr. Kuroda (retired seismologist, formal/keigo and old-fashioned words), Mina (university student, slang/internet registers), a delivery driver (dialect colour: mild Kansai), a rotating guest.
- Curriculum mapping: Season 1 (N2): workplace and daily life, N2 grammar (e.g. ～に限らず, ～ざるを得ない), keigo basics reinforcement, news-style registers; Season 2 (N1): abstract topics, idioms, formal writing, dialect/slang, 時事 contexts. Each chapter picks 3-4 grammar patterns plus theme vocabulary and 6-8 kanji readings flagged for the learner's weak list.
- Audio episodes: 8-12 min "radio drama" with a narrator Kitsu-tan recap in simple Japanese; one replay with pauses for echo; slow/natural speeds; off-screen "choose" via voice commands ("A or B") [U feasibility; see W4].
- Gaps/curiosity: end of each episode reveals a clue; midpoint twist at chapter 6; resolution at chapter 12 where the learner delivers a short speech (speaking boss).
- Content note: original anime-inspired characters; avoid existing franchises, no song lyrics; any in-story songs are original jingles.

**French: "Le Carnet du flâneur: Paris to Provence" (working title, original)**
- Premise: the learner inherits an old notebook ("carnet") from a fictional great-aunt, a travel writer, whose pages hint at an unfinished journey from Paris (small hotel in the 11th) to a lavender village in Provence. The flâneur pigeon (placeholder name "Pierrot") narrates and wanders. A light mystery: a missing last page/recipe/painting.
- Cast (original): Mme Orsini (concierge, gossip, informal speech), Théo (young chef, fast speech and slang), Dr. Sabine Marchand (retired notary, formal writing), a Marseille taxi driver (southern accent colour), a pen-pal via letters.
- Curriculum mapping: Season 1 (B1): travel/apartment/work situations, passé composé vs imparfait, pronoun placement, subjunctive intro, pronunciation of nasals; Season 2 (B2): opinion/argument, conditional/subjunctive, register shifts (tu/vous), idioms, formal email writing, news excerpts. Each chapter picks 2-3 grammar targets, theme words, and 2-3 faux-ami traps.
- Audio episodes: 8-12 min "podcast-fiction" with the pigeon's wry commentary, dictation clue segment, and one shadowing stretch ("repeat after the taxi driver").
- Gaps: each chapter ends on a page torn from the carnet; learners assemble the final page as a dictation puzzle; final: write the missing page (writing boss with AI feedback).

---
## 4. FUN FORMATS CATALOGUE (18)
Skill codes: L listening, S speaking, R reading, W writing, V vocab, G grammar, K kanji, P pronunciation. Auto-grade: A = exact/fuzzy match; B = LLM-assisted; C = ASR (browser/Whisper); D = self-reported (flag low trust).

| # | Format | Skill | Duration | Screen / off-screen | Auto-grading | Notes |
|---|---|---|---|---|---|---|
| 1 | Wordle-like JA (kana/jukugo 4-char idioms) | V,K | 2-4 min | screen | A | 4-character idioms (yojijukugo) as target; feedback tiles |
| 2 | Wordle-like FR (5-letter words with accents tolerance) | V | 2-4 min | screen | A | Daily seeded from the learner's known set |
| 3 | Crossword (themed, JA kana/FR) | V,R | 10-20 min | screen | A | Generated at build time with hints; LLM clues |
| 4 | Shiritori (JA) | V | 3-5 min | screen/voice | A (dictionary check) | vs Kitsu-tan; ending in ん loses; learner earns "reading practice" |
| 5 | Codenames-like (word association) | V,L | 5-10 min | screen | B | Learner gives one-word clue (target L2); AI guesses; or reverse |
| 6 | Detective dictation | L,W | 5-10 min | screen/headphones | A | Fuzzy match; clue pieces; partial credit |
| 7 | Mystery episode audio | L | 8-12 min | off-screen | D + quiz at end | Commute; spoken "A/B" choices optional |
| 8 | Karaoke-style shadowing (original songs/chants) | P,S | 3-6 min | screen/off-screen | C | Original short songs; no copyrighted lyrics; show pitch contour in JA |
| 9 | Rhythm tap game (mora/syllable timing) | P | 2-3 min | screen | A (timing) | JA mora rhythm; FR syllable-final stress/liaison beats; unclear evidence [U] |
| 10 | Speed round (fluency) | V,L | 1-2 min | screen | A | High-accuracy items only |
| 11 | AI role-play: izakaya ordering | S,L | 5-10 min | voice/screen | B+C | Casual/polite registers; feedback on politeness |
| 12 | AI role-play: Paris apartment viewing | S,L | 5-10 min | voice | B+C | Negotiation + questions; formal vs informal |
| 13 | AI role-play: job interview (JA/FR) | S | 10-15 min | voice | B+C | Keigo/formal French practice, rubric feedback |
| 14 | Visual-novel dialogue (anime-style) | R,L,G | 5-10 min | screen | A (choices) + B | Branching; uses story mode |
| 15 | Kanji reading duel (family cards) | K | 2-3 min | screen | A | Pick the reading from sound-family; rendaku trap rounds |
| 16 | "Spot the faux ami" | V | 2 min | screen/audio | A | Present sentence; choose the trap; story reveal |
| 17 | Tongue-twister challenge | P | 2 min | screen/voice | C | Original twisters; progressive speed; no timers shaming |
| 18 | "What happens next?" prediction listening | L | 4 min | audio | A (choice) | Pause the story, predict; curiosity + inference |
| 19 | Mnemonic builder (pick/edit hook) | V | 2-3 min | screen | D | Learner builds a hook; counts toward rescue |
| 20 | Photo-prompt description (own photo) | S,W | 5 min | screen | B | Self-reference effect; privacy: on device only |

---
## 5. TEN RULES FOR KEEPING FUN FROM UNDERMINING LEARNING
1. Retrieval first. Fun wraps retrieval; no game replaces typed/spoken recall for core items (W1 s2).
2. Mnemonics are scaffolds, not crutches: show at F or L, fade to a hint, and re-test without them.
3. The learner generates: picks, edits or writes hooks and sentences; the LLM only suggests (WordCraft [V], generation effect).
4. Reward learning outcomes (retrievals, minutes of input, can-do milestones), not clicks; avoid expected tangible rewards (d=-0.36 [W1 V]).
5. No loss-framed streaks, shaming notifications, or variable rewards linked to dwell time; weekly rhythm with auto-freeze (W4).
6. Keep difficulty ~80-90% success (heuristic from Wilson 2019 [V] with its human-evidence caveat), via item selection, not by trivialising items.
7. Don't inflate novelty: rotate skins, not scheduling. Spacing never bends for fun.
8. Story carries content, not the other way round: every chapter has a defined target list; bizarre/funny hooks used sparingly (bizarreness works only with distinctiveness [V overview]).
9. Always-available Calm mode and quiet defaults; every mechanic off-switchable; sessions end with an explicit "enough for today."
10. Measure it: log retention by aid type (mnemonic vs none, personal vs not) and drop those that do not help this learner (A/B within-user, e.g. alternating items); do not trust popularity.

---
## 6. Open items / unverified
- Paivio dual coding, Fluent Forever specifics, colour-coding gender evidence, bizarreness size effects in L2, humour/emotion in L2 vocab, variable-reward-in-education evidence, Chinese-L1 kanji studies: [U].
- Heisig/WaniKani efficacy studies: not found; treat as practitioner evidence.
- Gesture review: authors/year of the Springer s10648-020-09527-z paper not shown in the fetch; cite URL only.
- Atkinson & Raugh delayed figures from a garbled scan; verify before quoting.
- Wilson 2019 original Nature page blocked; claims taken from an eScholarship PDF.
- Evidence on Duolingo-type streaks is in W4; not re-checked.
