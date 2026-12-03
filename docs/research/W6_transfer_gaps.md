# W6 – Transfer and gap analysis: Chinese/German/English natives learning Japanese (N2→N1) and French (early B1→B2)

> **Revision 2 (2026-12-02): verification pass.** Changes: (1) four real Chinese-L1/Japanese studies verified and cited in A3; unverified research pointers removed or labelled UNVERIFIED; (2) N1/N2 vocabulary/kanji figures traced to an unofficial source with exact old-test counts (N1 may be nearer 8,000 words than 10,000); (3) DELF B2 format re-sourced via Wikipedia and an official sample, with a corrected listening time (FEI site itself blocked); (4) French faux amis list replaced (36 items tagged EN/DE) and Japanese false-friend list replaced (30 items tagged Chinese); (5) Cantonese-vs-Mandarin on'yomi claim re-checked and a correspondence table added (A1b); (6) J.TEST/BJT/OPI/Minato details downgraded to UNVERIFIED. Everything not labelled VERIFIED in this file should be treated as unverified.

Scope: research only, no app design. Learner profile: native ZH/DE/EN; Japanese N2 (brush up, close gaps, move to N1); French early B1 (mostly Duolingo + grammar books, goal B2+); all four skills matter.

## 0. Method and source-reliability note

- Web access in this run was limited: I only confirmed (HTTP 200) that these pages are reachable: JLPT level summary, Minato (minato-jf.jp), J.TEST, FEI DELF B2 page, Duolingo support, Wikipedia (Faux ami, Translanguaging, JLPT). JF Standard (jpf.go.jp), CEFR pages on coe.int and bjt.or.jp returned 403 or no connection for me.
- Most content below comes from established SLA/teaching knowledge (my training), NOT from line-by-line reading of the cited pages. Numeric figures (vocab sizes, hours) are community/institutional estimates with wide error bars and are marked "(estimate)". Treat the reference list as "where to verify", and have a later worker or the app builder re-check any number before it drives a design decision.
- No direct quotes are used.

Reference URLs and status (Revision 2). VERIFIED = page opened and content checked; REACHABLE = loads, not read in detail; BLOCKED = could not be fetched.
- VERIFIED: Yamato & Tamaoka 2009 https://nagoya.repo.nii.ac.jp/records/12772 ; Yuan 2006 https://www.jstage.jst.go.jp/article/jlem/13/2/13_KJ00008197048/_article/-char/en ; Guo 2014 https://www.jstage.jst.go.jp/article/csssej/15/0/15_11/_article/-char/en ; Ren 2022 https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.1070107/full
- VERIFIED: Hall & Cook 2012 https://researchportal.northumbria.ac.uk/en/publications/own-language-use-in-language-teaching-and-learning-state-of-the-a/ ; Cook 2001 (bibliography entry) https://cpf.ca/wp-content/uploads/First-Language-Use-in-the-Second-Language-Classroom-Research-Bibliography.pdf ; Wikipedia Sino-Japanese vocabulary https://en.wikipedia.org/wiki/Sino-Japanese_vocabulary ; Wikipedia Faux ami https://en.wikipedia.org/wiki/Faux_ami ; Wikipedia DELF https://en.wikipedia.org/wiki/Dipl%C3%B4me_d%27%C3%A9tudes_en_langue_fran%C3%A7aise ; NRW DELF B2 sample https://www.schulministerium.nrw/sites/default/files/documents/BeispielB2.pdf ; JLPT counts (unofficial) https://www.tanos.co.uk/jlpt/aboutjlpt
- VERIFIED listing only (abstract not opened): Gonzalez Alonso & Rothman 2017, see C3.
- REACHABLE, not read in detail: https://minato-jf.jp/ ; https://j-test.jp/ ; https://www.jlpt.jp/e/about/levelsummary.html (maintenance notice only) ; https://support.duolingo.com/hc/en-us/articles/4404249056141 ; https://en.wikipedia.org/wiki/Translanguaging
- BLOCKED: FEI DELF B2 page https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2 (bot block) ; JF Standard https://www.jpf.go.jp/jfstandard/ ; BJT https://www.bjt.or.jp/en/ ; CEFR pages on coe.int.
- Removed in Revision 2 (could not verify, looked invented): 'Matsumoto/Kawahara-type studies', 'Tsujimura-style studies', Duolingo blog pointers, Jiang et al. 2021, Vesselinov & Grego 2012.

---

## A. Chinese → Japanese

### A1. Kanji transfer: what Chinese natives get for free
1. Meaning of most jōyō kanji and a large share of two-character compounds (Sino-Japanese vocabulary, kango). A native reader of Chinese can usually guess the gist of newspaper-type text. Estimate: well over half of N2/N1 abstract vocabulary is kango.
2. Character memory and stroke logic: radicals, component structure; no need to teach "what is a radical".
3. Traditional/shinjitai alignment: Chinese natives (simplified Mainland) see three variants: simplified (簡体字), traditional (繁體字), shinjitai. Shinjitai often sit in-between (e.g. 国 國 国, 学 學 学, 体 體 体, 医 醫 医). Some shinjitai equal simplified (国, 体?), some equal traditional, some differ from both (e.g. 駅 vs 驿; 売 vs 卖 vs 賣; 声 vs 声/聲; 辺 vs 边/邊). Main interference: component-level differences (言 vs 讠, 食 vs 饣, 車 vs 车, 門 vs 门, 見 vs 见, 貝 vs 贝, 糸 vs 纟). Learning cue: write by rule "traditional minus simplifications that Japan didn't adopt".
4. Writing errors specific to Mainland natives: using simplified forms by habit (e.g. writing 门, 书, 车 where 門, 書, 車 are needed; or mixing 绿/緑, 来/来 fine, 个/個), and unfamiliar kokuji (働 峠 畑 込 辻 榊 凩) and Japan-only senses.
5. On'yomi vs Mandarin (nuanced; Revision 2). Cantonese (and Hakka/Min) keep the Middle Chinese final stops -p/-t/-k, so a Cantonese speaker can often predict ク/キ, ツ/チ, フ→ウ endings; Mandarin dropped them. VERIFIED support: the Wikipedia Sino-Japanese vocabulary page gives 鉄 (Mandarin tiě, Cantonese with final -t, Japanese tetsu) and says Cantonese retains the stops (https://en.wikipedia.org/wiki/Sino-Japanese_vocabulary); Ren (2022) also finds Cantonese-speaking learners transfer positively on geminate perception (A3, item 4). But Mandarin speakers still get partial, usable regularities: Mandarin kept the -n/-ng contrast and, per the same page, the older -m ending is read as ン too. Japanese also has several on'yomi layers (go-on, kan-on, tō-on, plus irregular kan'yō-on such as 軍 gun), which breaks one-to-one rules; e.g. 京 is kyō (go-on) or kei (kan-on), and 行 can be kō, gyō or an. Use the table in A1b as hints with confidence labels, not rules.
6. Kun'yomi and okurigana: no Chinese help at all. This is where Chinese-L1 learners typically lose the transfer advantage.

#### A1b. Mandarin-to-on'yomi correspondence hints (tendencies, not rules)
Basis: Middle Chinese (MC) sound history. Nasal endings and the palatalisation note are VERIFIED against https://en.wikipedia.org/wiki/Sino-Japanese_vocabulary (-m and -n both give ン; MC -ng gives i/u glides that later became long vowels; Mandarin palatalisation such as qì did not occur in Japanese; Mandarin ao often matches Japanese ō; Mandarin l becomes r, Mandarin r often becomes ny/n). The remaining rows, the confidence labels and the examples are my own synthesis from standard Middle Chinese knowledge and are UNVERIFIED as sourced rules; the app should present them as hints and let the learner's own data confirm them.
| Mandarin feature | Typical Japanese on'yomi | Examples | Confidence |
|---|---|---|---|
| final -n (an, ian, in, un, uan) | ン at the end | 山 shān→サン, 天 tiān→テン, 新 xīn→シン, 関 guān→カン | High |
| final -m is gone in Mandarin (merged into -n) | ン (written as an -n/-m merger) | 三 sān→サン, 心 xīn→シン, 南 nán→ナン, 金 jīn→キン | High (but Mandarin alone cannot tell -m from -n; irrelevant for reading) |
| final -ng: ang, iang, uang, ong, iong | ウ or ー (long ō/yō/ū) | 東 dōng→トウ, 長 cháng→チョウ, 強 qiáng→キョウ, 空 kōng→クウ | High that it ends in a long vowel |
| final -ng: eng, ing | mostly イ/エー (ei/ē) | 生 shēng→セイ, 明 míng→メイ, 平 píng→ヘイ, 京 jīng→ケイ | Medium (exceptions: 病 bìng→ビョウ, 行 xíng→コウ/ギョウ via go-on/kan-on layers) |
| Mandarin -ao, -ou/-iu | long ō / ū | 高 gāo→コウ, 道 dào→ドウ, 九 jiǔ→キュウ, 流 liú→リュウ | Medium-high; useful for spotting long vowels |
| Mandarin -ai | ai (カイ, ライ) | 海 hǎi→カイ, 来 lái→ライ, 開 kāi→カイ | Medium |
| No final stop in Mandarin (esp. 4th-tone/short syllables) | Japanese on'yomi ends in ク/キ, ツ/チ, or (from -p) ウ; before a voiceless consonant, geminate ッ | 国 guó→コク, 学 xué→ガク (学校 gakkō), 一 yī→イチ, 合 hé→ゴウ, 十 shí→ジュウ | Cannot be predicted from Mandarin which of ク/キ/ツ/チ/ウ; Cantonese keeps -k/-t/-p and does better |
| Mandarin j/q/x (palatalised) | Japanese k/g (カ行/ガ行) or other, since palatalisation did not occur in Japanese | 気 qì→キ, 家 jiā→カ, 校 xiào→コウ, 学 xué→ガク; but 精 jīng→セイ, 西 xī→セイ/サイ | Medium; also comes from MC dentals, so not reliable |
| Mandarin r- | ニ/ジ (nasal-origin) | 日 rì→ニチ/ジツ, 人 rén→ニン/ジン, 肉 ròu→ニク | Medium-high |
| Mandarin w- (from older m-) | マ行/バ行 | 文 wén→ブン/モン, 万 wàn→マン/バン, 無 wú→ム/ブ, 物 wù→ブツ/モツ | Medium; go-on gives マ行, kan-on gives バ行 |
| Mandarin f- | ハ行 (ハ/ホ/フ) | 反 fǎn→ハン, 法 fǎ→ホウ/ハツ, 風 fēng→フウ | Medium |
| Mandarin l- | ラ行 | 来 lái→ライ, 流 liú→リュウ | High |
| Phonetic components in the character (青 → 清 晴 情 精 静) | same reading family (セイ/ジョウ) | 青, 清, 晴, 静 all セイ/ジョウ | Medium; partly independent of Mandarin, and Chinese natives already know the components |
Non-transferable: go-on/kan-on pairs (明 ミョウ/メイ, 行 ギョウ/コウ), kan'yō-on exceptions, and kun'yomi – these must be learned as sounds.


### A2. Shared meaning vs false friends (和製漢語, semantic shift, usage shift)
Common categories: (a) Japanese-coined kango later re-imported into Chinese (経済 経済/经济, 社会, 科学, 哲学; no problem); (b) same word, different meaning; (c) same character, different word; (d) same meaning, different word/order (e.g. 汽車 vs 火车; 手紙 vs 信).

30 false-friend / divergence examples for a Chinese native (all tagged [Chinese]; Japanese meaning vs what the same characters mean in Mandarin). These are standard textbook examples; I did not verify each one individually. Four historical shifts were verified on https://en.wikipedia.org/wiki/Sino-Japanese_vocabulary (文化, 民主, 革命, 悲観 – see end of list).
1. 勉強 – study; Mandarin 勉强 = reluctant/forced [Chinese]
2. 手紙 – letter; Mandarin 手纸 = toilet paper [Chinese]
3. 大丈夫 – OK/fine; Mandarin 大丈夫 = a real man [Chinese]
4. 新聞 – newspaper; Mandarin 新闻 = news [Chinese]
5. 迷惑 – nuisance caused to others; Mandarin 迷惑 = confuse/mislead [Chinese]
6. 愛人 – lover/mistress; Mandarin 爱人 = spouse [Chinese]
7. 娘 – daughter/young woman; Mandarin 娘 = mother [Chinese]
8. 走る – run; Mandarin 走 = walk [Chinese]
9. 湯 – hot water; Mandarin 汤 = soup [Chinese]
10. 汽車 – train (non-electric, older word); Mandarin 汽车 = car [Chinese]
11. 先生 – teacher/doctor; Mandarin 先生 = Mr./sir (also husband, regional) [Chinese]
12. 検討 – consider carefully; Mandarin 检讨 = self-criticism/review one's faults [Chinese]
13. 経理 – accounting; Mandarin 经理 = manager [Chinese]
14. 無理 – impossible/overdoing it; Mandarin 无理 = unreasonable [Chinese]
15. 留守 – being out/away from home; Mandarin 留守 = stay behind to guard [Chinese]
16. 丈夫 – sturdy; Mandarin 丈夫 = husband [Chinese]
17. 老婆 – old woman (and 老婆心); Mandarin colloquial 老婆 = wife [Chinese]
18. 怪我 – injury; Mandarin 怪我 = blame me [Chinese]
19. 工夫 – ingenuity/device; Mandarin 工夫 = time/effort/skill [Chinese]
20. 約束 – promise/appointment; Mandarin 约束 = restrain/restriction [Chinese]
21. 結構 – quite/fine/no thank you; Mandarin 结构 = structure [Chinese]
22. 質問 – question (asking); Mandarin 质问 = demand an answer, challenge [Chinese]
23. 人間 – human being; Mandarin 人间 = the human world [Chinese]
24. 床 – floor (ゆか) or bed in compounds (床屋); Mandarin 床 = bed [Chinese]
25. 大家 – landlord (大家さん) or a master/expert; Mandarin 大家 = everyone [Chinese]
26. 野菜 – vegetables; Mandarin 野菜 = wild greens (ordinary vegetables are 蔬菜) [Chinese]
27. 看病 – nursing a sick person; Mandarin 看病 = see a doctor [Chinese]
28. 心中 – double suicide; Mandarin 心中 = in one's heart [Chinese]
29. 親切 – kind; Mandarin 亲切 = warm/cordial (closer, but Japanese stresses kind acts) [Chinese]
30. 愛想 – friendliness/graciousness (愛想がいい); not an everyday Mandarin word [Chinese]
Historical shifts (VERIFIED, Wikipedia Sino-Japanese vocabulary): 文化 originally meant teaching/civilising by the humanities; 民主 originally 'monarch'; 革命 'dynastic change'; 悲観 'compassionate outlook'. Many Japanese-coined terms (電話, 科学) were re-borrowed into Chinese as diànhuà, kēxué, so these are safe.
Pseudo-kango not found in Chinese (e.g. ご飯, per the same page) belong in a 'Japan-only' bucket together with kokuji (働 峠 畑 込 辻) and katakana words (マンション, クレーム, コンセント, サービス) – the last group is standard teaching knowledge, UNVERIFIED here.
Teaching pattern: tag each word 'same', 'shifted', or 'unrelated'. Marginal or low-value items from the earlier draft (点心, 人気, 心配, 機会/機械 contrast, 住所) were removed.

Wasei-kango and other Japan-made words that Chinese lacks or renders differently: 場合, 手続, 取締, 見積, 立場, 願書, 引越し. Also katakana loanwords (gairaigo) – Chinese natives often fail here since they have no transparent link: パンフレット, クレーム (complaint, not claim), マンション (apartment, not mansion), コンセント (power socket), サービス (free/discount).

### A3. Research on Chinese-L1 learners of Japanese (Revision 2: verified studies first, then unverified practitioner knowledge)
Verified studies (all small-scale; each opened in this pass):
1. VERIFIED – Yamato, Y. & Tamaoka, K. (2009), 中国人日本語学習者の日本語漢字語の処理における母語の影響, ことばの科学 22, 117-135. Lexical-decision study: shared kanji speeds word processing, but Japanese vocabulary knowledge drives accuracy; learners with more Japanese knowledge were better at rejecting kanji compounds that exist only in Chinese, i.e. Chinese knowledge can interfere. (The abstract's group sizes do not add up; check the PDF.) https://nagoya.repo.nii.ac.jp/records/12772
2. VERIFIED – Yuan, X. (2006), The participation of pitch accent in spoken-word recognition for Chinese learners of Japanese, 日本語教育方法研究会誌 13(2), 48-49. Opens from the premise that Chinese learners' listening trouble is poorly understood; 8 Hokkaido University students; preliminary result that they used accent at the second mora about as native speakers did. J-STAGE: https://www.jstage.jst.go.jp/article/jlem/13/2/13_KJ00008197048/_article/-char/en
3. VERIFIED – Guo, Y. (2014), The Effects of Prosody Shadowing Practice on the Perception and Production of Japanese Special Phonemes, 教育学研究ジャーナル 15, 11-19. States geminates and long vowels are hard for beginner/intermediate Chinese-L1 learners; 8 learners, 3 months of shadowing gave slight production gains that largely held at the delayed test. J-STAGE: https://www.jstage.jst.go.jp/article/csssej/15/0/15_11/_article/-char/en
4. VERIFIED – Ren, H. (2022), Perception of Japanese singleton and geminate contrasts: A case of Chinese learners with different dialectal backgrounds, Frontiers in Psychology 13:1070107. Both Mandarin- and Cantonese-speaking learners perceived the contrast less accurately than natives at all levels; Cantonese speakers showed some positive transfer (beginners more sensitive); Mandarin speakers improved clearly with proficiency; contrasts with /s/ were hardest. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.1070107/full (PMC: https://pmc.ncbi.nlm.nih.gov/articles/PMC9768474/)
What these support: Chinese-L1 learners get a speed advantage from shared kanji but also interference from Chinese-only compounds (1); phonological perception of timing contrasts (geminates, long vowels) and accent is a documented difficulty that can be trained (2-4). What none of them establishes: any head-to-head 'reading better than listening' size, or any evidence on keigo or particle errors.
Everything in the bullets below is UNVERIFIED practitioner knowledge (no source opened): reading errors with kun'yomi and rendaku, homophone listening load, the Mandarin tone-vs-pitch-accent transfer description, voicing confusions, particle/passive/keigo errors, translation-ese writing. Use it for hypotheses in the diagnostic, not as cited evidence.

- Reading advantage: faster kanji-word recognition and inference; but overreliance causes "semantic guessing" and misreading of kun-yomi/jukujikun and misreading homographs.
- Common reading errors: applying Mandarin reading to Japanese kanji mentally; wrong on/kun selection; ignoring rendaku (e.g. 人々 hitobito, 手紙 tegami: te+kami with rendaku); long-vowel omission in on'yomi (東京 toukyou vs *tokyo), compound readings (一日 tsuitachi, 今日 kyō, 二十歳 hatachi); jukujikun.
- Listening/speaking lag: kanji-heavy learners often under-train auditory forms; they recognise 経済 by sight but not as /keːzai/ in speech at speed. Homophone density (e.g. こうせい 公正/構成/校正/厚生/更生) means listening needs context and lexical knowledge, not kanji.
- Phonology: (1) long vs short vowels and moraic /N/ and /Q/ (Mandarin has no vowel length or geminates): おばさん/おばあさん, ビル/ビール, 来て/切って, 行って; (2) voiced/voiceless stops: Mandarin contrasts aspiration, not voicing – へ gives が/か, だ/た confusions (e.g. 台 vs 大) and /z/ vs /ts/ affricate confusions; (3) pitch accent: Mandarin tone ≠ Japanese lexical pitch – many Chinese learners apply tone-like contours or ignore downstep; typical errors on 橋/箸/端, 雨/飴, 酒/鮭 type pairs; compound accent and verb/adjective accent; (4) /ɯ/ unrounded u; /ɸ/ vs /h/ in ふ; /r/ flap vs retroflex; (5) vowel devoicing (です/ます, 好き, 菊).
- Grammar/pragmatics: particle errors (は/が, に/で, を with intransitive verbs, の/こと nominalisation), V-te form rhythm, transitive/intransitive pairs (開く/開ける) because Chinese lacks overt marking; passive and causative-passive (adversity passive), giving/receiving (あげる/くれる/もらう), sentence-final particles (ね/よ/かな/っけ), ellipsis of subjects/topics is easy for Chinese natives (also pro-drop), but they over-use explicit connectors and write in a hybrid "Chinese-translation" register.
- Keigo: no formal verbal morphology in Chinese; learners often mix honorific/humble (お/ご + する vs なさる), misuse 二重敬語, and use 尊敬 for self. Business Japanese (拝見する, 承知いたしました, 恐縮です) is a frequent gap even at N2.
- Writing register: Mandarin written style transfers as overly formal or bookish kango-heavy writing (translation-ese), too many 〜ている/〜ことができる, unnatural noun-phrase chains, omission of softeners and misuse of 〜ので/から.

### A4. Priorities for a Chinese-native N2 learner (skip/emphasise)
Skip or minimal: kanji meanings, kango meaning, stroke order basics, most N2 abstract noun definitions.
Prioritise (ordered):
1. Readings: kun'yomi, jukujikun, rendaku, on'yomi accuracy via audio; read-aloud/shadowing of kanji words to bind sound to character.
2. Listening speed and sound reduction: contractions (〜ちゃう, 〜てる, 〜んです→〜んだ, ～っす), connected speech, dropped particles, fillers; dictation.
3. Pitch accent (word-level and phrase-level), Long vowel/geminate, 声 voicing – via minimal pair drills and shadowing with OJAD/NHK accent dictionary.
4. Kun-yomi native Yamato vocabulary (basic verbs with many meanings: 掛ける、取る、付く、出す), collocations.
5. Mimetic words (オノマトペ: しとしと, ぎりぎり, うっかり, さっぱり, むかむか) – almost no Chinese equivalent and common in N1 listening/reading.
6. Keigo and business register; plain vs polite switching; spoken softeners.
7. Katakana loanwords (gairaigo) and wasei-eigo.
8. Particles and nuanced N1 grammar (see A5).
9. Writing at natural register: avoid kango stacking; use verb phrases, 〜ましょう/〜と思います, connectives (しかし/ところが/とはいえ), and natural collocations.
10. Idioms (慣用句, 四字熟語): partial overlap with Chinese (成语) is both help and trap (e.g. 一石二鳥 vs 一石二鸟 ok; 馬の耳に念仏 vs 对牛弹琴; false friends 大器晩成 fine).

### A5. N2→N1 gap (verify against JLPT site; JLPT no longer publishes official lists)
- Vocabulary (estimates, unofficial): N2 about 6,000 words, N1 about 10,000. Source: https://www.tanos.co.uk/jlpt/aboutjlpt (VERIFIED page; it says the new-test figures are estimated from released JEES documentation and gives exact counts from the 2004 old-test specification: 1-kyu 8,009 words, 2-kyu 5,035 words). So the real N1 size is plausibly 8,000-10,000, not a hard 10,000. Gap roughly 3,000-5,000 words. JLPT's own level-summary page (https://www.jlpt.jp/e/about/levelsummary.html) loaded only a maintenance notice for me and gave no counts. Kango transfer quickly for a Chinese native; the cost is Yamato words, katakana words and idioms.
- Kanji (same unofficial source): N2 about 1,000, N1 about 2,000 (old spec: 1-kyu 1,926; 2-kyu 1,023). The jōyō list has 2,136 characters (my memory; UNVERIFIED here). For this learner only readings matter.
- Grammar: N1 emphasises formal/written and literary forms, nuance pairs (〜ならでは, 〜に至っては, 〜をものともせず, 〜てやまない, 〜ずにはおかない, 〜ざるを得ない, 〜かたがた, 〜ともなると, 〜をよそに, 〜いかんで), plus complex clause chaining and register restriction.
- Reading: N1 requires fast, long, abstract texts (editorials, essays, critiques) with unknown vocab; speed target roughly 300–400 characters/minute for essays (estimate), time pressure is the main issue because JLPT combines language knowledge and reading in one section.
- Listening: N1 listening has no pauses, fast, includes social registers, indirect speech, pragmatic inference (decisions, sarcasm, hedging). Chinese-L1 learners often need most work here.
- JLPT limits: no speaking or writing test; multiple-choice only; no score for pronunciation, pragmatics or keigo production. Level can be passed at 100–180 total points depending on section minimums, so N1 can be passed with weak output skills.
- Output-covering alternatives. Status: names and the general existence of these tests are standard knowledge; I did NOT verify their current formats, so every detail below is UNVERIFIED and should be checked on the official sites before the app promises any mapping.
  - J.TEST (https://j-test.jp/ , page reachable, details not read): test-based assessment with different scoring from the JLPT; UNVERIFIED whether it includes a speaking or essay component.
  - BJT Business Japanese Proficiency Test (https://www.bjt.or.jp/en/ , not reachable): UNVERIFIED; as I recall it is business-context and receptive (listening/reading).
  - OPI (Oral Proficiency Interview): UNVERIFIED; as I recall an ACTFL-style one-to-one interview and the most direct speaking assessment.
  - JF Standard (https://www.jpf.go.jp/jfstandard/ , 403) and Minato (https://minato-jf.jp/ , reachable, not read): CEFR-aligned can-do framework and e-learning; I believe Minato covers up to roughly B1, so it is probably too low for N2+ study content – UNVERIFIED.
  - Kanji Kentei for kanji writing: UNVERIFIED.

### A6. Top-25 Japanese gap topics for this learner (ordered)
1. Pitch accent accuracy (words + phrases)
2. Reading kun'yomi and irregular compounds aloud (jukujikun, rendaku)
3. Listening to fast, reduced speech (news, conversation, variety shows)
4. Vowel length and geminate/moraic nasal in speech
5. Keigo production (sonkeigo/kenjōgo/teineigo), business emails
6. Onomatopoeia and mimetic words
7. N1 grammar (literary and nuance pairs)
8. Idioms and 四字熟語
9. Katakana loanwords
10. Transitive/intransitive pairs
11. Passive/causative/causative-passive nuances
12. Particles: は/が, に/で, を, の; nuance particles (こそ, さえ, すら, だに)
13. Giving/receiving verbs and politeness
14. Sentence-final particles and spoken register (っけ, じゃん, かな, だろう)
15. Reading speed: long essay passages
16. Writing: natural paragraph connectors and avoiding translation-ese
17. Writing: emails (business, formal, apology, request) and short essays (OPI/J.TEST style)
18. Speaking: spontaneous monologues, opinions, explaining and hedging
19. Kango false friends and shifted nuances (see A2)
20. Homophone disambiguation in listening
21. Hyōgai/rare kanji and names reading
22. Dialect/colloquial listening (Kansai-ben exposure)
23. Collocations of Yamato verbs (取る/持つ/掛ける)
24. Discourse markers in conversation (まあ、なんか、っていうか)
25. Politeness and pragmatics (refusals, indirectness, 気遣い)

---

## B. German/English → French

### B1. What transfers
- Cognates: English gives massive Latin/Romance lexicon (Norman layer): about 25–30% (estimate) of English vocabulary is of French origin; academic words (nation, administration, environment) transfer. German gives fewer lexical cognates but shared Latinisms (Nation, Administration, Studium) and grammar concepts (grammatical gender, case-less pronouns, Konjunktiv, separable-prefix analogues, modal verbs, V2).
- Structures shared: SVO in main clauses, perfect tenses built with auxiliary + participle (German haben/sein ~ avoir/être: Auxiliary selection for movement verbs like aller, venir, arriver, partir – German sein verbs overlap strongly), reflexive verbs, gender of nouns (French gender often differs from German), definite/indefinite articles; subjunctive/konjunktiv concept; modal verb constructions (devoir/pouvoir/vouloir ~ müssen/können/wollen).
- Hard for DE/EN natives (ordered): pronunciation (nasal vowels, /y/ vs /u/ vs /ø/, French /ʁ/, no stress, syllable timing, liaison, enchaînement, e muet, intonation/prosody by rhythm groups), spelling-to-sound and silent letters, gender and agreement (adjectives, past participle agreement with avoir + preceding direct object), articles (partitive du/de la/des, de after negation), pronoun system (clitic order: me le lui, y, en), relative pronouns (dont, lequel/auquel/duquel, ce qui/ce que/ce dont), subjonctif triggers and tense sequencing, passé composé vs imparfait aspect (German Perfekt/Präteritum register differences cause misfires), plus-que-parfait/conditionnel/ si-clauses, mood after conjunctions, prepositions with verbs (penser à/de, parler de, décider de), verb government, register split (written vs spoken French is large).
- Listening: connected speech, elision (j'sais pas, chuis, t'as), ne-dropping, interjections, tempo, verlan (optional), regional accent (Québécois, Belgian, Southern France).

### B2. Faux amis DE/EN → FR (replaces earlier list; Revision 2)
Tag = which L1 the trap affects. Entries are standard textbook faux amis; only éventuellement and demander were checked online (https://en.wikipedia.org/wiki/Faux_ami , VERIFIED; it also notes that in Quebec éventuellement is used like English 'eventually').
1. actuellement – at present (not 'actually' = en fait/vraiment) [EN; DE speakers also confuse the adverb, though aktuell ≈ actuel is right]
2. éventuellement – possibly/if need be (not 'eventually' = finalement/à la fin) [EN only; German eventuell matches French]
3. librairie – bookshop (not library = bibliothèque) [EN]
4. sympathique (sympa) – nice, friendly (not 'sympathetic' = compatissant) [EN; German sympathisch matches]
5. passer un examen – to sit/take an exam (réussir/être reçu = pass) [EN; also DE: durchfallen/bestehen vs passer]
6. assister à – attend (not 'assist' = aider) [EN; DE assistieren also = help]
7. attendre – wait (not 'attend') [EN]
8. blessé – injured (not 'blessed' = béni) [EN]
9. coin – corner (not coin = pièce) [EN]
10. déception – disappointment (not deception = tromperie) [EN]
11. demander – to ask (not 'demand' = exiger/réclamer) [EN, VERIFIED example on Wikipedia]
12. location – rental/hire (not 'location' = emplacement/lieu) [EN]
13. préservatif – condom (not preservative = conservateur) [EN]
14. rester – stay/remain (not 'rest' = se reposer) [EN]
15. sensible – sensitive (not 'sensible' = raisonnable/sensé) [EN]
16. conférence – lecture/talk (not 'conference' = congrès/colloque) [EN, DE (Konferenz)]
17. chair – flesh/skin (not 'chair' = chaise) [EN]
18. crayon – pencil (not crayon = crayon de couleur/pastel) [EN]
19. formidable – great (not 'formidable' = redoutable/imposant) [EN]
20. large – wide (not 'large' = grand/gros) [EN]
21. monnaie – change/currency (not 'money' = argent) [EN]
22. prétendre – to claim (not 'pretend' = faire semblant) [EN; DE prätendieren is archaic, not a risk]
23. supporter – to put up with (not 'support' = soutenir) [EN]
24. stage – internship/course (not stage = scène) [EN; DE 'Stage' not usual]
25. sale – dirty (not 'sale' = vente/soldes) [EN]
26. raisin – grape (not 'raisin' = raisin sec) [EN]
27. journée – day (not 'journey' = voyage/trajet) [EN]
28. chance – luck (German Chance = opportunity = occasion/possibilité) [DE]
29. promotion – special offer, or school year-group (German Promotion = doctorate = doctorat) [DE]
30. gymnase – sports hall (German Gymnasium = secondary school = lycée) [DE]
31. pension / retraite – German Rente/Pension = retraite; French pension = board/lodging or payment [DE]
32. spirituel – witty/clever (the usual sense; English 'spiritual' and German spirituell = religious/inner are only the secondary sense) [EN, DE]
33. billion – FR billion = 10^12; milliard = 10^9 (English billion = 10^9) [EN; DE Billion = 10^12 matches]
34. travailler / travel – travailler = to work (not 'travel' = voyager) [EN]
35. lecture – reading (not 'lecture' = cours/conférence) [EN]
36. ancien – former (before noun) or ancient/old (after noun) [EN, DE]

Further candidates, UNVERIFIED as faux amis but commonly listed: achever, agenda, cave, comédien, délai, effectivement, fameux, issue, ignorer (= not know), patron, rude, versatile, vexé.

### B3. The "Duolingo-made B1" profile
What Duolingo covers reasonably well: high-frequency lexicon (top ~1,500–2,500 words), basic verb conjugations (présent, passé composé, futur proche, imparfait, conditionnel to some degree), reading short sentences, recognising written forms, basic gender/articles, listening to slowed single sentences, repetitive translation and listening drills. Duolingo's own CEFR statements were not verified (support page reachable but not read): https://support.duolingo.com/hc/en-us/articles/4404249056141 . [UNVERIFIED and removed: the earlier claim citing Jiang et al. 2021 and Vesselinov & Grego 2012 about Duolingo outcomes. The Duolingo support page above was reachable but I did not confirm any CEFR statement on it. The coverage list in this paragraph is my own assessment of the app's design (short sentences, translation drills), not research.]
What it covers poorly:
- Sustained listening: authentic, fast, colloquial speech; note-taking; interviews and radio.
- Speaking: free production and interaction; spoken fluency; pronunciation feedback (limited speech recognition).
- Extended reading: multi-paragraph argumentative/journalistic texts.
- Writing: paragraph-level, cohesion, argumentative essays, formal letters.
- Grammar depth: pronoun ordering, relatives (dont/lequel), subjonctif contrasts, concordance des temps, participe passé agreement, passive/pronominal nuance, discours indirect, subordination and connectors.
- Pragmatics/register: formal vs informal email, politeness formulae, spoken vs written.
- Productive vocabulary: collocations, word formation, abstract vocabulary.
Typical resulting profile: recognition-level B1 reading of simple texts, A2–B1 listening to slow speech, A2 speaking, A2 writing; accuracy gaps in agreement and pronouns; strong fossilised "textbook" structures.

DELF B2 format. The FEI page itself was not fetchable (bot block). Verified instead from (a) https://en.wikipedia.org/wiki/Dipl%C3%B4me_d%27%C3%A9tudes_en_langue_fran%C3%A7aise (DELF B2 table) and (b) a NRW school-ministry copy of an official junior/scolaire B2 sample, https://www.schulministerium.nrw/sites/default/files/documents/BeispielB2.pdf : four parts of 25 points each, total 100, pass 50/100 with at least 5/25 in each part. Listening about 30 min (Wikipedia: two recordings, about 8 min in total, first played twice, second once; the school sample has 14+5 questions); reading 60 min (texts of about 1,000 words in total); writing 60 min (argued viewpoint, about 250 words or more; in the school sample, a formal letter); speaking 20 min plus 30 min preparation (state and defend a view based on a short document, then debate with the examiner). This replaces my earlier '40 min listening' figure, which was wrong. Tout-public details should still be rechecked on FEI in a normal browser.

### B4. Prioritised gap list for early-B1 Duolingo learner (top 25)
1. Listening to authentic speech at normal speed (podcasts, radio, interviews), including reductions (j'sais pas, y'a)
2. Spontaneous speaking: fluency, repair strategies, interactional phrases
3. Pronunciation: nasals, /y/ vs /u/, /ʁ/, rhythm groups, e muet, liaison/enchaînement
4. Pronoun system: clitic placement and order, y/en, COD/COI, imperative with pronouns
5. Passé composé vs imparfait vs plus-que-parfait in narration
6. Subjonctif: triggers (il faut que, bien que, pour que, avant que), present/past, vs indicatif (je pense que/je ne pense pas que)
7. Relative pronouns (qui/que/dont/où/lequel/ce dont) and complex sentences
8. Conditionnel and si-clauses (type 1/2/3), hypothesis and regret
9. Participe passé agreement (avoir with preceding COD; pronominal verbs)
10. Connectors and cohesion (cependant, en revanche, d'ailleurs, par conséquent, néanmoins, tandis que, alors que)
11. Argumentative writing structure (thèse/antithèse, introduction, conclusion, 250 words)
12. Formal writing/register (lettres formelles, formules de politesse, courriel)
13. Passive voice, nominalisation and stylistic variation
14. Discours indirect and concordance des temps
15. Articles: partitifs, de after negation/quantity, absence of article
16. Prepositions with verbs/countries/cities (à/en/au, penser à/de, avoir besoin de)
17. Gender of nouns (learn with article) and agreement of adjectives
18. Gérondif, participe présent, infinitive constructions (après avoir…, avant de…)
19. Vocabulary: B1→B2 abstract vocabulary, collocations, word families (suffixes -tion/-ment/-eur)
20. Faux amis and polysemy (see B2)
21. Spoken vs written register: ne-dropping, on vs nous, inversion/est-ce que, informal vocabulary
22. Idioms and expressions; verbes à particules (se mettre à, finir par, venir de)
23. Interaction: expressing opinion, agreeing/disagreeing, hedging
24. Fast reading and inference with unknown words (extensive reading)
25. Dictation/orthography: homophones (a/à, ou/où, ces/ses/c'est), accents, verb endings (-é/-er)

### B5. B1→B2 gap
- Vocabulary (estimate): B1 ~2,000–3,000 word families active+passive; B2 ~4,000–5,000 (some sources up to 6,000 lemmas). For reading, ~95% text coverage needs perhaps 4,000–5,000 word families in French (Frequency dictionary of French; Lonsdale & Le Bras; Nation-style coverage thresholds). English cognates help EN natives with academic vocabulary, so the "unknown" part is the common, everyday, Germanic-origin French (non-cognate) vocabulary: fall back on the frequency list top 5,000 + CEFR vocab lists (Kwiziq, Référentiel B2, Vocabulaire progressif du français).
- B2 grammar from the Référentiels / FLE progressions (Niveau B2 pour le français, Beacco et al.; Grammaire progressive du français niveau avancé): subjonctif (present/past) with conjunctions, relatives composées (lequel, auquel, dont + ce dont), pronoms doubles, passif/pronominal/impersonal, discours rapporté with concordance, expression of cause/consequence/concession/opposition/but/condition, nominalisation, mise en relief (c'est…qui/que, ce que… c'est), participe présent/gérondif, plus-que-parfait, conditionnel passé, hypothesis, futur antérieur, negation structures (ne…que, ni…ni, ne…guère), ordre des adjectifs/place.
- Argumentative writing: thesis, arguments with examples, counter-arguments, concession, conclusion; formulaic connectors; formal letters (lettre de motivation, lettre au journal, réclamation).
- Spoken interaction: handling discussion, defending a point of view, rephrasing, managing turn taking; practice with 3-min monologues + 5-min Q&A.

---

## C. Using the L1s in the app

### C1. Which support language when
Principles (SLA-informed; apply as defaults and let user override):
- For French: use German vs English by purpose.
  - German: grammar-category explanations where German is closer in structure (Konjunktiv ↔ subjonctif, gender as concept, sein/haben auxiliary selection, case-based pronoun distinctions (accusative/dative ↔ COD/COI), word-order contrasts in subordinate clauses, modal verbs, Präteritum vs Perfekt register ≈ passé simple/passé composé).
  - English: lexical glosses for Latin-derived vocabulary (word families, cognate hints, etymology via Latin/Norman), faux amis (EN-driven), register contrasts, aspect (English progressive vs imparfait), and most reference/FLE materials in English are plentiful.
  - Chinese: rarely helps for French grammar; useful for aspect (了 ~ passé composé; 过; progressive 在 vs imparfait not parallel), measure-word-free article logic is the opposite, so only for quick analogy with sentence-final/discourse particles and register notes; mostly skip.
  - Prefer target-language (French) definitions at B1+ for vocabulary, with L1 gloss on tap.
- For Japanese:
  - Chinese: kanji/kango meaning, character composition, shifted meanings, on'yomi mnemonics, Japanese idioms vs chengyu, written register (书面语 vs 文語). Present Chinese as the default for kanji word glosses and flag false friends in red.
  - German or English: grammar function explanation (particles, keigo, passive/causative), English being the lingua franca for Japanese-learner resources (Tae Kim, Bunpro, Imabi, DoJG); German for a Japanese-German comparison of aspect, V-final syntax (verb-final subordinate clauses in German parallel Japanese ordering), politeness (Sie/du ≈ keigo), modal particles (doch/ja/mal/eben ≈ よ/ね/さ).
  - Japanese-Japanese definitions (国語辞典 style) from N1 onwards: encourage with furigana and Chinese gloss fallback.
- Rule: single support language per card by default, to avoid cognitive overload; show a second on demand.

### C2. Cross-linguistic explanation tricks
- French subjonctif via German Konjunktiv I/II: both mark non-factual/dependent stance, but French subjonctif is mandatory after specific triggers (volition, emotion, doubt, necessity, concessives), not for reported speech like Konjunktiv I; German Konjunktiv II ≈ French conditionnel (würde-form/ si-clauses), not subjonctif. This distinction is the main trap.
- French passé composé vs imparfait vs German Perfekt/Präteritum and English simple past/past progressive.
- French COD/COI pronouns via German Akkusativ/Dativ: le/la/les ≈ ihn/sie/es, lui/leur ≈ ihm/ihr/ihnen; y/en have no German pronoun equivalent (da-/davon compounds: darauf, davon ≈ y/en).
- Relatives: dont ≈ dessen/deren/wovon; lequel ≈ welcher; German case helps.
- Gender: French gender frequently differs from German (le soleil vs die Sonne; la lune vs der Mond); teach gender via suffix rules and by contrast to German "false gender friends".
- Verbal aspect and chaining: Japanese て-form and Chinese 了/着/过; Japanese aspect たら/と/ば/なら vs Chinese 如果/就; Japanese passive/causative vs Chinese 被/让/叫/使.
- Kanji: leverage Chinese: for each new kanji word, show Chinese form + pinyin, flag differences (shinjitai), show meaning matches/mismatches; use character families (phonetic series 青/清/晴/情/精/静) – Chinese natives already know the phonetic components, which can predict on'yomi (青 sei → 清 sei, 晴 sei, 情 jō/sei: the phonetic-semantic compound system works partly for on'yomi via Middle Chinese).
- Keigo via German Sie-form/Höflichkeit, but emphasise that keigo is lexical/grammatical and relational.

### C3. Evidence on L1 use / translanguaging (summary; sources to verify)
- General (VERIFIED existence): Hall, G. & Cook, G. (2012). Own-language use in language teaching and learning. Language Teaching 45(3), 271-308 – a state-of-the-art review that questions monolingual-only teaching and reviews psycholinguistic, cognitive and sociocultural support for own-language use. VERIFIED: https://researchportal.northumbria.ac.uk/en/publications/own-language-use-in-language-teaching-and-learning-state-of-the-a/ . Also VERIFIED as a citation (bibliography entry only, content not read): Cook, V. (2001). Using the first language in the classroom. Canadian Modern Language Review 57(3), https://cpf.ca/wp-content/uploads/First-Language-Use-in-the-Second-Language-Classroom-Research-Bibliography.pdf ; Turnbull & Dailey-O'Cain (2010), First Language Use in Second and Foreign Language Learning, Multilingual Matters (same bibliography).
- Translanguaging: overview only, VERIFIED page exists: https://en.wikipedia.org/wiki/Translanguaging . García & Li Wei (2014) is UNVERIFIED (not opened). For an adult multilingual the practical meaning is comparing and switching languages in notes and thinking while keeping app output in the target language.
- Third-language transfer: the Typological Primacy Model literature exists – VERIFIED listing (abstract not opened): Gonzalez Alonso & Rothman (2017), Bilingualism: Language and Cognition, https://resolve.cambridge.org/core/journals/bilingualism-language-and-cognition/article/linguistic-and-cognitive-motivations-for-the-typological-primacy-model-tpm-of-third-language-l3-transfer-timing-of-acquisition-and-proficiency-considered/56606CE09ED7FEA6DA3F2437C6D31B94 . Bardel & Falk's 'L2 status factor': UNVERIFIED here (not opened). Design implication (hypothesis, not a finding): the learner may borrow from whichever known language is structurally closest (German or English for French; Chinese for Japanese lexis, much less for Japanese syntax).
- UNVERIFIED, remove from user-facing text unless checked: Butzkamm & Caldwell (2009), Cummins' interdependence hypothesis, Ringbom, Odlin (1989), Nation (2013), Laufer & Hulstijn (2001). The claim 'L1 glosses beat L2 glosses for beginners, L2 definitions better later' is a common teaching heuristic but I did not verify a source; treat as a configurable default.
- Caveat: negative transfer persists (kanji false friends, faux amis); explicit contrastive feedback is a sensible design response, not a proven result.

---

## D. Diagnostic design (30–45 minutes per language, adaptive)

### D1. Japanese (≈40 minutes; targets N2→N1 gaps)
1. Reading + vocabulary (10 min): 12 items. 4 kanji-reading items (kun, jukujikun, rendaku) with audio-hide; 4 contextual vocab (N1 words, yamato/katakana), 2 mimetic words in context, 2 false-friend kango (勉強-like). Adaptive: start N2 level, step up if ≥75%.
2. Grammar (8 min): 12 items – N2 sentence completion, N1 nuance pairs, particle choice, passive/causative, keigo transformation (choose correct form). Tag errors by category.
3. Reading speed + comprehension (7 min): one ~800–1,000 character editorial; record time; 4 questions (main idea, inference, author attitude); gives chars/min and accuracy.
4. Listening (8 min): 3 items at N2 speed (dialogues with reduction), 3 at N1 speed (news-like, pragmatic implicature), plus 4 minimal-pair/pitch items (橋/箸, 雨/飴, long/short vowels, geminates), plus dictation of one short reduced sentence.
5. Speaking (5 min, recorded): read-aloud of 3 tricky sentences (rendaku, long vowels, pitch), plus 60-second answer to a prompt; self-rating or automatic ASR scoring of mora timing; flag items for later review.
6. Writing (4 min): rewrite 2 translation-ese sentences into natural Japanese, plus a 3-sentence business email opening using keigo.
Output: skill × category heat map; vocabulary size estimate via frequency-band sampling; recommended starting stage.

### D2. French (≈40 minutes; targets B1→B2)
1. Vocabulary size (5 min): 40 yes/no or meaning items across frequency bands (1k–6k) with pseudo-words to correct for guessing; EN/DE cognate-vs-non-cognate stratification.
2. Grammar (8 min): 20 items: pronoun placement (y/en/double), relatives (dont/lequel), subjonctif vs indicatif, passé composé vs imparfait, participle agreement, si-clauses, prepositions, connectors. Tag errors.
3. Listening (10 min): 2 authentic clips: (a) interview ~2 min at natural speed twice (B2-style MCQ + 1 gist), (b) colloquial dialogue with reductions (3 items), plus 5-item dictation of reduced forms (je sais pas → chais pas).
4. Reading (7 min): one 500–600 word opinion article; 5 questions (main thesis, implicit meaning, connectors), measure speed.
5. Writing (6 min): 120-word argumentative paragraph on a prompt (human or LLM rubric: cohesion, register, accuracy, range); plus register conversion (informal → formal sentence).
6. Speaking (5 min, recorded): read-aloud (nasal vowels, u/ou, liaison, e muet) + 90-second opinion monologue; score pronunciation errors, hesitation, grammar range.
Output: heat map by CEFR descriptor (B1 / B2 / B2+), predicted DELF B2 sub-scores, and a gap ranking (use B4 list as tags).

### D3. Shared design considerations
- Use adaptive difficulty with early stopping; short items; record all errors with tag taxonomy; re-test every 4–6 weeks with a 10-minute mini-diagnostic.
- Since the learner is a native speaker of three languages, skip metalinguistic basics; test production over recognition wherever possible.
- Limit support-language noise: run all instructions in English (or learner's choice) and keep Chinese glosses only for the kanji/kango items.

---

## E. Caveats and items for verification (Revision 2)
- Items marked UNVERIFIED anywhere in this file were NOT opened or confirmed in Revision 2. Treat them as practitioner knowledge or memory, not as citable evidence.
- The FEI site (france-education-international.fr) blocked my automated fetches (bot-protection 403), so DELF B2 details come from Wikipedia and a NRW school-ministry copy of an official sample (see B3), not from FEI directly.
- JLPT.jp level-summary page returned only a maintenance notice, so N1/N2 vocabulary and kanji counts come from an unofficial site (see A5). JLPT does not publish official counts for N1-N5 (the post-2010 test).
- No study was found that directly quantifies 'Chinese-L1 learners read better than they listen' as one contrast. The verified studies (A3) support its two halves separately and modestly (all have small samples).
- Faux ami and false-friend lists: individual items are standard textbook examples; only éventuellement/demander (Wikipedia Faux ami) and the four historical kango shifts (Wikipedia Sino-Japanese vocabulary) were checked online.