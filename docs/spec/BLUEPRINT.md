# Language App Blueprint – Japanese & French

Dec 2, 2026 · @Lidong

## Summary

This is the complete plan for an immersive, systematic language app. It is built first for your Japanese (N2 → N1) and French (B1 → B2+), with Spanish as the test pack for adding new languages. The end goal is an app for everyone. It is a plan only; nothing is built until you say go.

**What makes it different**

- **One engine, many languages.** A language-agnostic core with language packs. Japanese, French and Spanish all run on one validated A1–C1 spine (1,027 grammar points, 205 spiral threads) with one shared 0–100 scale and no level walls.
- **Honest mastery.** No tiles and no guessable choices. Answers rotate through new sentences, "sure or unsure" is part of every answer, and mastery requires spaced recall plus use in a new context. You can't climb by pattern-matching.
- **Every skill tracked separately.** Each word, kanji and grammar point has its own memory state for reading, listening, speaking and writing, scheduled with FSRS-6.
- **Built around how you live.** "How much time, and where are you?" builds the session, from 2 minutes to 60. Commute audio episodes are the flagship off-screen format.
- **Immersive by design.** An immersion dial per language, plus an immersion floor that makes every session offer target-language voice first (text first when your sound is off), a sense of place, a natural-speed moment, a culture touch and your own output.
- **Native, cultural and fun.** Native casual speech blends in from the start. Classics run from Akutagawa to Maupassant, modern media is linked, and the seasonal culture calendar follows the real date. Original story seasons and mascots (Kitsu-tan, a flâneur pigeon, Lola the gecko) and guilt-free rewards keep it engaging.
- **Uses what you already know.** A transfer profile adapts the path to language distance: Chinese gives you kanji meanings, German and English give you French cognates.

**Key decisions**

| Decision | Choice |
| --- | --- |
| Platform | Web app (PWA) on GitHub Pages first; native iOS and Android wrapper later |
| Data | Stored only on each phone; one database per language; JSON export; no accounts, analytics or feedback collection |
| Cost | €0 now: free AI tiers with your own key, pre-generated voices, content generated at build time with Claude Code; paid AI (Claude, Azure, ElevenLabs) plugs in later |
| Visual worlds | Original anime-inspired Japanese, French-romantic, Iberian "Fiesta & mosaic" for Spanish |
| YouTube | Your library in the YouTube Premium app; creators' formats inspire the app's own lessons |
| Build | Ten milestones with Claude Code (M0, M1, M2a, M2b, M3–M8); you study real content from M1; about 12–18 months of evenings to the Spanish pilot |

**What's ready:** this blueprint, a 12-file engineering spec with a kickoff prompt for Claude Code (reconciled after an independent review), the validated curriculum data for three languages, and 22 research reports. Three decisions are open (see the risks section): whether a French or Japanese reviewer is available (otherwise content ships labelled "AI-drafted, unreviewed"), the GitHub home, and optional exam dates. V1 ships content in release slices anchored on your level: Japanese N2–N1 grammar and words ranked 5,000–10,000, French B1–B2, Spanish pilot A1–B1. The rest of the spine is filled in later releases.

## Learner profile and goals

The app serves one advanced learner whose three native-level languages are a resource the app uses actively, not just a translation layer.

|  | Japanese | French |
| --- | --- | --- |
| Current level | JLPT N2 (official range CEFR B1–B2) | Early B1, mostly from Duolingo and grammar books |
| Mode | Brush up: maintain, close gaps, move toward N1 (about C1) | Hone: build real fluency toward B2 and beyond (DELF B2 as a benchmark) |
| Variety | Standard Japanese; Kansai for listening | Metropolitan French; Belgian, Swiss and Quebec French for listening |
| Main gaps to expect | Listening speed, speaking fluency, pitch accent, readings and kun'yomi, keigo, natural written register | Authentic listening, free speaking, paragraph writing, pronouns (y, en, order), relatives (dont, lequel), subjonctif, register, pronunciation (nasals, u/ou, liaison) |
| L1 advantage | Chinese gives kanji meanings and kango almost for free | German and English give cognates and many structures, but also faux amis |
| Support language | Chinese for kanji and kango glosses; English or German for grammar | German for case and structure; English for Latin-derived vocabulary |
| Visual world | Original anime-inspired | French-romantic |

Every language runs on the same A1–C1 spine. V1 content focuses on your level; foundation levels are filled in later releases.

**Spanish is not part of your learning.** It is a separate **test pack**. It proves the engine can take on a new language, and colleagues can try it and tell you what they think in person. It is Castilian; its spine runs A1–C1 and the pilot content covers A1–B1, with German and English as support languages, and it has its own "Fiesta & mosaic" world. It is kept fully apart from your Japanese and French:

- It is hidden in your profile unless you switch it on.
- It has its own data store.
- It is a trial pack on your phone: it never appears in your plan, reviews, quests or progress unless you open it yourself.
- Cross-language features (such as French ↔ Spanish contrasts) are off by default.

Every language runs on the same A1–C1 spine. V1 content focuses on your level; foundation levels are filled in later releases.

**Skills:** reading, listening, speaking and writing, balanced every week.

**Session lengths:** time bites of 2 to 5 minutes, sessions of 15, 30 or 60 minutes, and audio episodes of 10, 15, 20, 30 or 45 minutes. Both feed one learning model.

**Off-screen contexts:** driving, walking or commuting, gym, chores at home.

**Time:** daily time varies a lot. The app decides the split between Japanese and French from due reviews, skill balance and goals.

**Constraints set so far:**

- Web app first (PWA), hosted on GitHub; native iPhone and Android apps later.
- All data stored locally on the device.
- €0 running cost now; paid AI services pluggable later.
- Fun, distinct looks: original anime-inspired style for Japanese, French-romantic style for French.
- Built with Claude Code; nothing built until you say go.

**End goal: an app for everyone.** You are the first user, but the design assumes any learner: any native language, any target language pack, any level from A0 to C1. That is why the engine is language-agnostic, everything is chosen at onboarding, and bundled data avoids licences that restrict sharing or later distribution (for example, non-commercial-only datasets are used only through runtime download, or not at all).

**Built once, for every language.** Everything designed here for Japanese and French is a general capability that any language pack fills with its own data. That includes story seasons, culture and the seasonal calendar, register, native media, worlds and mascots, the immersion floor, commute episodes, the memory toolkit, false-friend tables per native language, inflection engines, placement, and exam frameworks. Spanish is the test of this right now: a capability only counts as done when it also works in Spanish with Spanish data.

## Evidence-based design principles

The design rests on 15 principles from memory and second-language research. Each one becomes a hard rule in the app. Effect sizes below were checked against the papers or their abstracts on 2 December 2026; "not verified" means the number could not be confirmed and is not relied on.

| # | Principle | Rule in the app | Key evidence | Strength |
| --- | --- | --- | --- | --- |
| 1 | Lots of input you mostly understand | Texts and audio are chosen at 95–98% known words; one tap captures unknown words | Schmitt, Jiang & Grabe 2011 (N = 661): comprehension rises steadily with coverage, with no sharp threshold; 98% coverage gave about 68% comprehension. Extensive reading d = 0.46 (Nakanishi 2015, 34 studies) | Moderate–strong |
| 2 | Model-based spacing | FSRS-6 scheduling, desired retention around 0.90, full review log | FSRS-6 beats SM-2 for 99.6% of users on prediction error (open benchmark, 9,999 collections). Spacing effect: Cepeda et al. 2006, 839 assessments | Strong |
| 3 | Retrieve, don't reread | Cards ask you to produce (type, say, write) rather than recognise | Testing effect g = 0.50 (Rowland 2014); cued recall 0.61 vs recognition 0.29. Vs restudy g = 0.51 (Adesope et al. 2017) | Strong |
| 4 | Output is required, with feedback | Daily micro-output; weekly long speaking and writing with a feedback ladder: prompt, then hint, then explicit correction | Corrective feedback has a medium effect that lasts (Li 2010, 33 studies). Prompts beat recasts (Lyster & Saito 2010, 15 studies; numbers not verified) | Moderate–strong |
| 5 | Personal error bank | Every correction becomes a scheduled item; focus on 2–3 error categories at a time | Written corrective feedback g = 0.68 (Kang & Han 2015, 22 studies, via a secondary source) | Moderate |
| 6 | Balance the four strands | Weekly balance of input, output, language study and fluency, shown on a dashboard | Nation's four strands framework | Moderate (framework) |
| 7 | Spacing across days, and sleep | A soft preference: evening sessions lean to new items, the next morning picks up their first review; no massing, nothing blocked | Cepeda et al. 2006; spacing positive across 37 L2 studies (Kim & Webb 2022) | Strong |
| 8 | Fluency on known material | 4/3/2 retell, speed ladders for reading and listening, timed drills | 4/3/2 gains in pausing persisted 4 weeks and carried to new topics (de Jong & Perfetti 2011, N = 24) | Moderate |
| 9 | Train listening decoding | Dictation, reading while listening, connected-speech focus, speed control, A–B loops | Listening-process research (Field 2008; Vandergrift & Tafaghodtari 2010) | Moderate |
| 10 | Pronunciation by perception and shadowing | Minimal-pair training with many voices; shadowing; pitch accent shown on every Japanese word | Perception training d = 0.92 for perception, 0.54 for production (Sakai & Moorman 2018). Pronunciation instruction d = 0.80–0.89 (Lee, Jang & Plonsky 2015, 86 reports) | Moderate–strong |
| 11 | Narrow input | Topic and series packs that recycle vocabulary | Narrow reading and listening research | Moderate |
| 12 | Interleave contrasts only | Mix confusable grammar patterns; never interleave new similar words | Interleaving g = 0.42 overall, but for words g = −0.39: blocking is better (Brunmair & Richter 2019) | Moderate for grammar |
| 13 | Make competence visible | Vocabulary size tests, can-do checklists by skill, a plateau detector that raises register and difficulty | CEFR Companion Volume can-do scales; vocabulary size testing | Moderate |
| 14 | Motivate without punishing | Weekly rhythm, choice, competence feedback; no tangible rewards for doing tasks | Gamification g = 0.49 for learning, 0.36 for motivation (Sailer & Homner 2020). Expected tangible rewards lowered free-choice motivation, d = −0.36 (Deci et al. 1999) | Moderate |
| 15 | Micro and long on one model | 2–5 min sessions always completable; 20–60 min sessions structured; audio-only mode | Spacing literature; skill-specific practice (DeKeyser) | Moderate |

Three findings changed the plan during checking:

- **No coverage threshold.** The "95–98%" target is a dial, not a cliff. The app shows coverage and lets you push it lower for challenge.
- **Don't interleave similar new words.** For vocabulary, blocking beats interleaving. Interleaving is kept for grammar contrasts (は/が, passé composé/imparfait).
- **Rewards must not pay for activity.** Tangible rewards for doing tasks reduce motivation, so the app rewards evidence of learning (can-dos ticked, recordings improved), not task counts.

## Market scan: what to borrow and what to avoid

No existing app covers all four skills at N2 or B1+ in one memory model. Learners at this level stitch 3–5 tools together, and their review data is scattered across all of them. This app combines the mechanics below.

| Mechanic | Borrowed from | Becomes in this app |
| --- | --- | --- |
| Known-word coverage before you read | jpdb, LingQ | Every text and episode shows "you know 96%" and is chosen for 95–98% coverage |
| Tap-to-capture into review | LingQ, Migaku, Readlang | One tap in any text, subtitle or transcript makes a card with its original sentence |
| Frequency-band cloze | Clozemaster | Cloze cards ordered by frequency band, typed or spoken |
| FSRS with a retention knob | Anki | Scheduler with desired retention per language (Grow 0.90, Maintain 0.85) |
| Grammar point as a production card | Bunpro | N2/N1 and B1/B2 grammar cards answered by typing or speaking a full sentence |
| Grammar knowledge map with mastery threshold | Kwiziq | Per-point map with an honest "done" threshold and a ranked study list |
| Graduated recall in an audio script | Pimsleur | Audio episodes with items that come back after 20–60 s and again minutes later |
| Sentence patterns with native audio | Glossika | "Echo and extend" drills built from your own error bank |
| Shadowing with pitch display | ISSEN, Dogen | Shadowing screen with a pitch contour overlay for Japanese |
| Report after a conversation, plus drills from your mistakes | Langua | AI conversation: no interruptions, then a report, then errors become cards |
| Writing challenges and dictation | Kwiziq | Weekly writing task and dictation, corrected and turned into cards |
| Furigana toggle and tap-to-define | Satori Reader | Reader with furigana on or off per word, as a known/unknown setting |
| Visible counters | LingQ | Known words, input hours, comprehension rate, rather than XP |

A second sweep of newer AI-first and media apps (Busuu, Superfluent, Univerbal, Language Reactor, Migaku, Memrise, Satori Reader) adds these mechanics:

| Mechanic | Borrowed from | Becomes in this app |
| --- | --- | --- |
| Mistake Repair: drills built from your own grammar errors | Busuu | The error bank's fix-it cards, focused on your top 2–3 categories |
| Fluency report after speaking: speech rate, pauses, per-reply tips | Superfluent | Speaking studio report with dated trend lines |
| Spoken-correction drills from conversation mistakes | Univerbal | Corrected sentences return as shadow-and-say cards |
| Sentences with exactly one unknown word | Language Reactor (PhrasePump) | "One new word" sentence feed for micro sessions, picked from your known-word set |
| Words highlighted by frequency and known status | Language Reactor, Migaku | Reader and transcripts colour-code unknown, learning and known words |
| Comprehension score per book or episode | Migaku | Coverage badge on every text, chapter and episode |
| Dashboard of words learned, heard and said aloud | Memrise (2025) | Per-skill counters: read, heard, said, written |
| Per-card personal notes | Satori Reader | Note field on every unit, searchable |

Gaps users report in these apps shape the design. Superfluent has no vocabulary saver, no grammar notes and no offline mode. Busuu's AI features cover only some languages and some platforms. ChatGPT voice has no speed control and no mistake tracking. This app covers all three on day one.

### Inspiration from East Asian apps and study culture

The scheduler itself comes from this world. The SSP-MMC algorithm by Junyao Ye and colleagues at MaiMemo (墨墨背单词; KDD 2022, trained on 220 million memory logs) led directly to FSRS.

| Idea | Source | Becomes in this app |
| --- | --- | --- |
| 错题本 mistake notebook | Chinese study culture; Youdao's AI version | The error bank, with its own menu entry named in the user's terms |
| Daily-course habit: 15-min episode, text + audio, one week of replay | NHKゴガク radio courses | The commute episode as a daily "programme" with a week-long catch-up shelf |
| Drama-driven course where the story carries the lessons | スタディサプリENGLISH | Story seasons structure each cluster's lessons |
| One sentence, many words | Duo 3.0 | Dense example sentences that recycle several target words, rotated per review |
| Short repeatable mastery gate | Kumon | A 2-minute "clean run" of the earlier pass before a deeper spiral pass is introduced; if it isn't clean, the new pass waits two days (you can override). It never grants mastery |
| Auto-generated question types from your own material | Monoxer | Imported texts and lists become production, listening and handwriting cards automatically |
| Time log per material | Studyplus | Immersion hours per source (app, YouTube, books) |
| 精听 / 泛听, 精读 / 泛读 | Chinese study method naming | Intensive and extensive modes in the reader and listening lab |
| 打卡 calendar and year-end report | Shanbay, Kaiyan | A check-in calendar and yearly review, but rewarding learning evidence, not attendance, and never with cash or shame |

Two ideas are deliberately not copied. Baicizhan-style picture guessing is guessable recognition, which breaks honest mastery. Red "unfinished" badges and aggressive sales prompts create quiet pressure.

### Babbel, Assimil and the final sweep

Babbel's core idea is courses authored by a didactics team for each native × target language pair, with tips that change by the learner's native language. That is the model for this app's tables keyed by native language × target language.

| Mechanic | Source | Becomes in this app |
| --- | --- | --- |
| Tips for speakers of your language | Babbel | A "tips for speakers of…" switch on every explanation and trap note |
| Two-pass learning: understand first, produce later | Assimil (lessons 1–49 passive, then active from lesson 50) | Story dialogues come back days later as cued production from your support language |
| Bilingual and monolingual podcast versions | Babbel podcasts | Each commute episode has a bilingual and a monolingual version, chosen by the immersion dial |
| Culture notes inside the dialogue | Babbel | Culture capsules anchored to the exact line |
| Tap the words you heard | Several apps | Perception task with near-miss distractors only |
| Branching audio story | Newer AI story apps | Story choices made with headphone buttons, screen off |

What stays out:

- **Babbel's review ladder.** It is fixed steps (next day, then about monthly); FSRS is more accurate.
- **Babbel Live.** It closed for consumers in 2025.
- **Efficacy claims.** Neither Babbel's nor Assimil's studies have control groups or intermediate learners, so they are not used as evidence.

Two earlier findings were also corrected: Babbel has no Japanese course, and Duolingo is folding Max into Super.

### Anti-patterns to avoid

These are the reasons Duolingo plateaus intermediate learners.

- **Vocabulary ceiling:** the Japanese course caps at about 2,000 words.
- **Recognition instead of recall:** tiles and multiple choice.
- **Synthetic audio only:** no natural speed, no reduced speech. This app's V1 audio is mostly synthetic too, so it is labelled. Real voices are added at €0: public-domain LibriVox readings on request, and voluntary recordings by friends and colleagues. Synthetic audio is never used to teach reduced speech.
- **Thin grammar explanation:** nuance is never taught.
- **Rewards for finishing, not mastery:** XP and streaks.
- **Lenient speech recognition:** no useful pronunciation feedback.
- **Opaque scheduling:** you cannot see what you know.

Other patterns to avoid:

- AI speaking apps without review.
- Pronunciation scores presented as authoritative when they are unreliable.
- Target-language subtitles that turn listening into reading.
- Data you cannot export.
- Reviewing a word the same way for every skill.

### Gaps this app fills

1. One item model for every skill. The same word or grammar point has separate memory states for reading, listening, speaking and writing.
2. Speaking mistakes flow back into review automatically.
3. Pitch accent sits inside shadowing and review, not in a separate tool.
4. Eyes-free study at intermediate level, with real content, not beginner phrases.
5. Content chosen by known words, grammar map and listening level together.
6. Micro and long sessions run on the same state.
7. Your Chinese, German and English are used on purpose: kanji via Chinese, French structure via German, faux amis flagged by language.

## Product concept

The app is one daily loop wrapped in a story: **meet** language in stories and media, **capture** what you don't know, **retrieve** it in every skill, **use** it in speaking and writing, and **fix** your own mistakes. A fun layer and a memory toolkit sit around that loop. They never replace retrieval.

### Modules

| Module | Skills | What you do | Typical session |
| --- | --- | --- | --- |
| **Review** | All | Due cards across facets: typed or spoken cloze, audio to meaning, kanji readings, handwriting, pitch, gender + article | 2–5 min, or the warm-up of a deep session |
| **Story mode** | R, L, S, W | One original season per language: 12 chapters for Japanese and French, 8 for Spanish. Every chapter has an audio drama, a reading scene, a dialogue where you say or type your line (native options shown afterwards), a dictation "clue", a speaking scene and a postcard to answer | 10–20 min per chapter part; audio on the commute |
| **Reader** | R, L | Graded and authentic texts at your coverage, with tap-to-capture, furigana modes and read-along audio | 5–20 min |
| **Listening lab** | L | Dictation and partial dictation, speed ladder (0.75× to 1.25×), connected-speech spotlight, minimal pairs with many voices | 5–15 min |
| **Speaking studio** | S | Shadowing with pitch overlay, 4/3/2 retell, AI role-play scenes, monologue on a prompt with fluency measures | 5–15 min |
| **Writing desk** | W | Daily 3-sentence micro-writing, weekly long task (email, opinion essay, summary). Feedback ladder, then rewrite, then errors become cards | 5–30 min |
| **Grammar map** | G | Cluster map with mastery per point; contrast drills (は/が, passé composé/imparfait); production cards | Inside deep sessions |
| **Commute player** | L, S | Generated audio episodes: reviews, a story chapter, shadowing lines | 10–45 min, screen off |
| **Watch library** | L | Saved YouTube links that open in your YouTube Premium app, with timestamps, notes, captured sentences and input minutes | Deep sessions |
| **Exam room** | All | JLPT-style and DELF-style mock sections, framed as a "boss raid" every 4–6 weeks, with an untimed practice version | 30–60 min |
| **Progress** | — | Stamp book or carnet, skill radar, can-dos, dated recordings to compare | Weekly review |

**YouTube: library outside, inspiration inside.** You watch YouTube in your own YouTube Premium app, where background and offline play are yours to use. The app keeps a **Watch library** of channels and videos you save: links that open in the YouTube app, timestamps, your notes, and sentences you capture by typing. Watched minutes count as input. The app's own lessons borrow creators' teaching formats, never their content.

| Creator (example) | Format worth borrowing | Becomes in the app |
| --- | --- | --- |
| ToKini Andy (Japanese) | Teacher walks through an intermediate textbook chapter (Quartet); kanji-reading lessons; live "practice together" sessions | "Teacher walkthrough" lessons per grammar cluster; kanji reading lessons by phonetic family; a timed "study with me" mode |
| Français avec Pierre, Piece of French (French) | Teacher explains one grammar point or common mistake with many examples | Short audio explainers in the commute player, followed by production cards |
| Easy French (French) | Street interviews at real speed with dual subtitles | Original "street voices" dialogues at natural speed with a reveal-transcript step |
| Dogen (Japanese) | Pitch-accent drills by pattern | Pitch-pattern families and shadowing with contour overlay |
| Kaname Naito (Japanese) | Nuance of near-synonym pairs | Contrast cards and mini-scenes where you produce the fitting word |
| Nihongo con Teppei (Japanese) | The same story told at several levels | Story chapters retold at two levels, simple first and then natural |

### Memory toolkit (easy to remember)

Aids are matched to the item type and shown at the moment they help, then faded so they don't become a crutch.

| Aid | Used for | When shown |
| --- | --- | --- |
| Audio + example sentence | Every item | Always |
| Scene image | Concrete words; French gender exceptions | First encounter |
| **Personal sentence** about your own life or work | Abstract words, grammar patterns, chunks | First encounter for abstract items; weekly batch otherwise |
| Mnemonic hook (keyword, sound, component) | Hard minority: kanji readings, false friends, gender exceptions, irregulars | First encounter if the item class is known to be hard, otherwise after 2 lapses |
| Reading families | Kanji on'yomi via the phonetic component you know from Chinese | First encounter |
| Trap story | Faux amis (flagged by English or German trigger), 和製漢語 | First encounter |
| Original chant | Closed sets only: conjugation endings, counters, nasal vowel sets | On demand |
| Gender colour edge + article | Every French noun | Always |

Personal sentences are the cheapest big win: self-reference beats plain semantic encoding (d = 0.65, Symons & Johnson 1997). For mnemonics, studies of AI-generated hooks show no reliable gain over manual ones, and learners remember their own hooks best (WordCraft 2026). So the LLM proposes three hooks and you pick, edit or write your own. Once an item has been recalled twice at intervals over 7 days, its hook hides behind a hint button.

**Lapse rescue:** an item failed twice triggers "This one keeps escaping. Want a hook?" You get three options: a suggested mnemonic, a personal sentence or your own hook. The item is then re-tested a few cards later. There are at most 3 rescues per session, and rescues are queued for the next screen session when you're in audio mode.

**For a Chinese native:** kanji meanings are skipped entirely. Cards focus on readings: phonetic-component families for on'yomi, kun'yomi in words, a rendaku rule game, and 和製漢語 traps (手紙, 大丈夫, 勉強).

### Fun layer

Fun comes from story, choice, discovery, collection and visible competence, never from loss or guilt.

- **Story seasons (original):**
  - *Japanese:* a translator moves to a riverside shopping street where Kitsu-tan "borrows" words to keep the lanterns lit, and someone leaves unsigned recipes at the bakery. The cast spans registers: a fast casual bakery owner, a formal retired seismologist, a student who uses slang, a driver with a mild Kansai accent.
  - *French:* you inherit a travel writer's carnet tracing an unfinished journey from Paris to a lavender village. The pigeon narrates, and you rebuild the missing last page by dictation. The cast includes a gossipy concierge, a fast-talking young chef, a formal notary and a Marseille taxi driver.
  - The seasons ramp from N2 to N1 and from B1 to B2.
- **Collections:** stamps, postcards and mascot outfits are unlocked by competence (a grammar cluster cleared, a listening milestone), never by streaks or purchases. Nothing is ever taken away.
- **Games:**
  - Word games: a Wordle-like with yojijukugo or French words, shiritori against Kitsu-tan, themed crosswords, "spot the faux ami".
  - Kanji reading duels.
  - Speed rounds on items you already know well.
  - Role-play scenes: ordering at an izakaya, viewing an apartment in Paris, a job interview.
  - Prediction listening ("what happens next?").
- **Weekly quest board:** pick up to 3 optional quests. Skipped quests vanish without debt.
- **Surprises:** at most one small bonus per day (a funny dialogue, a mascot cameo). Never triggered by time spent in the app.
- **Calm mode:** two taps turn off surprises, outfits and quests; story and progress stay.

Ten rules keep fun from hurting learning. The most important: retrieval first; reward outcomes, not clicks; difficulty around 80–90% success; spacing never bends for fun; and the app measures, on your own data, which aids actually help you and drops the ones that don't.

### Immersion

Each language is a place you step into, not a course you click through. An **immersion dial** per language sets how much of the experience happens in the target language. It rises automatically with your position on the scale, and you can override it at any time.

| Dial | Interface and mascot | Explanations and glosses | Audio and media |
| --- | --- | --- | --- |
| 1 Guided | Your support language | Support language (Chinese, German or English per item) | Slowed speech available |
| 2 Bilingual | Target-language buttons with support-language hints | Short target-language explanation, support language on tap | Natural speed by default |
| 3 Immersed | Target language only; mascot speaks it | Simple monolingual definitions (learner-dictionary style) | Native speed, reductions, background noise |
| 4 Native | Target language, native register | Monolingual; grammar explained in the language | Native media first; graded content only on request |

Default settings: Japanese starts at 3, French and Spanish at 2. Support never disappears; it moves behind a tap. Moving from translation to monolingual definitions is deliberate: at B2 and above, thinking in the language is the goal, and your support languages stay useful for contrasts (for example, false friends).

**Immersion floor (always on).** The dial changes how much support you get, never whether you are immersed. Every session, at every dial, every length and in every context, contains all of these:

1. **Target-language voice first.** Every item is heard or read in the target language before any support appears. Audio comes first; when your sound is off, the session starts with target-language text, with audio on tap.
2. **The world around you.** The session opens in its world (theme, mascot greeting in the target language, the seasonal scene of the day). In audio mode the episode opens with an in-world scene, not a menu voice.
3. **One natural-speed moment.** Every session offers continuous target-language input at natural speed that you can mostly understand. That means at least 8 s of audio in a 2-minute session, 15 s in 5 minutes, and 45 s from 10 minutes, or the same as text without translations. It can be a story line, a natural-layer sentence, a public-domain passage or a real recording. Minutes you log from your Watch Library are shown beside it.
4. **One culture touch.** A capsule, seasonal reference or pragmatics choice tied to an item in that session.
5. **Use it once.** At least one output in the language: say it, write it or answer a character, even in a 2-minute session.

A background check enforces the floor: the session builder refuses a plan that misses any of the five, and the 2-minute recipe is designed to fit all five. Soundscapes and animations can be turned off for focus or accessibility, but the five elements stay.

**Ways the app immerses you:**

- **A sense of place.** Each world has its own ambient soundscape, made from original or CC0 sounds and switchable off:
  - Japanese: station chimes, a shotengai street, a summer festival.
  - French: a café terrace, a market, a métro.
  - Spanish: a courtyard fountain, a verbena at night.
- **Real time and place.** A live seasonal calendar drives themes. In December that means 忘年会 and 年越しそば, le réveillon, and las uvas de Nochevieja. Story episodes happen on matching dates.
- **First-person scenes.** Story chapters and role-plays put you inside situations: checking into a ryokan, renting a flat in Lyon, ordering at a Madrid bar. Characters speak in their own registers, and choices change how they respond.
- **Target-language daily missions.** Small real-world tasks, for example:
  - think your commute in Japanese;
  - write tomorrow's to-do list in French;
  - order a coffee in Spanish next time. You log them in one tap as output minutes.
- **Inner voice practice.** A 2-minute "narrate your day" prompt in the evening, spoken or written, with gentle AI feedback. It trains thinking directly in the language.
- **Immersion hours.** Every minute of input (app, YouTube library, Netflix, books) is logged per language. Milestones (100, 300, 600, 1,000 hours) are visible, in the style of Dreaming Spanish's hours roadmap.
- **Off-app immersion kit.** A checklist to extend the world beyond the app:
  - set one device or app to the target language;
  - follow native accounts;
  - install the Japanese keyboard;
  - keep a weekly "no support language" day. The app suggests one step at a time.
- **No hard switches.** Moving from graded to authentic material is gradual. Coverage, speed and register all ramp continuously, so immersion deepens without a sudden cliff.

## Session system

Every session starts from one question, "How much time do you have, and where are you?" An allocator then builds the session. Short and long sessions write to the same memory model.

### Start screen: time × context

You pick a time (2, 5, 15, 30 or 60 minutes) and a context (car, walk, gym, home, desk). The app preselects the likeliest combination from your history, and one tap swaps the language or skill ("French instead").

| Time | Default recipe |
| --- | --- |
| 2 min | Mascot greeting in the target language, 4–8 due items (production first, audio first; time-fit decides the count), one native line or proverb with its culture note, one spoken answer, one-line close. No new material. |
| 5 min | Warm-up (2–3 easy items), 12–20 mixed retrieval items, one 30–60 s listening clip or short text, re-ask the misses. |
| 15 min | 5 min due items, 8 min input or output, 2 min cool-down; or a 15 min audio episode. |
| 30 min | Two blocks: the growth language for 20 min, the other for 10 min. Near a deadline, one 30 min block instead. |
| 60 min | Deep session (below), plus a second language block if maintenance is behind. |

### Deep session (45 min template, Nation's four strands)

1. 0–5: retrieval warm-up, failed items first, spoken.
2. 5–20: meaning-focused input. One longer listen or read at 95%+ known-word coverage, tap-to-capture unknown words.
3. 20–30: language-focused study. Grammar patterns, kanji and readings, conjugation, each with immediate retrieval.
4. 30–40: meaning-focused output. Write 120–200 words or speak 3–4 minutes, get feedback, rewrite the two worst sentences.
5. 40–45: fluency and cool-down. Shadow the opening clip, capture new items, log one "I can now…" line.

Switch skill every 10–15 minutes. The 30 min variant drops the fluency block; the 60 min variant adds a second input block or a mock exam section.

### Off-screen: the audio episode

The main off-screen feature is a pre-rendered **audio episode**: an audio file with chapters that plays like a podcast on the lock screen, headphones, a watch or the car's Bluetooth controls. It is built on the phone the evening before, from cached voices plus generated silences.

Drill blocks are Pimsleur-style: a cue in your support language, a pause to speak aloud, the model answer, an optional slower repeat. Each item comes back after 20–60 seconds and again a few minutes later. Next and previous skip or repeat a chapter.

Commuting is the main off-screen case. The commute episode is the flagship format; the other contexts reuse it.

| Context | What it trains | Rules |
| --- | --- | --- |
| **Commute on transit (main case)** | Listening, silent or whispered recall, shadowing under your breath, short reading at stops | Default is listening with earphones (screen optional, glance-only). The headset's previous button means "again" and next means "skip". "Knew it" is an optional on-screen tap or a 10-second recap later. Answers are rehearsed silently. Alternative: a screen session on the train. Episode length matches the trip (10/15/20/30/45 min), set once and remembered. |
| Commute on foot | Shadowing aloud, spoken drills, listening | Headphone buttons: play/pause, previous = again (replays the chapter), next = skip (no grade). |
| Gym | Listening, shadowing, rhythm drills | Button-free episodes. An optional "gym-only" podcast as a treat. |
| Chores / home | Narrate aloud what you do, longer listening, spoken drills | 15–30 min episodes; "add a word" notes for later. |
| Car (secondary) | Listening, rehearsal aloud | Plain Bluetooth audio, no CarPlay. Started before driving; no taps, no required answers, known material only. This is the commute player's auto mode; there is no separate drive mode. |
| Desk | Reading, writing, kanji, grammar, feedback, mock tests | Screen kept awake for long sessions. |

The commute episode mixes three block types: due reviews (cue, pause, answer), one listening clip at 95%+ coverage with a replay, and 3–5 shadowing lines. On transit the pause is for silent recall; a "walking" toggle lengthens pauses for speaking aloud.

Paper formats count as off-screen too: a printable kanji sheet with readings and stroke boxes, and a handwritten journal you photograph or type in later for correction.

Episode results count as low-weight evidence in the memory model. Without a tap the app cannot know whether you recalled an item, so it does not over-credit it. On next screen use, an optional 10-second "which ones felt hard?" check refines the record.

### Adaptive split between Japanese and French

Each language has a profile: **Grow** (French now), **Maintain** (Japanese by default, switchable to Grow) or **Pause**. The profile sets target minutes per week, desired retention and new items per day.

The allocator works in three passes:

1. **Due-first:** reserve up to 60–70% of the minutes for due reviews across both languages, capped to prevent debt spirals.
2. **Deficit-weighted:** spend the rest on the language × skill cell furthest behind its weekly target, filtered by context.
3. **Deadline ramp:** an exam date (for example JLPT N1 or DELF B2) raises that language's weight gradually from 8–12 weeks out.

Sessions are blocked by language within a block, with skills interleaved inside it. Languages alternate across blocks and days, which avoids switch costs while keeping spacing. The evidence on interleaving two foreign languages is thin, so the app can test both policies on your own data.

A **backlog guard** defers the most stable items and temporarily lowers desired retention when reviews pile up. It never shows a shaming number like "1,243 overdue"; it says "today's plan fits 15 min". Every plan has a "why this session" line and can be overridden.

### Habit design

- **If-then plans:** you set 2–3 cues at setup ("If I start the car, I start the episode"). Implementation intentions have a medium-to-large effect (d ≈ 0.65, Gollwitzer & Sheeran 2006).
- **Forgiving rhythm:** weekly consistency instead of a fragile daily streak. Missed days barely affect habit formation (Lally et al. 2010), and any 2-minute session counts.
- **Reminders at €0:** calendar events with deep links, plus iOS Shortcuts or Android Routines (for example, open the car episode when the car's Bluetooth connects). Web Push needs a server, so it waits for a later version.
- **Honest progress:** retention rate, input and output hours, comprehension rate, can-do checklists and dated recordings, rather than XP.

## Learning engine

One item model tracks every word, kanji, grammar point and sound **separately for each skill**. Every mode writes to the same review log: tap, typed, spoken, handwritten, audio episode, paper. A word can therefore be strong for reading and weak for speaking, and the app knows it.

### Units and facets

A **unit** is something to learn. A **facet** is one skill applied to that unit. Each facet has its own FSRS memory state.

| Unit type | Examples | Facets (each scheduled on its own) |
| --- | --- | --- |
| Lexeme | 検討する, éventuellement | Read (form → meaning and reading), Listen (audio → meaning), Say (cue → spoken form with pitch), Write (cue → typed or handwritten form) |
| Script unit | 譲 (readings, compounds) | Read-reading (on/kun in words), Write (handwriting) |
| Grammar point | 〜ざるを得ない, subjonctif after bien que | First encounter: guess first, a short explanation and two "notice" sentences (not graded). Then Produce (cloze or transform, typed) and Use (held-out sentence or free sentence graded by AI). Speaking is tracked separately |
| Chunk / sentence | Collocations, set phrases, mined sentences | Listen, Shadow, Say, Dictation |
| Sound target | Minimal pair u/ou, pitch pattern 中高 | Perceive (pick which you heard), Produce (contour or recording) |
| Error | Your own corrected mistake | Fix-it cloze, then use it in a new sentence |
| Can-do | "I can explain a delay to a client in Japanese" | Self-check plus evidence (recording or text), reviewed monthly |

**Facet unlocking:** a new word starts with Read (or Listen, if you choose "learn new words by ear first"); new grammar starts with Write after the first-encounter steps. Listen, Say and Write unlock once that facet has a stability of at least 7 days, which keeps production cards from becoming guessing. Facets of the same unit are never shown on the same day ("sibling burying").

### Review events and evidence weight

Every event logs unit, facet, mode, rating, response time and context. Modes differ in how much they prove:

- **Full review** (updates FSRS): a typed or handwritten answer checked by the app (you mark sure or not sure), a spoken answer checked by typing it or by comparing your recording with the model, or an "again" from the headset.
- **Exposure only** (logged, no FSRS update): an auto-advancing audio episode, a word seen in a reading. Exposure feeds the analytics and can bring a card forward, but never counts as a pass. You can upgrade it with the 10-second "which felt hard?" check.

Response time is logged too. Falling time variance on a facet is the app's measure of automaticity, used by the fluency modules.

### Scheduler and workload

- **FSRS-6** through ts-fsrs. Desired retention comes from the language profile: Grow 0.90, Maintain 0.85, Pause 0.80 for reviews with no new items.
- **New-item budget:** each day the FSRS workload forecast sets how many new items fit inside your usual time, so tomorrow's reviews still fit in 15 minutes.
- **Optimisation:** later, after the native wrapper, the FSRS parameters are fitted on your own log. V1 uses the standard FSRS-6 parameters.
- **Backlog guard:** when the due load exceeds the time budget, the most stable items are deferred first, with no shaming counter.
- **Leeches:** an item failed twice gets a "lapse rescue": a mnemonic, a personal example sentence or an image. After a third lapse (once a rescue was offered), you choose whether to split it, simplify it, park it for a week or keep it.

### Error bank

Every correction from writing or speaking is stored with its category: particle, keigo level, gender, agreement, mood, pronoun order, preposition, register, false friend, anglicism or germanism. Each error becomes a fix-it card built from your own sentence. Feedback focuses on your top 2–3 active categories at a time, because focused feedback beats correcting everything.

### Register: how natives really talk

Every unit carries a **register**: formal, neutral, casual, slang, or vulgar (recognition only, never prompted). It also carries flags: youth, regional, gender-coded, age-coded, online-only, dated. The same meaning across registers is linked as a **variant group**:

- わからない → わかんない
- je ne sais pas → j'sais pas → chais pas
- para → pa

**Casual speech blends in from the start.** You meet natural reductions in dialogues from the first weeks, with a "say it slowly" reveal: written casual forms first, and recorded reductions only from human recordings. You produce a casual variant once its base form is mastered.

**Register counts in grading.** A correct answer in the wrong register counts as partial and gets a "too formal" or "too casual" note.

**Card types:**

- casual ↔ polite rewrite;
- say or write the register ladder in order;
- spot the mismatch;
- say or type what fits the situation (production, not multiple choice).

Context rotation includes register, so the same word turns up from a colleague, a friend and a teenager.

**Every sentence gets a "How natives say it" toggle.** It switches between the textbook and natural versions.

**AI conversation personas** set the register (a formal colleague, a friend, a student) and report on register fit afterwards.

**Slang freshness:** slang carries a current, dated or regional flag with a yearly review. It enters only when corpus or subtitle frequency confirms real use, never because an LLM invented it.

### Known words and coverage

A word counts as **known** when its Read or Listen facet has at least 90% predicted recall, or when you mark it known. Placement can mark thousands of words at once.

The app computes the share of known lemmas in each text or episode, ignoring names and numbers. It shows that coverage before you start, and uses it to choose input at 95–98% (adjustable).

### Learner model and progress

| Measure | How it is computed | Shown as |
| --- | --- | --- |
| Vocabulary size | Known lemmas, plus a monthly yes/no test with made-up words to correct for guessing | Words known per frequency band |
| Grammar map | Score per grammar point from production facets, Kwiziq-style; 75% colours the map; mastery itself follows the honest-mastery rule (spaced recalls plus one transfer use) | Map by cluster, with a ranked "study next" list |
| Listening | Comprehension rating and dictation accuracy at each speed (0.75× to 1.25×) | Comfortable speed per genre |
| Speaking | Fluency measures from recordings (speech rate, pauses per minute), error rate, pitch accuracy for Japanese | Trend lines with dated recordings to replay |
| Writing | Errors per 100 words by category, register score, length within time | Trend and the error bank |
| Level estimate | Combination of the above, mapped to CEFR (and JLPT / DELF) with a confidence band | Skill radar per language |
| Can-dos | Checklist by skill and level with evidence attached | Stamp book or carnet pages |

**Plateau detector:** if retention holds but no can-do or level measure improves for 4 weeks, the app raises input difficulty (lower coverage, faster speed, harder register) and proposes a new focus cluster.

### Transfer engine: built around the languages you already know

The course adapts to your whole language background: every language you know and how well, plus where those languages come from. Babbel builds a separate course for each source and target pair; this app does the same automatically, for any combination.

- **Language background in the profile.** Every known language with a level. For you: Chinese, German and English (native level), Japanese and French at your current levels.
- **Transfer maps per source × target pair.** These cover:
  - cognates;
  - false friends;
  - shared scripts (hanzi → kanji: meanings carry over, readings don't);
  - grammar that matches or contrasts, linked to the target's clusters;
  - sounds that will be hard. Hand-made maps exist for the important pairs: Chinese → Japanese, German and English → French, French, German and English → Spanish. Any other pair gets a default map from language-family data (family, script, word order, morphology, tones or pitch) until someone writes a better one.
- **What it changes:**
  - **Easier starts:** items that transfer strongly start with a head start in placement and are confirmed quickly, but honest mastery still applies.
  - **Clear contrasts:** explanations use the closest language you know. French cases are explained through German; Spanish structures through French when you know it.
  - **Interference alerts:** look-alikes that mislead (手紙, éventuellement, embarazada) get extra contrast cards and audits.
  - **"You already know this from…":** a short note on first encounter.
- **Research basis.** Third-language learning research suggests learners transfer most from the known language that is structurally closest, and that previously learned foreign languages play a special role. Verification of these models is in progress.

### Continuous progression, no level walls

Levels are milestones on one continuous scale, not gates. Nothing is locked behind "finish A2 first".

- **One difficulty scale (0–100) per language.** CEFR, JLPT, DELF and DELE labels are just markers on it, shown in progress views.
- **Prerequisite graph.** Every grammar point, kanji family, sound or theme lists what it builds on. Anything whose prerequisites you know can appear, whatever its nominal level.
- **Spiral.** Each topic comes back at greater depth, linked to the earlier pass. For example, 〜ている moves from progressive to resultant state to habitual. The subjonctif and subjuntivo move from fixed phrases, to core triggers, to concession, to style. You always see "you met this before as…".
- **Per-skill position.** Reading can sit at 70 while speaking sits at 55. Each skill keeps its own position; new items enter through one skill (usually reading for words and writing for grammar) and the other skills follow as they unlock.
- **Soft frontier.** New items come from the edge of the graph where predicted success is about 85%. Your position on the scale is that frontier, so the top of the scale (N1, C1) is reachable. A short probe item tests ahead and pulls in later items early when you already know them, so placement never stops.
- **Seamless across content types.** Story chapters, texts and episodes carry difficulty scores and are chosen the same way, so the jump from graded material to native media is gradual.

### Guess first, climb fast

You can always try things you haven't been taught, the way Duolingo lets you guess and jump ahead. Attempting an answer before the explanation (the pretesting effect) tends to improve later learning, even when the first guess is wrong (Kornell, Hays & Bjork 2009; Richland et al. 2009; not re-verified for this plan).

- **Guess-first introductions:** a new word, kanji reading or grammar pattern first appears inside a sentence you mostly understand. You guess its meaning, reading or the missing form, then see the answer and a short explanation. A wrong guess is never penalised; it is logged as "pretested", not as a lapse.
- **Context inference:** reading and listening scenes include a few unknown items you can work out from context, glosses hidden until you tap. Correct inferences go straight to the review queue as learning cards.
- **Jump-ahead challenge:** at any time you can take a short challenge (10–15 mixed items, all skills) on the next stretch of the ladder. Pass at 80% or better and those items join your known set on probation: they still come back early in reviews, so lucky guesses get caught. Fail and nothing is lost; the missed items are queued as guess-first introductions.
- **Dual track:** guessing speeds up the path, while spaced review keeps it honest. Items you jumped over need two clean reviews before they count as known in the learner model.
- **Safety rails:**
  - Guess-first is used for items with strong context or L1 support. For Japanese kanji readings, French gender, Spanish irregulars and anything far beyond the frontier, a short explanation comes first.
  - At most 1 in 4 items in a session is a guess.
  - In the commute player, a guess is "say what you think it means" into the pause, followed by the answer.

### Honest mastery: no guessing your way up

Progress moves only on **evidence of knowing**, never on tasks completed. Duolingo-style apps let you climb by spotting patterns: picking the tile that fits, eliminating silly options, remembering the answer to a sentence you have seen five times, or knowing that today's lesson is "about the past tense". This app closes each of those loopholes.

| Loophole | Rule in this app |
| --- | --- |
| Word banks and tiles let you assemble an answer you couldn't produce | No tiles, no word banks. You type, write by hand or speak the answer. Multiple choice is used only for listening perception (which sound did you hear?) |
| Weak distractors can be eliminated | Where choices exist, distractors are near-misses: same reading but a different kanji, minimal pairs, the confusable grammar pattern, the French form instead of the Spanish one. Answer position and length give nothing away |
| Memorising the card instead of the language | **Context rotation:** each review shows the item in a different sentence from a pool of 6–10 (for words you only need to recognise: 2–3 own sentences plus sentences borrowed from other items), so you can't recall the answer string from the card. Prompts also rotate across languages (Chinese, German, English) and modes (picture, audio, definition) |
| The lesson topic gives away the answer | Reviews mix clusters on purpose: a は/が item sits next to a に/で item, a subjonctif item next to an indicatif one. Card headers never name the grammar point being tested |
| Guessing right counts as knowing | Every answer can be marked **sure** or **unsure**. A correct but unsure answer counts as weak. A confident wrong answer is flagged as a misconception and gets an explanation, not just a retry. The app also shows how often your "sure" answers are right; if you are often sure and wrong, it asks you to choose explicitly for a while |
| Drill success that doesn't transfer | **Mastery needs transfer:** at least 2 correct recalls at intervals of 7+ days, plus one use in a new context (your own sentence, a spoken answer or a free-writing task graded by AI). Only then does a grammar point or word count as mastered |
| Lucky streaks inflate levels | Level estimates come from probes and mastered units, with a confidence band. Each week a few **audit items** re-test material marked as mastered without warning; failures reopen it. A single lapse marks a mastered item "needs refresh", and one good recall restores it; a second lapse or a failed audit removes mastery |
| Speed without understanding | Response times are tracked. Instant answers on hard items and very slow answers on easy ones both lower the evidence weight. Now and then you are asked to explain why ("why が here?"), graded by AI |
| Unknown unknowns | Placement and monthly probes include items just beyond your frontier, and the plateau detector looks for skills that stalled while the drills still look green |

The progress view shows what you can **do** (can-dos with evidence), not how much you **did**.

### Diagnostics

- **First run:** an optional adaptive placement per language (10, 20 or 40 minutes). Your self-rated level gives the starting point; for JLPT it uses the official CEFR ranges (N2 ≈ B1–B2). It covers a vocabulary size test, grammar cloze by cluster, a reading speed passage, listening (minimal pairs, dictation of reduced speech, a gist question), a 2-minute recorded monologue, and a 150-word piece of writing.
- **Output:** a heat map of skill × topic. It seeds the known-word set, the grammar map and the first 4-week plan.
- **Every month:** a 10-minute probe re-measures one skill per language, in rotation.

### Language packs (built for more languages later)

The engine knows nothing about Japanese or French. Each language is a **language pack** that declares what the engine needs. Adding Korean, Spanish or Mandarin later means writing a new pack and content, not changing the engine.

| Pack declares | Japanese | French | Example of a later language |
| --- | --- | --- | --- |
| Script and reading aid | Kanji + kana; furigana | Latin; none | Korean hangul; romanisation off by default |
| Tokeniser and lemmatiser | Build-time fugashi/Sudachi; kuromoji for pasted text | spaCy/Lexique lemmas | Mandarin jieba-style segmenter |
| Prosody model | Pitch accent (mora patterns) | Rhythm groups, liaison | Mandarin tones |
| Inflection engine | Verb and adjective conjugation, keigo transforms | Conjugation tables, gender and agreement | Spanish conjugation |
| Script facets | Kanji readings, handwriting | None | Hanzi writing |
| Input method | Japanese IME, handwriting pad | Accent bar | Pinyin IME |
| Level frameworks | JLPT + CEFR | DELF/DALF + CEFR | HSK 3.0, TOPIK, DELE; CEFR as the common spine |
| Voice and speech codes | ja-JP | fr-FR | ko-KR, zh-CN, es-ES |
| World theme and mascot | Anime world, Kitsu-tan | Romantic world, pigeon | A new world per language |
| Support languages | Chinese for kanji, English/German for grammar | German for structure, English for vocabulary | Chosen per language |

### Transfer profile: language distance shapes the path

The right path depends on which languages you already know and how far the target language is from them. A European learning Spanish starts with thousands of cognates and a familiar script. The same person learning Japanese needs a new script, a new word order and an honorific system. A Chinese native learning Japanese already holds kanji meanings but not their readings.

Each pack declares the target language's **typology**:

- script;
- word order;
- morphology;
- tone or pitch;
- grammatical gender;
- honorific system;
- cognate families.

At onboarding the learner lists every language they know, with levels. The engine combines both into a **transfer profile** that tunes the curriculum without changing the spine.

| Dimension | Close language (e.g. Spanish for a German/French speaker) | Distant language (e.g. Japanese for a European learner) | Script-shared (e.g. Japanese for a Chinese native) |
| --- | --- | --- | --- |
| Script | Skip; teach accents and ñ only | Kana first; kanji path with meaning stories and radicals | Kana first; kanji meanings assumed known; focus on readings, shinjitai and false friends |
| Vocabulary | Cognate fast track: known cognates go straight to a quick check; effort moves to false friends | Full encoding aids; slower intake at first | Kango fast track; kun'yomi and wago get full attention |
| Grammar order | Contrastive: start with differences from known languages (ser/estar, subjunctive use) | Structural foundations early (word order, particles, verb-final) | Same as distant, with particle and aspect contrasts against Chinese |
| Pronunciation | Target the few hard contrasts (r/rr, vowel purity) | Mora timing, pitch accent, long vowels and geminates from day 1 | Pitch accent vs tone; voicing contrasts |
| Support language | The closest known language for contrasts (French for Spanish) | The learner's strongest language | Chinese for kanji, another for grammar |
| Expected hours | Lower (FSI Category I, around 600–750 class hours from English) | Higher (Japanese around 2,200 from English) | In between; reading moves much faster than listening and speaking (one hours category below an English speaker) |
| Interference watch | High between close languages (French ↔ Spanish): contrast cards, separate worlds, never mixed in one micro session | Low | Medium: 和製漢語 and Chinese-style word order in writing |

The profile only adjusts weights, starting points, intake speed and which aids appear. It never removes content. Placement and frontier probing still decide what you actually know, so a wrong assumption is corrected quickly. New languages get this behaviour by declaring their typology. Trap tables are keyed by learner language × target language, so contributors can add, for example, Korean-speaker notes for Japanese.

## Curriculum and content

All three languages run on one validated, machine-readable A1–C1 spine. It is the same schema and the same file set per language, and an automated validator checks it (21 checks including filled teaching fields and frontier reachability, all passing). Content is then generated, bundled or linked according to licence.

### One scale for every language

| Milestone | A1 | A2 | B1 | B2 | C1 |
| --- | --- | --- | --- | --- | --- |
| Point reached on the 0–100 scale | 24 | 44 | 62 | 80 | 97 |
| Japanese label (approximate) | N5 | N4 | N3 (A2–B1) | N2 (B1–B2) | N1 (B2–C1) |
| French and Spanish exams | DELF/DELE A1 | A2 | B1 | B2 | DALF/DELE C1 |

Plus bands sit just below each milestone (A2+ 37–44, B1+ 56–62, B2+ 74–80). JLPT labels are approximate. The Japan Foundation maps a low N1 pass to B2 rather than C1, so the app shows JLPT and CEFR side by side, each with its own confidence.

### What the spine contains

|  | Japanese | French | Spanish (pilot) |
| --- | --- | --- | --- |
| Grammar points | 548 | 319 | 160 |
| Clusters (with a continuous A1–C1 thread) | 27 (15) | 23 (8) | 12 (8) |
| Spiral threads | 103 | 62 | 40 |
| Task types | 78 | 49 | 45 |
| Can-do statements | 41 | 59 | 43 |
| Culture strands | 25 | 25 | 25 |

Content ceilings today: Japanese ≈ N1 grammar; French ≈ B2 (C1 after a French C1 authoring pass); Spanish pilot ≈ B1. Meanings, examples and typical errors are completed for each release slice before its content is generated.

Every grammar point has fields for form, meaning, typical error, confusable partner, difficulty, prerequisites, spiral link, per-skill offsets, register, task types and provenance. Clusters in every language map to **24 shared categories**, for example past narration, hypotheticals, politeness and register, pronouns and reference, modality, and discourse cohesion. A future language slots into the same shape.

### Backbone frameworks

| Language | Backbone | Theme and task sources (paraphrased, never copied) |
| --- | --- | --- |
| Japanese | Bunkachō Reference Framework (日本語教育の参照枠), JF Standard categories, JLPT task types | Quartet II, Tobira, Shin Kanzen Master skill split, ACTFL rubric for speaking and writing |
| French | CEFR Companion Volume (including mediation), Beacco Référentiels B2 and C1, DELF/DALF task formats | Édito units, Grammaire progressive progression |
| Spanish | Plan Curricular del Instituto Cervantes (13 inventories), DELE and SIELE formats | Dreaming Spanish-style input hours, PCIC notions and functions |

### Where content comes from

| Source | How it reaches the app | Examples |
| --- | --- | --- |
| Open datasets | Bundled with credits (CC BY-SA, CC BY, CC0) | JMdict, KANJIDIC2, KanjiVG, Lexique, Tatoeba text, Wiktionary extracts, frequency lists computed in-house |
| Restricted or unclear licences | Downloaded at runtime into your phone, or not used | FLELex (non-commercial), Kanjium accent data, BCCWJ lists, Tatoeba audio |
| Original content | Generated at build time with Claude Code, then checked automatically | Story seasons, graded texts, dialogues, cloze sentences, explanations, episode scripts, culture capsules |
| Public-domain classics | Bundled as annotated readers and simplified retellings; LibriVox recordings are linked, or cached on your phone when you ask (public domain in the USA; check your country) | Akutagawa, Sōseki, Miyazawa, Nakajima; Maupassant, Daudet, Verne, Leblanc; Cervantes, Bécquer, Galdós; LibriVox readings on request |
| Copyrighted native media | Link only, with pre-watch and pre-read guides; word lists made privately on your phone | Murakami, Higashino, Yotsuba, 深夜食堂; Lupin, Dix pour cent, Le Petit Nicolas; La casa de papel, Almodóvar |
| YouTube | Your library in the YouTube app; formats inspire the app's own lessons | ToKini Andy, Nihongo no Mori, Dogen; Easy French, Français avec Pierre; Dreaming Spanish |

Public-domain status is checked in Japan, the EU and the US, because a GitHub site is served from the US. Dazai, Ranpo and Saint-Exupéry are therefore link-only for now.

### Native media ladder

The canon has about 90 works each for Japanese and French and 60 for Spanish, arranged in 8 rungs from an easy entry step to C1. Each rung mixes formats (book, manga or comic, film, series, podcast). For example, an early Japanese rung pairs Hoshi Shin'ichi short-shorts with Yotsuba and 深夜食堂, and an early French rung pairs Le Petit Nicolas with short Maupassant tales and Lupin. Each work carries a difficulty score on the same scale, so the move from graded to native material is gradual.

### Culture layer

- **Strands:** 25 per language, tagged as products, practices or perspectives.
- **Seasonal calendar:** drives themes from the real date and your region.
- **Capsules:** 60-second culture capsules attached to vocabulary and grammar, with their own review facet.
- **Practice formats:**
  - pragmatics cards ("what would a native do here?");
  - a weekly public-domain poem: Bashō, Baudelaire, Bécquer, Lorca's pre-1931 work;
  - proverb of the day;
  - comparisons with your own cultures, for example 中秋节 vs お月見, and 成语 vs 四字熟語.

A myth blocklist and source requirement keep culture notes accurate.

### Quality and review

The spine and syllabi are model-drafted and marked **unverified** item by item. Before content ships, it goes through:

1. Automated checks: validator, coverage, readings from the tokeniser, cloze uniqueness, a cross-model critic, LanguageTool, slang frequency.
2. A comparison against official lists (JLPT community lists, Beacco, PCIC).
3. Reviewers talk, you edit. When a native or C1+ speaker is available, they go through a risk-weighted sample with you: natural speech, culture notes, N1/C1 grammar. Everything else is labelled "AI-drafted, unreviewed".

Items start as drafts and are promoted only after review.

## UI and themes: two worlds

The app has two visual worlds on one component system: an original anime-inspired Japanese world and a French-romantic world. Switching language switches the world. All characters, patterns and icons are drawn for this app as SVG. Nothing imitates an existing franchise, studio or film.

### Theme options (default first)

| World | Theme | Mood | Palette (light) | Fonts (free, OFL) |
| --- | --- | --- | --- | --- |
| Japanese | **Sakura Shōjo** (default) | Pastel stationery shop; sticker cards with hard cel-shade shadows, sparkles, speech-bubble tails | Petal #FFF5F8, plum text #3B2A3F, pink #C2386E, lavender and mint as ornament | Zen Maru Gothic, M PLUS Rounded 1c; Yusei Magic for short shouts like できた！ |
| Japanese | Tokyo Night City-Pop | 80s city-pop poster at night; neon lines, perspective grid, rain | Night #0E0B26, neon pink #FF4FA3, cyan #22E0F0 | Dela Gothic One for titles, M PLUS Rounded 1c for text |
| Japanese | Manga Ink | Manga page; screentone dots, panels, speed lines, one red spot colour (also the calm focus option) | Paper #FAFAF7, ink #111111, red #C8102E | Zen Kaku Gothic New, Dela Gothic One |
| French | **Café de Paris** (default) | Zinc counter at golden hour; chalk menu cards, brass and bottle-green, ticket-notched cards | Cream #F6EEDC, espresso #2B1D14, bottle green #1F3D2F, bordeaux #7A1F2B, gold text #7A5A12 | Playfair Display headings, Lora body, Inter for labels |
| French | Art Nouveau Romance | Belle Époque metro-entrance curves, botanical gold frames, arched cards | Parchment #F4EBD3, deep green #2F5D50, rose-wine #8C2F4B | Cormorant Garamond; Parisienne for greetings only |
| French | Provence Aquarelle | Lavender fields and watercolour washes; the calmest French option | Linen #FBF7F0, lavender #5B4B8A, washes in apricot and sage | Cormorant Garamond, Lora, Caveat for margin notes |

Every theme has a dark variant (for example "Sakura Night" and "Café le Soir"). All text colour pairs pass WCAG AA; decorative colours never carry text. Build only the two defaults first; the other themes are token packs added later.

### Companions (original mascots)

| World | Mascot | Personality | Reacts to a miss by… | Progress shows as… |
| --- | --- | --- | --- | --- |
| Japanese | **Kitsu-tan**, a round study-fox with one leaf-shaped tail and kana marks in its ears | Earnest senpai, loves stationery, never scolds | Tilting its head: "おしい！ Look at the particle" | A sparkle on its tail for each practised day; a stamp at session end |
| Japanese | Mochi, a rice-cake blob with a sprout | Calm and snacky (ふむふむ) | Squishing flat, then bouncing back with a hint | The sprout grows from bud to blossom |
| French | **Pigeon flaneur** with a bordeaux scarf | Dry and wry, a little pompous about grammar | Shrugging "Bof… presque" and sliding the right form across on a postcard | A jar of gold crumbs that is never emptied |
| French | Mademoiselle Chat, a café cat with a lavender-tipped ear | Aloof, then warm and theatrical | Pushing the answer card across with a paw | A love letter that gains a line each practised day |

Mascots appear on home, feedback toasts, session end and empty states, not inside study cards. They can be swapped or turned off, and they animate with CSS rather than Lottie.

### Spanish world: Fiesta & mosaic

The Spanish world is Iberian, matching the Castilian variety. Papel picado and Día de Muertos motifs are Mexican, so they wait for a later Latin American pack. The design avoids clichés such as bullfighting, siesta jokes and sombreros.

| Theme | Mood | Palette | Motifs |
| --- | --- | --- | --- |
| **Azulejo Sevilla** (default) | Sunlit courtyard; tile-frame cards | Cobalt and ochre on warm white | Own-drawn SVG tile patterns, tile borders |
| Verbena | Summer street festival at night (dark-native) | Deep night blue, warm string-light gold, red | Bunting (banderines), paper lanterns (farolillos), polka dots |
| Costa | Calm Mediterranean, for focus | Sea blue, sand, whitewash | Waves, shutters, light |

| Mascot | Personality | Progress shows as… |
| --- | --- | --- |
| **Lola la Salamanquesa**, a gecko whose tail curls into ¿ or ¡ and whose back is a tile mosaic | Warm and quick-witted | A mosaic wall that fills tile by tile |
| Pepa, a swallow with a guitar-pick body | Free-spirited traveller | Festival ribbons and a "pasaporte de fiestas" |

Spanish typography differs from French: ¿ and ¡ open questions and exclamations, and there is no space before ? or !. Each language pack carries its own typography rules.

### Template for future worlds

Every new language fills the same world template: a token set, a mascot rig (fixed SVG layers, 6 expressions, 4 animations), a progress skin over one shared progress data model, an 8-cue sound kit, a story-season frame, and readability and font-subsetting rules for its script. Scripts already planned for are Latin, Japanese, Chinese, Hangul, Cyrillic, Arabic (right-to-left) and Devanagari. Switching language cross-fades to the next world, uses no flags, and loads each world only when first opened.

### Fun without guilt

- A **practice trail** counts days practised and never resets; a gap just pauses it.
- "Try again" is amber, never red, and wrong answers get a neutral tone rather than a buzzer.
- Rewards are cosmetic unlocks (a new scarf, a hat, a stamp) tied to evidence of learning, such as a can-do ticked or a recording improved.
- The **stamp book** (Japanese, in the style of a shrine stamp book) and the **carnet de voyage** (French postcards and postmarks) replace XP as the progress view.
- **Focus mode** strips decoration for deep sessions; **reduced motion** follows the phone setting.

### Key screens

1. **Home:** "How much time do you have?" with time chips and context chips, plus today's recommended session and why.
2. **Review card:** one card, big tap targets at thumb height, typed or spoken answer with sure/unsure (the app grades; no self-rating buttons), furigana by tap.
3. **Reader:** tap any word for reading, meaning, pitch and a "capture" button; coverage shown at the top.
4. **Shadowing:** the line, a waveform with the pitch contour overlaid on the model's, and record/compare.
5. **Conversation:** manga speech bubbles in Japanese, café-menu cards and letter paper in French; the corrections report comes after the chat.
6. **Commute player:** huge play/pause/skip buttons, chapter list, high contrast, works on the lock screen.
7. **Progress:** the stamp book or carnet, skill radar, input hours, can-dos.

### Readability rules

- **Japanese:** body text 18–20 px (never below 16), line height 1.8, `lang="ja"` on every Japanese node so the right glyphs render (shared Han characters look different in Chinese fonts). Furigana modes: always, unknown words only, on tap, off.
- **French:** non-breaking space before ; : ! ?, « guillemets », decorative fonts for headings only, body in Lora.
- **Performance:** Japanese web fonts are 2–8 MB per weight, so they are subset per content pack, with system fonts as fallback. SVG over PNG everywhere; sound effects under 150 KB per world.

### Asset licences for a public repository

- **Safe to commit:**
  - your own SVG drawings;
  - Kenney art and sounds (CC0);
  - Open Peeps (CC0);
  - DiceBear CC0 styles only;
  - OFL fonts;
  - Lucide or Phosphor icons;
  - Freesound CC0 clips.
- **Avoid in the repo:**
  - unDraw, which bans redistribution;
  - OpenMoji as a mascot base, because share-alike would apply to the mascot;
  - Lottie files, because licence compatibility is unclear;
  - Pixabay or Mixkit raw audio.
- **AI image generation:** use it only for mood boards, then redraw by hand. Purely AI-generated images are not protected by copyright (US Copyright Office, January 2025).

## Technical architecture

Version 1 is a static PWA on GitHub Pages: no server, no accounts, all data on the phone and €0 per month. Every AI and speech capability sits behind a small interface, so paid providers can be added later from Settings without rewriting the app.

### Stack

| Layer | V1 choice (free) | Why |
| --- | --- | --- |
| Hosting | GitHub Pages, deployed by GitHub Actions | Free HTTPS, which the microphone, service worker and lock-screen controls need |
| App | Vite + TypeScript (strict) + React + vite-plugin-pwa | Best Claude Code coverage; installable; works offline |
| Scheduler | ts-fsrs (FSRS-6, MIT) | Most accurate open scheduler; pure TypeScript |
| User data | Dexie (IndexedDB) behind a repository layer | Simple and robust; swappable for native SQLite later |
| Dictionary | Pre-built read-only shards (JMdict, Lexique), lazy-loaded | No server; downloaded once, cached offline |
| Japanese text | Tokenised and furigana added at build time (Python, fugashi/Sudachi); kuromoji.js only for pasted text | Fast on the phone; correct readings |
| Audio | Pre-generated at build time: VOICEVOX (Japanese) and Piper or Kokoro (French), Opus files in downloadable packs | Natural Japanese pitch; offline; reference pitch data for free |
| Off-screen playback | One `<audio>` element + Media Session API | Lock screen, headphone and car Bluetooth controls |
| Backup | JSON export via share sheet; optional private Gist sync with a token stored on the device only | Local data needs a second copy |

### Provider plug-ins: free now, paid later

The app talks only to six interfaces. Each provider shows a free or paid badge, whether it works offline, and where your data goes. A fallback chain moves to the next provider when one hits a rate limit.

| Interface | Free in V1 | Paid drop-in later |
| --- | --- | --- |
| Speech-to-text | Default: none (you type the answer and compare your recording with the model). Groq Whisper with your key when you enable speech; browser Web Speech only where available (not in iPhone Home Screen apps); on-device Whisper later | Deepgram, Azure, OpenAI |
| Text-to-speech | Pre-generated packs; phone voices as fallback; Kokoro or Piper in the browser (optional) | Azure Neural, ElevenLabs |
| LLM (conversation, correction) | Mistral or Groq free tiers with your own key (default chain); OpenRouter optional; Gemini optional with a warning, because its terms require paid services for apps offered to users in the EEA | Claude API (Haiku for chat, Sonnet for correction) |
| Pronunciation | Pitch overlay (pitchy + time alignment against the VOICEVOX contour); Whisper word confidence as a rough flag | Azure pronunciation assessment (phoneme scores) |
| Kanji handwriting | KanjiCanvas | ML Kit via the native wrapper |
| Sync | File export; GitHub Gist | Any later backend |

Keys are typed into Settings and stored only on the device, optionally encrypted with a passphrase. A public site cannot hide a key, so keys never go into the repository or CI.

Free tiers may use your text to train their models. Settings shows this per provider, and personal details never go into prompts.

### Where Claude Code fits at €0

Content is generated **at build time with Claude Code** on your existing Claude plan, not at runtime. This covers graded texts, dialogues, cloze sentences, grammar explanations and episode scripts. Claude Code writes them as JSON into the repo, and scripts check them before they ship (Section Curriculum and content). The phone then needs no paid AI for the core loop; free LLM keys only power live conversation and free-writing feedback.

### What a PWA cannot do (yet)

| Limit | Workaround in V1 | Fixed by the native wrapper (Capacitor) |
| --- | --- | --- |
| Microphone and speech recognition stop when the screen locks | Off-screen drills use "answer into the pause" without recognition | Background recording, on-device recognition |
| No scheduled local notifications on a static site | Calendar events, iOS Shortcuts / Android Routines (for example when earphones connect), app badge | Local notifications |
| No home-screen or lock-screen widgets | Home-screen shortcuts straight into a 2-minute review or today's commute episode | Widgets |
| iOS may evict browser storage | Install to Home Screen, request persistent storage, backup reminder after 7 days | Native database |
| Web Speech is not available in iPhone Home Screen web apps | Offline route (typed answer + self-compare); Groq Whisper when enabled; tested in week 1 | Native speech recognition |

CarPlay and Android Auto are out of scope. Car audio works through ordinary Bluetooth.

The path to native is Capacitor, not a rewrite. The same web build is wrapped and native plugins replace the adapters one at a time. All browser APIs stay behind the interfaces, and the core (FSRS, allocator, grading) is plain TypeScript.

### Week-1 spike on your two phones

Before building features, a one-day test page checks the riskiest assumptions on your iPhone and Android:

1. Background `<audio>` with the screen locked, in the installed app.
2. Lock-screen, headphone and car Bluetooth buttons through Media Session.
3. Web Speech recognition in the installed app (expected unavailable on iPhone), and whether the AI providers accept calls from the browser.
4. `navigator.storage.persist()` result and the wake lock.
5. VOICEVOX and Piper audio quality on the phone speaker and in the car.

The results decide which features ship in V1 and which wait for the wrapper.

### Profiles, pack isolation and the colleague pilot

There are no accounts. Each phone is its own user, and nothing leaves it unless that person presses send. The same public link serves you and your colleagues, so each person sets up their own profile.

- **Onboarding for anyone:** native and support languages (any combination; for you, Chinese, German and English), target languages, goals, available time and contexts, then placement. Nothing in the engine assumes a particular learner; your settings are just one profile.
- **One database per pack.** Each language pack keeps its cards, review log, error bank and progress in its own database (lang-ja, lang-fr, lang-es), next to a small shared core database for settings. Exports work per pack, and a pack can be reset without touching the others. Nothing from Spanish can reach your Japanese or French schedules.
- **Pack registry.** Packs load only when enabled. Each manifest has a status: stable (Japanese, French) or pilot (Spanish), shown as a small badge.
- **No feedback collection, no tracking.** The app collects, stores and sends nothing about its users: no ratings, report buttons, analytics or telemetry. Colleagues give pilot feedback in person, using an interview guide that is part of the Spanish pilot plan.
- **Private by design.** Each person's learning data stays on their own phone unless they export it themselves.

## Build plan with Claude Code

The build runs in ten vertical milestones. You study real Japanese and French units from the end of M1 (about week 5–8), daily from M2a (week 11–18) and on the commute from M2b (week 14–23). Each milestone is proven on Spanish data before it closes. At 8–10 hours a week the Spanish pilot is about 12–18 months of evenings away, and the native wrapper adds 4–8 weeks. This estimate was corrected after the independent review; the first plan said 30–40 weeks, which was too optimistic. Features no requirement needs before the pilot are on a park list.

&#91;embedded content: build roadmap · 10 milestones\]

The two highlighted milestones are the decision points. M0 decides what works on your phones without native code. M7 proves that the engine takes a new language end to end.

### The spec package Claude Code builds from

| File | What it fixes |
| --- | --- |
| CLAUDE.md | Golden rules for Claude Code: no language-specific code in the core, no browser API outside adapters, honest-mastery, immersion-floor and privacy invariants, licence rules, definition of done |
| ARCHITECTURE.md | Monorepo layout (core, packs, providers, web app, content pipeline), dependency rules, 34 decision records, Capacitor readiness |
| DATA\_MODEL.md | Every table in each database, review-log events, export format, migrations |
| ALGORITHMS.md | Pseudo-code, default parameters and unit tests for 26 algorithm sections, some parked until after the pilot (scheduler, frontier, mastery, allocator, session builder, transfer profile and more) |
| LANGUAGE\_PACK\_SPEC.md | Pack manifest, required capabilities, typology and transfer maps, capability matrix for Japanese, French and Spanish, how to add a language |
| CONTENT\_PIPELINE.md and PROMPTS.md | Build-time generation and QC with Claude Code; runtime AI prompts with JSON schemas |
| UI\_SPEC.md | Screens, worlds, tokens, accessibility, commute player |
| PRIVACY\_AND\_LICENSES.md | Data handling, key storage, licence ledger and bundling rules |
| ROADMAP.md, TEST\_PLAN.md, KICKOFF\_PROMPT.md | Milestones with acceptance tests, the test strategy, and the exact prompts to paste into Claude Code per milestone; CHANGES\_AFTER\_REVIEW.md records what the independent review changed |
| curriculum/ | The validated spine: schema, grammar graphs, clusters, spirals, task types, can-dos, culture strands, register variants for all three languages, plus the validator |

### How to start

1. **Create a new GitHub organisation** (it gets its own web address), or use a custom domain. One repository holds the app and its language packs. GitHub Pages sites under one account share browser storage, so your tracker app and this app would otherwise see each other's data and keys.
2. Create the repository and copy the spec package into `docs/spec/`, with CLAUDE.md at the root.
3. Open Claude Code in the repo and paste the M0 prompt from KICKOFF\_PROMPT.md. Use Opus for building, as you prefer.
4. Test the M0 spike page on your iPhone and Android phone, then continue milestone by milestone with the matching prompt.

Nothing is built yet. This starts when you say go.

## Risks, open questions and verification status

The plan is complete enough to build, but three things decide its quality: what your phones allow a web app to do, how good the generated content is, and staying in scope over 12–18 months of evenings.

### Main risks

| Risk | Effect if it happens | Mitigation in the plan |
| --- | --- | --- |
| iPhone limits for installed web apps (background audio, speech recognition, storage eviction) | Commute player or speaking features unreliable on iOS | M0 device spike decides first; Safari-tab fallback; offline spoken route without speech recognition; backup reminders; native wrapper in M8 |
| Content errors in model-drafted curriculum and generated texts | Learning wrong forms, especially at N1 and in culture notes | Every item marked unverified until checked; automated QC; comparison with official lists; native or C1+ review before shipping |
| Free AI tiers change or end | Conversation and writing feedback stop working | Fallback chain across providers; the core app works with no AI; paid adapters ready to drop in |
| Free tiers may use your text for training | Privacy | Badge per provider; personal details never sent; paid tiers later avoid this |
| Public-domain grey zones (US copyright on post-1930 works) | Licence trouble in a public repo | Triple test (Japan, EU, US); grey authors link-only; licence ledger checked in CI |
| GitHub Pages sites under one account share browser storage | Apps could read each other's data and keys | Dedicated organisation or custom domain from M0 |
| Scope creep for a solo builder | Long gaps with nothing usable | Real units from M1, a daily-usable app after M2a, the commute player after M2b; a park list; story and games after the engine |
| AI corrections wrong at advanced level | False feedback at N1 or B2 | Structured feedback with confidence; cross-model check for high-stakes items; "why?" probes graded conservatively |

### Decisions needed from you

1. **Is a French or Japanese reviewer available?** A native or C1+ speaker would go through a risk-weighted sample with you in conversation. If nobody is available, content ships labelled "AI-drafted, unreviewed", and no milestone waits. Colleagues can cover Spanish verbally during the pilot.
2. **GitHub home:** a new GitHub organisation, which gets its own web address, or a custom domain, so this app does not share storage with your tracker app.
3. **Exam dates (optional):** for example, JLPT N1 in July or December, or DELF B2. A date turns on the deadline ramp; without one, the app balances freely.

Defaults taken without asking:

- The 57 Japanese grammar points that appear in both the foundation and N2–N1 lists stay as review passes.
- JLPT and CEFR are shown side by side.
- Mistral, then Groq, is the default free AI chain; each provider's terms are re-checked before AI features ship.
- The seasonal calendar uses the phone's region.

### What is verified and what is not

- **Verified against sources (December 2026):**
  - core learning-science effect sizes (19 checked, with 10 corrections applied);
  - FSRS benchmark;
  - Safari storage policy;
  - free-tier limits for Groq and LanguageTool;
  - main dataset licences (JMdict, Tatoeba, FLELex, Lexique, Kanjium);
  - Aozora and LibriVox terms;
  - YouTube API policies;
  - Piper and Kokoro voices;
  - the MaiMemo–FSRS link.
- **Partly verified:** exam formats. Official JLPT, DELF and DELE sites blocked access, so details come from secondary sources and must be rechecked.
- **Not verified:** the curriculum items themselves (grammar lists, difficulty values, prerequisite links), slang freshness, streaming availability in Austria, and several app details. All are marked item by item in the data and research files.
- **Not yet tested:** everything about real phones. That is the purpose of M0.

## Sources

Key sources opened during research on 2 December 2026. The full citation lists, including items marked unverified, are in the 22 research reports that ship with the spec package.

**Learning science**

- [FSRS benchmark (Expertium)](https://expertium.github.io/Benchmark.html) and [open-spaced-repetition / ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)
- [Rowland 2014, testing effect meta-analysis](https://courseware.epfl.ch/assets/courseware/v1/fdde2f0aa590bf3b1324077a6bf1540c/asset-v1%3AEPFL%2BDEMO%2B2020%2Btype%40asset%2Bblock/Rowland2014-meta-analysis.pdf)
- [Adesope, Trevisan & Sundararajan 2017](https://education.wsu.edu/documents/2018/01/rethinking-use-tests.pdf/)
- [Brunmair & Richter 2019, interleaving](https://pubmed.ncbi.nlm.nih.gov/31556629/)
- [Cepeda et al. 2006, spacing](https://pubmed.ncbi.nlm.nih.gov/16719566/)
- [Schmitt, Jiang & Grabe 2011, coverage and comprehension](https://www.lextutor.ca/cover/papers/schmitt_etal_2011.pdf)
- [de Jong & Perfetti 2011, 4/3/2 fluency](https://www.lrdc.pitt.edu/perfettilab/pubpdfs/de%20Jong%20Language%20Learning.pdf)
- [Sailer & Homner 2020, gamification](https://link.springer.com/article/10.1007/s10648-019-09498-w)
- [Deci, Koestner & Ryan 1999 meta-analysis, summarised in their 2001 review](https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf)

**Platform and services**

- [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
- [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [Groq rate limits](https://console.groq.com/docs/rate-limits)
- [LanguageTool public API](https://dev.languagetool.org/public-http-api)
- [Kokoro](https://github.com/hexgrad/kokoro)
- [Piper Spanish voices](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES)
- [YouTube developer policies](https://developers.google.com/youtube/terms/developer-policies)

**Data and content licences**

- [EDRDG licence (JMdict, KANJIDIC2)](https://www.edrdg.org/edrdg/licence.html)
- [Tatoeba downloads](https://tatoeba.org/en/downloads)
- [FLELex](https://cental.uclouvain.be/cefrlex/flelex/download/)
- [Kanjium](https://github.com/mifunetoshiro/kanjium)
- [Aozora Bunko guidelines](https://www.aozora.gr.jp/guide/kijyunn.html)
- [LibriVox public domain](https://librivox.org/pages/public-domain/)

**Frameworks**

- [CEFR Companion Volume, plurilingual and pluricultural competence](https://rm.coe.int/chapter-4-plurilingual-and-pluricultural-competence/1680a084b5)
- [Plan Curricular del Instituto Cervantes](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/)
- [SIELE](https://siele.org/)
