# W20: Eastern (Chinese and Japanese) inspiration for the language app

Date of research: December 2026. Researcher: W20. Scope: what is worth borrowing from Chinese and Japanese learning apps, study methods and media. Western apps are in W2_apps.md and W12_apps_extended.md; nothing from their mechanic lists (Clozemaster, LingQ, Migaku, Pimsleur, Kwiziq, Language Reactor, Satori Reader and so on) is repeated here.

## 0. How to read this file

- Tags: [V] = checked this session on a page I actually opened. [S] = seen only as a search hit title/snippet. [C] = company or promotional claim, not independently verified. [unverified] = from general knowledge or not confirmed.
- Many app pages found are old (2018 to 2021 product analyses on woshipm.com). Their facts are dated and the apps have changed. The dates are stated per card.
- All text is paraphrased. No long quotes.
- Searches in 中文 and 日本語 were used. Official sites for NHK were blocked for fetching, so NHK facts come from third-party pages.

## 1. App cards

### 1.1 Chinese apps

**百词斩 Baicizhan (picture-based vocabulary)**
- Mechanic: each word is shown with four illustrations; the learner picks the picture/meaning; progressive hints end in the full entry with roots, look-alike words and notes. The previous word's Chinese meaning is shown to confirm what was learned [V, 2018 review of v6.2.18].
- AI use: none noted in the source.
- Praised: playful art and sound, rich hints, active daily check-in posts in the community [V].
- Criticised: learners may remember the picture, not the word; obscure words allow lucky guessing; some pictures fit poorly; fun can overshadow memorising; no handwriting input; intrusive merchandise prompts [V].
- Scale: about 20.6 million monthly active devices in July 2018, per third-party trackers [V, 2018]. Current figures [unverified].
- Lesson for us: the image-based design is exactly the "guess-able" pattern that honest mastery must avoid (see rule 3 in section 6).

**不背单词 Bubei Danci**
- Not verified this session. Commonly described as a clean, no-ad vocabulary app built around listing words with example sentences and a "know/fuzzy/don't know" self-rating [unverified]. Treat as a design reference only after a hands-on look.

**扇贝 Shanbay (check-in culture)**
- Mechanic: after the day's word plan, the user does a 打卡 (check-in) that earns shells (virtual currency); goal-based 小组 (groups) ranked by check-in rate, whose leaders can remove low-check-in members; 同桌 (desk-mate) pairs commit 7 or 30 days and the pairing ends if either breaks the streak; a feed called 自习室; word flow is a know/don't-know self-rating with stepwise hints; training camps with a refund if the exam is failed [V, 2018 review].
- AI use: none in the source.
- Praised: know/don't-know recall seen as stronger than recognition; groups and desk-mates drive daily habit; App Store 4.8 from about 225,000 ratings in 2018 [V].
- Criticised: four-step check-in flow too long; instability; hidden review tools; weak community activity [V].
- Scale: no user count in the source; users mostly under 30, university students [V, 2018].

**墨墨背单词 MaiMemo**
- Mechanic: vocabulary only since 2014; two recall directions (Chinese to English for spelling, English to Chinese for meaning); personal forgetting-curve, daily load and retention charts; the daily new-word count adapts to the review load; a feature letting users challenge weak mnemonics or example sentences; free-tier word cap that can be lifted by check-in, sharing or paying [V, 2020 student review].
- Memory research (verified): the SSP-MMC scheduling method was published by Junyao (Jarrett) Ye, Jingyong Su and Yilong Cao at the 28th ACM SIGKDD conference, 2022, pages 4381 to 4390; the GitHub repository is run by MaiMemo and releases a dataset of 220 million MaiMemo memory logs [V]. Ye is described as a research engineer at MaiMemo; after the KDD acceptance (August 2022) he built FSRS as an open-source test of the paper's ideas, first in Anki; FSRS v1 came 18 September 2022; its "suggested retention" feature uses a simplified SSP-MMC; Anki 23.10 (1 November 2023) was the first official release with FSRS built in [V, LessWrong history]. So the user's guess is confirmed: MaiMemo research led to FSRS. A second paper (DHP model, "capturing the dynamics of memory") is listed [S].
- Praised: clean, no ads, forgetting-curve scheduling, word-of-mouth growth [V, 2020].
- Criticised: the word cap, low activity and retention versus Baicizhan and Shanbay, key features hard to find, red badge adds pressure, no study timer [V, 2020].
- Scale: ranked below Baicizhan in active users in 2018/2020 data [V]; current [unverified].
- Lesson for us: our app already uses FSRS, so the useful MaiMemo ideas are the explicit "retention target" knob (SSP-MMC logic) and dual-direction cards. The 220-million-log dataset can serve as a benchmark if we ever tune parameters [V that it exists].

**流利说 Liulishuo**
- Mechanic: placement test, personalised plan, weak-point detection, shadowing, retelling, role-play, with long sentences cut into segments; five-skill ability radar (listening, grammar, vocabulary, speaking, pronunciation); CEFR-aligned curriculum; a homeroom teacher per learner [C, July 2026 promotional article].
- AI use: self-built speech recognition and pronunciation assessment trained on a large corpus of Chinese speakers' English [C]. Claims 250 million+ registered users [C].
- New relevant product: 流利说小语种 (iPhone, first release 1 April 2025, v1.2.0 on 22 August 2025) covers Japanese (JLPT-aligned), French, Spanish, German and Korean, with real-time AI pronunciation scoring, short scenario lessons, a 24-hour AI conversation partner and a streak reward [V]. Only 10 ratings (4.2); one reviewer says the speaking drill moves on after two mistakes without correcting pronunciation, another could not find how to cancel [V]. Treat the AI quality as unproven.
- Lesson for us: pronunciation scoring trained on L1-specific errors is the strong idea; for a Chinese-native learner the L1-specific error list for Japanese (long vowels, geminates, pitch) and French (nasal vowels, /y/ vs /u/, /r/) is a better design principle than generic scoring.

**有道 Youdao**
- Mechanic: dictionary pen and app. August 2025 launch of an AI dictionary/answer pen with video explanations and an "AI mistake notebook" (AI错题本) that tracks error-prone questions; the first-gen pen reportedly sold out in February 2025 [V, Xinhua report of 21 August 2025; all figures are company claims].
- AI use: the Ziyue (子曰) education model; real-time translation across 38 languages; audio/video translation and dubbing platform [V, company claims].
- Lesson for us: error notebook automated from scans is the same idea as W2's "drills from your own mistakes", but with an explicit "notebook" metaphor that Chinese learners already know (section 3, 错题本).

**沪江 Hujiang**
- Mechanic: 13 foreign languages including Japanese and French, 300+ courses; daily task-based study, homework, tests and reports; each learner gets a homeroom teacher, a supervisor and a study partner; Q&A answered within 24 hours; app rating 4.6 from about 22,000 ratings; latest version shown February 2025 [V, App Store CN].
- CCtalk live-class platform and the 开心词场 vocabulary app: not verified this session [unverified].
- Lesson for us: the "human accountability bundle" (teacher, supervisor, partner) is not reproducible at €0, but a self-generated weekly report and a named "study partner" mode with a colleague (Spanish pilot) can imitate it.

**多邻国 Duolingo in China**
- Duolingo calls China its fastest-growing market; it localised with a cross-language "Duolingo Score" that can be shared, and it grew its English test (DET) business there [V, TMTPost, 26 September 2025; company-sourced]. Global scale quoted: 130 million monthly actives [V, same source].
- Lesson for us: Chinese users take to shareable score cards; a personal "level card" in Chinese-app style is a familiar format (section 4).

**开言英语 Kaiyan**
- Mechanic: the core "authentic audio course" is about 20 minutes a day (vocabulary, host warm-up, dialogue text, exercises, grammar last) in classic, audio-only and video formats; a cash scholarship of 300 RMB on an 818 RMB course for 300 check-in days, 45 weeks of weekly tasks and 100+ hours in a year; free 5-day trial camp feeding a WeChat group; AI level test mapped to CEFR; adaptive plan; fun dubbing feature; owned by ByteDance since April 2018 [V, 2021 review; marketing figures unverified].
- "Real-life scenario short videos": the source covers this only thinly [V].
- Praised: habit-based rather than cramming-based reward; authentic everyday American speech [V].
- Criticised: heavy countdown-style marketing; standardised community operations [V].
- Lesson for us: reward consistent weeks, not final scores; keep the grammar last (after exposure).

### 1.2 Media platforms

**Bilibili (弹幕, study-with-me, knowledge zone)**
- 113 million users learned on the platform in the year to June 2021, per its CEO; general-knowledge content is 45% of views; Japanese was one of the top courses by views; a Knowledge Zone was opened 5 June 2020 [V, 2021 article citing company statements].
- 弹幕 (scrolling live comments): viewers add explanations and background in real time; "class representative" (课代表) users summarise key points; viewers post their own "homework" attempts; study-check-in videos and study livestreams are common [V].
- Douyin and Xiaohongshu: a search shows an English-teacher influencer economy on Xiaohongshu (course monetisation); details of the 笔记 (note) format were not verified [S].
- Lesson for us: danmaku on audio/video is a "social listening" layer, which a local-only app cannot have live, but it can have a "pre-baked danmaku" of the app's own annotations (section 5).

### 1.3 Japanese apps

**スタディサプリ ENGLISH (Recruit)**
- Mechanic: story-driven courses for everyday English and business English, with drama-style lessons by scriptwriters; lessons can be 1 to 3 minutes, TOEIC video segments 2 to 5 minutes; program includes listening quizzes, vocabulary and idiom checks, dictation, key-phrase checks and instant speaking practice; TOEIC course includes shadowing [V, sponsored 2022-era review].
- A stated continuation rate around 90 to 91% is a marketing figure [C]. Prices (2022-era): about 2,178 yen per month basic [V, may have changed].
- Praised: short lessons, low price, usable without a teacher [V]. Criticised: the drama can distract from the English; little support on the basic plan; not for advanced learners; TOEIC practice does not match the real test [V].
- Lesson for us: the story is a vehicle for repetition, not a content goal. It fits "story seasons" if each episode loops the same target patterns.

**abceed (Globee)**
- Mechanic: over 600 titles of popular English materials; AI recommends words and questions for the learner's level; tie-up with the publisher Sanseido; school adoption grew 620% year over year in FY2022 [V, 2024 article]. Score prediction is part of its known marketing but was not in that source [unverified].
- Lesson for us: link study items to the real course book or exam a learner is using (e.g. Genki, Shin Kanzen, DELF books) so progress is measured against something the user owns.

**mikan**
- Mechanic: 200+ word books (TOEIC, Eiken, university exams), four-choice quizzes, flashcards, native audio, 300+ practice-problem books, mascot encouragement, a learning-data tab [V].
- Scale: over 9 million downloads, 4.7 from about 280,000 ratings; Lite 1,000 yen per month, Premium 1,800 yen per month [V, App Store JP, current].
- Criticism seen: a content removal and refund dispute in one review [V]. Four-choice quizzes are recognition, which our mastery rules treat as weak evidence (rule 3).

**Monoxer (Monoxer Inc.)**
- Mechanic: schools import answers and the system auto-generates the questions that lead to them; designed like a digital version of repeated memorisation drill; over 2,500 classrooms and 100 million+ repetitions by July 2020; sold B2B2C through cram schools [V, 2020 article]. A handwriting recognition feature for mathematical formulas was released in October 2022 [S: press release title]; handwriting for English/kanji: [unverified].
- A school case claims Eiken Grade 2 passers rose from 51 to 98 in the second year of adoption [S: press release title; school-reported, not controlled].
- Lesson for us: "teacher imports answers, system makes the question types" is a good model for the language-pack content pipeline (one fact in, several drill formats out).

**Studyplus**
- Mechanic: log each study session by material, date, duration and amount, with a comment; graphs by day, week, month and material; follow friends and peers with the same target school, with likes and comments; goal setting and exam countdown; textbook registry and reviews [V].
- Scale: over 9 million cumulative members as of 2024; a share of university applicants (the company claims over 60% in 2023) [C, sponsored article].
- Lesson for us: a log by material and minutes (not just by item) answers "what did I do this week" for an immersion-heavy plan. Peer features can be reduced to a private "shared week card".

**Duo 3.0 (book, IOS Press)**
- Mechanic: 560 example sentences designed so that many target words and idioms are learned as chunks; the book also has a conversational style [V, one reader's analysis of the sentence set]. Frequently cited claims, such as about 1,600 words and 1,000 idioms and phrases and the audio-repetition method, are [unverified].
- Lesson for us: an "efficiency set" of short, high-density sentences, where each sentence is chosen to cover several unmet words, is the best-known Japanese form of "i+N sentences". It needs our known-word coverage tool (W2 mechanic 2) to choose.

**NHK ラジオ講座 / NHKゴガク**
- Format: about 15 minutes per lesson, eight languages including Chinese, French, Spanish, German; free app streaming all radio courses; replay of the past week; an optional text (about 600 yen per month); study timer with notification; daily word quiz with saved scores; trophies for consecutive days; CEFR guidance per course [V, 2024 article updated June 2026].
- Habit model: a fixed time each day and a weekly-to-quarterly course rhythm, with text and audio read together. Praised for native speakers and cultural background; the script is available for only one course in the app [V].
- Lesson for us: the "course cycle" (a fixed 3-month season of 15-minute daily episodes with a printed script) matches the story-season idea.

**NHK NEWS WEB EASY**
- Free site: NHK news rewritten for learners, short, often with photo or video, updated daily; toggleable furigana; machine-generated audio; pop-up dictionary with Japanese definitions on underlined words [V, Tofugu summary].
- Research context: a body of Japanese NLP work covers simplified Japanese news (several hits [S]); details not read.
- Lesson for us: furigana toggle plus machine audio plus tap-for-definition is already a W2 mechanic; the new part is the graded news as a daily habit and, for French, the equivalent (e.g. 1jour1actu style, RFI Journal en français facile [unverified]).

**Santa (Riiid, Korea)**
- Claims (2019): the algorithm estimates a score from 10 or fewer questions, predicts correct/incorrect answers with 90%+ accuracy, and learned from question-solving data without manual tagging; a TOEIC result of +107.5 points after 20 hours of study [C, 2019, no methodology].
- Lesson for us: only the idea of a score estimate with an uncertainty range is useful; the accuracy claims are not independent.

**Kumon-style mastery**
- Method: start at the level where the student can score 100; very small steps with examples and hints; daily worksheet of about 20 to 30 minutes per subject, finished when it reaches 100 points; allows advancing beyond school grade; 1.31 million Japanese learners (September 2025) [V, third-party page quoting Kumon]. Risk: getting stuck for long on one material and heavy daily homework [V].
- Lesson for us: a "perfect-score gate" (100% on a short set before moving on) is an explicit, honest mastery rule. Keep it small (e.g. 10 items) and allow it to be re-attempted next day.

**POLYGLOTS, でる順 frequency books, 英検/TOEIC prep culture, 朝活**
- Not verified in this session beyond search hits. The frequency-ordered "でる順" word book idea (order by how often an item appears in exams) maps directly to JLPT/DELF frequency order [unverified]. 朝活 (early-morning study): search hits suggest popular advice articles but I did not find controlled evidence [S]. Treat as a habit slot rather than a science claim.

## 2. Top 25 Eastern mechanics to borrow (not duplicating W2/W12)

| # | Source | Mechanic | App feature | Honest-mastery note |
|---|---|---|---|---|
| 1 | 墨墨 / SSP-MMC [V] | Explicit retention-target knob, cost-aware scheduling | Settings slider for target retention per skill facet, show the daily review load it implies | Fine; keep default 0.90 |
| 2 | 墨墨 [V] | Two directions with different purpose (spelling vs meaning) | Facet pair: form-recall and meaning-recall as separate FSRS facets | Facets stay independent |
| 3 | 墨墨 [V] | Daily new-item count shrinks when review pile is large | Auto-throttle of new items from review backlog | Prevents debt |
| 4 | 墨墨 [V] | Challenge or vote on a weak mnemonic or example sentence | "Mine vs preset" mnemonic: user can replace any mnemonic | Own mnemonics beat given ones [unverified] |
| 5 | 扇贝 [V] | Know / don't know self-rating with stepwise hints | Self-grade then a revealed hint ladder; hints used cap the grade | Hint use lowers grade (no guessing) |
| 6 | 扇贝 [V] | 同桌 desk-mate pact | Optional partner pact (colleague, Spanish pilot) with shared streak, local export code | Opt-in; no pressure for personal use |
| 7 | 扇贝 / Kaiyan [V] | Reward habit over score; scholarship for consistency | Season "completion medal" for 300 days; no daily-streak punishment | Avoid loss framing |
| 8 | 百词斩 [V] | Multi-picture association | Picture hints only after attempt, never as the first choice | Pictures must not allow guessing |
| 9 | 流利说 [C] | Sentence segmentation for shadowing: long sentence cut into chunks | Shadowing in chunks, then full sentence | Test whole sentence for credit |
| 10 | 流利说 [C] | Five-skill ability radar | Radar of listening, grammar, vocabulary, speaking, pronunciation per language | Only confident facets plotted |
| 11 | 流利说小语种 [V] | Real-time pronunciation scoring on short scenario lessons | Phoneme/pitch drill; L1-specific error list for Chinese speakers | Show scoring uncertainty |
| 12 | 有道 [V] | AI错题本 (mistake notebook) from scans | Mistake notebook as a top-level page with cause tags | Items leave only after passing delayed re-test |
| 13 | 沪江 [V] | Teacher + supervisor + partner bundle | Weekly "supervisor" review report generated by the app | Self-generated only |
| 14 | 多邻国 China [V] | Shareable cross-language score | Level card (image) for sharing with colleagues | Show ranges, not one number |
| 15 | Kaiyan [V] | Grammar last, after audio dialogue exposure | Lesson order: audio, text, drill, then explanation | Matches spine design |
| 16 | Bilibili [V] | 弹幕 social listening and "课代表" summaries | Pre-baked comment layer on audio/video: notes and hints floating at timestamps | Hints must be optional |
| 17 | Bilibili [V] | "Homework" attempts posted back | Shadowing or dictation submission shown against model, saved in a gallery | Self-assessment plus checks |
| 18 | スタサプ [V] | Short story episodes (1 to 3 minutes) | Episodes that recycle target patterns | Story does not count as mastery |
| 19 | abceed [V] | Items linked to published course books | Pack field "source book, chapter" with progress by book | Coverage claims only for linked items |
| 20 | Monoxer [V] | Import the answer; generate several question types | Pack authoring pipeline: one fact, many drill forms | More forms raise evidence variety |
| 21 | Studyplus [V] | Study log by material and minutes, graphs by week and material | Time-by-material log and weekly card | Time is not mastery; show both |
| 22 | Duo 3.0 [V] | Dense example sentences covering several unmet words | "Efficiency set" selector with coverage numbers | Chunks need meaning checks |
| 23 | NHKゴガク [V] | 15-minute daily episode, text + audio, weekly catch-up, trophies for consecutive days | Season episodes with a 7-day catch-up window and trophy cabinet | Catch-up keeps habit forgiving |
| 24 | NHK Web Easy [V] | Daily graded news with furigana toggle and tap definitions | Daily graded text in the pack, one per level | Mark as exposure, not mastery |
| 25 | Kumon [V] | Perfect-score gate and start where success is certain | "Gate set": 10 items at 100% before the next unit unlocks; re-try next day | Gate scores are session evidence only; FSRS still decides mastery |

## 3. Study methods: evidence table

| Method | What it is | Evidence found | Risks | Adaptation for honest mastery |
|---|---|---|---|---|
| 音读 / 音読 (reading aloud) | Reading a known text aloud repeatedly | A KAKEN project (2019 to 2021) examined oral reading from four angles and suggested it can be a useful strategy alongside silent reading, but with conditions (reader proficiency, task) [V]. A general finding that saying words aloud helps memory (the "production effect") is known from Western research [unverified]. | Reading without understanding; reads for fluency of sound, not meaning | Use texts above the 95% known-word line; add a one-line meaning check; credit only the pronunciation facet |
| シャドーイング (shadowing) | Repeating audio with a short lag | Kadota's NIRS project (2011 to 2015, Kwansei Gakuin) suggests shadowing training may raise brain activity in Japanese EFL learners and improve silent subvocal rehearsal efficiency [V, abstract only, no sample stats]. A one-class study with 30 nursing students found more repetitions went with better listening and with better memorisation of word combinations, with no control group [V, JALT 2023]. A Japanese-language student survey found perceived, not measured, gains [V]. | Weak designs; gains may come from repetition alone; shadowing without meaning | Shadow after the learner has read the text; require 5 or more repetitions as the JALT study hints (not proven) [V]; track a self-recorded delay |
| 書き取り / 抄写 (copying by hand) | Writing text or characters out | A 2022 study with 42 learners found delayed copying reveals knowledge of component structure (strong readers use larger chunks) [V]. That is an assessment finding, not proof of learning by copying. | Copying without thinking; time-heavy | Use delayed copy from memory (not copying while looking) as a handwriting facet for kanji only; skip for French |
| 听写 / ディクテーション (dictation) | Writing down what you hear | A 2021 study with Chinese college EFL students found dictation that continues from a reading passage gave bigger listening gains than listening-only dictation, depending on text difficulty [V, abstract only]. | Transcription skill, not comprehension; slow feedback | Offer whole-sentence and gap dictation; mark mishearings by type (sound, segmentation, word) |
| 背诵 (recitation of model texts) | Memorise a passage by heart | Not verified this session; widely used in Chinese schools [unverified] | Rote text without understanding; fragile transfer | Only recite texts the learner can already paraphrase; recite as a speaking-fluency facet, not as a vocabulary credit |
| 错题本 (mistake notebook) | Collect errors with cause analysis and redo them | A search hit shows the "hypercorrection" finding that confident errors, when corrected, are fixed well but can return after a week [S: title only, PubMed 21989771]. The Youdao pen's AI mistake notebook is a product claim [V]. | Notebook becomes a graveyard; re-copying wrong answers | Each entry gets a cause tag and a delayed re-test (1, 3, 7 days); retire after passing on two separate days |
| 精读 / 泛读 (intensive vs extensive reading) | Close reading with analysis vs wide easy reading | A 2020 meta-analysis of 22 studies (6,806 participants): extensive reading effect on reading comprehension d = 0.55 overall, but 0.37 when only equivalent groups were used; bigger for higher proficiency and longer programs (d = 0.92 over a year) [V]. | Effect is modest; "no standard definition of extensive reading" [V] | Two lanes: close-read texts with annotation; extensive lane with easy texts and word counts; track pages and known-word coverage |
| 例文暗記 (memorising example sentences, Duo style) | Learn many sentences by heart | Evidence from the sources here is anecdotal; the structure of the book was analysed for chunk learning only [V]. | Sentences memorised, not generalised; patterns gaps (few questions and relative clauses) [V] | Memorise sentence plus a swap exercise (replace one slot); count a sentence as known only if a variant is produced |
| 単語帳 ring (word-ring flash cards) | Physical cards on a ring | No study found. FSRS is better on evidence in Western work [unverified]. | Order effects | Not needed; keep as a printable export if the user wants paper |
| 打卡 (check-in with social commitment) | Public daily check-in, rewards, partner | Product evidence only: groups ranked by check-in rate and pair pacts [V]; no retention study. A Kaiyan cash scholarship rewards 300 check-in days [V]. | Streak pressure, fake check-ins | Check-in only after a real micro-test passes; no public ranking; allow rest days |

## 4. Media-format ideas

| Format | What is good | How to use it | Evidence status |
|---|---|---|---|
| Japanese variety-show テロップ (on-screen caption emphasis) | Colour and large type highlight key words in the audio | Generate emphasis captions on our own audio clips: a key word is shown big in a colour at the time it is spoken; learner can switch off | I found no study showing a learning benefit; the one classroom report found students adding captions to a video listened repeatedly and discussed meaning [V]. [unverified benefit] |
| 弹幕 / ニコニコ-style comments | Many small remarks give context while watching | A pre-written "comment track" on commute audio and clips: glosses, culture notes, jokes, with a density slider | Product observation only [V] |
| Drama with bilingual subtitles | Chinese and Japanese streamed dramas offer two-line subtitles | Support two subtitle lines (JP/FR plus ZH) in the player; ZH line is hidden by default for N2-level | Subtitle research is Western and not re-checked here [unverified] |
| 朗読 (read-aloud audio culture) | Narrated short stories and public-domain literature | Commute pack of short 朗読 (e.g. Aozora Bunko readings) with matching text and reading level tags | Existence of Aozora readings [unverified]; no evidence on learning |
| ASMR study / study-with-me | Calm presence, long focus blocks | A "study-with-me" timer with ambient sound and a 25/5 focus rhythm; "silent companion" session | Practised on Bilibili as habit support [V]; no learning evidence |
| VTuber streams | Casual speech, live reading of chat, slang | Use as a source of casual register examples; one linguistic study found streamers read viewer messages aloud and dropped quotative markers in over 90% of those readings [V, 2025]; this is a language description, not a learning study | No evidence on learning |
| NHK News Web Easy and Chinese slow-news equivalents | Easy news daily, furigana toggle | See section 1.3; for Chinese, there is no strong equivalent found; the nearest culture is slow-speed VOA English news as listening material in China [S] | Product-level only |

## 5. What suits a Chinese-native learner

1. Kanji advantage and traps. A Chinese reader recognises many Japanese kanji words at once. Use that: show "same meaning", "different meaning" and "different usage" tags on Chinese-Japanese false friends, and test the trap items more often. This is a design principle [unverified in terms of evidence here, but widely known in teaching practice].
2. Chinese app conventions the learner already uses: a check-in calendar (打卡日历), a weekly report (学习报告), a year-end report (年度报告), badge-style 勋章, desk-mate and group, mistake notebook as a main menu entry, and Xiaohongshu-style 笔记 cards for sharing short study notes. The red unread badge was a source of pressure in MaiMemo [V], so use quiet badges only.
3. Chinese learners know 精听 (intensive listening) and 背诵. Name features with the familiar words: 精听 = dictation plus shadowing on a single clip; 泛听 = extensive listening; 精读/泛读 for reading lanes.
4. Interface language for the user: Chinese UI option with a hanzi-first glossary (e.g. definitions in Chinese for Japanese items; German/English for French). The user is native in Chinese, German and English, so the interface may mix.
5. Use Chinese frequency-tier culture (CET-4/6 lists, 考纲 tiers) as a model for "JLPT/DELF tier lists with must-know and good-to-know" labels. Tier culture is familiar and motivating [unverified].
6. Chinese-speaker L1 error list for pronunciation scoring (the Liulishuo principle [C]): Japanese vowel length, geminate consonants, pitch accent; French nasal vowels, /y/, uvular /r/, liaison.
7. Avoid what Chinese apps do badly (user complaints [V]): heavy merchandise and marketing prompts, buried settings, long check-in flows, aggressive countdown sales.

## 6. Design rules proposed from this research

1. Habit rewards go to consistency over weeks, never to a single score (Kaiyan scholarship logic [V]).
2. Streak features must allow rest days and catch-up (NHKゴガク one-week catch-up [V]).
3. Honest mastery: recognition by four-choice or by picture is weak evidence; mastery needs recall or production, with hints counted against the grade (Baicizhan criticism [V], mikan's four-choice design [V]).
4. Mistake notebook entries need cause tags and a delayed re-test before they can retire.
5. Gates (Kumon-style 100%) are short and repeatable, and do not replace FSRS.
6. Story and fun are carriers of repetition; they do not generate mastery credit (スタサプ criticism that drama distracts [V]).
7. Use AI-marketing numbers (accuracy, user counts, score gains) only as labelled claims.

## 7. Gaps and items to re-check

- 不背单词, 百词斩 current scale and features, Hujiang CCtalk, Xiaohongshu 笔记 format, Douyin study content: not verified.
- Duo 3.0 numbers, abceed score prediction, Monoxer handwriting for English, Santa in Japan, でる順, POLYGLOTS, 朝活 evidence: not verified.
- Recitation (背诵) evidence, copying by hand (as opposed to delayed copying as assessment), telop learning benefit, VTuber learning benefit: not found.
- The two MaiMemo papers: authorship, venue and the FSRS link are verified; the paper's own result figures were not read.
- Several sources are promotional or sponsored (Liulishuo 2026 article, Studyplus article, スタサプ review). Treat all numbers from them as claims.
- NHK pages were blocked, so NHK Easy facts come from Tofugu and NHK course facts from a Native Camp article.
