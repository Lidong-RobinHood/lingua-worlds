# W14 - Authentic native media canon, Japanese and French (A2 entry to C1/N1+)

Research date: 2026-12-02. Scope update applied: ladders start at an A2 entry rung (Rung 0, plus an easy Rung 1), so the same app serves a beginner in a future language and the current learner (JA N2, FR early B1). Spanish is covered by another worker.
Not legal advice. Paraphrased; no copyrighted text reproduced. Streaming catalogues change monthly: every "Netflix/TVer/etc." entry is [unverified] for Austria/Germany unless stated; check JustWatch or the service on the day.

## 0. What I verified live (and what failed)

| Item | Result | URL |
|---|---|---|
| Aozora terms (updated 2022-01-01) | Public-domain works: free to copy, redistribute (free or paid), narrate, adapt; may convert format, change ruby/gaiji markup; may modernise spelling within Art. 20(2)(iv); no payment or permission. Asks that the credits (title, author, transcriber, proofreader, dates, origin note) stay and that changes to the base text be noted. In-copyright works: read/download and private copy only. Card/index CSV: CC BY 4.0. Work manual: CC BY-NC 4.0. Name "Aozora Bunko" may be used to state the source, without implying endorsement | https://www.aozora.gr.jp/guide/kijyunn.html |
| Aozora after the 2018 extension | Japan went to life+70 on 2018-12-30. Aozora announced it would also accept in-copyright and orphan works with rights-holder agreement. It published a list of ~20 years' worth of authors who can no longer be published. Aozora files whose authors died in 1968 or later are not PD | https://www.itmedia.co.jp/news/articles/1901/12/news020.html |
| Aozora card pages (fetched 2026-12-02) | Exist: 夢十夜 148/799, こころ 148/773, 坊っちゃん 148/752, 羅生門 879/127, 鼻 879/42, 蜘蛛の糸 879/92, 藪の中 879/179, 走れメロス 35/1567, 人間失格 35/301, 山月記 119/624, 銀河鉄道の夜 81/43737, 注文の多い料理店 81/1927, 檸檬 74/424, ごん狐 121/628. URL pattern: https://www.aozora.gr.jp/cards/000879/card127.html. Edogawa Ranpo person page 1779 lists 二銭銅貨, 心理試験, 人間椅子, 怪人二十面相, 少年探偵団 and many more (押絵と旅する男 = card 56645). My guessed ID for 風の又三郎 was wrong (404): look it up on the author page | https://www.aozora.gr.jp/index_pages/person1779.html |
| Aozora CORS | A test request with an Origin header got HTTP 200 and NO Access-Control-Allow-Origin header, so a browser app cannot fetch Aozora files at runtime. Texts must be bundled (PD only) or opened by link. An Aozora mirror on GitHub exists in my memory but could not be checked from this sandbox [unverified] | test on card file 127_15260.html |
| LibriVox licence | Recordings are donated to the public domain, usable without permission, also commercially; credit preferred, not required. Caveat: this is US law; LibriVox normally records texts published before 1923; outside the USA check the work's status locally | https://librivox.org/pages/public-domain/ |
| LibriVox catalogue (API, queried by author) | Japanese readings exist (see section 3): Sōseki 坊っちゃん 4h26, こころ 8h47, 草枕 4h28, 永日小品 2h34, 野分, 二百十日, 明暗 16h39; Akutagawa 杜子春 27 min, 路上; Niimi ごん狐 16 min, 幼年童話; Mori Ōgai 雁 3h42; Dazai グッド・バイ, ろまん燈籠. None found for Miyazawa, Nakajima, Ranpo, Kajii. French readings: Maupassant (Contes de la bécasse, Boule de suif, Le Horla, Contes du jour et de la nuit, Une vie), Daudet (Lettres de mon moulin, Tartarin), Hugo (Misérables 1-4, Notre-Dame, Claude Gueux, Dernier Jour d'un condamné), Verne (13 titles), Zola (Germinal, J'accuse), Flaubert (Bovary, Salammbô), Balzac (15), Colette (Le Blé en herbe, La Femme cachée), Proust (Jeunes filles en fleurs), Apollinaire (Alcools), Alain-Fournier (Grand Meaulnes), Leroux (Chambre jaune, Fantôme), Leblanc (8 Lupin titles), Stendhal, Voltaire (Candide, Zadig), Mérimée (Carmen, Vénus d'Ille), Perrault, La Fontaine (all 12 books, many versions), Sand, Gide, Laclos, Dumas (Monte-Cristo 51h, Mousquetaires 27h, Tulipe noire) | https://librivox.org/api/feed/audiobooks/?author=... |
| Saint-Exupéry | Slate (2015 article): outside France, PD since 2015-01-01 (life+70). In France not before about 2033, because he was "mort pour la France" (+30 years, 1951 law) and wartime extensions give ~88 years 120 days | https://www.slate.fr/story/97573/saint-exupery-domaine-public |
| France "mort pour la France" rule | Community wiki page: +30 years on top of 70; for authors who died for France before 1995, 94y272d for works published to 1920, 88y120d for 1921-47, 80y from 1948; first authors (d.1914) entered PD 2009-10-01. Wiki, so verify | https://fr.wikisource.org/wiki/Aide:Auteurs_morts_pour_la_France |
| Gallica reuse terms | Page failed to load. [unverified]. Prefer Wikisource/Gutenberg/LibriVox text over Gallica scans for bundling; use Gallica for links | - |
| Netflix pages seen in search results | Midnight Diner (title id 80113037) has pages in many regions (SE, IE, NZ, TW, ID, KZ, NP); Dix pour cent / Call My Agent id 80133335 has FR page. Page existence is not proof for AT/DE | https://www.netflix.com/title/80113037 |
| César 2026 (51st) | Best film "L'Attachement" (Carine Tardieu), per Fnac/Orange/CNC headlines | https://www.cnc.fr/cinema/actualites/le-palmares-des-cesar-2026_2547678 |
| TVer / NHK+ | Both are geo-restricted to Japan; circumventing with a VPN breaches their terms. Not recommended; NHK World-Japan (international, English-subtitled, free) is the legal route | secondary search only [unverified] |

### 0.1 The "triple test" for bundling a text (important, easy to miss)

A static GitHub Pages repo is served worldwide from a US host, so I recommend a work is bundled only if it passes all three:
1. **EU/France**: life+70 expired, including French extensions (mort pour la France +30, wartime extensions). Safe rule: author died 1945 or earlier and not killed in war service -> clear. Colette (d.1954): nominally PD since 2025-01-01 [verify per work]. Saint-Exupéry: no, in France.
2. **Japan**: author died 1967 or earlier (grandfathered at life+50 before the 2018 change). Dazai, Ranpo, Tanizaki, Ango pass.
3. **US**: published before 1931 is PD (rolling 95-year rule). For authors who died after 1945, works first published later may have had US copyright "restored" in 1996 (URAA). This is my understanding of US law and is **[unverified, ask a lawyer]**. Practical result: authors who died 1945 or earlier (Sōseki, Akutagawa, Miyazawa, Nakajima, Niimi, Kajii, Ōgai, Kyōka, Yumeno, Okamoto Kidō; Maupassant, Hugo, Verne, Leblanc, Leroux, etc.) are "PD-A: bundle". Dazai, Ranpo, Ango, Oda Sakunosuke, Tanizaki are "PD-B: PD in JP and EU, but a US claim is conceivable; link to Aozora or bundle only after you accept the risk". Risk is small for a personal, non-commercial app but a DMCA takedown of the repo is the failure mode.

Also: modern translations, critical editions, notes, and new-orthography typesetting can carry their own rights (Aozora says translators' rights count). Only use the original-language PD text, or your own text.

Copyright codes below: **PD-A** bundle OK; **PD-B** PD in JP/EU, US caution; **C** copyrighted, link only (no text, no subtitles, no audio rip, no scripts in the repo).
Difficulty is my estimate for this learner (native Chinese, so kanji/kango and 漢文-derived vocabulary are cheaper than for most; JA N2, FR early B1); treat as a prior and let the app recalibrate from known-word coverage.

---

## 1. JAPANESE CANON (80 works)

Difficulty: **N3** (A2 entry) / **N2** / **N2+** / **N1** / **N1+**. Access abbreviations: AB = Aozora Bunko, LV = LibriVox, NF = Netflix, NHK-W = NHK World-Japan (free, subtitled), YT = YouTube, buy = Kindle/paper/BookWalker/Audible.

### 1.1 Classics, public domain (Aozora)

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| J1 | 蜘蛛の糸 / The Spider's Thread | Akutagawa, 1918 | Fable | A sinner on a thread out of hell; moral twist in 5 min | Written for children's magazine; polite narrator, plain sentences; Buddhist words | N2 (easy) | ~5 min | AB 879/92 | PD-A |
| J2 | 羅生門 / Rashōmon | Akutagawa, 1915 | Historical short | A servant at a ruined gate decides whether to steal | Dense kango, Heian setting, short sentences, vivid imagery; Chinese-native advantage | N2+ | ~10 min | AB 879/127 | PD-A |
| J3 | 鼻 / The Nose | Akutagawa, 1916 | Satire | A monk with a huge nose, cure, and vanity | Wry narrator, Konjaku-derived tale, formal | N2+ | ~15 min | AB 879/42 | PD-A |
| J4 | 杜子春 / Tou Zichun | Akutagawa, 1920 | Chinese fable retold | Wealth, hermit tests, loyalty; the Tang setting is familiar to a Chinese reader | Simple narration for kids; Chinese names | N2 | ~20 min | AB; LV 27 min | PD-A |
| J5 | 藪の中 / In a Grove | Akutagawa, 1922 | Mystery | Seven testimonies, no truth; source of the Kurosawa film | Court-record register, each witness a different voice | N1 | ~20 min | AB 879/179 | PD-A |
| J6 | 走れメロス / Run, Melos! | Dazai, 1940 | Adventure/morality | Race against an execution deadline | Declamatory, rhetorical, school staple; Schiller-based | N2 | ~20 min | AB 35/1567 | PD-B |
| J7 | 人間失格 / No Longer Human | Dazai, 1948 | Confessional novel | A man who cannot connect, narrated in three notebooks | First-person, confessional, plain but dark; dated vocabulary | N1 | ~4 h read | AB 35/301 | PD-B |
| J8 | 女生徒 / Schoolgirl | Dazai, 1939 | Monologue | One day of a girl's thoughts, in feminine speech | 女ことば, stream of consciousness, long chains of short clauses | N2+ | ~30 min | AB (Dazai page) | PD-B |
| J9 | 夢十夜 / Ten Nights of Dreams | Sōseki, 1908 | Surreal vignettes | Ten eerie dreams; each can be read in 5 min | Meiji written style, poetic images; AB offers modern-kana version | N1 | ~40 min | AB 148/799 | PD-A |
| J10 | 坊っちゃん / Botchan | Sōseki, 1906 | Comic picaresque | Hot-headed Tokyo teacher vs. a provincial school | Fast Edo-ko voice, nicknames, Matsuyama dialect, comedy | N2+ | ~4.5 h audio | AB 148/752; LV 4h26 | PD-A |
| J11 | こころ / Kokoro | Sōseki, 1914 | Psychological novel | A student, his "Sensei", and a long confession letter | Polite, formal Taishō; letter section long and abstract | N1 | ~9 h audio | AB 148/773; LV 8h47 | PD-A |
| J12 | 草枕 / Kusamakura | Sōseki, 1906 | Aesthetic travelogue | A painter flees the human world to a hot-spring village | Heavy 漢詩 allusion, dense kango; Chinese-native gets extra reward | N1+ | ~4.5 h audio | AB; LV 4h28 | PD-A |
| J13 | 山月記 / The Moon Over the Mountain | Nakajima Atsushi, 1942 | Tang-dynasty tale | A scholar turned tiger recites his regret | Kanbun-style diction, parallel phrases, Chinese setting | N1 | ~15 min | AB 119/624 | PD-A |
| J14 | 銀河鉄道の夜 / Night on the Galactic Railroad | Miyazawa Kenji, wr. 1920s, pub. 1934 | Fantasy | A boy rides a train through the Milky Way | Poetic, astronomy and Esperanto-like names, dialogues easy | N1 | ~1.5 h read | AB 81/43737 | PD-A |
| J15 | 注文の多い料理店 / The Restaurant of Many Orders | Miyazawa, 1924 | Dark fairy tale | Hunters keep obeying sign after sign | Repetitive structure, onomatopoeia, very short | N2 | ~20 min | AB 81/1927 | PD-A |
| J16 | 風の又三郎 / Matasaburō of the Wind | Miyazawa, 1934 | Children's fantasy | A mysterious transfer pupil; a windy autumn | Tohoku-flavoured children's speech, onomatopoeia | N2+ | ~1 h read | AB (look up on author page) | PD-A |
| J17 | ごん狐 / Gon the Fox | Niimi Nankichi, 1932 | Children's tale | A mischievous fox tries to make amends | Narrated storyteller voice, school classic, simple | N3-N2 | ~10 min | AB 121/628; LV 16 min | PD-A |
| J18 | 檸檬 / Lemon | Kajii Motojirō, 1925 | Lyrical short | A lemon left as a "bomb" in a bookshop | Sensory writing, rare kanji, short | N1 | ~15 min | AB 74/424 | PD-A |
| J19 | 二銭銅貨 / The Two-Sen Copper Coin; 人間椅子 / The Human Chair | Edogawa Ranpo, 1923 / 1925 | Detective / horror | Cipher-puzzle debut; a chilling letter | Taishō-era slang, grotesque tone | N1 | ~30 min each | AB (person 1779) | PD-B |
| J20 | 怪人二十面相 / The Fiend with Twenty Faces | Ranpo, 1936 | Youth detective | Master thief vs. detective Akechi and the Boy Detectives | Juvenile prose, clear dialogue, easy to follow | N2 | ~4 h read | AB 1779/57228 | PD-B |
| J21 | 高瀬舟 / The Boat on the Takase River | Mori Ōgai, 1916 | Moral short | A convicted man's calm raises an ethics question | Formal, Edo setting | N1 | ~30 min | AB | PD-A |
| J22 | 雁 / The Wild Geese | Ōgai, 1911-13 | Novel | A missed encounter between a student and a moneylender's mistress | Plain Meiji prose | N1 | ~3.7 h audio | AB; LV 3h42 | PD-A |
| J23 | 高野聖 / The Holy Man of Kōya | Izumi Kyōka, 1900 | Gothic tale | A monk meets a woman in a haunted mountain | Ornate, rhythmic, archaic | N1+ | ~1.5 h read | AB | PD-A |
| J24 | 夫婦善哉 / Marital Bliss (Meoto Zenzai) | Oda Sakunosuke, 1940 | Osaka novel | A feckless husband and a loyal geisha in Osaka | Strong Osaka dialect, food, money talk | N1 | ~1 h read | AB | PD-B |
| J25 | 半七捕物帳 / Hanshichi's Case Files | Okamoto Kidō, 1917- | Edo detective | The first Japanese detective series, set in the Edo era | Edo vocabulary, formal | N1 | many short stories | AB | PD-A |
| J26 | ドグラ・マグラ / Dogra Magra | Yumeno Kyūsaku, 1935 | Avant-garde mystery | A man with no memory in an asylum; notorious "mind-bending" book | Archaic, chanted passages, enormous kanji range | N1+ | ~10 h read | AB | PD-A |
| J27 | 竹取物語 / The Tale of the Bamboo Cutter | anon., c. 10th c. | Classical tale | Kaguya-hime; the Ghibli film source | Classical Japanese, needs modern-language support | N1+ | short | AB (original; modern retellings on AB are by credited translators, check) | PD-A (original) |
| J28 | 寺田寅彦 essays (e.g. 科学と文学 type pieces) | Terada Torahiko, 1920s-30s | Science essays | Physics of everyday things by a scientist-writer | Clear argumentative prose, scientific vocab | N1 | 5-20 min each | AB | PD-A |
| J29 | 堕落論 / On Decadence | Sakaguchi Ango, 1946 | Essay | Post-war manifesto; shocking and quotable | Punchy sentences, abstract nouns | N1 | ~15 min | AB | PD-B |

### 1.2 Modern literature (copyrighted: link/buy)

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| J30 | ショートショート: ボッコちゃん ほか / Bokko-chan and other short-shorts | Hoshi Shin'ichi, from 1958 | Sci-fi short-short | A twist in 3-8 pages | Spare, timeless language, few names | N2 (easy) | 3-8 pages each | buy (Shinchosha bunko, Kindle) | C |
| J31 | コーヒーが冷めないうちに / Before the Coffee Gets Cold | Kawaguchi Toshikazu, 2015 | Fantasy drama | A café where you can go back in time, with rules | Dialogue-driven, simple narration | N2 | ~5 h | buy; library apps | C |
| J32 | 木曜日にはココアを / Cocoa on Thursdays | Aoyama Michiko, 2017 | Linked short stories | Tiny kindnesses connect strangers | Soft, everyday, polite speech | N2 | ~4 h | buy | C |
| J33 | キッチン / Kitchen | Yoshimoto Banana, 1988 | Novella | Grief, food, an unusual family | Conversational, short sentences, feminine/young speech | N2 | ~3 h | buy | C |
| J34 | 博士の愛した数式 / The Housekeeper and the Professor | Ogawa Yōko, 2003 | Literary | A professor with an 80-minute memory and a housekeeper's son | Gentle, polite, mathematical terms | N2+ | ~6 h | buy; film 2006 | C |
| J35 | コンビニ人間 / Convenience Store Woman | Murata Sayaka, 2016 | Literary satire | A woman happy only in a konbini | First-person, konbini keigo, social-pressure vocabulary | N2+ | ~3 h | buy | C |
| J36 | 容疑者Xの献身 / The Devotion of Suspect X | Higashino Keigo, 2005 | Detective | A genius mathematician covers up a murder | Clean, plot-first prose, science/maths terms | N2+ | ~8 h | buy | C |
| J37 | ナミヤ雑貨店の奇蹟 / Miracles of the Namiya General Store | Higashino, 2012 | Fantasy mystery | Letters passing through a shutter across decades | Mixed 1980s/2010s speech, easy | N2 | ~8 h | buy; film 2017 | C |
| J38 | かがみの孤城 / Lonely Castle in the Mirror | Tsujimura Mizuki, 2017 | YA mystery | Seven school-refusers in a mirror castle | Teen speech, easy narration | N2 | ~10 h | buy; film 2022 | C |
| J39 | 告白 / Confessions | Minato Kanae, 2008 | Thriller | A teacher's quiet revenge told in monologues | Distinct voices for each narrator | N2+ | ~5 h | buy; film 2010 | C |
| J40 | 舟を編む / The Great Passage | Miura Shion, 2011 | Workplace novel | Making a dictionary over 15 years | Language/lexicography vocabulary; a perfect fit for a learner | N2+ | ~7 h | buy; film 2013, anime 2016 | C |
| J41 | 火車 / All She Was Worth | Miyabe Miyuki, 1992 | Detective | A missing fiancée with a stolen identity | Procedural, financial/legal terms, long | N1 | ~12 h | buy | C |
| J42 | オレたちバブル入行組 / Bubble-era Bankers (Hanzawa) | Ikeido Jun, 2004 | Business thriller | Bank intrigue; spawned the hit drama | Business jargon, honorifics, tense dialogues | N2+ | ~8 h | buy | C |
| J43 | 夜は短し歩けよ乙女 / The Night Is Short, Walk On Girl | Morimi Tomihiko, 2006 | Comic romance | One long night in Kyoto, with baroque comedy | Archaic, mock-literary diction; contrast with plain modern style | N1 | ~6 h | buy; film/anime 2017 | C |
| J44 | 夏物語 / Summer Stories | Kawakami Mieko, 2019 | Literary | A woman considers a child alone | Osaka dialect in dialogue, long reflective passages | N1 | ~14 h | buy | C |
| J45 | 海辺のカフカ / Kafka on the Shore | Murakami Haruki, 2002 | Magical realism | Two storylines (runaway boy; old man and cats) | Plain, rhythmic, many loanwords; clean dialogue | N2+ | ~20 h | buy | C |
| J46 | 神の子どもたちはみな踊る / After the Quake | Murakami, 2000 | Short stories | Six stories around the 1995 earthquake | Short, easy, varied voices | N2 | ~4 h | buy | C |

### 1.3 Manga (copyrighted: buy / legal apps; furigana is standard in most)

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| J47 | よつばと! / Yotsuba&! | Azuma Kiyohiko, 2003- | Slice of life | A 5-year-old finds wonder in everyday things | Child speech, hiragana-heavy, everyday objects | N3 (A2 entry) | 15+ vols, ~10 min/chapter | buy (ebook) | C |
| J48 | ドラえもん / Doraemon | Fujiko F. Fujio, 1969- | Kids' sci-fi comedy | Gadgets and mischief | Full furigana, simple dialogue | N3 | short chapters | buy; library | C |
| J49 | しろくまカフェ / Shirokuma Café | Higa Aloha, 2008- | Gag comedy | Animals at a café; relentless puns | Puns, animal-name wordplay | N2 | 4-panel/short | buy | C |
| J50 | 深夜食堂 (manga) / Midnight Diner | Abe Yarō, 2006- | Slice of life | One-chapter stories around a late-night diner | Casual spoken Japanese, food names, gentle emotional beats | N2 | 20+ vols | buy | C |
| J51 | 孤独のグルメ (manga) / The Solitary Gourmet | Kusumi Masayuki / Taniguchi Jirō, 1994-96 | Food/travel | A salaryman eats alone and monologues | Internal monologue style, food/restaurant terms | N2 | 1-2 vols | buy | C |
| J52 | ばらかもん / Barakamon | Yoshino Satsuki, 2009-21 | Slice of life | A calligrapher exiled to a Gotō island | Island dialect (五島弁) plus calligraphy terms | N2+ | 18 vols | buy | C |
| J53 | ちはやふる / Chihayafuru | Suetsugu Yuki, 2008-22 | Sports/romance | Competitive karuta | Waka (classical poems) mixed with modern speech | N2+ (N1+ for poems) | 50 vols | buy; anime on Crunchyroll [unverified EU] | C |
| J54 | 銀の匙 / Silver Spoon | Arakawa Hiromu, 2011-19 | Agriculture drama | A city boy at a Hokkaido farming high school | Agricultural and school vocabulary | N2+ | 15 vols | buy | C |
| J55 | 宇宙兄弟 / Space Brothers | Koyama Chūya, 2007- | Space drama | Two brothers; one becomes an astronaut | Technical terms, workplace dialogue | N2+ | 45+ vols | buy | C |
| J56 | ヒカルの碁 / Hikaru no Go | Hotta Yumi / Obata Takeshi, 1998-2003 | Sports/fantasy | A ghost of a Heian go master | Go terms, Heian echoes | N2 | 23 vols | buy | C |
| J57 | SPY×FAMILY | Endō Tatsuya, 2019- | Comedy/action | Fake family of spy, assassin, telepath | Light, family dialogue, spy jargon | N2 | ongoing | buy; free chapters on Shonen Jump+ app [unverified EU] | C |
| J58 | SAKAMOTO DAYS | Suzuki Yūto, 2020- | Action comedy | Retired assassin turned shopkeeper | Slangy, action sound words | N2 | ongoing | buy | C |
| J59 | 葬送のフリーレン / Frieren: Beyond Journey's End | Yamada Kanehito / Abe Tsukasa, 2020- | Fantasy | An elf mourns her party after the hero dies | Gentle, literary tone, fantasy terms | N2+ | ongoing | buy; anime on Crunchyroll/Netflix [unverified EU] | C |
| J60 | ブルーピリオド / Blue Period | Yamaguchi Tsubasa, 2017- | Art drama | A delinquent student discovers art | Art-school vocabulary, internal thoughts | N2+ | ongoing | buy | C |
| J61 | 【推しの子】/ Oshi no Ko | Akasaka Aka / Yokoyari Mengo, 2020-24 | Entertainment thriller | Reincarnated as the child of an idol, seeking revenge | Industry slang, SNS vocabulary | N2+ | 16 vols (complete) | buy | C |
| J62 | キングダム / Kingdom | Hara Yasuhisa, 2006- | Historical epic | China's Warring States, a slave who wants to be a general | Heavy kanji military terms; Chinese-native advantage | N1 | 70+ vols | buy | C |

### 1.4 Films

All link-only. Do not store scripts, subtitle files or frames, even for older films whose copyright may be expiring (the restoration, subtitles and music are separately protected).

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| J63 | となりのトトロ / My Neighbor Totoro | Miyazaki / Ghibli, 1988 | Family fantasy | Two sisters and forest spirits | Child-friendly, rural Showa speech, gentle | N3 | 86 min | Netflix (Ghibli is on Netflix outside the US/Canada/Japan, status [unverified]); buy | C |
| J64 | 千と千尋の神隠し / Spirited Away | Miyazaki, 2001 | Fantasy | A girl works in a spirit bathhouse | Honorifics and workplace keigo from the bathhouse, easy dialogue | N2 | 125 min | NF [unverified]; buy | C |
| J65 | もののけ姫 / Princess Mononoke | Miyazaki, 1997 | Epic | Humans vs. forest gods | Archaic/jidaigeki lexicon, solemn register | N2+/N1 | 134 min | NF [unverified]; buy | C |
| J66 | おもひでぽろぽろ / Only Yesterday | Takahata, 1991 | Drama | A woman recalls childhood on a rural holiday | Yamagata countryside speech, nostalgia | N2 | 118 min | NF [unverified]; buy | C |
| J67 | 風立ちぬ / The Wind Rises | Miyazaki, 2013 | Biographical | Aircraft designer in 1920s-30s | Period language, aeronautics terms | N1 | 126 min | NF [unverified]; buy | C |
| J68 | 君の名は。/ Your Name | Shinkai Makoto, 2016 | Romance/fantasy | Two teens swap bodies | Teen speech, dialect contrast Tokyo vs. rural Hida, clear delivery | N2 | 107 min | NF [unverified]; buy | C |
| J69 | 言の葉の庭 / The Garden of Words | Shinkai, 2013 | Romance | A rainy-day bench, a student and a teacher | Quotes a classical poem; literary words | N2+ | 46 min | buy; NF [unverified] | C |
| J70 | 時をかける少女 / The Girl Who Leapt Through Time | Hosoda Mamoru, 2006 | Sci-fi romance | A girl leaps back to fix small mistakes | Casual teen dialogue, clear | N2 | 98 min | buy | C |
| J71 | 万引き家族 / Shoplifters | Kore-eda Hirokazu, 2018 | Drama | A poor family surviving by theft | Naturalistic, overlapping, low-register Tokyo speech | N2+ | 121 min | buy; check NF/Prime [unverified] | C |
| J72 | 歩いても 歩いても / Still Walking | Kore-eda, 2008 | Family drama | One day when the family gathers for a memorial | Quiet family talk, subtle politeness | N2+ | 114 min | buy | C |
| J73 | 東京物語 / Tokyo Story | Ozu Yasujirō, 1953 | Family drama | An old couple visit their busy children | Slow, polite, formal postwar Tokyo; easy speed but formal | N2+ | 136 min | buy (Criterion); no PD bundling | C |
| J74 | 七人の侍 / Seven Samurai | Kurosawa Akira, 1954 | Jidaigeki epic | Villagers hire seven samurai | Period speech, mumbled in places | N1+ | 207 min | buy | C |
| J75 | ドライブ・マイ・カー / Drive My Car | Hamaguchi Ryūsuke, 2021 | Drama (Murakami story) | A theatre director rehearses a multilingual Chekhov play | Multilingual with subtitles; calm speech | N2+ | 179 min | buy | C |

### 1.5 TV, anime, variety, audio

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| J76 | 深夜食堂 / Midnight Diner | TV Tokyo/MBS, 2009- (Netflix versions 2016-19) | Slice-of-life drama | A diner open from midnight to dawn; each episode, one dish and one story | Casual spoken, Tokyo/Shinjuku, short episodes ~25 min | N2 | 4 seasons + Netflix 3 seasons | Netflix (title page exists in many regions; AT/DE [unverified]) | C |
| J77 | 孤独のグルメ / Kodoku no Gurume | TV Tokyo, 2012- | Food drama | Internal monologue while a man eats | Monologue plus restaurant dialogue, ~25 min | N2 | 10+ seasons | check Netflix/Prime [unverified] | C |
| J78 | テラスハウス / Terrace House | Fuji TV / Netflix, 2012-20 | Reality | Six strangers live together | Youth casual speech, slang, panel commentary | N2 | 7 series, ~35 min/ep | Netflix [unverified for AT/DE]; show ended 2020 | C |
| J79 | 半沢直樹 / Hanzawa Naoki | TBS, 2013, 2020 | Business drama | Bank revenge; famous catchphrases | Business keigo, shouting scenes | N2+ | 10 eps/season | check streaming [unverified] | C |
| J80 | 逃げるは恥だが役に立つ / The Full-Time Wife Escapist | TBS, 2016 | Romantic comedy | A contract marriage | Casual, modern, wordplay | N2 | 11 eps | [unverified] | C |
| J81 | ドキュメント72時間 / Document 72 Hours | NHK, 2006- | Documentary | 72 hours at one location; real people | Unscripted speech, regional accents, subtitles in Japanese | N2+ | 30 min | NHK+ (Japan only); some episodes on NHK World as "Document 72 Hours" with subtitles [unverified] | C |
| J82 | あまちゃん / Amachan | NHK morning drama, 2013 | Comedy drama | A girl becomes a diver in a northern town | Northern dialect (Kuji), 15-min episodes | N2+ | 156 eps | NHK+ Japan only [unverified] | C |
| J83 | 葬送のフリーレン / Frieren (anime) | Madhouse, 2023- | Fantasy anime | See J59 | Slow speech, clear dialogue | N2 | 28 eps S1 | Crunchyroll/Netflix [unverified] | C |
| J84 | ゆるキャン△ / Laid-Back Camp | C-Station, 2018- | Slice-of-life anime | Calm camping | Slow, plain, outdoor vocabulary | N2 (easy) | 12-min or 24-min eps | Crunchyroll/Prime [unverified] | C |
| J85 | ちびまる子ちゃん / Chibi Maruko-chan | Sakura Momoko, anime 1990- | Family anime | 1970s childhood | Child speech, Shizuoka flavour, kids' vocabulary | N3 | ~20 min | TV; YT [unverified] | C |
| J86 | 名探偵コナン / Detective Conan | Aoyama Gōshō, anime 1996- | Detective anime | Case-of-the-week plus a long arc | Logical-explanation speech, kanji for cases | N2 | 1000+ eps | Crunchyroll [unverified EU] | C |
| J87 | STEINS;GATE | White Fox, 2011 | Sci-fi thriller | Time-travel by text message | Science terms, 2ch slang, fast | N1 | 24 eps | Crunchyroll [unverified] | C |
| J88 | 文豪ストレイドッグス / Bungo Stray Dogs | Bones, 2016- | Action anime | Characters named after PD authors (Dazai, Akutagawa, etc.); a bridge back to section 1.1 | Fast, shouty, literary names | N2+ | 12-ep seasons | Crunchyroll [unverified] | C |
| J89 | 地面師たち / Falling in Love with a Land Swindler | Netflix, 2024 | Crime drama | A real-estate fraud ring | Business slang, tense, Tokyo | N2+ | 7 eps | Netflix [unverified AT/DE] | C |
| J90 | 阿修羅のごとく / Asura | Netflix, 2025 | Family drama | Four sisters, a family secret (Mukōda Kuniko's classic drama remade) | Quiet, subtle, showa-flavoured | N2+ | 7 eps | Netflix [unverified] | C |
| J91 | COTEN RADIO | Cotenradio, 2018- | History podcast | Long-form storytelling | Native speed, abstract vocab | N1+ | 40-90 min | YouTube/podcast (W8) | C |
| J92 | ゆる言語学ラジオ / Yuru Gengogaku Radio | Horimoto & Mizuno, 2020- | Linguistics podcast | Comic enthusiasm for language puzzles | Fast banter, linguistic terms; a native-Chinese learner will love it | N1 | 60-90 min | YouTube / Spotify [unverified] | C |
| J93 | 青春アドベンチャー (NHK-FM radio drama) | NHK, 1980s- | Radio drama | Serialised novels in 15-min parts | Clear acting, dialogue-driven | N2 | 10 x 15 min | Radiru Radiru (geo-limits [unverified]) | C |
| J94 | Japanese LibriVox readings (坊っちゃん, こころ, 草枕, 雁, ごん狐, 杜子春) | volunteers | Audiobooks | Text + audio at your own pace | Amateur voices, uneven, but clear | N1 | 15 min to 9 h | LV (PD) | PD-A |

(94 rows; some are cross-listed between manga, anime and novel versions.)

---

## 2. JAPANESE LADDER (A2 entry to N1+)

| Rung | Level | Mix (format by format) | Goal |
|---|---|---|---|
| R0 | A2 / N4-N3 | Doraemon, Yotsuba&!, ちびまる子ちゃん, となりのトトロ (with JP subs, link), ごん狐 (AB, 10 min, with furigana in the app), Nihongo con Teppei (W8), graded readers (tadoku.org free [unverified licence]) | Build reading stamina without dictionary dependence. Entry for a future-language beginner |
| R1 | N3-N2 comfortable | Hoshi short-shorts, しろくまカフェ, 深夜食堂 (manga + Netflix), ゆるキャン△, 蜘蛛の糸, 杜子春, 注文の多い料理店, 孤独のグルメ | "Comfortable now": reading for pleasure with few lookups |
| R2 | N2 | Kawaguchi, Aoyama Michiko, Yoshimoto Banana, 走れメロス, 千と千尋, 君の名は。, Spy×Family, Hikaru no Go, 怪人二十面相, Terrace House, QuizKnock | N2 consolidation, slang and everyday speech |
| R3 | N2+ | Higashino, Ogawa Yōko, Murata, 鼻, 羅生門, 坊っちゃん, Barakamon, Silver Spoon, Space Brothers, Blue Period, Kore-eda, 半沢直樹 | First hard authentic content; dialects, workplace keigo |
| R4 | N1 entry | Murakami, Morimi, 夢十夜, 人間失格, 山月記, 檸檬, 藪の中, Frieren manga, 風立ちぬ, ドキュメント72時間, ゆる言語学ラジオ | N1 reading base; literary registers |
| R5 | N1 | こころ, 高瀬舟, 雁, Kawakami Mieko, Miyabe, STEINS;GATE, Kingdom, Ozu | Abstract, long-form, long-chain logic |
| R6 | N1+ stretch | 草枕, 高野聖, 夫婦善哉, 半七捕物帳, 七人の侍, COTEN RADIO | Archaic/dialect/native speed |
| R7 | N1+ / C1 reach | ドグラ・マグラ, 竹取物語 with notes, たけくらべ-type classical prose, Kurosawa, original-language essays | Classical and avant-garde; optional |

---

## 3. FRENCH CANON (80 works)

Difficulty: **A2** (entry) / **B1** / **B1+** / **B2** / **C1**. Access abbreviations: WS = Wikisource, GA = Gallica, PG = Gutenberg, LV = LibriVox, F-TV = france.tv (free, geo-restricted to France in part), Arte = arte.tv (free in EU, rights windows), TV5 = TV5Monde+ (free, many titles), NF = Netflix, buy = Kindle/paper/DVD.

### 3.1 Classics, public domain

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| F1 | Histoires ou contes du temps passé / Mother Goose tales | Perrault, 1697 | Fairy tales | Cendrillon, Le Chat botté, Barbe bleue | 17th c. spelling modernised in good editions; short, rhymed morals; passé simple | B1+ (editions modernes) | 2.5 h audio | WS; LV 2h33 | PD-A |
| F2 | Fables | La Fontaine, 1668-94 | Verse fables | Animals, wit, proverbs everyone cites | Verse, archaic words, idioms | B2 | 12 books, 45-60 min each | WS; LV all 12 books | PD-A |
| F3 | La Parure / The Necklace | Maupassant, 1884 | Short story | A borrowed necklace ruins a life | Clear narration, passé simple, twist ending | B1+ (B2 original) | ~15 min | WS; LV (in collections) | PD-A |
| F4 | Contes de la bécasse | Maupassant, 1883 | Tales | Normandy and hunting-dinner stories | Dialect-tinted dialogue, storyteller frame | B2 | 4h14 audio | WS; LV | PD-A |
| F5 | Boule de suif | Maupassant, 1880 | Novella | A prostitute shames respectable travellers during the war of 1870 | Social satire, dialogue-rich | B2 | 4h14 audio | WS; LV | PD-A |
| F6 | Le Horla | Maupassant, 1887 | Gothic/horror | Diary of a man haunted by an invisible being | First-person diary, short entries, rising tension | B2 | 3h48 audio | WS; LV | PD-A |
| F7 | Lettres de mon moulin | Daudet, 1869 | Provençal tales | Sunny vignettes: La Chèvre de M. Seguin, Les Étoiles | Light, rhythmic, Provençal words | B1+/B2 | 4h23 audio | WS; LV | PD-A |
| F8 | Tartarin de Tarascon | Daudet, 1872 | Comic novel | A boastful southern hunter | Southern accent humour | B2 | 3h audio | WS; LV | PD-A |
| F9 | Poil de Carotte | Jules Renard, 1894 | Autobiographical | An unloved redhead and his mother | Short chapters, plain, bitter | B1+ | ~3 h | WS | PD-A |
| F10 | Arsène Lupin, gentleman-cambrioleur | Leblanc, 1907 | Crime stories | The gentleman thief; origin of the Netflix hero | Plot-led, short stories, 1900s Paris slang | B2 | 6h39 audio | WS; LV (8 Lupin titles) | PD-A |
| F11 | Le Mystère de la chambre jaune | Leroux, 1907 | Locked-room mystery | Reporter Rouletabille vs. an impossible crime | Clear sentences, dialogue, period details | B2 | 8h24 audio | WS; LV | PD-A |
| F12 | Voyage au centre de la Terre | Verne, 1864 | Adventure | Down an Icelandic volcano | Technical/geological terms; narrator-led | B2 | 8h audio | WS; LV | PD-A |
| F13 | Le Tour du monde en quatre-vingts jours | Verne, 1872 | Adventure | A bet, a deadline, a twist | Brisk, travel vocabulary | B2 | 8h05 audio | WS; LV | PD-A |
| F14 | Vingt mille lieues sous les mers | Verne, 1870 | Sci-fi | Captain Nemo's submarine | Heavy marine vocabulary, lists | C1 | 15h audio | WS; LV | PD-A |
| F15 | Les Trois Mousquetaires | Dumas, 1844 | Historical adventure | Duels, intrigue, queen's jewels | Dialogue-driven, 17th c. setting; serial chapters | B2 | 27h audio | WS; LV | PD-A |
| F16 | Le Comte de Monte-Cristo | Dumas, 1844-46 | Revenge saga | Wrongly imprisoned, escapes, returns | Long, serial; elevated and plain | C1 | 51h audio | WS; LV | PD-A |
| F17 | Les Misérables | Hugo, 1862 | Social epic | Valjean and Javert | Long digressions, rich vocabulary | C1 | 50h+ audio | WS; LV (4 parts) | PD-A |
| F18 | Claude Gueux; Le Dernier Jour d'un condamné | Hugo, 1834 / 1829 | Short, social | A death-sentence plea; short enough for a first Hugo | Intense first-person, rhetorical | B2/C1 | 1h15 / 4h audio | WS; LV | PD-A |
| F19 | Notre-Dame de Paris | Hugo, 1831 | Gothic | Quasimodo and Esmeralda | Architecture digressions, rare words | C1 | 20h audio | WS; LV | PD-A |
| F20 | Germinal | Zola, 1885 | Naturalist | A miners' strike | Mining terms, working-class speech | C1 | 18h audio | WS; LV | PD-A |
| F21 | J'accuse...! | Zola, 1898 | Open letter | The Dreyfus affair in one voice | Rhetorical, political, short | C1 | 28 min audio | WS; LV | PD-A |
| F22 | Madame Bovary | Flaubert, 1857 | Realist novel | Boredom and romance in the provinces | Style-conscious, free indirect speech | C1 | 13h audio | WS; LV | PD-A |
| F23 | Trois contes | Flaubert, 1877 | Tales | Three compact stories | Dense, precise vocabulary | C1 | ~3 h | WS | PD-A |
| F24 | Le Père Goriot | Balzac, 1835 | Realist novel | A boarding-house, ambition in Paris | Long descriptions, period money terms | C1 | 9h45 audio | WS; LV | PD-A |
| F25 | Le Colonel Chabert | Balzac, 1832 | Novella | A "dead" soldier returns | Legal vocabulary | C1 | ~2.5 h | WS | PD-A |
| F26 | Le Rouge et le Noir | Stendhal, 1830 | Novel | Ambition vs. love in Restoration France | Analytical, clear | C1 | 18h39 audio | WS; LV | PD-A |
| F27 | Candide | Voltaire, 1759 | Satire | Optimism meets disaster | Witty, 18th c. spelling, short chapters | B2 | 3h53 audio | WS; LV | PD-A |
| F28 | Carmen; La Vénus d'Ille | Mérimée, 1845 / 1837 | Tales | Passion, a statue that kills | Clear 19th c. narration | B2 | 3h20 audio | WS; LV | PD-A |
| F29 | Le Grand Meaulnes | Alain-Fournier, 1913 | Coming-of-age | A lost estate and a party that never was | Lyrical, nostalgic; author died 1914 (mort pour la France): WS lists it PD (the French rule would have ended around 2009) | B2+ | 6h29 audio | WS; LV | PD-A |
| F30 | Alcools | Apollinaire, 1913 | Poetry | "Le Pont Mirabeau" and others; no punctuation | Modern verse, free forms | C1 | 2h40 audio | WS; LV | PD-A (verify, d.1918 mort pour la France: computed expiry ~2013-14 [unverified]) |
| F31 | Le Blé en herbe | Colette, 1923 | Novel | Teenage summer romance | Sensual detail, nature vocabulary | B2+ | 2h51 audio | WS; LV | PD-A (author d.1954: PD in France since 2025-01-01 [verify]) |
| F32 | Du côté de chez Swann | Proust, 1913 | Modernist | Madeleine, memory, Combray | Very long sentences, abstract; Proust d.1922, PD for decades | C1+ | long | WS; LV for À l'ombre... | PD-A |
| F33 | Cyrano de Bergerac | Rostand, 1897 | Verse play | The poet-swordsman with a nose | Alexandrines, wit; Rostand d.1918, PD | C1 | 3 h | WS; film adaptations | PD-A |
| F34 | Les Fleurs du mal | Baudelaire, 1857 | Poetry | L'Albatros, Spleen | Verse, symbolist | C1 | 4h34 audio | WS; LV | PD-A |
| F35 | Le Petit Prince | Saint-Exupéry, 1943 | Fable | A prince meets a pilot | Simple language, philosophical; **status: PD outside France since 2015, still protected in France until ~2033 (Slate)** | B1 | ~1.5 h | buy; library; no bundling | C (in France) |

### 3.2 Modern literature (copyrighted)

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| F36 | Le Petit Nicolas | Sempé / Goscinny, 1959- | Humour, school | Child narrator's mischief | Child voice, short chapters, 1950s colloquial | A2-B1 | ~5 pages each | buy; audio buy | C |
| F37 | Maigret (e.g. Maigret tend un piège) | Simenon, 1931-72 | Detective | Atmospheric procedural | Plain, short sentences, very readable | B1+ | 150 pp | buy; library | C |
| F38 | L'Étranger | Camus, 1942 | Philosophical novel | "Today mother died..."; absurd murder | Short sentences, passé composé, "écriture blanche" | B1+/B2 | ~120 pp | buy (Camus d.1960: not PD in EU until 2031) | C |
| F39 | La Gloire de mon père / Le Château de ma mère | Pagnol, 1957-58 | Memoir | Provence childhood | Provençal flavour, warm, vivid | B2 | 200 pp each | buy | C |
| F40 | Stupeur et tremblements | Amélie Nothomb, 1999 | Autofiction | A Belgian in a Tokyo company (useful for a JA learner) | Dry humour, short chapters | B2 | 180 pp | buy | C |
| F41 | La Place | Annie Ernaux, 1983 | Memoir | Her father's life | Deliberately plain style, short | B1+/B2 | 100 pp | buy | C |
| F42 | Rue des boutiques obscures | Patrick Modiano, 1978 | Mystery | An amnesiac detective seeks his own past | Soft, minimal; place names | B2 | 200 pp | buy | C |
| F43 | L'Élégance du hérisson | Muriel Barbery, 2006 | Novel | A concierge and a genius girl | Philosophical, wordplay | C1 | 350 pp | buy | C |
| F44 | La Vérité sur l'affaire Harry Quebert | Joël Dicker, 2012 | Thriller | A writer's mentor accused of murder; short chapters | Page-turner, plain, dialogue | B2 | 670 pp | buy | C |
| F45 | Les Nymphéas noirs | Michel Bussi, 2011 | Thriller | Murder in Giverny, twisty | Short chapters; easy | B1+/B2 | 500 pp | buy | C |
| F46 | Et après... | Guillaume Musso, 2004 | Romantic thriller | A man given a second chance | Light, fast | B1+ | 350 pp | buy | C |
| F47 | Au bonheur des ogres | Daniel Pennac, 1985 | Comic crime | A scapegoat at a department store | Comic, slangy; Malaussène series | B2 | 270 pp | buy | C |
| F48 | Comme un roman | Pennac, 1992 | Essay | The reader's rights, ten listed | Lively, accessible | B2 | 160 pp | buy | C |
| F49 | Chanson douce | Leïla Slimani, 2016 | Psychological thriller | A nanny and a family; the first line gives the crime | Cold, clean prose | B2 | 230 pp | buy | C |
| F50 | No et moi | Delphine de Vigan, 2007 | YA novel | A prodigy befriends a homeless girl | Teen voice, easy | B1+ | 250 pp | buy | C |
| F51 | Kiffe kiffe demain | Faïza Guène, 2004 | Banlieue novel | Teenage girl in a Paris suburb | Slang, verlan, humour | B2 | 190 pp | buy | C |
| F52 | La Vie devant soi | Romain Gary (Ajar), 1975 | Novel | A boy and an old woman in Belleville | Argot, immigrant speech | C1 | 270 pp | buy | C |

### 3.3 Bandes dessinées

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| F53 | Astérix | Goscinny / Uderzo, 1959- | Humour | Gauls vs. Romans; every character name is a pun | Puns, Latin, historical jokes | B1-B2 | 40 albums | buy; library | C |
| F54 | Les Aventures de Tintin | Hergé, 1929-76 | Adventure | Reporter and Haddock | Clear dialogue, Haddock's curses | A2-B1 | 24 albums | buy | C |
| F55 | Lucky Luke | Morris / Goscinny, 1946- | Western | The fastest gun | Easy, comic | A2-B1 | 80+ albums | buy | C |
| F56 | Gaston | Franquin, 1957- | Office slapstick | The lazy clerk | Wordplay, onomatopoeia | B1 | many | buy | C |
| F57 | Blacksad | Díaz Canales / Guarnido, 2000- | Noir | Animal-faced PI | Noir slang | B2/C1 | 6 albums | buy | C |
| F58 | Persepolis | Marjane Satrapi, 2000-03 | Autobio | Iran childhood | First-person, accessible | B1+/B2 | 4 vols / film 2007 | buy | C |
| F59 | L'Arabe du futur | Riad Sattouf, 2014-22 | Autobio | Childhood in Libya, Syria, Brittany | Child voice, colloquial | B1+ | 6 vols | buy | C |
| F60 | Culottées | Pénélope Bagieu, 2016 | Biography | Women portraits | Conversational, easy | B1 | 2 vols | buy | C |
| F61 | Les Vieux Fourneaux | Lupano / Cauuet, 2014- | Comedy | Three old friends on a road | Slang, regional | B2 | 7+ vols | buy | C |
| F62 | Le Chat du rabbin | Joann Sfar, 2002- | Fable | A talking cat in Algeria | Witty, cultural | B2 | 10 vols | buy | C |

### 3.4 Films

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| F63 | Kirikou et la sorcière | Michel Ocelot, 1998 | Animated tale | A tiny boy vs. a witch | Slow, clear, child-friendly | A2 | 71 min | buy | C |
| F64 | Les Choristes | Christophe Barratier, 2004 | Drama | A music teacher in a boarding school | Clear, 1949 setting | B1 | 97 min | buy; TV5 occasionally [unverified] | C |
| F65 | Le Fabuleux Destin d'Amélie Poulain | Jeunet, 2001 | Comedy | Whimsical Paris | Narrator, fast but clear | B1+ | 122 min | buy; NF [unverified] | C |
| F66 | Intouchables | Nakache/Toledano, 2011 | Comedy-drama | A caretaker and a rich quadriplegic | Banlieue slang vs. formal, fast | B2 | 112 min | buy | C |
| F67 | Bienvenue chez les Ch'tis | Dany Boon, 2008 | Comedy | Transferred to the north; dialect jokes | Ch'ti dialect, subtitles help | B2 | 106 min | buy | C |
| F68 | Le Dîner de cons | Francis Veber, 1998 | Comedy | A dinner game goes wrong | Theatrical, dialogue-driven, quick | B2 | 80 min | buy | C |
| F69 | OSS 117: Le Caire, nid d'espions | Hazanavicius, 2006 | Parody | A clueless 1950s spy | 1950s register, parody | B2 | 99 min | buy | C |
| F70 | La Haine | Mathieu Kassovitz, 1995 | Drama | 24 hours in the banlieue | Verlan, very fast slang | C1 | 98 min | buy | C |
| F71 | Les 400 coups | Truffaut, 1959 | New Wave | A boy in trouble | Natural 1950s speech | B2 | 99 min | buy | C |
| F72 | Ma nuit chez Maud / Conte d'été | Rohmer, 1969 / 1996 | Dialogue drama | Talky seduction, clear literate talk | Rohmer's clear, literate dialogue | B2/C1 | ~110 min | buy | C |
| F73 | Illusions perdues | Xavier Giannoli, 2021 | Costume drama | Balzac's novel on screen (César best film 2022 [from memory, unverified]) | Formal 1820s | C1 | 149 min | buy | C |
| F74 | Anatomie d'une chute | Justine Triet, 2023 | Courtroom drama | Did she kill her husband? | Mixed French/English, courtroom language | B2/C1 | 151 min | buy | C |
| F75 | L'Attachement | Carine Tardieu, 2025 | Drama | César 2026 best film | Contemporary | B2 | ~105 min | cinema/buy [unverified] | C |

### 3.5 TV, podcasts and light formats

| # | Work | Creator, year | Genre | Hook | Language features | Diff | Length | Access | © |
|---|---|---|---|---|---|---|---|---|---|
| F76 | Lupin | George Kay / François Uzan, Netflix, 2021- | Thriller | Assane Diop's heist revenge; Leblanc nods | Modern, quick but clear; rooted in F10 | B1+/B2 | 45 min eps | NF | C |
| F77 | Dix pour cent / Call My Agent! | Fanny Herrero, France 2, 2015-20 | Comedy | Parisian talent agency; real stars | Fast, showbiz slang | B2 | 40 eps | NF (title page FR confirmed; AT/DE [unverified]) | C |
| F78 | Plan Cœur | Netflix, 2018-22 | Romcom | Hired boyfriend | Light, young | B1+ | 25 min | NF | C |
| F79 | Kaamelott | Alexandre Astier, 2005-09 | Comedy | Short Arthurian absurd comedy | Register jumps (archaic vs. vulgar), short episodes | B2/C1 | ~3 min eps | Check streaming [unverified] | C |
| F80 | Le Bureau des légendes | Éric Rochant, Canal+, 2015-20 | Spy drama | DGSE agents | Jargon, tense, rapid | C1 | 50 min eps | Canal+ [unverified] | C |
| F81 | En thérapie | Nakache/Toledano, Arte, 2021 | Drama | Psychoanalyst sessions after the 2015 attacks | Dialogue only, emotional vocabulary | B2/C1 | ~25 min eps | Arte.tv (free, rights window) [unverified] | C |
| F82 | Au service de la France | Jean-François Halin, Arte, 2015-18 | Spy comedy | 1960s secret service parody | Period/comic | B2 | 25 min eps | Arte.tv [unverified] | C |
| F83 | HPI | TF1, 2021- | Crime comedy | Genius cop | Casual | B1+/B2 | 50 min eps | TF1+ (France only) [unverified] | C |
| F84 | Skam France | France.tv Slash, 2018-23 | Teen drama | Clip-by-clip | Teen slang | B1+/B2 | short clips | france.tv (geo) [unverified] | C |
| F85 | C'est pas sorcier | FR3, 1994- | Science TV | Friendly science | Clear, slow, pedagogic | B1 | 26 min eps | YouTube / france.tv | C |
| F86 | Karambolage | Arte, 1990- | Franco-German culture | 10-min vignettes; French + German | Clear; the learner knows German | B1+ | 10 min | Arte.tv free | C |
| F87 | Transfert | Slate Podcasts, 2018- | Narrative podcast | Real stories told first-person | Spoken, emotional | B2 | 30-45 min | RSS (W3) | C |
| F88 | Les Pieds sur terre | France Culture, Sonia Kronlund (later hosts) | Documentary | Ordinary people's testimony | Natural speech | B2 | 28 min | France Culture RSS | C |
| F89 | Affaires sensibles | France Inter, Fabrice Drouelle | True-crime/history | Gripping episodes | Narration, political vocabulary | B2/C1 | ~55 min | France Inter RSS | C |
| F90 | Fiction audio (France Culture Fictions) | France Culture | Radio drama | Serialised plays | Acting, rich vocabulary | B2 | 30-90 min | France Culture [unverified title] | C |
| F91 | Easy French / InnerFrench | YT | Street interviews / slow talks | Learner-oriented | Slow to natural | B1 | 5-30 min | YT (W8) | C |
| F92 | LibriVox French (Maupassant, Daudet, Leblanc, Leroux, Verne, Perrault) | volunteers | Audiobooks | Free text+audio pairs | Uneven readers | B1-B2 | up to 8 h | LV (PD) | PD-A |

(92 rows incl. cross-listed.)

---

## 4. FRENCH LADDER (A2 entry to C1)

| Rung | Level | Mix | Goal |
|---|---|---|---|
| R0 | A2 | Tintin, Lucky Luke, Kirikou, Perrault (modernised), La Fontaine selected fables, graded readers (Hachette/CLE "Lire en français facile", purchase), Easy French (A2 clips), Journal en français facile (RFI, W3) | Entry rung, also the entry for a future-language beginner |
| R1 | A2+/B1 | Le Petit Nicolas, Poil de Carotte, Gaston, Culottées, C'est pas sorcier, Les Choristes, Karambolage | Reading for pleasure, slow audio. Comfortable now |
| R2 | B1+ | Lupin S1 (Netflix), Plan Cœur, Maupassant contes courts (retold B1 versions + original), Maigret, Amélie, Persepolis, L'Arabe du futur, Le Petit Prince, InnerFrench | Early B1 → solid B1; hook rung |
| R3 | B2 entry | Dix pour cent, Astérix, Boule de suif, Lettres de mon moulin, Arsène Lupin, La Place, Chanson douce, Bussi, Skam | First authentic native speed |
| R4 | B2 | Intouchables, Ch'tis, Dîner de cons, Transfert, Les Pieds sur terre, Affaires sensibles, Candide, Le Horla, Dicker, Pennac | Everyday slang and humour |
| R5 | B2+ | L'Étranger, Le Grand Meaulnes, Colette, En thérapie, Au service de la France, Kaamelott, Anatomie d'une chute, Les Vieux Fourneaux | Mixed registers |
| R6 | C1 | Le Bureau des légendes, La Haine, Rohmer, Illusions perdues, Zola, Flaubert, Balzac, Hugo, Barbery, Blacksad | Literary and political language |
| R7 | C1+ | Proust, Monte-Cristo, Alcools, Cyrano, Gary, Modiano | Stretch |

---

## 5. PUBLIC-DOMAIN GOLDMINE (bundle candidates)

### 5.1 Terms recap

- **Aozora**: free reuse of PD works incl. redistribution, adaptation, narration; keep credits; document edits; no CORS, so texts must be bundled. Do not reuse the manual under NC. Library-card CSV CC BY 4.0 may be used for metadata.
- **LibriVox**: PD recordings, free reuse incl. commercial; attribution preferred; check status per country. Pair recording with the text via the Aozora card or WS page. Reader's voice quality varies. Cache audio on the device from the LibriVox archive.org URL rather than redistribute via the repo, to keep the repo small and avoid a licence question about the exact file.
- **Wikisource / Gutenberg**: PD texts; WS wiki layer CC BY-SA; check each edition's source scan.

### 5.2 Top 20 Japanese bundle picks (each: original + annotated reader with furigana and tap-to-capture + graded N2-level retelling + audio where it exists)

1 羅生門 (PD-A; retelling at N2, ~600 chars); 2 蜘蛛の糸; 3 鼻; 4 杜子春 (LV 27 min); 5 ごん狐 (LV 16 min, N3-N2 original, so retell not needed); 6 山月記; 7 檸檬; 8 夢十夜 (split into ten episodes for commute use); 9 坊っちゃん (LV 4h26; chapter-based, 11 chapters); 10 こころ (LV 8h47; N2 retelling of 先生の遺書 section); 11 草枕 (LV 4h28; N1+, snippets); 12 注文の多い料理店; 13 銀河鉄道の夜; 14 風の又三郎; 15 高瀬舟; 16 雁 (LV 3h42); 17 半七捕物帳 (short episodic detective: great for "Maigret"-style seasons); 18 一房の葡萄 (Arishima, 1920, children's); 19 寺田寅彦 essays; 20 手袋を買いに (Niimi, N3-N2, PD-A). PD-B candidates held back until the US risk is decided: 走れメロス, 人間失格, 女生徒, Ranpo's 二銭銅貨 / 怪人二十面相, 堕落論, 夫婦善哉. Option: link to the Aozora card and let the user import.

### 5.3 Top 20 French bundle picks

1 La Parure; 2 Le Horla (LV 3h48); 3 Boule de suif (LV); 4 Contes de la bécasse (LV); 5 Lettres de mon moulin (LV 4h23; each letter is a short, self-contained unit); 6 Tartarin (LV); 7 Arsène Lupin, gentleman-cambrioleur (LV 6h39; pairs with Netflix's Lupin); 8 Le Mystère de la chambre jaune (LV 8h24); 9 Perrault contes (LV 2h33); 10 La Fontaine fables (LV 12 books); 11 Poil de Carotte; 12 Voyage au centre de la Terre (LV 8h); 13 Le Tour du monde (LV 8h05); 14 Candide (LV 3h53); 15 Carmen / La Vénus d'Ille (LV 3h20); 16 Claude Gueux (LV 1h15); 17 Le Grand Meaulnes (LV 6h29); 18 Le Blé en herbe (LV 2h51; verify Colette); 19 J'accuse (LV 28 min); 20 Le Dernier Jour d'un condamné (LV 4h). Not bundled: Le Petit Prince (France), Camus, Pagnol, Simenon.

### 5.4 Build pipeline (Claude Code at build time, no code here)

1. Pull the PD text from AB/WS; strip markup but keep the credit line.
2. Auto-segment into 100-300 word "scenes"; tag with the learner's CEFR/JLPT estimates.
3. Claude writes a **graded retelling** (new text: own words, same plot) at the target level; keep it a separate work labelled "retelling inspired by X", generated by AI, original text beside it.
4. Generate glosses/furigana from JMdict/UniDic (licences, W3). Keep an attribution file.
5. Pair with the LibriVox track by chapter timestamps (store timestamps, not audio).
6. Quality gate: a second Claude pass checks the retelling's level against the known-word list; user spot-checks.

Legal notes: A retelling of a PD work is lawful (the story is free). Japanese moral-rights rules (author's integrity right, Art. 60) say do not distort the author in ways he would object to; mark retellings as retellings. Copyright in AI-generated text is uncertain in both JP and EU: you can use it freely, but do not assume exclusive rights. Don't use modern translations of PD works as the base.

---

## 6. INTEGRATION PATTERNS FOR COPYRIGHTED WORKS

### 6.1 Pre-watch/pre-read packs (vocabulary and context notes)

- **Personal use, local only**: generating a word list from a work you legitimately hold/watch (e.g. from your own subtitle file via Language Reactor) and keeping it on your device is, in my reading, low risk (private use; EU Art. 5(2)(b)-type private copying and Japanese Art. 30 allow private copies, although limits apply to circumvention and unlicensed sources). **[unverified, not legal advice]**
- **Public repo**: do NOT commit extracted lists that reproduce the work's vocabulary in sequence, example sentences, or script lines. A word list (individual words) is not creative expression, but a list tied to a work in order of appearance with context approximates a derivative. Cautious rule: the repo may contain only (a) your own words describing the episode ("Ep 3: restaurant ordering, formal/informal switch"), (b) the titles, (c) your own computed statistics, (d) CEFR/JLPT-level tags of common dictionary headwords, **no quotes beyond ~10 words**.
- **Pack generation in the user's browser**: the user pastes/loads their own subtitles (local), the app computes the list and stores it in IndexedDB only. Nothing leaves the device. Good pattern; label "private pack".
- Context notes (setting, characters, cultural references, register notes) written by Claude from general knowledge are fine to commit.

### 6.2 Episode guides and watch party

- Guide: title, season/episode, 2-3 line paraphrased synopsis, themes, dialect/register notes, difficulty estimate, "words to expect" as a small list of dictionary headwords with level (not tied to timestamps).
- Watch party mode: timestamps + the user's own notes and captured words, stored locally; link out to the streaming service; the user presses play in their own app (consistent with W8's YouTube approach).
- No screenshots, no subtitle text storage in the public repo.

### 6.3 Subtitle workflows outside the app

Language Reactor (Netflix/YouTube) is the user's own browser extension. The app can offer an "import captured words" file: user exports from Language Reactor/Migaku or clipboard, imports to the app. The app stores only the word, reading, user note, source title and timecode, locally.

### 6.4 Tracking input hours

Log minutes per work and per format (read/watch/listen); count active vs. passive; show weekly hours per language and per rung. Use a start/stop timer, or a manual "I watched an episode (≈25 min)" tap; for reading, a page-estimated time. Feed into the "ready for the next rung" prompt (e.g. >90% comprehension marked, or <5% unknown words in captured logs).

### 6.5 Story-hook design

- **Onboarding**: ask 3-5 genre likes (detective, slice-of-life, history, fantasy, comedy, romance, sci-fi, true crime) and 2-3 dislikes; ask the favourite format (watch, read, listen); ask for "one thing you finished and loved in any language" to seed taste.
- **Series continuity**: always recommend the next episode/volume, not a random work; "cliffhanger queue" shows the next 3 items from the same series; a streak counts episodes finished, not just reviews.
- **Cliffhangers**: pre-read pack ends with a spoiler-free hook question; review sessions teach words from the chapter you stopped at, so returning is rewarded.
- **Genre ladders**: each genre has a path through the rungs (e.g. detective JA: 二銭銅貨 → 怪人二十面相 → 半七捕物帳 → 容疑者X → 火車; FR: Lupin series → Arsène Lupin → Maigret → Chambre jaune → Dicker).
- **Bridge items**: link works to their sources (Bungo Stray Dogs ↔ Dazai/Akutagawa; Lupin ↔ Leblanc; Illusions perdues ↔ Balzac; Drive My Car ↔ Murakami; Mononoke ↔ Heian/Muromachi).
- **Variable reward**: "Tonight's pick" from a weighted draw by genre and level.

---

## 7. ORIGINAL "INSPIRED-BY" CONTENT

Copyright protects expression, not ideas, genres or structures. Safe to borrow: structural forms, genre conventions, narrative devices. Avoid: names, characters, distinctive plots, catchphrases, specific scenes.

| Model | Structure to borrow | App season idea (original) |
|---|---|---|
| 深夜食堂 | One place, one dish, one guest per episode; 12-15 min | A late-night noodle stall in a harbour town; each episode a customer with a small problem |
| 坊っちゃん (picaresque) | Young outsider, comic voice, provincial colleagues | A Vienna-raised trainee in a rural Japanese/French school |
| Maigret / 二銭銅貨 | Procedural detective in a vivid local milieu | A quiet inspector in a mountain village; clue-based vocabulary |
| Lupin | Gentleman thief + disguised identity | Heist in a flea market |
| Dix pour cent | Workplace ensemble comedy | A translation agency |
| Le Petit Nicolas / Yotsuba | Child-narrator episodes | A child in a new country |
| 孤独のグルメ | Solo eating monologue | A traveller's food diary (monologue listening) |
| Lettres de mon moulin | Letters from a place | Audio letters from a village |
| 夢十夜 | Ten strange vignettes | Ten dream episodes for N1 |

Retelling (Claude Code at build time) is covered in 5.4. Keep a "provenance" field per generated work: source, method, date, level, and the licence note.

---

## 8. Open items

- Verify US restoration status for PD-B authors with a lawyer before bundling.
- Verify Colette, Apollinaire, Alain-Fournier current PD status in France per work (computed from the wiki rule, not checked).
- Check every streaming availability for the user's actual country on the day of use.
- Gallica reuse terms and Aozora GitHub mirror could not be checked.
- Tadoku.org free graded-reader licence [unverified].
