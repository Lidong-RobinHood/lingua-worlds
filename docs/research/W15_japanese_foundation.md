# W15 – Japanese foundation map (A1 → B1 / JLPT N5 → N3), continuous-scale edition

Scope: planning only, no app code. This file is the lower half of the Japanese spine; W9 is the upper half (N2 → N1). It is written for a learner with native Chinese, German and English who is at JLPT N2, so the learner will skip most of it, but the app needs it (a) to fill gaps found at placement and (b) for future users. "Systematic" is the top priority: every item has an id, a difficulty on one shared scale, explicit prerequisites and, where it recurs, a link to its earlier pass. Builds on W9 (formats, ids, clusters, tasks T01-T50, diagnostic §10), W11 §7 (schema), W6 (transfer). Not repeated here.

Revision note: the coordinator's late requirement (continuous scale, prerequisite graph, spiral, per-skill positions, soft frontier at about 85 % expected success, "frontier probing" instead of test-out gates) is built into sections 1, 4 and 8. Levels A1/A2/B1 appear only as milestones on the scale.

## 0. Method, verification status and caveats

Verified in this run (pages opened):
- tanos.co.uk "About the JLPT" (secondary; says its new-test figures are estimates from released JEES documents): approximate kanji / vocabulary / study hours per level: N5 about 100 / 800 / 150; N4 about 300 / 1,500 / 300; N3 about 650 / 3,750 / 450. The same page equates old 4-kyu and 3-kyu to N5 and N4 (exact old counts: 103 kanji, 728 words and 284 kanji, 1,409 words). It does not say whether the numbers are cumulative; I treat them as cumulative (they grow monotonically and match the old-test structure) [unverified]. https://www.tanos.co.uk/jlpt/aboutjlpt
- Japan Foundation (JPF) news, April 2026: from the December 2025 test, score reports show a CEFR reference level, only for candidates who pass, and covering only the CEFR "linguistic" and "reception" scales (listening and reading), not speaking or writing. Mapping by total score: N5 80+ = A1; N4 90+ = A2; N3 95-103 = A2 and 104+ = B1; N2 90-111 = B1 and 112+ = B2; N1 100-141 = B2 and 142+ = C1. https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html
- Consequence for this file: an N3 pass is only A2 for part of the score range, so the app labels the N3-equivalent band "A2+/B1" and never converts an exam score into CEFR without the "approximate" badge (W11 §7.3).

Not verified (sources unavailable or only search titles seen):
- jlpt.jp pages returned only a maintenance notice (also noted in W9 §0). No official N5-N3 grammar, vocabulary or kanji list exists since 2010, so all lists below are community-style approximations; I used my own knowledge of the common checklists (Bunpro, JLPT Sensei, Genki/Marugoto indexes) only as a pattern-name checklist. Meanings, confusion notes and examples are my own wording; example sentences are to be generated at build time (W3), not copied.
- The JF Standard 2010 and 日本語教育の参照枠 (Bunka-chō, 2021) documents appeared in search results (jfstandard.jpf.go.jp, jpf.go.jp, bunka.go.jp) but I could not read their can-do text. All can-do statements below are my paraphrases of the CEFR-style descriptors those frameworks adopt [unverified wording]. The 参照枠 organises language activities into listening, reading, spoken interaction, spoken production and writing, which is the same five-way split used here [from memory, unverified]. Before release the build stage should load the actual can-do tables as `CanDo` rows (W11 §7.1) and replace my paraphrases.
- All "diff", offset, probability and timing numbers are planning estimates and must be recalibrated from the app's own logs.
- N5 kanji list in 3.3 is from memory of community lists [unverified].

---

## 1. The model: continuous scale, prerequisite graph, spiral, per-skill position, soft frontier

### 1.1 Difficulty scale 0-100 (CEFR/JLPT are milestones, not gates)

Every item (script unit, grammar point, kanji, vocabulary band, unit/theme, task) has `difficulty` d on one scale shared with W9. Proposed anchor points (estimates; W9 is asked to adopt them):

| d | Milestone label | JLPT (approx.) | CEFR (approx.) | W9 stage |
|---|---|---|---|---|
| 0 | Start, no Japanese | - | Pre-A1 | - |
| 1-10 | Kana, first words, first sentences | pre-N5 | Pre-A1 / A1 entry | - |
| 24 | End of N5-type content | N5 | A1 | - |
| 44 | End of N4-type content | N4 | A2 | - |
| 62 | End of N3-type content | N3 (JLPT's own mapping: A2 or B1 by score) | B1 | - |
| 62-80 | N2 content | N2 | B2 | S0 enters near 78-80 |
| 80-97 | N1 content | N1 | C1 | S1 at 80-86, S2 at 88-93, S3 at 94-97 |

Rules:
1. A level is never a gate. The app shows "you are at about d = 47 in reading, 31 in speaking" and draws the milestone ticks on the same ruler.
2. Items carry their own d; the learner carries a position per skill (1.4). The next item is chosen by the frontier rule (1.5), not by "current level".
3. For W9 rows, which have no d: proposal d = 62 + 16 x (rank within N2 rows / N2 count) for lv N2 and 80 + 17 x (rank / N1 count) for lv N1, with A-priority first inside a cluster; then adjust by prerequisites (a row never gets a lower d than a prerequisite). This keeps one scale across the two files. [proposal, W9 to confirm]

### 1.2 Prerequisite graph

- Node types and id prefixes: grammar GF### (this file; W9 uses G###), script unit SC-..., kanji KF-<glyph> (card designs KJ1-KJ12 stay W9's), vocabulary band B1-B5 (W9 continues with B6-B10), unit UN-<stage>-<nn>, pronunciation PA-F#, task T##.
- Edge semantics: `prereqs` = AND-list. An item is eligible when every prerequisite has retrievability at or above a threshold tau (default 0.70) in the skill concerned, or has been seeded by placement (section 8). Weak edge: 0.55-0.70 allowed but flagged "shaky prerequisite" (a review card of the prerequisite is attached).
- Implicit prerequisite for every GF item: kana readability, unless the unit is run in kana-support mode (furigana/romaji, which is allowed and logged) [design choice].
- Constraint enforced by the generator that produced the tables below: no item has a lower d than any of its prerequisites; no cycles; all ids resolve. (Checked programmatically: 256 nodes.)
- Cross-skill edges: a speaking node can list a reading node as prerequisite (you need to recognise a form before producing it); the reverse is not required.

### 1.3 Spiral

- Each cluster recurs at growing depth. `spiralOf` points to the earlier pass of the same form or function (not merely the same cluster). A pass is eligible only after its `spiralOf` is mastered (stability above a threshold) and its own prerequisites are met; when introduced, the app shows a "link-back" card that replays two exemplars from the earlier pass and states what is new.
- Example chain (Vている): GF226 progressive (A1, d 13) -> GF231 resultant state (A2, d 28) -> GF240 habit, repetition, experience (B1, d 46) -> GF248 colloquial てる (spoken, d 24, so it can arrive early for listening) -> W9 G171 つつある. See 4.3 for all spiral chains and 4.4 for the W9 back-links.
- Spiral across files: W9 rows may carry `spiralOf` pointing to a GF id (table in section 4.4). W9 ids and GF ids never collide (G### vs GF###); cluster ids C01-C22 are shared; foundation-only clusters use C23, C24, C25, C27, C30 (C26, C28, C29 reserved).

### 1.4 Per-skill positions

Learner state keeps theta_s for s in {reading, listening, spoken interaction, spoken production, written production} (and mediation later). Items declare `skills` and an offset delta_s: expected extra difficulty of that skill relative to the base d (planning estimates): reading 0; listening +4 (sound form, reduction); spoken production +8; written production +6. Native-Chinese branch: kanji-word recognition and kango items get -10 in reading. A learner with theta_R = 70 and theta_S = 35 is normal for this user.

### 1.5 Soft frontier (about 85 % expected success)

1. Candidate set F = items not yet mastered whose prerequisites meet tau.
2. For each candidate, predicted success p = sigmoid((theta_s - (d + delta_s)) / sigma) multiplied by a readiness factor (min of prerequisite retrievability / 0.9, capped at 1). sigma starts at 8 points (estimate) and is re-fitted from logs; an IRT/Elo update moves theta_s after each response.
3. Pick items with p in [0.80, 0.90], closest to 0.85 first. Tie-breaks: (a) spiral passes whose `spiralOf` was mastered more than 3 days ago; (b) the heat-map cluster with the largest gap; (c) the current theme unit; (d) variety across skills.
4. If F has no item in the band, widen to [0.70, 0.95]; if still empty, back-fill the prerequisite with the lowest retrievability (consolidation).
5. The 85 % target applies to practice items after a short explanation; diagnostic probes (section 8) target about 50 % on unseen items because that maximises information.
6. Themes (units, section 7) are soft: a unit is "open" when at least 60 % of its listed nodes are on or near the frontier; units never lock.

---

## 2. Level ladder A1, A2, B1 (milestones with checkpoints per skill)

Hours: tanos estimates N5 about 150 h, N4 about 300 h, N3 about 450 h of study for a typical non-kanji learner (cumulative, unverified). For this learner they are meaningless; use only for future users.

| Milestone | d range | JLPT | CEFR | Size (unofficial) | Reading | Listening | Spoken interaction | Spoken production | Writing |
|---|---|---|---|---|---|---|---|---|---|
| A1 | 0-24 | N5 | A1 | about 100 kanji, 800 words, about 88 grammar rows | Understands short notices, menus, name cards, simple messages in kana plus common kanji with furigana | Catches familiar words and slow, clearly spoken short exchanges | Greets, introduces self, asks and answers simple questions about familiar things, orders, shops | Says a few simple sentences about self, family, daily life | Fills a form, writes a short postcard or message of 3-5 sentences |
| A2 | 25-44 | N4 | A2 | about 300 kanji, 1,500 words, about 95 more rows | Reads short texts on familiar topics (timetables, ads, simple emails) with some dictionary help | Understands the point of short, clear everyday talk (shops, station announcements, simple dialogues) | Handles simple social exchanges and routine tasks; invites, accepts, declines, asks for help | Describes experiences, plans, likes and reasons in connected simple sentences | Writes a short, simple personal email or diary entry using connectors |
| B1 | 45-62 | N3 | B1 (A2 for the lower N3 pass range) | about 650 kanji, 3,750 words, about 73 more rows | Understands straightforward factual texts, short articles and emails; grasps main ideas of simple essays | Follows the main points of clear standard speech at near normal speed on familiar topics | Copes with most travel and work-light situations, gives opinions and reasons, asks for clarification | Narrates a story or experience, describes plans and gives brief reasons for opinions | Writes connected text on familiar topics (email, short opinion, report of an event) in correct polite register |

Checkpoints per skill (each is a performance task, not a streak; pass = all items at or above the stated threshold; thresholds are estimates). Stage change per skill needs: the checkpoint task passed, heat-map cells of the milestone at or above 80 % retrievability, and a probe within the last 4-6 weeks (W9 1.6).

| Skill | A1 checkpoint (d about 24) | A2 checkpoint (d about 44) | B1 checkpoint (d about 62) |
|---|---|---|---|
| Reading | 6 short authentic-style items (sign, menu, schedule, message): 5 of 6 correct; reads a 200-character text at 100 characters/min with 70 % comprehension | 400-character text (email or blog) at 150 characters/min, 4 questions, 75 % | 800-character article at 200 characters/min, 5 questions including one inference, 70 %; one flyer/timetable retrieval in 90 s |
| Listening | 10 slow dialogues (about 3-4 mora/s equivalent, replay allowed once): 7 correct | 8 normal-speed dialogues (shop, station, phone): 70 % first hearing; 2-minute dictation 80 % of words | 6 clips of 1-2 minutes at standard speed (announcement, conversation, short report): 65 % first hearing; casual-speech contractions set 1 (W9 5.3) decoded 70 % |
| Spoken interaction | 2-minute role-play (self-intro plus ordering) with at most 3 prompts needed | 4-minute role-play with a complication (a changed order, a refusal); uses ~てもいいですか / ~たいです / invitation | 6-minute role-play with a problem (return item, ask for explanation) including 2 clarification requests; polite and plain register used appropriately |
| Spoken production | 60 s about self/family, at least 6 correct simple sentences | 90 s about last weekend and a plan, with reason (から/ので) and sequence (て, ~てから) | 2-minute narrative of an experience plus opinion with two reasons; at most 8 long pauses (W9 1.4 S0 is the next band) |
| Writing | 40-60 character postcard; hiragana and katakana correct; typed with IME | 150-200 character email (invitation or thanks), 5 or fewer tagged errors | 300-400 character email or short essay in です/ます (or である), 4 or fewer tagged errors per 200 characters (W9 1.5 S0 expects the same band) |

Continuity with W9: the B1 writing and speaking checkpoints are the entry conditions of W9 stage S0 (です/ます paragraph 200-300 characters; 2-minute monologue). The B1 reading checkpoint (800 characters at 200 characters/min) feeds W9 1.2 S0 (800-1,000 characters at 250).

---

## 3. Script

### 3.1 Kana (hiragana and katakana, systematic order; SC nodes, d 0-12)

Teach by mora system, not by "alphabet lists". Nodes (each is reading, listening-to-kana and typing; handwriting optional per learner):

| id | content | d | prerequisites | note |
|---|---|---|---|---|
| SC-H0 | Mora concept, 5 vowels, rhythm (clap per mora) | 0 | - | pitch accent starts here (3.2) |
| SC-H1 | Hiragana あ-row to な-row (k, s, t, n) | 1 | SC-H0 | 25 characters |
| SC-H2 | は-row to わ-row (h, m, y, r, w, を, ん) | 2 | SC-H1 | は/へ as particles read わ/え; を read お |
| SC-H3 | Dakuten and handakuten (が, ざ, だ, ば, ぱ) | 3 | SC-H2 | じ/ぢ, ず/づ spelling rule: only in rendaku and repeated-kana words |
| SC-H4 | Yoon (きゃ, しゅ, ちょ ...) 33 combinations; small つ (っ) gemination; ん variants | 4 | SC-H3 | geminate and long vowel are Chinese-L1 weak points (W6 A3, Guo 2014, Ren 2022) |
| SC-H5 | Long vowels in hiragana (ああ, いい, うう, えい/ええ, おう/おお) | 5 | SC-H4 | rule: え-row + い and お-row + う are the usual spellings of ē and ō; exceptions おお (大きい, 多い, 通り) |
| SC-K1 | Katakana basic (46 plus dakuten/handakuten) | 5 | SC-H3 | confusion pairs: シ/ツ, ソ/ン, ウ/ワ, ク/タ, コ/ユ |
| SC-K2 | Katakana yoon, ッ, ー (long vowel mark) | 6 | SC-K1, SC-H4 | ー only in katakana; in hiragana write the vowel |
| SC-K3 | Extended katakana for loanwords (3.1.1) | 9 | SC-K2 | the 'new' sounds absent from native Japanese |
| SC-K4 | Loanword adaptation rules (3.1.2) | 12 | SC-K3 | links to W9 3.5 (wasei-eigo, German-origin words) |
| SC-J1 | Reading and typing sentences in kana-only text; spacing-free reading | 8 | SC-H5 | introduces word boundaries without spaces |
| SC-IME | Typing Japanese with an IME (romaji and kana input), conversion, candidate choice | 8 | SC-H3 | feeds KF writing skill; W9 4.1 treats IME as the real writing skill |

#### 3.1.1 Extended katakana (loanword sounds)
| Group | Combinations | Typical use |
|---|---|---|
| ウ + small vowel | ウィ ウェ ウォ | ウィンドウ, ウェブ, ウォーター |
| ヴ series | ヴァ ヴィ ヴ ヴェ ヴォ | ヴァイオリン; often written バ行 in everyday words |
| フ + small vowel | ファ フィ フェ フォ | ファイル, フィルム, フェスタ, フォーク |
| テ/ト/デ/ド + small | ティ トゥ ディ ドゥ テュ デュ | パーティー, ツアー (note: ツ + ア), ディナー, デュエット |
| ツ + small | ツァ ツェ ツォ | ピッツァ, ツェッペリン |
| シ/ジ/チ + エ | シェ ジェ チェ | シェア, ジェット, チェック |
| ク/グ + small vowel | クァ クィ クェ クォ グァ | クォーター, クイズ (note: ク + イ, not クィ), regional spellings |
| イェ | イェ | イェス (rare) |
| Long vowel and gemination | ー, ッ | コーヒー, ベッド |
The app should (a) teach these as sound-to-kana mappings with audio, (b) accept alternative spellings in dictation via a normalisation table (ファ vs フア; ティ vs テイ) [W9 8 auto-grading notes], (c) show the 'inventory' per source language (English, German) because the learner knows both.

#### 3.1.2 Loanword adaptation rules (for T23 and W9 3.5)
- Insert epenthetic vowels: consonant clusters and final consonants get u/o/i (ストレス, ベッド, クリスマス); dental stops get o after t/d (ト, ド), others u.
- English /ɚ/ and final -er/-or/-ar -> ー (コンピューター, ドクター); British-style spellings (コンピュータ) are accepted variants (JA standard drops ー in some technical fields).
- /l/ and /r/ merge to ラ-row; /v/ -> バ-row or ヴ; /θ/, /ð/ -> サ, ザ-row; /si/ is シ.
- German-origin: アルバイト, ゲレンデ, テーマ, カルテ, エネルギー; source phonology gives vowel length (e.g. German long vowels -> ー) [W9 3.5 has the list].
- Wasei-eigo is not derivable by rule (サービス = giving something free); the app tags each with the source word and the divergence (W9 3.5, W6 A2).

### 3.2 Pitch accent from day 1 (PA-F nodes)

Principle: accent is a word property taught with every vocabulary card from the first lesson (data from UniDic/Kanjium after the W3 licence check), as listening and speaking items, never as separate theory. Progression PA-F1..F8 flows into W9 P1-P7 (6.3 there).

| id | d | Target | Method | Task (W9 ids) | W9 link |
|---|---|---|---|---|---|
| PA-F1 | 1 | Mora timing and pitch as high/low (not stress); the word-level "one fall at most, no rise after the fall" idea | Clapping and listening to 2-3 mora words; draw the contour | T07 (simplified) | P1 |
| PA-F2 | 3 | Four accent types (heiban, atamadaka, nakadaka, odaka) in 2-3 mora nouns | Particle test: word + が/は; every new noun card shows the type digit | T07 | P1 |
| PA-F3 | 5 | Special mora: long vowels, geminates, moraic nasal; vowel devoicing (です, ます, 好き) | Long/short minimal pairs from dictionary data (おばさん/おばあさん, ビル/ビール, 来て/切って) | T08, T24 | P2 |
| PA-F4 | 7 | Minimal pairs by accent (橋/箸/端; 雨/飴; 花/鼻; 神/紙, numbers to be verified against data) | HVPT, multiple voices | T08 | P2 |
| PA-F5 | 10 | Word production with contour feedback; do not raise on every syllable (tone-transfer warning card) | Say word + が, compare with reference | T09 | P3 |
| PA-F6 | 14 | Accent of verbs and i-adjectives in ます and plain forms (accented / unaccented verb classes) | OJAD-style tables from data | T10 | P4 |
| PA-F7 | 22 | Particle and phrase pitch: accent phrase, sentence-final ね/よ/か rising | Phrase shadowing | T12 | P6 |
| PA-F8 | 30 | Counters and number accent patterns (いっぽん / にほん ...); compounds by data class | Data-driven | T11 | P5 |
For this learner (N2) PA-F1..F4 are tested in the 40-minute placement via 2 minimal pairs and a read-aloud with ASR (W9 10.1 section 6); a miss opens the PA chain at its first failed node.

### 3.3 Kanji path (KF nodes) and the branch flag

Branch flag on the learner profile: `scriptBranch` in {"hanzi-native" (this user), "kanji-new" (default for future users), "kana-only-for-now"}. The kanji inventory is shared; the teaching path differs.

Size (tanos, unofficial, cumulative): N5 about 100, N4 about 300, N3 about 650 kanji. Jōyō total 2,136 [from memory, unverified]. The N5 set (community list, from memory, unverified): 日 一 国 人 年 大 十 二 本 中 長 出 三 時 行 見 月 後 前 生 五 間 上 東 四 今 金 九 入 学 高 円 子 外 八 六 下 来 気 小 七 山 話 女 北 午 百 書 先 名 川 千 水 半 男 西 電 校 語 土 木 聞 食 車 何 南 万 毎 白 天 母 火 右 読 友 左 休 父 雨. The app should generate the N4 and N3 sets from KANJIDIC2 tags (note: those carry the old 4-level JLPT tags; mapping old 3-kyu/2-kyu to N4/N3 needs the W3 licence and a reality check) rather than hard-code lists.

Unit of study: the word, as in W9 4.1. A kanji counts as known when read correctly in at least two words.

KF node schema (language-agnostic, W11 `ScriptUnit`): glyph; kun/on readings with frequency; components; strokeCount; levelTags {JLPT-approx, grade}; `hanziBranch` data: simplifiedForm, traditionalForm, sameMeaningInMandarin (same / shifted / unrelated), mandarinReading, onHint (W6 A1b class); `d`; `prereqs` = component kanji or earlier words; `falseFriendIds`.

#### 3.3.1 Hanzi-native branch (Chinese native; focus: readings, shinjitai, false friends)
1. Meaning and form of most N5-N3 kanji are known (W6 A1). Do not teach meaning cards. Card types W9 KJ1 (reading first), KJ3 (sound-family hint), KJ4 (okurigana/kun), KJ7 (heteronym), KJ8 (false friend), KJ9 (shinjitai trap), KJ10 (IME homophone), KJ11 (kokuji).
2. Order: by word frequency band (B1-B5), not by stroke count; each kanji appears first inside the high-frequency word that uses it. d for a kanji word = d of the word band, minus 10 for reading-recognition (reading branch offset in 1.4) and plus 10 for kun-reading items (no Chinese help, W6 A1 item 6).
3. Reading-risk sets for N5-N3 (kun readings and irregular compounds; every one is a high-value drill because Mandarin gives no help): date and day words (一日 ついたち, 二日 ふつか ... 十日 とおか, 二十日 はつか, 今日, 明日, 昨日, 今朝, 今年); people counters (一人 ひとり, 二人 ふたり, 大人, 子供); 生 (せい, しょう, い, う, なま, き, は); 行 (こう, ぎょう, い, ゆ, おこな); 下/上 (した, しも, さ, くだ, うえ, かみ, あ, のぼ); 方 (かた, ほう, がた); 後 (ご, あと, のち, うし); 間 (かん, けん, あいだ, ま); 日 (にち, じつ, ひ, か); 人 (じん, にん, ひと); 大 (だい, たい, おお); 分 (ぶん, ふん, ぷん, わ, ぶ); jukujikun in N5-N3 words: 今日, 明日, 昨日, 大人, 果物, 上手, 下手, 時計, 部屋, 眼鏡, 八百屋, 一人 [W9 4.4 continues].
4. On-yomi hints from Mandarin: use the W6 A1b table (nasal endings -> ン; -ng -> long vowel; stops unpredictable); present as hints with confidence labels.
5. Shinjitai versus simplified versus traditional (KJ9). Rule: Japan kept the traditional component where the simplified form changed a whole radical. Writing traps for Mandarin natives: 言 (not 讠), 食 (not 饣), 糸 (not 纟), 金 (not 钅), 門, 見, 貝, 車, 馬, 魚, 長 stay traditional-looking. Example rows [standard textbook pairs, not individually verified]:

| Japanese (shinjitai) | Simplified | Traditional | Note |
|---|---|---|---|
| 国 学 会 来 体 医 万 数 写 | same | 國 學 會 來 體 醫 萬 數 寫 | Japanese = simplified here; a Chinese native writes them correctly by habit |
| 気 | 气 | 氣 | three different forms |
| 駅 | 驿 | 驛 | different component |
| 売 | 卖 | 賣 | |
| 楽 | 乐 | 樂 | |
| 図 | 图 | 圖 | |
| 続 | 续 | 續 | 糸 vs 纟 |
| 読 | 读 | 讀 | 言 vs 讠 |
| 話 語 電 車 見 買 時 間 聞 書 | 话 语 电 车 见 买 时 间 闻 书 | same as Japanese | Japanese = traditional shape; simplification is the trap |
| 円 | 圆/元 | 圓 | unit word (yen/yuan) |
| 毎 | 每 | 每 | small stroke difference |
6. Same character, different meaning at N5-N3 (new items beyond W6 A2's 30; standard teaching examples, not individually verified; each is a KJ8 card): 用意 (preparation; Mandarin 用意 = intention); 運転 (driving; Mandarin 运转 = to run/operate); 大変 (serious, very; Mandarin 大变 = big change); 大事 (important; Mandarin 大事 = major event); 勝手 (selfish, as one likes); 熱心 (zealous; Mandarin 热心 = warm, helpful); 風邪 (a cold; Mandarin 风邪 = a TCM term); 工事 (construction; Mandarin 工事 = military works); 調子 (condition; Mandarin 调子 = tune); 丁寧 (polite, careful; Mandarin 叮咛 = to urge repeatedly); 感心 (admiration); 小心 (timid, Japanese; Mandarin 小心 = be careful). Tag every card same / shifted / unrelated (W6 A2).
7. Kokuji and Japan-only forms at this level: 働, 畑, 込, 峠, 辻 (W9 KJ11) and Japan-only words written in kanji (ご飯, 大丈夫).
8. Safe skip: the whole N5-N3 kanji meaning set is placed out via a reading-first probe (section 8): a learner who reads 20 sampled N3 words aloud correctly skips KJ1 for the band and keeps only the reading-risk sets, shinjitai and false-friend cards.

#### 3.3.2 Kanji-new branch (non-kanji learner; for future users)
- Order by component dependency, not frequency alone. Prerequisite edges: a kanji needs its components first (日 -> 明; 木 -> 林 -> 森; 言 + 吾 -> 語; 口 -> 品). Start with about 30 pictographic and radical kanji (日 月 山 川 人 口 木 火 水 目 手 ...), then compounds of known components.
- Card set: meaning mnemonic (own paraphrased story generated by the app), component builder, reading from words (not from isolated kanji), stroke order (KanjiVG, W3) for the optional handwriting mode, KJ10 IME selection once SC-IME is done.
- Pace: 5-8 new kanji per day at about 20 minutes (estimate), always inside words; reading-first for words, meaning-first only for the kanji itself. N5 about 100 kanji takes 3-4 weeks at that pace (estimate).
- Branch flag also changes vocabulary d offsets (+8 for kanji-heavy words in reading) and removes the -10 reading offset.

---

## 4. Grammar syllabus (N5 + N4 + N3 content, 256 rows)

### 4.1 How to read the tables

Columns: id (GF###, continues W9's scheme; W9 uses G001-G285) | pattern | meaning (my wording) | reg (N neutral, S spoken, W written, F formal, L literary) | confused with | pri | lv/stage | diff | prereqs | spiralOf.
- lv/stage is derived from diff: diff 0-24 = N5-type/A1; 25-44 = N4-type/A2; 45-62 = N3-type/B1. It is an approximation of community lists, not an official label. Several rows commonly placed at N4 sit in the 36-44 range ("A2+").
- pri (priority for this learner): A = probe first at placement, because it is a documented gap for Chinese natives (W6 A3, practitioner view, unverified) or because it recurs through W9 (particles は/が/に/で, giving and receiving, passive and causative, transitive/intransitive, ている, ので/のに, ば/たら/なら/と, 〜ようだ/そうだ, ために/ように, ことにする/ことになる, ~んです); V = verify at placement (an N2 learner is expected to know it; the 27 sentinels in section 8 verify it quickly). There is no "C" priority here: every foundation row is shown actively until placement says otherwise.
- Counts: 256 rows; N5-type 88, N4-type 95, N3-type 73; pri A 50, V 206. Several rows are variant groups (for example 必要 forms of ~なければならない), so distinct families are fewer. This is close to the common checklists (N5 about 80-100, N4 about 130-150 including variants, N3 about 100-120 [estimates, unverified]); about 10-15 low-value N3 items (e.g. ~気味, ~かけ, ~みたい as noun suffix, ~たて) are deliberately left for an optional appendix generated from the same schema.
- Cluster ids C01-C22 are W9's; C23, C24, C25, C27, C30 are foundation-only clusters that W9 presupposes (sentence core, predicate forms, te-form, noun modification, deixis and counters).
- Inflection: forms such as potential, passive, causative, ば, て, た, ない are generated by the engine in 5.3, not stored per verb.
- Card guidance as W9 2: each row yields cloze production (T14), a contrast pair against "confused with" (T15), and, for A-rows, a register rewrite later. New foundation tasks T51-T66 are in 6.4.
- Chinese-native notes embedded: は/が (topic-comment is natural in Chinese, so は is easy and が is the problem), に/で (Chinese 在 covers both), transitive/intransitive (no overt marking), passive (Chinese 被 passive is adversative; Japanese indirect passive is wider), counters (similar concept, different list and sound changes), ている (Chinese 着/了/在 split differently), giving/receiving (directional perspective absent), word order of modifiers (relative clause precedes the noun, as in Chinese, but without 的 and with plain-form verbs).

### 4.2 Tables

### C23 Copula, existence and case particles (foundation core; no W9 twin)

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF001 | N1はN2です | identify or describe (polite copula) | N | だ, である | V | N5/A1 | 3 | - | - |
| GF002 | Nは | marks the topic of the sentence | N | が (subject/new info) | A | N5/A1 | 4 | GF001 | - |
| GF003 | Nが | marks subject or focus; new information; answer to a wh-question | N | は | A | N5/A1 | 8 | GF002 | - |
| GF004 | Nを | marks the direct object; also the place passed through (道を歩く) | N | が (with 好き etc.), に | V | N5/A1 | 6 | GF002 | - |
| GF005 | Nに | time point, goal, place of existence, indirect object, agent of passive | N | で, へ | A | N5/A1 | 6 | GF004 | - |
| GF006 | Nで | place of an action, means, tool, scope | N | に, を | A | N5/A1 | 8 | GF005 | - |
| GF007 | Nへ (read え) | direction of movement | N | に | V | N5/A1 | 6 | GF005 | - |
| GF008 | NのN | attribute, possession, apposition | N | Chinese 的 (not needed after adjectives or verbs) | V | N5/A1 | 4 | GF001 | - |
| GF009 | N1とN2 / Nと(一緒に)V | exhaustive 'and'; 'together with' | N | や (non-exhaustive) | V | N5/A1 | 6 | GF001 | - |
| GF010 | Nも | also, too; replaces は/が/を | N | も in negative (どれも) | V | N5/A1 | 5 | GF002 | - |
| GF011 | ~か | yes/no question marker; alternatives (AかB) | N | の/よ (casual rising) | V | N5/A1 | 4 | GF001 | - |
| GF012 | NがあるN / Nがいる | existence of things (ある) or animate beings (いる) | N | いる vs ある; ~にある vs ~である | A | N5/A1 | 9 | GF003, GF005 | - |
| GF013 | Nの上/下/前/後ろ/中/隣/そば | location nouns used as 'on, under, in front...' | N | Chinese 上面/里面 word order | V | N5/A1 | 10 | GF012, GF008 | - |
| GF014 | NがすきだN / ~がわかる / ~がほしい / ~ができる | stative predicates take the object with が | N | を | A | N5/A1 | 9 | GF003 | - |
| GF015 | NはNが+predicate (象は鼻が長い) | topic plus a subject describing a part or property | N | N1のN2 + は | A | N5/A1 | 16 | GF014 | - |
| GF016 | これは私のです / Nの (pronoun use) | の replaces the noun ('mine') | N | こと, の nominaliser | V | N5/A1 | 12 | GF008 | - |
| GF017 | 三人で / みんなで / 一人で | で of number or group: 'as a group of' | N | と (with) | V | N5/A1 | 14 | GF006 | - |
| GF018 | NからV / N(人)からもらう | origin, source, starting point | N | に (recipient/agent) | V | N5/A1 | 12 | GF005 | - |
| GF019 | N1はN2にN3をあげる/教える/貸す | word order of giver, recipient, object (free scrambling) | N | Chinese 给 order | V | N5/A1 | 14 | GF004, GF005 | - |
| GF020 | 一週間に三回 / 一人に一つ | per (rate): に after a period or person | N | ごとに | V | N4/A2 | 28 | GF005, GF054 | - |

### C24 Predicate forms and politeness (foundation core; no W9 twin)

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF021 | Vます / ません / ました / ませんでした | polite non-past, negative, past, past negative | N | plain forms (casual) | V | N5/A1 | 4 | GF001 | - |
| GF022 | A-い + です / A-い+N | い-adjective predicate and prenominal | N | な-adjectives | V | N5/A1 | 5 | GF001 | - |
| GF023 | A-な + です / A-な+N | な-adjective predicate (な before nouns) | N | い-adjectives; nouns with の | V | N5/A1 | 5 | GF001 | - |
| GF024 | Nじゃありません / ではありません | negative copula (polite) | N | じゃない (plain) | V | N5/A1 | 6 | GF001 | - |
| GF025 | Nでした / ではありませんでした | past copula | N | だった | V | N5/A1 | 6 | GF001 | - |
| GF026 | A-かったです / A-くなかったです | past and past negative of い-adjectives | N | な-adjective past (でした) | V | N5/A1 | 8 | GF022, GF025 | - |
| GF027 | ありません / ない / なかった | negative and past of ある (irregular) | N | あらない (wrong) | V | N5/A1 | 11 | GF012, GF021 | - |
| GF028 | V辞書形 (plain non-past) | dictionary form as plain non-past; verb classes | N | ます form | V | N5/A1 | 12 | GF021 | - |
| GF029 | Vない / Vなかった | plain negative and plain past negative | N | ません | V | N5/A1 | 14 | GF021, GF028 | - |
| GF030 | Vた / A-かった / Nだった | plain past (た-form rules, see section 5) | N | て form sound changes | V | N5/A1 | 15 | GF029 | - |
| GF031 | plain style: だ / じゃない / だった | speaking to friends: plain endings, dropped です, dropped particles | S | ます style (register errors) | V | N5/A1 | 16 | GF030, GF029 | - |
| GF032 | A-く / A-に + V | adverbial form of adjectives | N | い-adjective with に | V | N5/A1 | 14 | GF022, GF023 | - |

### C25 Te-form chains, requests, permission and prohibition (foundation core)

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF033 | Vて / A-くて / Nで | connecting form: sequence, manner, cause (rules in 5.3) | N | た-form (past) | V | N5/A1 | 11 | GF021 | - |
| GF034 | Vてください | polite request or instruction | N | ~ませんか, ~てくれ | V | N5/A1 | 12 | GF033 | - |
| GF035 | Vてもいい(ですか) | permission, asking permission | N | ~てもかまわない | V | N5/A1 | 17 | GF033 | - |
| GF036 | Vてはいけません | prohibition | N | ~てはならない, ~ちゃだめ | V | N5/A1 | 18 | GF035 | - |
| GF037 | Vないでください | negative request | N | ~なくてください (wrong) | V | N5/A1 | 16 | GF034, GF029 | - |
| GF038 | A-くて / A-で / Nで (list properties) | te of adjectives and copula to link clauses | N | と (and between nouns) | V | N5/A1 | 16 | GF033, GF022, GF023 | - |
| GF039 | Vないで | 'without doing'; 'do X instead of Y' | N | ~なくて, ~ずに (N3) | V | N4/A2 | 30 | GF029, GF033 | - |
| GF040 | Vなくて | negative te: cause or reason ('because I didn't') | N | ~ないで | V | N4/A2 | 28 | GF029, GF033 | - |
| GF041 | Vてくれませんか / Vてもらえませんか / Vていただけませんか | graded polite requests | N | ~てください (more direct) | A | N4/A2 | 28 | GF034, GF228 | - |
| GF042 | V命令形 / Vな / Vなさい | commands (blunt), prohibition, soft command by a superior | S | ~てください | V | N4/A2 | 38 | GF028, GF029 | - |
| GF043 | Vます-stem/Nに+行く・来る・帰る | go or come in order to do | N | ~ために, ~に (goal) | V | N5/A1 | 15 | GF021, GF005 | - |

### C27 Noun modification and nominalisation (foundation core)

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF044 | Vること | turns a clause into a noun (abstract) | N | の (concrete/perceptual) | V | N5/A1 | 18 | GF028, GF008 | - |
| GF045 | V/A plain form + N | relative clause: modifier before noun; が→の possible | N | Chinese order (modifier + 的) | A | N5/A1 | 20 | GF028, GF030, GF029, GF022, GF023 | - |
| GF046 | A-いの / A-なの | の as 'one' after adjectives (大きいのをください) | N | もの | V | N5/A1 | 22 | GF016, GF022 | - |
| GF047 | Vのは~だ / Vのが好き | nominaliser の for events you see or feel | N | こと | V | N4/A2 | 30 | GF045, GF002, GF003 | - |
| GF048 | Vます-stem as noun (休み, 答え, 話, 考え) | verb stem as a noun; basis for many N3 suffix patterns | N | dictionary form + こと | V | N4/A2 | 36 | GF021 | - |
| GF049 | 私が/の作った料理 | が in a relative clause may become の | N | particle choice errors | V | N4/A2 | 44 | GF045 | - |
| GF050 | Vのは N1だ | cleft sentence to focus an element | N | ~のが/~ことが | V | N3/B1 | 50 | GF047, GF002 | - |

### C30 Deixis, question words, numbers, counters and time (foundation core)

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF051 | これ/それ/あれ/どれ; この/その/あの; ここ/そこ/あそこ | demonstratives (near me, near you, far, which) | N | そ-forms in anaphora (text reference) | V | N5/A1 | 4 | GF001 | - |
| GF052 | 何/誰/いつ/どこ/どう/なぜ/どうして/いくら/いくつ | question words (no word-order change) | N | Chinese fronting of question words | V | N5/A1 | 6 | GF011, GF051 | - |
| GF053 | numerals, clock time, dates, ages, prices | number system incl. 万, irregular day names | N | Mandarin 两 / 二 split | V | N5/A1 | 5 | GF001 | - |
| GF054 | ~つ, ~個, ~人, ~枚, ~本, ~冊, ~台, ~回, ~歳 | basic counters and sound changes (section 5.5) | N | Mandarin measure words (similar idea, different list) | A | N5/A1 | 12 | GF053 | - |
| GF055 | ~匹, ~杯, ~階, ~足, ~軒, ~頭, ~羽, ~件, ~番 | more counters; rule-based voicing (section 5.5) | N | ~階 vs ~回 | V | N4/A2 | 30 | GF054 | - |
| GF056 | ~時, ~曜日, ~月~日 + に (no に with 今日/明日/毎日) | time expressions and when に is dropped | N | に on relative times | V | N5/A1 | 8 | GF053, GF005 | - |
| GF057 | 三時間 / 三か月 (duration) vs 三時に | period vs point in time | N | ~間, ~かん | V | N5/A1 | 14 | GF056 | - |
| GF058 | いつも/よく/ときどき/たまに/あまり~ない/ぜんぜん~ない | frequency adverbs and their negative partners | N | 全然 + positive (modern casual) | V | N5/A1 | 16 | GF029 | - |
| GF059 | とても/ちょっと/すこし/かなり/だいたい/ずいぶん | degree and approximation adverbs | N | ちょっと as softener | V | N5/A1 | 10 | GF022 | - |
| GF060 | 何か/誰か/どこか; 何も/誰も/どこも+neg | 'some-' and 'no-' words | N | でも (any-) | V | N5/A1 | 22 | GF052, GF010, GF029 | - |
| GF061 | そういう/こういう/こんな/そんな/どんな | this kind of, that kind of | N | どう/どんな | V | N5/A1 | 20 | GF051 | - |

### C01 Cause and reason

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF062 | ~から (reason clause) | because; plain form + から | N | ので, ために | V | N5/A1 | 14 | GF001, GF021 | - |
| GF063 | だから/ですから/それで/そのため | sentence-initial 'therefore' | N | それで (consequence, listener-oriented), だって | V | N5/A1 | 20 | GF062 | - |
| GF064 | Nで (cause: 事故で遅れた) | noun as cause of an event | N | のために, によって | V | N5/A1 | 22 | GF006 | - |
| GF065 | ~ので / ~なので | softer, objective reason; N/な-adj + なので | N | から (subjective, can precede request) | A | N4/A2 | 30 | GF062, GF028, GF023 | - |
| GF066 | Vて / Vなくて (reason: 遅れてすみません) | te-form as cause, usually for feelings | N | から, ので | V | N4/A2 | 33 | GF033, GF040 | - |
| GF067 | ~おかげで / ~せいで | thanks to (good) / because of (bad) | N | ので, ために | V | N4/A2 | 36 | GF065 | - |
| GF068 | ~ため(に) (reason) | because of; written, objective | W | ので, から, ように | V | N3/B1 | 45 | GF065, GF176 | GF176 |

### C02 Commitment, intention and decision

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF069 | Nにする | choose, decide on N (ordering) | N | Nになる (become) | V | N5/A1 | 9 | GF005 | - |
| GF070 | Vる/Vないつもりだ | intend to; plan | N | 予定, ~(よ)うと思う | V | N4/A2 | 32 | GF028, GF029 | - |
| GF071 | Vる予定だ / N予定 | scheduled plan | N | つもり (personal intention) | V | N4/A2 | 30 | GF028, GF053 | - |
| GF072 | Vることにする | decide to (own decision) | N | ことになる, つもり | A | N4/A2 | 36 | GF044, GF069 | GF069 |
| GF073 | Vることになる | it has been decided / it turns out that (not own choice) | N | ことにする | A | N4/A2 | 38 | GF072, GF146 | GF072 |

### C03 Concession and contrast

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF074 | ~が (but) | clause-final 'but'; also softener (すみませんが) | N | けど, でも | V | N5/A1 | 12 | GF001, GF021 | - |
| GF075 | でも/しかし/だが/ところが (sentence initial) | sentence connectives of contrast | N | けど (clause) | V | N5/A1 | 18 | GF074 | - |
| GF076 | ~けど / ~けれども / ~が | 'but'; also sentence-final trailing | S | が (more formal) | V | N5/A1 | 22 | GF074, GF028 | - |
| GF077 | ~のに | although; unexpected result, feeling of dissatisfaction | N | けど, ても | A | N4/A2 | 34 | GF076, GF028, GF023 | - |
| GF078 | Vても/A-くても/Nでも | even if / even though | N | のに (factual), ば | A | N4/A2 | 38 | GF033, GF076 | - |
| GF079 | ~わりに(は) | relative to what you'd expect | N | にしては | V | N3/B1 | 52 | GF077 | - |
| GF080 | ~にしては | for (a person), surprisingly | N | わりに | V | N3/B1 | 54 | GF079 | - |
| GF081 | ~くせに | in spite of being (blame) | S | のに | V | N3/B1 | 55 | GF077 | - |
| GF082 | ~一方(で) | on the one hand; whereas | W | ところが, が | V | N3/B1 | 57 | GF074 | - |
| GF083 | ~にもかかわらず | in spite of | F | のに, ても | V | N3/B1 | 56 | GF077 | - |

### C04 Conditional and hypothetical

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF084 | ~と (natural consequence) | when/if A, then B always; discovery | N | ば, たら | A | N4/A2 | 26 | GF028, GF029 | - |
| GF085 | ~たら | if/when completed; free use incl. wishes and requests | N | と, ば, なら | A | N4/A2 | 28 | GF030, GF084 | - |
| GF086 | もし/もしも~たら・ば | 'if' intensifier; hypothetical | N | もし ~ ても | V | N4/A2 | 32 | GF085 | - |
| GF087 | ~たらどうですか / ~たらいい | suggestion | N | ~ほうがいい | V | N4/A2 | 34 | GF085 | - |
| GF088 | ~ば (conditional form) | if (general condition); formation in section 5 | N | たら, なら, と | A | N4/A2 | 36 | GF084, GF085 | - |
| GF089 | ~なら | if (it is the case that); topic-condition; advice | N | たら (time order) | A | N4/A2 | 38 | GF085, GF002 | - |
| GF090 | ~ばよかった / ~たらよかった | wish one had; regret | N | ~べきだった | V | N3/B1 | 48 | GF088, GF085, GF030 | - |
| GF091 | ~としても | even supposing | N | ても | V | N3/B1 | 56 | GF078, GF207 | - |

### C05 Limitation and scope

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF092 | Nから~まで | from ... to ... (time, place, range) | N | までに (deadline) | V | N5/A1 | 9 | GF005, GF006 | - |
| GF093 | ~だけ | only, just | N | しか, ばかり | V | N5/A1 | 12 | GF001, GF004 | - |
| GF094 | ~ぐらい/くらい | approximately; to the extent of | N | ごろ (time point), ほど | V | N5/A1 | 14 | GF053, GF054 | - |
| GF095 | ~しか~ない | nothing but; only (negative sentence) | N | だけ | A | N4/A2 | 26 | GF093, GF029 | - |
| GF096 | ~ずつ | each, at a time | N | ごとに | V | N4/A2 | 32 | GF054 | - |
| GF097 | ~ばかり | only / nothing but (tendency, evaluative) | N | だけ, たばかり | V | N4/A2 | 34 | GF093 | - |
| GF098 | V(potential)だけ / Vるだけ | as much as one can (できるだけ) | N | ぐらい | V | N4/A2 | 44 | GF093, GF234 | - |
| GF099 | ~に限る / ~に限り / ~に限って | nothing beats; only for; of all times | N | だけ | V | N3/B1 | 58 | GF093 | - |

### C06 Addition and 'not only'

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF100 | そして/それから/また | and (then) | N | と (nouns), て | V | N5/A1 | 12 | GF001 | - |
| GF101 | それに / その上 / さらに | moreover | N | しかも | V | N4/A2 | 30 | GF100 | - |
| GF102 | ~し、~し | listing reasons or traits (implies more) | N | たり, て | V | N4/A2 | 34 | GF062, GF028 | - |
| GF103 | しかも / そのうえ | and what is more | W | それに | V | N3/B1 | 50 | GF101 | - |
| GF104 | ~だけでなく~も / ~ばかりでなく | not only ... but also | N | のみならず | V | N3/B1 | 52 | GF093, GF010, GF097 | - |

### C07 Emphasis, extremes, minima

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF105 | 数量+も (三時間も) | as much as (surprise at large quantity) | N | ぐらい | V | N4/A2 | 36 | GF010, GF054 | - |
| GF106 | 何でも/誰でも/いつでも | any- | N | でも (example) | V | N4/A2 | 38 | GF060, GF078 | - |
| GF107 | ~さえ | even (extreme example) | N | でも, まで, も | V | N3/B1 | 53 | GF105 | - |
| GF108 | ~こそ | precisely | N | からこそ | V | N3/B1 | 54 | GF062 | - |
| GF109 | ~まで (even) | even (as a surprising extra) | N | さえ | V | N3/B1 | 55 | GF092, GF107 | - |

### C08 Emotion, desire and spontaneous feeling

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF110 | Vたい | want to do | N | ほしい | V | N5/A1 | 9 | GF021 | - |
| GF111 | Nがほしい | want N | N | たい | V | N5/A1 | 9 | GF003 | - |
| GF112 | ~たがる / ~がる | third person wants/feels (observed) | N | ~たい (first person) | A | N4/A2 | 32 | GF110, GF111 | - |
| GF113 | Vてほしい | want someone to do | N | ~てもらいたい, ~てくれ | V | N4/A2 | 33 | GF033, GF111 | - |
| GF114 | ~といい / ~ばいいのに | I hope; if only | N | ~たい | V | N4/A2 | 42 | GF084, GF087 | - |
| GF115 | ~ような気がする | I have a feeling that | N | と思う | V | N3/B1 | 48 | GF138 | - |
| GF116 | ~てたまらない | unbearably, cannot help feeling | N | ~てしかたがない | V | N3/B1 | 56 | GF033, GF110 | - |

### C09 Obligation, advice, permission and prohibition

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF117 | ~たほうがいい / ~ないほうがいい | advice: you had better | N | ~べきだ, ~ことだ | V | N4/A2 | 30 | GF030, GF029 | - |
| GF118 | ~なくてもいい | no need to | N | ~なくてはいけない | V | N4/A2 | 36 | GF040, GF035 | - |
| GF119 | ~てもかまわない | may; I don't mind | N | ~てもいい | V | N4/A2 | 36 | GF035 | - |
| GF120 | ~なければならない / ~なくてはいけない / ~ないといけない | must | N | ~べき, ~ことになっている | A | N4/A2 | 40 | GF029, GF036, GF088 | - |
| GF121 | ~べきだ / ~べきではない | ought to (moral/rational) | W | ~なければならない, ~ほうがいい | V | N3/B1 | 50 | GF028, GF120 | - |
| GF122 | ~ことになっている | rule or custom is that | N | ~ことにしている | V | N3/B1 | 52 | GF073, GF231 | - |
| GF123 | ~ことはない | no need to | N | ~なくてもいい | V | N3/B1 | 55 | GF044 | - |
| GF124 | ~てはならない | must not (formal) | F | ~てはいけない | V | N3/B1 | 55 | GF036 | - |

### C10 Negation, denial and impossibility

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF125 | まだ~ていません | not yet | N | もう~ました | V | N5/A1 | 24 | GF226, GF160 | - |
| GF126 | ~ないですか / ~じゃないですか | isn't it? (confirm or suggest) | N | ~でしょう | V | N4/A2 | 28 | GF029, GF011 | - |
| GF127 | ~わけではない | it doesn't mean that | N | ~ではない, ~とは限らない | V | N3/B1 | 52 | GF028, GF029 | - |
| GF128 | ~わけがない / ~はずがない | there is no way that | N | ~はずだ | V | N3/B1 | 52 | GF141 | - |
| GF129 | ~ずに | without doing (written/formal) | W | ~ないで | V | N3/B1 | 52 | GF039 | - |
| GF130 | ~とは限らない | not necessarily | N | ~わけではない | V | N3/B1 | 54 | GF207, GF029 | - |
| GF131 | ~わけにはいかない | cannot afford to | N | ~ことができない | V | N3/B1 | 54 | GF127 | - |
| GF132 | ~ようがない | no way to (do) | N | ~ことができない | V | N3/B1 | 56 | GF048 | - |
| GF133 | ~っこない | no chance that | S | ~はずがない | V | N3/B1 | 58 | GF048 | - |

### C11 Judgement, inference and appearance

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF134 | ~でしょう / ~だろう | conjecture; rising: confirmation | N | かもしれない | V | N5/A1 | 20 | GF001, GF028 | - |
| GF135 | ~かもしれない | might | N | でしょう | V | N4/A2 | 26 | GF134 | - |
| GF136 | ~みたい(だ) | looks like; resembles (casual) | S | ようだ | V | N4/A2 | 34 | GF028, GF001 | - |
| GF137 | V-stem/A-そうだ | looks like (visual impression) | N | ようだ, らしい, そうだ (hearsay) | A | N4/A2 | 34 | GF021, GF022 | - |
| GF138 | ~ようだ / ~ような / ~ように | seems; resembles; as if | N | みたい, らしい | A | N4/A2 | 36 | GF136 | - |
| GF139 | ~そうだ (plain form + そうだ) | I heard that | N | ~そうだ (appearance), ~らしい | A | N4/A2 | 36 | GF137 | - |
| GF140 | ~によると / ~によれば | according to | N | ~と言っていた | V | N4/A2 | 36 | GF139 | - |
| GF141 | ~はずだ | should be, expected to (reasoned) | N | べき, にちがいない | V | N4/A2 | 42 | GF028, GF023 | - |
| GF142 | ~らしい | apparently (hearsay); typical of | N | ようだ, そうだ | V | N4/A2 | 44 | GF138 | - |
| GF143 | ~にちがいない | must be (strong conviction) | N | はずだ, かもしれない | V | N3/B1 | 52 | GF135, GF141 | - |
| GF144 | ~わけだ | that explains it; so it follows | N | はずだ, ~のだ | V | N3/B1 | 54 | GF141 | - |
| GF145 | ~のではないか / ~のではないだろうか | I wonder whether; softened assertion | N | かもしれない | V | N3/B1 | 55 | GF207, GF135 | - |

### C12 Tendency, state, degree and change

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF146 | N/A-に・く+なる / する | become / make (change of state) | N | ~ようになる | V | N5/A1 | 20 | GF032, GF069 | - |
| GF147 | ~すぎる | too much | N | ~すぎ (noun) | V | N4/A2 | 30 | GF021, GF022, GF023 | - |
| GF148 | ~始める/~終わる/~続ける/~出す | begin, finish, continue, burst into | N | ~はじめて | V | N4/A2 | 32 | GF021 | - |
| GF149 | ~やすい / ~にくい | easy / hard to do | N | ~づらい | V | N4/A2 | 34 | GF021 | - |
| GF150 | A-さ | noun of degree (高さ, 大きさ) | N | ~み, ~け | V | N4/A2 | 36 | GF022, GF023 | - |
| GF151 | ~ほど (extent) | to the extent that | N | ぐらい | V | N4/A2 | 38 | GF094, GF028 | - |
| GF152 | ~ようになる / ~ようにする | come to be able; make a habit of | N | ~ことになる, ~ことにする | A | N4/A2 | 40 | GF138, GF146, GF073 | GF146 |
| GF153 | ~っぽい | -ish; tends to be | S | ~らしい, ~的 | V | N3/B1 | 50 | GF001 | - |
| GF154 | N+的(な) | -ic, -al (kango suffix) | N | Chinese 的 (different function) | V | N3/B1 | 50 | GF001 | - |
| GF155 | ~ば~ほど | the more ... the more | N | ~につれて | V | N3/B1 | 52 | GF088, GF151 | GF151 |
| GF156 | ~がち | prone to (usually negative) | W | ~やすい | V | N3/B1 | 54 | GF048 | - |
| GF157 | Nだらけ | full of (unwanted) | S | ~いっぱい | V | N3/B1 | 54 | GF153 | - |
| GF158 | ~っぱなし | left in that state | S | ~たまま | V | N3/B1 | 56 | GF048 | - |
| GF159 | ~一方だ | keeps getting (worse) | W | ~つつある (W9) | V | N3/B1 | 58 | GF082 | - |

### C13 Sequence and time relations

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF160 | もう~ました / まだ~ていません / まだ~ている | already; not yet; still | N | もう (more) + quantity | V | N5/A1 | 12 | GF021 | - |
| GF161 | ~前に / Nの前に | before doing (always dictionary form) | N | ~あとで | V | N5/A1 | 14 | GF028, GF008 | - |
| GF162 | Vてから | after doing | N | ~あとで, ~たら | V | N5/A1 | 14 | GF033 | - |
| GF163 | ~たあとで / Nのあとで | after (plain past + あとで) | N | ~てから | V | N5/A1 | 15 | GF030, GF008 | - |
| GF164 | ~まで / ~までに | until / by (deadline) | N | から~まで | V | N5/A1 | 16 | GF092 | - |
| GF165 | ~とき | when (tense in clause matters) | N | ~たら, ~と | V | N5/A1 | 20 | GF045 | - |
| GF166 | Vながら | while doing (same subject) | N | ~つつ, ~あいだ | V | N4/A2 | 26 | GF021 | - |
| GF167 | ~あいだ(に) | during / while (state continues) | N | ~うちに, ~ながら | V | N4/A2 | 32 | GF165, GF226 | - |
| GF168 | ~たばかり | just did | N | ~ところだ, ~ばかり (only) | V | N4/A2 | 36 | GF030, GF097 | GF097 |
| GF169 | ~ところだ (V-る/V-ている/V-た) | about to / in the middle of / just did | N | ~ばかり | V | N4/A2 | 38 | GF226, GF028, GF030 | - |
| GF170 | ~うちに | while it is still the case; before it changes | N | ~あいだに | V | N3/B1 | 48 | GF167 | - |
| GF171 | ~たびに | every time | N | ~ごとに, ~とき | V | N3/B1 | 50 | GF028, GF165 | - |
| GF172 | ~たとたん(に) | the moment that (unexpected) | N | ~と, ~てすぐ | V | N3/B1 | 52 | GF030 | - |
| GF173 | ~ついでに | while at it | N | ~ながら | V | N3/B1 | 53 | GF165, GF028 | - |
| GF174 | ~てはじめて | only after doing | N | ~てから | V | N3/B1 | 56 | GF162 | - |

### C14 Occasion, trigger, purpose and stage

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF175 | ~たことがある | have done (experience) | N | ~ている (experience, B1 spiral) | A | N5/A1 | 20 | GF030, GF044 | - |
| GF176 | ~ために (purpose) | in order to (same subject, volitional) | N | ~ように, ~に行く | A | N4/A2 | 34 | GF028, GF044 | - |
| GF177 | ~ように (aim, non-volitional or potential) | so that | N | ~ために | A | N4/A2 | 38 | GF176, GF234 | GF176 |
| GF178 | ~ように言う/頼む/注意する | tell/ask someone to | N | ~てください | V | N4/A2 | 40 | GF177, GF207 | GF177 |
| GF179 | ~ようとする | try to / be about to | N | ~てみる | V | N3/B1 | 48 | GF221, GF207 | - |
| GF180 | ~場合(は) | in case; when | N | ~とき, ~たら | V | N3/B1 | 50 | GF084, GF085, GF088 | - |
| GF181 | ~中 (ちゅう/じゅう) | during / all through (読み分け) | N | ~の間 | V | N3/B1 | 50 | GF056 | - |
| GF182 | ~た結果 / ~の結果 | as a result of | W | ~たら | V | N3/B1 | 52 | GF030 | - |
| GF183 | ~たところ | upon doing, it turned out | W | ~たら, ~ところだ | V | N3/B1 | 54 | GF169 | GF169 |
| GF184 | ~につれて / ~にしたがって | as ... progresses | N | ~ば~ほど | V | N3/B1 | 54 | GF152 | - |
| GF185 | ~とともに | together with; as | W | ~につれて | V | N3/B1 | 56 | GF009 | - |

### C15 Topic, relation and viewpoint

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF186 | Nは (contrastive) | X, (but not Y) | N | は (topic) | A | N4/A2 | 28 | GF002 | GF002 |
| GF187 | ~について | about | N | ~に関して, ~に対して | A | N4/A2 | 40 | GF186, GF207 | - |
| GF188 | ~というのは | what is called; definition or explanation | N | ~とは | V | N4/A2 | 42 | GF211 | - |
| GF189 | ~にとって | for (from the viewpoint of) | N | ~に対して | A | N3/B1 | 50 | GF005 | - |
| GF190 | ~として | as (a role) | N | ~にとって | V | N3/B1 | 50 | GF009 | - |
| GF191 | ~に関して / ~に関する | regarding (formal) | F | ~について | V | N3/B1 | 52 | GF187 | GF187 |
| GF192 | ~に対して / ~に対する | toward, against; in contrast to | N | ~について, ~にとって | A | N3/B1 | 52 | GF187 | GF187 |

### C16 Basis, means and correspondence

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF193 | Nで/から作る | made of / made from | N | で (material/means) | V | N4/A2 | 30 | GF018, GF006 | - |
| GF194 | ~とおり(に) / Nどおり | as, in the way that | N | ~ように | V | N4/A2 | 40 | GF045 | - |
| GF195 | ~によって / ~による | by (agent/means), depending on, due to | N | ~で, ~に | A | N3/B1 | 54 | GF006, GF238 | - |
| GF196 | ~によっては | in some cases | N | ~によって | V | N3/B1 | 56 | GF195 | GF195 |
| GF197 | ~をもとに | based on | N | ~によって | V | N3/B1 | 58 | GF004, GF195 | - |

### C17 Comparison, contrast and proportion

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF198 | 一番 / ~の中で~がいちばん | superlative | N | もっと | V | N5/A1 | 15 | GF002, GF008 | - |
| GF199 | NよりA / AよりBのほうが | comparison | N | ほど (negative) | V | N5/A1 | 16 | GF002, GF001 | - |
| GF200 | NとおなじN / ~と違う | same as; different from | N | ~ように | V | N5/A1 | 16 | GF009 | - |
| GF201 | ~のほうが~より | comparison with explicit subject | N | より | V | N5/A1 | 17 | GF199 | - |
| GF202 | ~ほど~ない | not as ... as | N | ~より | V | N4/A2 | 32 | GF199, GF029 | - |
| GF203 | ~に比べて / ~と比べると | compared to | N | ~より | V | N3/B1 | 52 | GF199 | - |
| GF204 | ~のに対して | whereas (contrast) | W | ~のに | V | N3/B1 | 54 | GF192, GF074 | GF192 |
| GF205 | ~というより | rather than saying | N | ~より | V | N3/B1 | 55 | GF199, GF207 | - |

### C18 Listing, quotation, naming and analogy

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF206 | N1やN2(など)/ N1とか N2とか | non-exhaustive listing | N | と | V | N5/A1 | 12 | GF009 | - |
| GF207 | ~と思う / ~と言う (plain + と) | quotation of thought or speech | N | Chinese 觉得 / 说 patterns | A | N5/A1 | 22 | GF028, GF029, GF030 | - |
| GF208 | 「~」と言う vs plain + と言う | direct vs indirect quotation | N | ~って言う (spoken) | V | N5/A1 | 22 | GF207 | - |
| GF209 | ~たり~たりする | listing actions as examples | N | ~て (sequence) | V | N4/A2 | 28 | GF030, GF033 | - |
| GF210 | ~と呼ぶ / ~という名前 | naming | N | ~という | V | N4/A2 | 30 | GF207 | - |
| GF211 | ~という+N | a N called; the N that | N | ~の | V | N4/A2 | 34 | GF207, GF045 | - |
| GF212 | ~かどうか / ~か (embedded question) | whether | N | ~かな | V | N4/A2 | 38 | GF011, GF207, GF045 | - |
| GF213 | ~ということ | the fact that | N | ~こと | V | N3/B1 | 50 | GF211, GF044 | - |
| GF214 | ~ということだ | it is said (hearsay), it means | N | ~そうだ, ~らしい | V | N3/B1 | 52 | GF139, GF213 | - |

### C19 Written and formal style (foundation level)

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF215 | ~である / ~ではない (written plain) | essay/report style | W | だ / です | V | N3/B1 | 50 | GF001, GF031 | - |
| GF216 | ~ており / ~ておりました | written/formal te-iru | F | ~ている | V | N3/B1 | 56 | GF226, GF215 | - |
| GF217 | ~と考えられる / ~と思われる | it is thought (passive of thinking) | W | ~と思う | V | N3/B1 | 58 | GF238, GF207 | - |

### C20 Nominal and modality sentence endings

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF218 | ~ね / ~よ / ~よね | agreement-seeking, informing | N | tone variants | V | N5/A1 | 10 | GF001 | - |
| GF219 | ~ましょう / ~ませんか / ~ましょうか | invitation and offer | N | ~ない? | V | N5/A1 | 10 | GF021 | - |
| GF220 | ~かな / ~かしら / ~だろうか | wondering | S | ~でしょう | V | N4/A2 | 30 | GF134, GF011 | - |
| GF221 | Vよう / Vましょう (plain) / ~(よ)うと思う | let's; intend | N | ~つもり | V | N4/A2 | 30 | GF219, GF028 | - |
| GF222 | ~んです / ~のだ / ~の? | explaining, asking for explanation | N | ~から | A | N4/A2 | 32 | GF028, GF023 | - |
| GF223 | ~ない? / ~ないか | casual invitation | S | ~ませんか | V | N4/A2 | 32 | GF029, GF011, GF031 | - |
| GF224 | ~ことだ | advice: you should | N | ~べき, ~ほうがいい | V | N3/B1 | 50 | GF044, GF117 | - |
| GF225 | ~ものだ | general truth; nostalgia; 'should' | N | ~ことだ | V | N3/B1 | 56 | GF224 | - |

### C21 Voice, giving/receiving, aspect and spontaneity

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF226 | Vている (progressive) | ongoing action | N | Vる (habit, future) | A | N5/A1 | 13 | GF033, GF021 | - |
| GF227 | お/ご+N (お金, ご飯, お名前) | polite prefix on nouns | N | bikago in W9 K-A | V | N5/A1 | 14 | GF001 | - |
| GF228 | あげる/くれる/もらう | giving and receiving objects (perspective) | N | 差し上げる (humble) | A | N5/A1 | 20 | GF004, GF005, GF021 | - |
| GF229 | ~ことができる / Nができる | can; ability | N | potential verbs | V | N5/A1 | 20 | GF044 | - |
| GF230 | 開く/開ける, つく/つける pairs | intransitive vs transitive verb pairs | N | Chinese labels no distinction | A | N4/A2 | 26 | GF004, GF003, GF021 | - |
| GF231 | Vている (resultant state) | state after a change: 結婚している, 開いている | N | ~てある | A | N4/A2 | 28 | GF226, GF230 | GF226 |
| GF232 | ~てみる | try doing | N | ~ようとする | V | N4/A2 | 28 | GF033 | - |
| GF233 | ~てしまう | finish completely; regret | N | ~ちゃう (spoken) | V | N4/A2 | 30 | GF033 | - |
| GF234 | V可能形 (食べられる, 読める) | can; be able | N | ~ことができる; passive | A | N4/A2 | 30 | GF021, GF003 | - |
| GF235 | ~てあげる/くれる/もらう | giving/receiving of actions | N | ~てあげる (patronising) | A | N4/A2 | 30 | GF228, GF033 | GF228 |
| GF236 | ~ておく | do in advance; leave as is | N | ~てある | V | N4/A2 | 34 | GF033 | - |
| GF237 | ~てある | state resulting from deliberate action | N | ~ている | V | N4/A2 | 36 | GF231, GF230 | GF231 |
| GF238 | V受身形 (Aは Bに Vられる) | passive: direct, with agent に | N | potential; 被 passive in Chinese | A | N4/A2 | 40 | GF234, GF003, GF005 | - |
| GF239 | ~ていく / ~てくる | change away from/toward now; direction | N | 行って / 来て (te + verb) | V | N4/A2 | 40 | GF033, GF232 | - |
| GF240 | Vている (habit, repeated, experiential) | repeated or lasting action: 毎朝走っている, 三回行っている | N | Vる | A | N3/B1 | 46 | GF231 | GF231 |
| GF241 | V使役形 | make/let someone do | N | passive; 让 in Chinese | A | N4/A2 | 42 | GF234 | - |
| GF242 | ~(さ)せてください / ~(さ)せてもらう | let me do | N | ~てください | A | N4/A2 | 44 | GF241, GF034 | - |
| GF243 | ~ていただく / ~てくださる / ~てさしあげる | polite giving/receiving of actions | F | ~てもらう/くれる (plain) | A | N4/A2 | 44 | GF235 | GF235 |
| GF244 | お/ご~になる / お/ご~する | regular honorific and humble formation | F | ~(ら)れる honorific | A | N3/B1 | 46 | GF021, GF243 | - |
| GF245 | Vられる (honorific use) | light honorific, same form as passive | F | passive; お~になる | V | N3/B1 | 48 | GF238, GF243 | - |
| GF246 | 迷惑の受身 (雨に降られた) | passive of affected person; adversity | N | ~てしまった | A | N3/B1 | 50 | GF238 | GF238 |
| GF247 | ~させられる | be made to do | N | passive; potential | A | N3/B1 | 52 | GF241, GF238 | - |

### C22 Spoken and colloquial

| id | pattern | meaning | reg | confused with | pri | lv/stage | diff | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| GF248 | ~てる / ~てた | contracted ている | S | ~てる (te+いる) | V | N5/A1 | 24 | GF226, GF031 | GF226 |
| GF249 | ~って (quote, topic) / ~っていう | casual と思う/と言う, は | S | ~と | V | N4/A2 | 36 | GF207, GF186 | GF207 |
| GF250 | ~ちゃう / ~じゃう | contracted てしまう; regret or completion | S | ~てしまう | V | N4/A2 | 38 | GF233, GF031 | GF233 |
| GF251 | ~とく | contracted ておく | S | ~ちゃう | V | N4/A2 | 38 | GF236, GF250 | GF236 |
| GF252 | ~なきゃ / ~なくちゃ | contracted なければ/なくては | S | ~なくて | V | N4/A2 | 40 | GF120, GF250 | GF120 |
| GF253 | ~じゃん / ~じゃない? | assertive/confirming (casual) | S | ~でしょう | V | N4/A2 | 40 | GF031, GF218 | - |
| GF254 | ~わ / ~ぞ / ~ぜ / ~さ / ~の | gendered/casual sentence-final particles | S | ~よ | V | N4/A2 | 42 | GF218, GF031 | - |
| GF255 | ~っけ | recalling forgotten information | S | ~かな | V | N4/A2 | 44 | GF031, GF220 | - |
| GF256 | ら抜き言葉 (見れる, 食べれる) | colloquial potential of ichidan verbs | S | passive/honorific られる | V | N3/B1 | 46 | GF234 | - |

### 4.3 Spiral chains (all `spiralOf` links inside W15; diff in brackets)

Pass 1 -> pass 2 -> pass 3+. Each later pass has the earlier pass in its prereqs list as well. Colloquial contractions (GF248-GF256) are deliberately allowed to arrive earlier than their d suggests when the learner needs listening practice; the frontier only needs the `spiralOf` node mastered.

| chain | pass 1 | pass 2 | pass 3+ | link to W9 |
|---|---|---|---|---|
| ~ために (purpose) | GF176 ~ために (purpose) [34] | GF068 ~ため(に) (reason) [45] ; GF177 ~ように (aim, non-volitional or potential) [38] | GF178 ~ように言う/頼む/注意する [40] | C01 W9 (ために family) [not itemised in W9; add] |
| Nにする | GF069 Nにする [9] | GF072 Vることにする [36] | GF073 Vることになる [38] | - |
| N/A-に・く+なる / する | GF146 N/A-に・く+なる / する [20] | GF152 ~ようになる / ~ようにする [40] | - | W9 C12 (つつある G171) |
| ~ほど (extent) | GF151 ~ほど (extent) [38] | GF155 ~ば~ほど [52] | - | G066, G218, G223 |
| ~ばかり | GF097 ~ばかり [34] | GF168 ~たばかり [36] | - | G001, G068, G069 |
| ~ところだ (V-る/V-ている/V-た) | GF169 ~ところだ (V-る/V-ている/V-た) [38] | GF183 ~たところ [54] | - | G031 (たところで) |
| Nは | GF002 Nは [4] | GF186 Nは (contrastive) [28] | - | G193 (ときたら), G194 topic family |
| ~について | GF187 ~について [40] | GF191 ~に関して / ~に関する [52] ; GF192 ~に対して / ~に対する [52] | GF204 ~のに対して [54] | G187 family |
| ~によって / ~による | GF195 ~によって / ~による [54] | GF196 ~によっては [56] | - | G049 |
| Vている (progressive) | GF226 Vている (progressive) [13] | GF231 Vている (resultant state) [28] ; GF248 ~てる / ~てた [24] | GF237 ~てある [36] ; GF240 Vている (habit, repeated, experiential) [46] | G171 (つつある); C22 G272-G285 (contractions) |
| あげる/くれる/もらう | GF228 あげる/くれる/もらう [20] | GF235 ~てあげる/くれる/もらう [30] | GF243 ~ていただく / ~てくださる / ~てさしあげる [44] | G265-G271 (giving/receiving, see W9 C21) |
| V受身形 (Aは Bに Vられる) | GF238 V受身形 (Aは Bに Vられる) [40] | GF246 迷惑の受身 (雨に降られた) [50] | - | G262-G264 |
| ~と思う / ~と言う (plain + と) | GF207 ~と思う / ~と言う (plain + と) [22] | GF249 ~って (quote, topic) / ~っていう [36] | - | G229, G231, G139 |
| ~てしまう | GF233 ~てしまう [30] | GF250 ~ちゃう / ~じゃう [38] | - | W9 C22 contractions |
| ~ておく | GF236 ~ておく [34] | GF251 ~とく [38] | - | W9 C22 |
| ~なければならない / ~なくてはいけない / ~ないといけない | GF120 ~なければならない / ~なくてはいけない / ~ないといけない [40] | GF252 ~なきゃ / ~なくちゃ [40] | - | G109 (ねばならない), G100-G103 |

### 4.4 Back-links from W9 rows (proposal for W9's `spiralOf` and `prereqs` columns)

Ids and patterns in the left half were read from W9's tables (ids verified by search); the mapping is my proposal. W9 should add `difficulty` (rule in 1.1), `prereqs` (at least the listed GF id plus the W9 prerequisites inside its own cluster) and `spiralOf` (the GF id below). Where W9 has several rows of one family, all point to the same GF root.

| W9 id | W9 pattern (from W9 table) | proposed spiralOf (W15) | W15 pattern |
|---|---|---|---|
| G001 | ばかりに | GF097 | ~ばかり |
| G004 | だけに | GF093 | ~だけ |
| G007 | ものだから/もので | GF065 | ~ので / ~なので |
| G025 | ながら(も) | GF166 | Vながら |
| G026 | つつ(も) | GF166 | Vながら |
| G030 | ものを | GF077 | ~のに |
| G031 | たところで~ない | GF183 | ~たところ |
| G033 | にせよ/にしろ/にしても | GF091 | ~としても |
| G036 | ながらも/ところを | GF166 | Vながら |
| G038 | ものなら | GF085 | ~たら |
| G039 | としたら/とすれば | GF085 | ~たら |
| G040 | Vたら最後 | GF085 | ~たら |
| G043 | ともなると | GF084 | ~と (natural consequence) |
| G045 | さえ~ば | GF107 | ~さえ |
| G049 | 次第で(は) | GF196 | ~によっては |
| G050 | てからでないと | GF162 | Vてから |
| G060 | に至るまで | GF092 | Nから~まで |
| G064 | だけは | GF093 | ~だけ |
| G066 | ほどの/ほどでもない | GF151 | ~ほど (extent) |
| G067 | のみならず | GF104 | ~だけでなく~も / ~ばかりでなく |
| G068 | ばかりか | GF104 | ~だけでなく~も / ~ばかりでなく |
| G069 | ばかりでなく | GF104 | ~だけでなく~も / ~ばかりでなく |
| G071 | もさることながら | GF104 | ~だけでなく~も / ~ばかりでなく |
| G076 | さえ | GF107 | ~さえ |
| G089 | まで(が/も) | GF109 | ~まで (even) |
| G091 | てならない | GF116 | ~てたまらない |
| G093 | てしかたがない | GF116 | ~てたまらない |
| G094 | ずにはいられない | GF129 | ~ずに |
| G100 | ざるを得ない | GF129 | ~ずに |
| G101 | ないわけにはいかない | GF131 | ~わけにはいかない |
| G102 | わけにはいかない | GF131 | ~わけにはいかない |
| G106 | べきだ/べきではない | GF121 | ~べきだ / ~べきではない |
| G109 | ねばならない | GF120 | ~なければならない / ~なくてはいけない / ~ないといけない |
| G110 | までもない | GF123 | ~ことはない |
| G111 | ことはない | GF123 | ~ことはない |
| G114 | わけがない/はずがない | GF128 | ~わけがない / ~はずがない |
| G115 | わけではない | GF127 | ~わけではない |
| G125 | ないことはない | GF029 | Vない / Vなかった |
| G126 | ようにも~ない | GF132 | ~ようがない |
| G133 | に決まっている | GF143 | ~にちがいない |
| G134 | らしい | GF142 | ~らしい |
| G135 | かのようだ | GF138 | ~ようだ / ~ような / ~ように |
| G136 | というものだ | GF225 | ~ものだ |
| G139 | と考えられる/とみられる | GF217 | ~と考えられる / ~と思われる |
| G141 | はずだ | GF141 | ~はずだ |
| G142 | わけだ | GF144 | ~わけだ |
| G143 | といっていい | GF213 | ~ということ |
| G155 | がたい | GF149 | ~やすい / ~にくい |
| G156 | づらい/にくい | GF149 | ~やすい / ~にくい |
| G163 | てからというもの | GF162 | Vてから |
| G165 | (か)と思うと | GF172 | ~たとたん(に) |
| G166 | か~ないかのうちに | GF172 | ~たとたん(に) |
| G169 | うちに | GF170 | ~うちに |
| G171 | つつある | GF159 | ~一方だ |
| G187 | に対して | GF192 | ~に対して / ~に対する |
| G191 | からすると/からして | GF189 | ~にとって |
| G192 | にしてみれば | GF189 | ~にとって |
| G194 | というと/といえば | GF188 | ~というのは |
| G218 | ほど~はない | GF202 | ~ほど~ない |
| G219 | に越したことはない | GF117 | ~たほうがいい / ~ないほうがいい |
| G222 | くらいなら | GF094 | ~ぐらい/くらい |
| G223 | ば~ほど | GF155 | ~ば~ほど |
| G229 | と称する/と呼ばれる | GF210 | ~と呼ぶ / ~という名前 |
| G231 | と言われている | GF238 | V受身形 (Aは Bに Vられる) |
| G262-G264 | passive, causative, causative-passive (per W9 2.1) | GF238, GF241, GF247 | passive, causative, causative-passive |
| G272-G285 | C22 spoken/colloquial block | GF248-GF256 | C22 foundation block |

---

## 5. Vocabulary bands B1-B5, counters and the inflection engine

### 5.1 Bands (continuing W9's B6-B10; frequency ranks come from the app's own corpus at build time, W3)

W9 numbers its bands from B6 = rank 5,000-6,000 ("N2 leftover"). To keep one ladder, W15 defines B1-B5 = ranks 1-5,000 and W9's B6 completes the 6,000 words usually attributed to N2. (The brief mentioned "about 0-6k" for W15; with W9's B6 starting at 5,000 the foundation file stops at 5,000 and B6 is the first N2 band. Flag for the coordinator.)

| Band | Rank range | d window | JLPT-approx. coverage | What it holds | 90 %-known means |
|---|---|---|---|---|---|
| B1 | 1-1,000 | 0-24 | N5 (about 800 words) plus first N4 | Survival nouns, verbs, adjectives, particles; family, numbers, time, food, shopping, transport, school, greetings | Can use most A1 can-dos |
| B2 | 1,001-2,000 | 20-38 | N4 (about 1,500 cumulative) | Daily life: body and health, weather, hobbies, travel, home, work basics, feelings; transitive/intransitive pairs; first katakana everyday words | A2 reading with light dictionary use |
| B3 | 2,001-3,000 | 36-52 | first half of N3 | Services (bank, post, hospital), school and work, relations between people, common kango and abstract nouns | B1 conversational range |
| B4 | 3,001-4,000 | 48-62 | second half of N3 (about 3,750 cumulative) | Media, environment, technology light, customs, opinion words, connectives, katakana everyday and tech words | N3 reading with few lookups |
| B5 | 4,001-5,000 | 58-72 | N3 leftover and early N2 | Formal nouns, economy and society light, written-register words, common compound verbs | B1+/B2 entry, feeds W9 B6 |

Kango effect (W6 A1): for this learner B3-B5 kango are mostly known; the cost is Yamato verbs, katakana words and counters. Therefore the placement estimate (section 8) is made per band and per origin type (Yamato / kango / loan).

### 5.2 Core domains per level

| Level window | Domains (each pack mixes the bands in its d window; narrow input, W9 3.2) |
|---|---|
| A1 (B1) | self and family; numbers, prices, dates; time and daily schedule; food and drink; shopping; places and directions; transport; school; weather; likes and hobbies; greetings and set phrases (W9 3.8 style) |
| A2 (B1-B2) | health and body; home and housing; clothes; travel and booking; hobbies and sports; invitations; work and part-time jobs; city services; phone and messaging; past experiences |
| B1 (B3-B4) | customs and festivals; media and entertainment; relationships; problems and complaints; plans and goals; environment and society (light); study and careers; narratives; basic workplace talk (feeds W9 K-D/K-E) |
Mimetics (W9 3.4): introduce the 30 most frequent (ふわふわ, どきどき, ぺらぺら, ぴったり ...) from d 30 as listening and reading items; the full 150-item plan stays in W9.

### 5.3 Inflection engine specification (rule table for a programmer)

Goal: generate and recognise every inflected form from (lemma, class), with an override table for irregulars, so grammar rows reference forms instead of storing them. Deterministic; no ML.

#### 5.3.1 Data model
- Lemma: { id, surface, reading (hiragana), pos, cls, exceptions? }. `cls` uses JMdict part-of-speech tags (taken from the data, never inferred from the ending, because many verbs ending in -iru/-eru are godan): v1 (ichidan), v1-s (くれる: imperative くれ), v5u, v5u-s (問う, 乞う: te-form irregular), v5k, v5k-s (行く: te/ta irregular), v5g, v5s, v5t, v5n, v5b, v5m, v5r, v5r-i (ある: negative irregular), v5aru (いらっしゃる, おっしゃる, くださる, なさる, ござる), vk (来る), vs-i (する), vs-s (愛する-type suru verbs), vz (-ずる verbs), adj-i, adj-ix (いい, かっこいい), adj-na, adj-no, n (noun with copula).
- Forms are produced from a stem set: for verbs {a, i, e, o, te, ta} stems; for adjectives {stem}.
- Precedence: (1) lemma-level override table; (2) class rule; (3) contraction pass for the spoken register (optional flag).

#### 5.3.2 Godan (v5*) stem table (final kana of the dictionary form)
| final | a-stem (neg, passive, causative) | i-stem (ます, stem noun) | e-stem (potential, ば, imperative) | o-stem (volitional) | te | ta | example |
|---|---|---|---|---|---|---|---|
| う | わ (not あ) | い | え | お | って | った | 買う: 買わない, 買います, 買える, 買おう, 買って |
| く | か | き | け | こ | いて | いた | 書く: 書いて; exception 行く: 行って, 行った (v5k-s) |
| ぐ | が | ぎ | げ | ご | いで | いだ | 泳ぐ: 泳いで |
| す | さ | し | せ | そ | して | した | 話す: 話して |
| つ | た | ち | て | と | って | った | 待つ: 待って |
| ぬ | な | に | ね | の | んで | んだ | 死ぬ: 死んで |
| ぶ | ば | び | べ | ぼ | んで | んだ | 遊ぶ: 遊んで |
| む | ま | み | め | も | んで | んだ | 飲む: 飲んで |
| る | ら | り | れ | ろ | って | った | 帰る: 帰って |
Overrides: v5k-s 行く te/ta = って/った; v5u-s 問う/乞う te = うて, ta = うた; v5r-i ある: negative ない, past なかった (a-stem not used); v5aru verbs: i-stem is い (いらっしゃいます, くださいます, なさいます, おっしゃいます, ございます), imperative ends in い (ください, なさい), te = って.
Godan formation of other forms from these stems:
| form | rule |
|---|---|
| polite non-past / negative / past / past negative | i + ます / ません / ました / ませんでした |
| polite volitional, invitation | i + ましょう |
| plain negative / past negative | a + ない / a + なかった (ある: ない / なかった) |
| negative te | a + なくて; a + ないで |
| passive (direct, indirect) | a + れる (conjugates as v1) |
| causative | a + せる (short: a + す, colloquial) (conjugates as v1) |
| causative-passive | a + せられる; short form a + される for verbs not ending in す |
| potential | e + る (conjugates as v1); noun + ができる for する verbs |
| ば conditional | e + ば |
| imperative | e; negative imperative: dictionary form + な |
| plain volitional | o + う |
| たら / たり | ta-form + ら / り |
| ず (written negative) | a + ず (する -> せず; 来る -> 来ず / こず) |
| te-form + ている | te + いる (contraction てる) |
| stem noun / compound (ます-stem) | i-stem alone (休み, 話し合う) |

#### 5.3.3 Ichidan (v1)
Stem = dictionary form minus る. Neg: stem + ない. Polite: stem + ます. Te/ta: stem + て / た. Potential: stem + られる (colloquial ら抜き: stem + れる, flagged "casual"). Passive: stem + られる. Causative: stem + させる (short さす). Causative-passive: stem + させられる. ば: stem + れば. Imperative: stem + ろ (written よ). Volitional: stem + よう. v1-s くれる imperative = くれ. 

#### 5.3.4 Irregular
| form | する (vs-i) | 来る (vk) |
|---|---|---|
| polite | します | 来ます (きます) |
| neg | しない | 来ない (こない) |
| te / ta | して / した | 来て / 来た (きて / きた) |
| potential | できる (suppletive) | 来られる (こられる) |
| passive | される | 来られる (こられる) |
| causative | させる | 来させる (こさせる) |
| causative-passive | させられる | 来させられる (こさせられる) |
| ば | すれば | 来れば (くれば) |
| imperative | しろ / せよ (written) | 来い (こい) |
| volitional | しよう | 来よう (こよう) |
Notes: noun + する verbs inflect like する (勉強する -> 勉強できる for potential; 勉強される for passive). vs-s verbs (愛する): negative 愛さない / 愛しない, passive 愛される, causative 愛させる; mark in data. vz (-ずる): informal -じる behaviour, 信ずる / 信じる variants.

#### 5.3.5 Adjectives and copula
| form | い-adjective (adj-i) | adj-ix (いい) | な-adjective | noun + だ |
|---|---|---|---|---|
| plain non-past | 高い | いい | 静かだ | 先生だ |
| polite | 高いです | いいです | 静かです | 先生です |
| negative | 高くない | よくない | 静かではない / じゃない | 先生ではない / じゃない |
| past | 高かった | よかった | 静かだった | 先生だった |
| negative past | 高くなかった | よくなかった | 静かではなかった | 先生ではなかった |
| te | 高くて | よくて | 静かで | 先生で |
| adverbial | 高く | よく | 静かに | - |
| ば | 高ければ | よければ | 静かなら(ば) | 先生なら(ば) |
| たら | 高かったら | よかったら | 静かだったら | 先生だったら |
| prenominal | 高い + N | いい + N | 静かな + N | 先生の + N |
| noun of degree | 高さ | よさ | 静かさ | - |
| ~そう (appearance) | 高そう | よさそう | 静かそう | - |
| ~すぎる | 高すぎる | よすぎる | 静かすぎる | - |
Special: ない (adj-i, from ある): なくて, なさそう, なさすぎる; 同じ (adj-na, no な before nouns: 同じ本); 大きな / 小さな (attributive only); the i-adjective endings of ~くない are themselves adjectives (高くなかった).

#### 5.3.6 Compounds with auxiliaries (generated, not stored)
ている (progressive, resultant state, habit, spirals GF226/GF231/GF240); てある; ておく; てしまう; てみる; ていく/てくる; てあげる/くれる/もらう; てください; てもいい; てはいけない; たい (conjugates as adj-i; たがる as v5); そう, すぎる, やすい, にくい, はじめる (i-stem + v1/v5 auxiliary); ない + で/なくて; ません + でした. Colloquial contraction pass (flag S): ている -> てる, ておく -> とく, てしまう -> ちゃう / てしまった -> ちゃった (nasal/voiced stems: じゃう), ては -> ちゃ, なければ -> なきゃ, なくては -> なくちゃ, ら抜き (potential of v1 -> れる).

#### 5.3.7 Keigo preview (forms only; W9 2.2 holds the social logic and the 40-verb table)
| function | formation | note |
|---|---|---|
| honorific, regular (sonkeigo) | お/ご + V i-stem + になる; お/ご + V i-stem + ください (request) | ご + kango (ご利用になる) |
| humble, regular (kenjōgo) | お/ご + V i-stem + する / いたす | |
| light honorific | V passive form (a + れる / stem + られる) | ambiguous with passive and potential |
| humble with permission | V causative te-form + いただく (~(さ)せていただく) | overused; W9 error tag RG-keigo-wrong |
| special pairs for B1 (recognition then production) | いる: いらっしゃる / おる; 行く・来る: いらっしゃる / 参る・伺う; する: なさる / いたす; 言う: おっしゃる / 申す; 見る: ご覧になる / 拝見する; 食べる・飲む: 召し上がる / いただく; くれる: くださる; もらう: - / いただく; 知っている: ご存じ / 存じている; 会う: - / お目にかかる | list is a subset of W9 K-B |
| polite upgrades | です -> でございます; ありません -> ございません; ~ています -> ~ております | W9 K-C |
Engine rules for special pairs: lookup table first, regular pattern second; flag double honorifics (お召し上がりになられる) as "avoid".

#### 5.3.8 Test vectors (unit tests the engine must pass)
| lemma (cls) | neg | polite | te | ta | potential | passive | causative | caus-pass | ば | imperative | volitional |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 書く (v5k) | 書かない | 書きます | 書いて | 書いた | 書ける | 書かれる | 書かせる | 書かせられる / 書かされる | 書けば | 書け | 書こう |
| 行く (v5k-s) | 行かない | 行きます | 行って | 行った | 行ける | 行かれる | 行かせる | 行かせられる | 行けば | 行け | 行こう |
| 泳ぐ (v5g) | 泳がない | 泳ぎます | 泳いで | 泳いだ | 泳げる | 泳がれる | 泳がせる | 泳がせられる | 泳げば | 泳げ | 泳ごう |
| 話す (v5s) | 話さない | 話します | 話して | 話した | 話せる | 話される | 話させる | 話させられる | 話せば | 話せ | 話そう |
| 待つ (v5t) | 待たない | 待ちます | 待って | 待った | 待てる | 待たれる | 待たせる | 待たせられる / 待たされる | 待てば | 待て | 待とう |
| 死ぬ (v5n) | 死なない | 死にます | 死んで | 死んだ | 死ねる | 死なれる | 死なせる | 死なせられる | 死ねば | 死ね | 死のう |
| 遊ぶ (v5b) | 遊ばない | 遊びます | 遊んで | 遊んだ | 遊べる | 遊ばれる | 遊ばせる | 遊ばせられる | 遊べば | 遊べ | 遊ぼう |
| 飲む (v5m) | 飲まない | 飲みます | 飲んで | 飲んだ | 飲める | 飲まれる | 飲ませる | 飲ませられる / 飲まされる | 飲めば | 飲め | 飲もう |
| 帰る (v5r) | 帰らない | 帰ります | 帰って | 帰った | 帰れる | 帰られる | 帰らせる | 帰らせられる | 帰れば | 帰れ | 帰ろう |
| 買う (v5u) | 買わない | 買います | 買って | 買った | 買える | 買われる | 買わせる | 買わせられる | 買えば | 買え | 買おう |
| ある (v5r-i) | ない | あります | あって | あった | (ありえる, rare) | - | - | - | あれば | - | - |
| 食べる (v1) | 食べない | 食べます | 食べて | 食べた | 食べられる | 食べられる | 食べさせる | 食べさせられる | 食べれば | 食べろ | 食べよう |
| する (vs-i) | しない | します | して | した | できる | される | させる | させられる | すれば | しろ | しよう |
| 来る (vk) | こない | きます | きて | きた | こられる | こられる | こさせる | こさせられる | くれば | こい | こよう |
| くださる (v5aru) | くださらない | くださいます | くださって | くださった | - | - | - | - | くだされば | ください | - |
Adjective vectors: 高い -> 高くない / 高かった / 高くて / 高ければ; いい -> よくない / よかった / よくて / よければ; 静か -> 静かではない / 静かだった / 静かで / 静かなら; 大きい + N; 同じ + N. Passive and causative-passive of 来る / する must be checked by the "ichidan-like conjugation after the new stem" step.
Engine data hazards: verbs that look ichidan but are godan (帰る, 入る, 切る, 知る, 走る, 要る, 減る, 参る, 限る, 蹴る, 散る, しゃべる, 握る, 照る, 滑る) must come from JMdict tags; homographs with different readings and classes (行う vs 行く) carry reading-specific lemmas; accent of inflected forms comes from data (W9 P4).

### 5.4 Numbers, dates and the counter system

Number reading rules: 1-10 いち に さん し/よん ご ろく しち/なな はち きゅう/く じゅう; hundreds (ひゃく, さんびゃく, ろっぴゃく, はっぴゃく), thousands (せん, さんぜん, はっせん), ten-thousands (一万 is いちまん; the いち is required before 万), 何 = なん/なに. Dates: ついたち, ふつか, みっか, よっか, いつか, むいか, なのか, ようか, ここのか, とおか, じゅうよっか, はつか, にじゅうよっか; other days = number + にち. Months 一月 いちがつ ... 四月 しがつ, 七月 しちがつ, 九月 くがつ. Clock: 四時 よじ, 七時 しちじ, 九時 くじ; minutes: いっぷん, にふん, さんぷん, よんぷん, ごふん, ろっぷん, ななふん, はっぷん, きゅうふん, じゅっぷん. Age: ~歳 with 一歳 いっさい, 八歳 はっさい, 十歳 じゅっさい, 二十歳 はたち (jukujikun).

### 5.5 Counters: rule table

Native number series (ひとつ ふたつ みっつ よっつ いつつ むっつ ななつ やっつ ここのつ とお; 11+ uses the number alone: じゅういち) for the generic counter つ; Sino-Japanese number + counter for the rest. Sound change is predictable from (numeral, counter initial class):

| counter initial class | counters (N5-N3) | numerals 1, 6, 8, 10 | numeral 3 and 何 | others |
|---|---|---|---|---|
| K-class (か, け, こ) | 回 (かい), 個 (こ), 軒 (けん), 階 (かい), 件 (けん), 缶 | いっ ろっ はっ じゅっ + counter (いっかい, ろっこ, はっこ, じゅっこ) | 階: さんがい, なんがい; 軒: さんげん; others unchanged (さんかい, さんこ) | normal reading |
| H-class (ほん, ひき, はい) | 本, 匹, 杯, 発 | いっ ろっ はっ じゅっ + p-sound (いっぽん, ろっぴき, はっぱい, じゅっぽん) | b-sound (さんぼん, さんびき, さんばい, なんぼん) | normal h (にほん, ごひき, ななはい) |
| fun class | 分 (ふん/ぷん) | 1 3 4 6 8 10 -> ぷん with いっ ろっ はっ じゅっ (いっぷん, さんぷん, よんぷん, ろっぷん, はっぷん, じゅっぷん) | さんぷん, なんぷん | 2 5 7 9 -> ふん |
| S-class (さつ, さい, そく) | 冊, 歳, 足 | いっ はっ じゅっ (いっさつ, はっさい, じゅっそく); 6 is ろく (ろくさつ) | さんさつ (unchanged) | normal |
| T-class (とう) | 頭 | いっ はっ じゅっ (いっとう) | unchanged | normal |
| wa/ba/pa (羽) | 羽 | いちわ (1 stays いち), ろっぱ, はっぱ, じゅっぱ [confirm with data] | b-sound: さんば | わ: にわ, よんわ, ごわ |
| Irregular | 人 (ひとり, ふたり, さんにん, よにん, ごにん ...), 日 (day names), 月 (一か月 いっかげつ, 六か月 ろっかげつ, 十か月 じゅっかげつ), 時 (よじ, しちじ, くじ), 歳 (はたち) | | | handled by the override table |
Implementation: rule = f(numeral class, counter class) with an override table keyed by (counter, numeral); 4 reads よん unless in an override (よじ, よにん, よっか, よえん, よねん); 7 reads なな except しち in 七時, 七月, 七人; 9 reads きゅう except く in 九時, 九月. The counter list per band: B1: つ, 個, 人, 枚, 本, 冊, 台, 回, 歳, 円, 時, 分, 日, 月, 年, 番; B2: 匹, 杯, 階, 足, 軒, 件, 号, 週間, か月; B3-B4: 羽, 頭, 通, 部, 点, 度, 倍, 割, ~目. Cards: T55 counter production (audio and typed). Pitch of counters from data (PA-F8).

### 5.6 Vocabulary card rules for the foundation

Inherit W9 3.3 and 3.9 (R and L for all, S for active words, W for keigo/typed errors) with these changes: (1) B1-B3 words get S state at 60 % (more output needed than at N1); (2) every verb card carries class and transitive/intransitive partner; (3) every noun carries a counter tag; (4) every card shows accent; (5) hanzi-native branch cards show a "same / shifted / unrelated" badge and Mandarin gloss on the back only; (6) daily budgets: Grow 12-15 new words, Maintain 3-5, as W9.

---

## 6. Listening, speaking and writing syllabi A1-B1 (brief) and new task types

### 6.1 Listening
| Stage | Material and speed | Features to train | Checkpoint (see 2) |
|---|---|---|---|
| A1 | Slow, clear single words and 2-4 line dialogues; numbers, time, prices; self-intro; announcements with kana support | Mora rhythm, long vowels, geminates, pitch of common nouns; particle sounds; yes/no and wh-question recognition | 10 dialogues, 7 correct |
| A2 | Natural-slow dialogues (shop, station, phone), voicemail, short announcements; contractions set 1 as recognition (てる, ちゃう) | Reductions, fillers, sentence-final particles, counters and times at speed | 8 dialogues at normal speed 70 % |
| B1 | Standard speed 1-2 minutes: conversations, weather, news-light, instructions; casual speech with contractions; dictation 15-30 s | Aizuchi function, hedging, pragmatic meaning of ~ちょっと…, plain/polite switching | 6 clips 65 % |
Task types: T06, T24, T26, T27, T29, T07, T08 (W9) plus T51, T53, T54 below. Principle: for the hanzi-native branch, never rely on kanji in listening items; show kana-only transcripts after the answer.

### 6.2 Speaking
| Stage | Functions | Resources (cluster ids) | Fluency indicators (estimate) |
|---|---|---|---|
| A1 | Greet, introduce, ask/answer wh-questions, order, count, ask price, request, refuse softly | C23, C24, C25, C30, C20 | 60 s, 6 sentences, few pauses over 3 s |
| A2 | Describe past events and plans, invite, accept/decline, give reasons, ask permission, give simple directions | C01, C03, C04, C13, C14, C21 | 90 s, connected with て/から/ので |
| B1 | Narrate, give opinion with reasons, compare, apologise, ask for clarification, simple phone call | C09, C11, C12, C15, C17, C18, C21 | 2 min, at most 8 long pauses; this is W9 S0 entry |
Pitch-accent: PA-F1..F8 (3.2). Drills: W9 6.2 (4/3/2 shortened to 2/1.5/1 minutes at A2). Self-test rubric: W9 6.4 with the A1-B1 descriptors from section 2.

### 6.3 Writing
| Stage | Register | Genres | Targets |
|---|---|---|---|
| A1 | です/ます | form, postcard, self-intro | 40-60 characters, kana correct, IME typing |
| A2 | です/ます with plain casual for friends | short email, diary, simple invitation | 150-200 characters, connectors (それから, でも, だから) |
| B1 | です/ます and である (recognition) | email, short opinion, event report | 300-400 characters, 4 or fewer errors per 200 characters; error tags from W9 7.7 (GR-particle, GR-trans, GR-voice, GR-aspect, OR-kana, LX-false-friend-zh, RG-mix) |
Connective bank (W9 7.5) starts with それから, そして, でも, だから, それに, しかし, また.

### 6.4 New foundation task types (continue W9's T01-T50 catalogue)

Legend as W9 section 8. Auto: yes / partial / no.

| Id | Task type | Skill | Modality | Session | Auto | Notes |
|---|---|---|---|---|---|---|
| T51 | Kana recognition (audio -> kana, kana -> audio choice) | L/R | screen, audio-only | micro | yes | SC-H/K nodes |
| T52 | Kana typing (IME, romaji or kana input) | W | screen | micro | yes | SC-IME |
| T53 | Special-mora dictation (long vowel, geminate, nasal) | L/W | screen | micro | yes | PA-F3; normalisation table |
| T54 | Pitch-by-particle card for beginner nouns | L/S | screen, audio-only | micro | yes | simplified T07 |
| T55 | Counter production (number + counter, audio and typed) | W/S | screen | micro | yes | rule table 5.5 |
| T56 | Conjugation drill (engine-driven, any form on demand) | W/R | screen | micro | yes | 5.3 test vectors |
| T57 | Particle cloze (は/が/を/に/で/へ/と/も) with trap options | R/W | screen | micro | yes | pri A rows |
| T58 | Sentence builder (word tiles, kana or kanji) | W/R | screen | micro | yes | |
| T59 | Transitive/intransitive pair choice | R | screen | micro | yes | GF230 |
| T60 | Dialogue completion (choose or type reply) | R/W | screen | micro | yes | |
| T61 | Self-introduction record (ASR + checklist) | S | audio-only | micro | partial | A1 checkpoint |
| T62 | Picture description (3-6 sentences) | S/W | screen | both | partial | uses spiral clusters |
| T63 | Simple notice/menu/timetable retrieval | R | screen | micro | yes | W9 T33 precursor |
| T64 | Reading-first kanji card for hanzi-native (word-level, kana typed) | R | screen | micro | yes | = KJ1 at B1-B3 |
| T65 | Kanji component builder (kanji-new branch) | R/W | screen | micro | yes | KF prereq graph |
| T66 | Frontier probe item (adaptive, from sentinel/graph) | R/L/W | screen | micro | yes | section 8 |
| T67 | Counter-sound minimal pairs (さんぼん vs さんほん, いっぷん vs いちふん) | L | audio-only, screen | micro | yes | |
| T68 | Spiral link-back card (compare pass 1 and pass 2 of a chain) | R | screen | micro | yes | section 1.3 |

---

## 7. Thematic unit sequence (soft; units never lock)

Units are paraphrased "everyday life" themes of the kind found in Genki- and Marugoto-style courses; wording, order and content are my own. Each unit lists the grammar clusters whose rows are on its frontier, the vocabulary band, and sample tasks. The app opens a unit when at least 60 % of its listed nodes are near the learner's frontier; a learner can start any unit whose prerequisites are met.

| unit | d window | theme | main clusters (GF ranges) | band | tasks |
|---|---|---|---|---|---|
| UN-A1-01 | 0-8 | Greetings, names, self-introduction | C23 (desu, wa, ga, wo, ni, de, ka), C24 (masu) | B1 | T51, T52, T61 |
| UN-A1-02 | 4-12 | Numbers, time, dates, prices | C30 (kosoado, interrog, numbers, counters-basic, time-expr), C23 | B1 | T55, T56 |
| UN-A1-03 | 6-14 | Family, friends, people and things I have | C23 (aru, no), C24, C17 | B1 | T57, T60 |
| UN-A1-04 | 8-16 | Food, ordering, shopping | C25 (te, te-kudasai, te-mo-ii), C30, C08 (tai, hoshii) | B1 | T26, T60 |
| UN-A1-05 | 10-18 | Daily routine, weekly schedule | C13 (mae, te-kara, toki), C21 (teiru-prog) | B1 | T56, T62 |
| UN-A1-06 | 10-20 | Places, directions, transport | C23 (ichi, ni, de), C25 (purpose-ni-iku), C13 (made) | B1-B2 | T63, T60 |
| UN-A1-07 | 12-22 | Likes, hobbies, weekend plans | C23 (ga-stative), C20 (mashou, ne-yo), C18 (ya-nado), C05 (dake) | B1-B2 | T38 (simple), T61 |
| UN-A1-08 | 14-24 | Weather, seasons, home | C24 (adj forms), C17 (yori, ichiban), C12 (ni-naru) | B2 | T62, T63 |
| UN-A2-01 | 20-32 | Past events and trips; experiences | C14 (koto-ga-aru), C24 (plain forms), C18 (tari, to-omou) | B2 | T62, T60 |
| UN-A2-02 | 24-36 | Invitations, plans, intentions | C02 (tsumori, yotei), C20 (volitional, ndesu), C04 (tara) | B2 | T39 (simple), T60 |
| UN-A2-03 | 26-38 | Health, body, advice | C09 (hou-ga-ii), C11 (deshou, kamoshirenai), C01 (node, kara) | B2 | T60, T57 |
| UN-A2-04 | 28-40 | Home, rules, giving and receiving favours | C21 (ageru, te-ageru, te-aru), C25 (te-mo-ii, te-wa-ikenai) | B2 | T56, T59 |
| UN-A2-05 | 30-42 | Clothes, shopping problems, comparisons | C17 (hodo-nai), C12 (sugiru, yasui), C03 (kedo, noni) | B2-B3 | T60, T62 |
| UN-A2-06 | 32-44 | Phone, messages, appointments | C22 (teru, chau), C20 (ka-na), C25 (te-kure-req) | B2-B3 | T40 (simple), T27 |
| UN-A2-07 | 34-44 | Work life and part-time jobs; rules and duties | C09 (nakereba), C21 (potential, passive-direct), C14 (tame-purpose) | B3 | T39, T41 (simple) |
| UN-A2-08 | 36-44 | City services (post, bank, hospital) | C30, C25, C11 (souda), C21 (causative, sasete-kudasai) | B3 | T63, T60 |
| UN-B1-01 | 44-52 | Customs, festivals, culture and etiquette | C15 (ni-tsuite, to-shite), C12 (you-ni-naru), C09 (koto-ni-natteiru) | B3-B4 | T35 (short), T36 |
| UN-B1-02 | 46-54 | Media, news-light, opinions | C11 (rashii, youda), C18 (to-iu-N, kadouka), C10 (wake-dewa-nai) | B4 | T32, T38 |
| UN-B1-03 | 48-56 | Relations and misunderstandings (passive, causative-passive) | C21 (passive-indirect, causative-passive), C10 | B4 | T39, T42 (short) |
| UN-B1-04 | 50-58 | Problems and complaints, apologies | C03 (wari-ni, kuse-ni), C21 (te-itadaku), C13 (uchi-ni, totan) | B4 | T39, T41 |
| UN-B1-05 | 52-60 | Study, career and goals | C14 (ta-kekka, ni-tsurete), C16 (ni-yotte), C06 (shikamo, dake-denaku) | B4 | T38, T42 |
| UN-B1-06 | 54-62 | Society and environment (light), comparison of views | C17 (ni-kurabete, to-iu-yori), C15 (ni-taishite), C19 (dearu) | B4-B5 | T34, T35 |
| UN-B1-07 | 56-62 | Storytelling | C13, C14, C05 (ni-kagiru), C08 (te-tamaranai) | B4-B5 | T36, T37 |
| UN-B1-08 | 58-64 | Polite business basics (preview of W9 keigo) | C21 (o-V-ni-naru, honorific-reru), C19 (teori) | B5 | T17 (simple), T40 |
Unit-level can-dos link to the checkpoints in section 2; the unit's task list always includes one spiral link-back card (T68) where its clusters have an earlier pass.

---

## 8. Placement integration: frontier probing (replaces "test-out gates")

### 8.1 Principle
The 40-minute diagnostic (W9 10) does not test foundation content cluster by cluster. It probes the prerequisite graph with sentinel nodes chosen so that success on a sentinel gives evidence about its ancestors, and it uses the soft-frontier model (1.5) to decide, per skill, where the learner's position theta is. Foundation content is therefore "skipped by evidence", not by level; a skipped node remains visible, can be re-probed, and is verified later by canaries.

### 8.2 Sentinel set (27 items; format mixes choice and typed or spoken production)
Each sentinel's d is in the 16-58 range; the ancestor closure column counts the grammar nodes that a success provisionally validates (prerequisite chain only).

| # | cluster | sentinel node | what the item tests (format) | gates (ancestor closure size) |
|---|---|---|---|---|
| S01 | C23 | GF015 NはNが+predicate (象は鼻が長い) (diff 16) | typed or choice: particle in a 'topic + subject' sentence | 4 |
| S02 | C23 | GF012 NがあるN / Nがいる (diff 9) | aru/iru choice in a location sentence with a trap | 5 |
| S03 | C27 | GF045 V/A plain form + N (diff 20) | typed relative clause with past + noun | 7 |
| S04 | C25 | GF041 Vてくれませんか / Vてもらえませんか / Vていただけませんか (diff 28) | produce a polite request in two ways | 8 |
| S05 | C25 | GF039 Vないで (diff 30) | ないで vs なくて cloze | 5 |
| S06 | C30 | GF055 ~匹, ~杯, ~階, ~足, ~軒, ~頭, ~羽, ~件, ~番 (diff 30) | say 3本, 6匹, 8杯, 10分 aloud (ASR-checked) | 3 |
| S07 | C01 | GF065 ~ので / ~なので (diff 30) | ので vs から in a request context | 5 |
| S08 | C03 | GF077 ~のに (diff 34) | のに vs けど choice with a feeling cue | 6 |
| S09 | C04 | GF088 ~ば (conditional form) (diff 36) | form ば and choose ば/たら/なら/と in 4 mini-contexts | 7 |
| S10 | C21 | GF230 開く/開ける, つく/つける pairs (diff 26) | choose 開く/開ける, つく/つける in context | 5 |
| S11 | C21 | GF231 Vている (resultant state) (diff 28) | state vs progress: 結婚している / 窓が開いている | 8 |
| S12 | C21 | GF240 Vている (habit, repeated, experiential) (diff 46) | habitual vs experiential ている | 9 |
| S13 | C21 | GF234 V可能形 (食べられる, 読める) (diff 30) | produce potential of 5 verbs incl. ichidan, する, 来る (engine check) | 4 |
| S14 | C21 | GF246 迷惑の受身 (雨に降られた) (diff 50) | adversity passive cloze (雨に降られた) | 8 |
| S15 | C21 | GF247 ~させられる (diff 52) | form and interpret させられる | 9 |
| S16 | C21 | GF243 ~ていただく / ~てくださる / ~てさしあげる (diff 44) | giving/receiving direction with polite verbs | 8 |
| S17 | C11 | GF138 ~ようだ / ~ような / ~ように (diff 36) | ようだ/らしい/そうだ choice by evidence type | 4 |
| S18 | C11 | GF139 ~そうだ (plain form + そうだ) (diff 36) | hearsay そうだ vs appearance そうだ (form check) | 4 |
| S19 | C12 | GF152 ~ようになる / ~ようにする (diff 40) | change of habit/ability ようになる vs ことになる | 17 |
| S20 | C02 | GF073 Vることになる (diff 38) | ことにする vs ことになる (own vs external decision) | 14 |
| S21 | C14 | GF177 ~ように (aim, non-volitional or potential) (diff 38) | ために vs ように | 9 |
| S22 | C09 | GF120 ~なければならない / ~なくてはいけない / ~ないといけない (diff 40) | obligation including the casual なきゃ | 11 |
| S23 | C10 | GF127 ~わけではない (diff 52) | わけではない vs わけがない vs はずがない | 4 |
| S24 | C13 | GF172 ~たとたん(に) (diff 52) | とたん vs たら vs てすぐ | 5 |
| S25 | C15 | GF192 ~に対して / ~に対する (diff 52) | に対して/について/にとって choice (Chinese-native trap) | 9 |
| S26 | C16 | GF195 ~によって / ~による (diff 54) | によって in 3 senses | 9 |
| S27 | C18 | GF211 ~という+N (diff 34) | という+noun and quotation の form | 9 |

Union of the 27 sentinels' ancestor closures: 68 of 256 grammar nodes (26 %).

Note: the union of the sentinels' ancestor closures covers only about a quarter of the 256 grammar nodes. Sentinel success therefore never "validates the whole cluster"; leaf nodes and siblings are handled by the rule in 8.4.

### 8.3 Where the probes live inside W9's 40 minutes (no extra time)
| W9 section | Foundation addition (about minutes) | Content |
|---|---|---|
| 1 Vocabulary (5 min) | 0.5 | Add 6 yes/no items from B3-B5 to the staircase (so the band estimate extends below B6); mix Yamato, kango and loan; pseudo-words as in W9 |
| 2 Kanji (4 min) | 0.5 | 2 of 16 items from the reading-risk sets of 3.3.1 (e.g. 一日, 二十歳) |
| 3 Grammar (8 min) | 3.5 | 12 sentinels from section 8.2 replace 6 of the 12 N2-type "Level A" items in the first staircase step; the remaining sentinels appear only if the learner fails the entry sentinels |
| 5 Listening (8 min) | 1 | 2 items: one counters/time at speed (T67-style), one accent minimal pair (T08) |
| 6 Speaking (5 min) | 0.5 | Read-aloud sentences include さんぼん, ヴァ/ティ katakana, long vowels; ASR-scored |
| 7 Writing (3 min) | 0.5 | One typed sentence with an extended-katakana loanword and a passive or causative form |
Total about 6.5 minutes of foundation evidence, borrowed from W9's existing timing by replacing N2-type items the sentinels already imply (a learner who passes a B1 sentinel also gives evidence on N2-type items; W9's staircase rules still apply). Pre-step self-ratings (W9 10.1) gain 4 can-do items from section 2 (one per skill).

### 8.4 Probing rules
1. Entry probe per skill: start at d about 45; success rate near 50 % is the information-maximising target for unseen items.
2. Up-propagation: a correct, fast answer (within 1.5 x expected time, no replay) on node X sets P(known) for every ancestor of X to at least 0.9 (decaying to 0.85 for ancestors three or more edges away) [estimates]. A correct but slow or replayed answer counts as half.
3. Down-propagation: a wrong answer on X sends the next probe to the ancestors of X with the highest uncertainty (binary search up the graph), maximum 3 steps; the first failed ancestor becomes the learner's skill-specific "gap root".
4. Cluster rule: in a cluster where two sentinels (or one sentinel plus one cluster probe) pass, sibling and leaf nodes of that cluster not covered by closures are provisionally seeded at stability 10 days (W9 10.3 uses 30 days for items answered correctly and fast: use 30 days for the closure and 10 days for the seeded leaves) and are marked "diagnostic-seeded".
5. Production guard: at least one third of sentinels require typed or spoken production, and at least four have a plausible-but-wrong distractor (traps for pri-A rows), so a fluent receptive N2 learner cannot pass purely by recognition.
6. Script guard: the kana/IME/extended-katakana evidence comes from sections 6 and 7; any failure opens SC-K3/K4 only, not all kana.
7. Output: a per-skill theta (reading, listening, spoken interaction, spoken production, written production), a heat map of clusters C01-C30 (foundation clusters are shown as one collapsed band "foundation" by default), a list of gap roots (ranked by A priority and by number of descendants), and a vocabulary band estimate (B1-B10).
8. Expected outcome for this learner: theta_R and theta_L above the foundation ceiling (d about 62), theta_S and theta_W lower (W6 A6); foundation heat map green except for a small set of gap roots (typically: passive/causative-passive nuance, giving/receiving direction, counters, transitive pairs, particles in rare uses) [hypothesis; the diagnostic settles it].
9. Canaries: during the first 3 weeks, one hidden review item per foundation cluster (from skipped nodes, d 30-55) is mixed into normal reviews; two canary failures in one cluster reopen that cluster for a short probe (4 items) instead of re-teaching it. Spaced sentinel re-checks (5 minutes per week) continue as part of W9's 10-minute mini-diagnostic (section 10.3 retest).
10. Safe-skip contract shown to the learner: "We skipped X because you answered Y and Z correctly. Tap to test again." A skipped node never loses its card history.

For future users who do not read kanji or kana yet: SC-H0 is the first frontier item; the sentinel set is not used; the first 5 minutes run an 8-item "script and sound" probe (kana recognition, long vs short vowel, particle sound) and the rest of the diagnostic is replaced by the can-do self-rating plus the frontier model starting at d = 0.

---

## 9. Continuity check: A1 -> C1 progression by cluster (W15 + W9)

Row counts are W15 rows at A1 / A2 / B1 stages by diff; W9 id ranges from its tables. The progression column paraphrases the same family across levels (examples, not exhaustive).

| cluster | W15 rows (A1 / A2 / B1) | W15 id range | W9 id range | progression A1 -> C1 (examples) |
|---|---|---|---|---|
| C23 Copula, existence and case particles | 19 / 1 / 0 | GF001-GF020 | - (foundation only) | Foundation core: feeds every later cluster; no W9 counterpart (W9 assumes it) |
| C24 Predicate forms and politeness | 12 / 0 / 0 | GF021-GF032 | - (foundation only) | Foundation core: feeds every later cluster; no W9 counterpart (W9 assumes it) |
| C25 Te-form chains, requests, permission and prohibition | 7 / 4 / 0 | GF033-GF043 | - (foundation only) | Foundation core: feeds every later cluster; no W9 counterpart (W9 assumes it) |
| C27 Noun modification and nominalisation | 3 / 3 / 1 | GF044-GF050 | - (foundation only) | Foundation core: feeds every later cluster; no W9 counterpart (W9 assumes it) |
| C30 Deixis, question words, numbers, counters and time | 10 / 1 / 0 | GF051-GF061 | - (foundation only) | Foundation core: feeds every later cluster; no W9 counterpart (W9 assumes it) |
| C01 Cause and reason | 3 / 3 / 1 | GF062-GF068 | G001-G013 | A1 から -> A2 ので, おかげで, て-cause -> B1 ため (written) -> N2 ものだから, ことから -> N1 ゆえ, につき |
| C02 Commitment, intention and decision | 1 / 4 / 0 | GF069-GF073 | G014-G018 | A1 にする (choose) -> A2 つもり, 予定, ことにする/になる -> (B1 rules: C09 ことになっている) -> N2 からには, 以上 -> N1 上は, 手前 |
| C03 Concession and contrast | 3 / 2 / 5 | GF074-GF083 | G019-G036 | A1 が -> A2 けど, のに, ても -> B1 わりに, くせに, にもかかわらず, 一方 -> N2 ものの, ながら(も) -> N1 ものを, たところで |
| C04 Conditional and hypothetical | 0 / 6 / 2 | GF084-GF091 | G037-G053 | A2 と, たら, ば, なら -> B1 ばよかった, としても -> N2 としたら, ようものなら -> N1 たら最後, ともなると |
| C05 Limitation and scope | 3 / 4 / 1 | GF092-GF099 | G054-G066 | A1 だけ, から~まで, ぐらい -> A2 しか, ばかり, ずつ -> B1 に限る -> N2 だけは, ほどの -> N1 に至るまで |
| C06 Addition and 'not only' | 1 / 2 / 2 | GF100-GF104 | G067-G075 | A1 そして -> A2 それに, し -> B1 しかも, だけでなく -> N2 ばかりか, のみならず -> N1 もさることながら |
| C07 Emphasis, extremes, minima | 0 / 2 / 3 | GF105-GF109 | G076-G089 | A2 も(quantity), でも(any) -> B1 さえ, こそ, まで -> N2 さえ, まで(が) -> N1 ならでは, 極まりない |
| C08 Emotion, desire and spontaneous feeling | 2 / 3 / 2 | GF110-GF116 | G090-G099 | A1 たい, ほしい -> A2 たがる, てほしい, といい -> B1 気がする, てたまらない -> N2/N1 てならない, てしかたがない, ずにはいられない |
| C09 Obligation, advice, permission and prohibition | 0 / 4 / 4 | GF117-GF124 | G100-G113 | A2 ほうがいい, なくてもいい, なければ -> B1 べき, ことになっている, ことはない -> N2 ねばならない, までもない -> N1 ざるを得ない, わけにはいかない |
| C10 Negation, denial and impossibility | 1 / 1 / 7 | GF125-GF133 | G114-G130 | A1 まだ~ていない -> A2 ないですか -> B1 わけではない, ずに, とは限らない, ようがない -> N2 わけがない, ようにも~ない -> N1 ずにはおかない, までもなく |
| C11 Judgement, inference and appearance | 1 / 8 / 3 | GF134-GF145 | G131-G143 | A1 でしょう -> A2 かもしれない, みたい, ようだ, そうだ x2, はず -> B1 らしい, にちがいない, わけだ -> N2 に決まっている, かのようだ -> N1 にほかならない |
| C12 Tendency, state, degree and change | 1 / 6 / 7 | GF146-GF159 | G144-G157 | A1 になる -> A2 すぎる, やすい, さ, ようになる -> B1 がち, っぽい, だらけ, 一方だ -> N2 つつある, がたい -> N1 の極み, ずくめ |
| C13 Sequence and time relations | 6 / 4 / 5 | GF160-GF174 | G158-G171 | A1 まえに, てから, とき -> A2 ながら, あいだ, ところだ, たばかり -> B1 うちに, たとたん, たびに -> N2 か~ないかのうちに -> N1 そばから, てからというもの |
| C14 Occasion, trigger, purpose and stage | 1 / 3 / 7 | GF175-GF185 | G172-G184 | A1 たことがある -> A2 ために, ように -> B1 場合, ようとする, たところ, につれて, とともに -> N2 際に, に当たって -> N1 に至って |
| C15 Topic, relation and viewpoint | 0 / 3 / 4 | GF186-GF192 | G185-G197 | A2 は(contrast), について -> B1 にとって, として, に関して, に対して -> N2 に対して(contrast), からすると -> N1 ときたら, にしてみれば |
| C16 Basis, means and correspondence | 0 / 2 / 3 | GF193-GF197 | G198-G213 | A2 から作る, とおり -> B1 によって, をもとに -> N2 に基づいて, に応じて -> N1 をものともせず |
| C17 Comparison, contrast and proportion | 4 / 1 / 3 | GF198-GF205 | G214-G223 | A1 より, 一番, 同じ -> A2 ほど~ない -> B1 に比べて, のに対して, というより -> N2 ほど~はない -> N1 に越したことはない, くらいなら |
| C18 Listing, quotation, naming and analogy | 3 / 4 / 2 | GF206-GF214 | G224-G235 | A1 や/とか, と思う -> A2 たり, という, かどうか -> B1 ということだ -> N2 と称する -> N1 と言われている |
| C19 Written and formal style | 0 / 0 / 3 | GF215-GF217 | G236-G249 | B1 である, ており, と考えられる -> N2 recognition of literary forms -> N1 W9 C19 literary/formal block |
| C20 Nominal and modality sentence endings | 2 / 4 / 2 | GF218-GF225 | G250-G261 | A1 ね/よ, ましょう -> A2 かな, んです, よう(volitional), ないか -> B1 ことだ, ものだ -> N2/N1 W9 C20 nominal/modality endings |
| C21 Voice, giving/receiving, aspect and spontaneity | 4 / 13 / 5 | GF226-GF247 | G262-G271 | A1 ている(progressive), あげる/くれる/もらう -> A2 ている(state), 可能, 受身, 使役, てあげる -> B1 ている(habit/experience), 間接受身, 使役受身, ていただく -> N2/N1 G262-G271 |
| C22 Spoken and colloquial | 1 / 7 / 1 | GF248-GF256 | G272-G285 | A1/A2 てる, ちゃう -> A2+ なきゃ, じゃん, っけ -> B1 ら抜き -> N2/N1 W9 C22 G272-G285 |

Continuity observations:
- Every W9 cluster C01-C22 has a foundation precursor. Clusters with no A1 rows (C04, C07, C09, C15, C16, C19) start at A2 or B1 by design (conditionals, emphasis, obligation, viewpoint, basis and written register come later); C19 has only 3 B1 rows because the written register starts late. These gaps are intentional.
- Foundation-only clusters C23, C24, C25, C27, C30 hold 61 rows that W9 assumes but does not list. If W9 prerequisites reference "basic particles" or "te-form", they should reference GF ids from these clusters.
- Spiral density: 25 rows carry `spiralOf` inside W15 (4.3); W9 gets 65 proposed back-link rows (4.4). The densest spirals are ている (5 W15 rows, GF226-GF248, continuing to W9 G171 and C22), giving/receiving (3 rows to GF243, then W9 C21), passive/causative (GF238-GF252 then W9 G262-G264) and the ほど/ばかり/ために families (2-3 rows each).
- Per-skill alignment: reading and listening can reach W9 S0 at d about 62-80 while speaking and writing are still at B1 checkpoints; the frontier lets production items from earlier clusters (e.g. GF228 giving and receiving) be revisited without moving the reading frontier.

---

## 10. Open issues, assumptions and items to verify

1. Official verification gaps: jlpt.jp down; JF Standard and 参照枠 can-do text not read; replace section 2 paraphrases with the actual can-do ids at build time (stored as CanDo rows).
2. tanos counts (N5/N4/N3 kanji, words, hours) are estimates and may be cumulative or incremental; verify against another source.
3. The N5 kanji list in 3.3 is from memory; generate from KANJIDIC2 and verify.
4. The ~0-6k vocabulary scope is split between W15 (B1-B5, ranks to 5,000) and W9 (B6 from 5,000); confirm the numbering with the coordinator.
5. W9 needs three additions to be on the same graph: `difficulty`, `prereqs`, `spiralOf` per row (rules in 1.1 and 4.4); until then the app can derive them from W9's lv and cluster order.
6. Difficulty values, sigma, tau, offsets and propagation weights are estimates; recalibrate with logs after about 2,000 responses per skill.
7. Counter and sound-change tables (5.5) and godan/ichidan overrides (5.3) are from standard grammar knowledge and my own memory; they should be checked against JMdict/UniDic tags and unit tests (5.3.8) before use. Counter 羽 row needs data confirmation.
8. Pitch-accent minimal-pair numbers (橋/箸/端 etc.) must be verified against data (as W9 6.3).
9. New false-friend items in 3.3.1 item 6 are standard teaching examples; verify each with a dictionary pair before release.
10. Legal: all example sentences generated by the app, no copying from textbooks (W3 section 4); unit themes are generic and paraphrased.

## 11. Sources opened in this run
- https://www.tanos.co.uk/jlpt/aboutjlpt (N5-N3 counts and hours; secondary; fetched)
- https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html (JPF: CEFR reference level on JLPT score reports from December 2025; mapping by score; fetched)
- https://www.jlpt.jp/e/about/cefr_reference.html (opened; maintenance notice only)
- Search results only (not read): jfstandard.jpf.go.jp (JF Standard / JLPT report 2017), jpf.go.jp JF Standard 2010 news, buna.yorku.ca JF Standard PDF mirror.
- Internal: W9 (format, ids, clusters, tasks, diagnostic), W11 §7 (schema), W6 A1-A4 (transfer).
