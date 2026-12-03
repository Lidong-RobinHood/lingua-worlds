# W3 – Learning materials, datasets and licences for a personal JA/FR app

---
# REVISION 2 (supersedes conflicting statements in the original sections below)

New constraints: (a) the PWA is hosted from a probably-public GitHub repo, so anything committed is PUBLISHED; (b) all user data stays on the device; (c) budget for paid services is EUR 0.

Verification note: fetched live in this session unless marked "not verified". The NHK sites blocked my fetch tool, so the NHK terms are NOT verified. Quotes are short or paraphrased. This is not legal advice.

## R2.1 Live-verified licences

| Item | Verified result | Source URL |
|---|---|---|
| JMdict and KANJIDIC2 (EDRDG) | Now CC BY-SA 4.0. Redistribution and commercial use allowed. Conditions: acknowledgement on an About screen, include the licence/docs or a link, share-alike for derivatives, no copyright claim, and a procedure for regularly updating to the latest files (failing to update is called a licence breach). Only the Japanese and English parts of JMdict are covered; other-language glosses belong to their compilers. Some KANJIDIC2 contributors (e.g. SKIP codes) keep their own CC terms | https://www.edrdg.org/edrdg/licence.html |
| Tatoeba | General downloads are CC BY 2.0 FR. A separate sentence file is CC0 1.0. Many ja/en sentences come from the Tanaka Corpus (stated as public domain). Audio: the licence is set per file by the contributor, and an empty licence field means no reuse outside Tatoeba. Several auxiliary files carry no stated licence | https://tatoeba.org/en/downloads |
| FLELex (CEFRLex) | CC BY-NC-SA 4.0 (confirmed). Download for your own research or teaching. Variants: FLELex-TT 14,236 lemmas; CRF-tagged 17,871 lemmas with multiword expressions; Beacco-aligned version. Cite François et al. 2014 | https://cental.uclouvain.be/cefrlex/flelex/download/ |
| Kanjium | README states the whole package is CC BY-SA 4.0, with an asterisk for EDRDG-derived parts that stay under EDRDG terms. accents.txt has 124,137 words. The README does not name the origin of the accent data, so provenance remains unclear even though the declared licence is open. Examples come from Tatoeba; JLPT tags from Waller | https://github.com/mifunetoshiro/kanjium |
| tanos JLPT lists | A third-party repo says the data is CC BY by Jonathan Waller and calls tanos.co.uk "now defunct"; my fetch of tanos.co.uk showed no licence text. So CC BY is second-hand. Kanjium also redistributes these tags | https://git.pvv.ntnu.no/oysteikt/tanos-japanese-word-books/raw/branch/main/README.md |
| BCCWJ frequency list (NINJAL) | Page says free for research or educational purposes. No statement on redistribution or commercial use, so do NOT commit it | https://clrd.ninjal.ac.jp/bccwj/en/freq-list.html |
| Yomitan frequency dictionaries (JPDB, Netflix, novels, etc.) | Not verified individually; no licence found. Treat as unlicensed | not verified |
| Wadoku | The original WaDoku file licence (Ulrich Apel, v1.0) is a bespoke freeware licence, not Creative Commons: personal use and free software with attribution allowed, non-commercial servers without ads allowed, commercial use needs permission. The current "Wadoku.de-Daten Lizenz" page failed to load, so the current terms are not verified. My earlier "CC BY-SA 3.0" claim is NOT confirmed | https://www.wadoku.de/wiki/x/ZQE |
| spaCy French models | Release page lists LGPL-LR for fr_core_news_md (43 MB). Sources: UD French Sequoia, WikiNER, spaCy lookups, fastText vectors on OSCAR/Wikipedia | https://github.com/explosion/spacy-models/releases/tag/fr_core_news_md-3.8.0 |
| Stanza French | Stanford-owned parts under Open Data Commons Attribution 1.0; the page says licensing for models built from UD data is unclear, so check each treebank (GSD, ParTUT, ParisStories, Rhapsodie, Sequoia) | https://stanfordnlp.github.io/stanza/performance.html |
| Morphalou | Not verified (page did not load; search was inconclusive). Leave out | not verified |
| NHK News Web Easy | Not verified (site blocked). Assume all rights reserved with no reuse licence | not verified |
| Lexique | Lexique.org states CC BY-SA 4.0 on its homepage; the page showed version 4.15 (Lexique415.zip), a newer version than the 3.83 I cited. Use 4.15 | http://www.lexique.org/ |
| Kokoro-82M | Apache-2.0 weights; trained partly on CC BY data (Koniwa CC BY 3.0, SIWIS CC BY 4.0) | https://huggingface.co/hexgrad/Kokoro-82M |

Corrections to the original report: EDRDG is plain CC BY-SA 4.0, including the update duty; FLELex is confirmed NC; Wadoku is not CC; the BCCWJ list is research/education only; Kanjium declares CC BY-SA but has an undocumented origin.

## R2.2 Reclassification for a public GitHub repo

Public repo means redistribution. Share-alike data can sit in the repo if it lives in its own clearly licensed data folder with an attribution file; the app code can keep a different licence.

**Group A: OK to commit to the public repo** (with an ATTRIBUTION/NOTICE file and the licence texts)
| Resource | Condition |
|---|---|
| JMdict/KANJIDIC2/KRADFILE (CC BY-SA 4.0, EDRDG) | About-screen credit; ship licence files; keep a data-update routine (a CI job that rebuilds monthly satisfies the spirit); data folder stays CC BY-SA |
| KanjiVG (CC BY-SA 3.0; licence not re-fetched, asset list did not load) | Attribution; check LICENSE in the repo |
| Lexique 4.15 (CC BY-SA 4.0) | Attribution |
| Tatoeba text (CC BY 2.0 FR; CC0 file) | Prefer the CC0 file where it suffices; otherwise credit authors via a generated credits file. No audio |
| Wiktextract/Wiktionary-derived rows (CC BY-SA, per Wikimedia; kaikki page itself states no licence) | Subset only; credit Wiktionary and kaikki.org |
| Wikipedia / Wikisource / Vikidia excerpts (CC BY-SA) | Attribution per excerpt |
| Aozora Bunko and Project Gutenberg public-domain texts | Check each work |
| Your own LLM-generated content | Own it, but QC (section 4); tag as generated |
| Your own computed frequency counts and your own grammar topic labels | Safe |
| Common Voice (CC0) and LibriVox (public domain) audio | Subset only |
| Kokoro/Piper-generated audio (see R2.3) | If voice licence allows |
| FLELex CC BY-NC-SA | Legally redistributable only non-commercially and share-alike; it makes the repo NC. I recommend Group B instead so the repo stays clean |
| Kanjium accents.txt | Declared CC BY-SA, but origin undocumented (likely derived from copyrighted dictionaries), so I recommend Group B |

**Group B: OK only if the user downloads it at runtime from the original source into local storage**
| Resource | Why |
|---|---|
| FLELex (NC), Kanjium accent file, tanos tags (if you want to avoid second-hand licence risk; or use the copy inside Kanjium) | Licence NC or provenance doubtful |
| BCCWJ frequency list | Research/education only |
| Yomitan frequency packs, Wadoku (until current terms are confirmed), Morphalou | Unclear or restrictive |
| JLPT official sample PDFs, DELF/DALF sample papers | Copyright; free to download for personal preparation |
| Tatoeba audio | Per-contributor licence, often unclear |
| Large JMdict-with-examples and full kaikki dump | Size, not licence: download on demand |
| Podcast RSS feeds and audio (RFI, InnerFrench, etc.) | Stream or cache on the user's device only, no repo copy |

**Group C: link only**
NHK News/Web Easy/radio (terms not verified), Bunpro, Satori Reader, Kwiziq, Bescherelle, Grammaire progressive, Dictionary of Japanese Grammar, Shin Kanzen Master, Petit Robert, Beacco lists, Imabi, Nihongo no Mori, TV5Monde, Arte, France Culture, YouTube, OJAD, NHK accent dictionary, Jisho, 1jour1actu, Le Journal des Enfants.

**Runtime-download pattern.** On first run (or when the user taps "Add dataset") the app fetches the file from the original host, decompresses it in a Web Worker (DecompressionStream for gzip), parses and writes it into IndexedDB (or OPFS plus SQLite-wasm for big tables), and stores a version tag and fetch date. Nothing is redistributed by your repo, the user's device holds a private copy, and the licence relationship is between the user and the source. Feasibility checks:
- CORS: the host must send an Access-Control-Allow-Origin header. GitHub raw/release assets, jsDelivr and many static hosts do; many university or institutional sites do not. Test every URL from a browser fetch before relying on it. If CORS fails, the fallback is a manual "pick file" import (the user downloads the file and loads it through a file input), which needs no CORS and still avoids redistribution.
- Prefer mirrors that are built for reuse: e.g. GitHub releases of jmdict-simplified, rather than scraping a site.
- Do not hot-link a third party's bandwidth at scale; this is a personal app, so fine.
- Record the source URL and licence beside each stored dataset so the About screen can show them.
- Do not use a third-party CORS proxy for personal or licensed data.
- Datasets can change URL; keep a small manifest in your repo (URLs plus expected checksums, no data).

## R2.3 Free TTS at EUR 0, legal to commit to a public repo

| Option | Verified terms | Quality | Commit generated audio to public repo? |
|---|---|---|---|
| VOICEVOX (ja) | Software free for commercial and non-commercial use; you must credit VOICEVOX; generated audio must follow the terms of each voice library; if you pass audio to others you must pass those terms on. Engine is LGPL-3.0 with a separate non-copyleft licence option. Voice libraries have separate per-character terms (not on the pages I fetched; read each character's page) | Good, clearly synthetic; accent phrases editable | Yes, if you choose characters whose terms allow redistribution, add the credit line plus the character credit, and put the terms in the repo. Some characters restrict use; check |
| AivisSpeech (ja) | Engine LGPL-3.0. Voice models (AIVM) carry per-model licence metadata; terms not stated on the repo page | Good, more natural than VOICEVOX in many reports (not verified here) | Only after reading each model's metadata licence |
| Piper | Repo tagged MIT. fr_FR has voices: gilles, mls, mls_1840, siwis, tom, upmc. siwis-medium is CC BY 4.0 per a third-party card (~63 MB ONNX); other voices' licences not verified. A ja_JP folder exists but I could not see the voices | French fair; Japanese limited | French: yes for CC BY voices with credit, after checking each voice's own card. Japanese: unverified |
| Kokoro-82M | Apache-2.0 weights. Japanese has five voices graded C- to C+, and French one voice (ff_siwis, grade B-) per VOICES.md | Japanese weak for pitch accent; French acceptable | Yes: Apache plus CC BY credits (Koniwa, SIWIS). Lower quality than VOICEVOX for Japanese |
| Edge "Read Aloud" via edge-tts | Unofficial library (GPL-3.0 code). A Microsoft Q&A answer says that use of Microsoft's proprietary service without a valid subscription could breach its terms, and gives no firm answer. No official permission | Very good | No. Do not commit its output; risky terms. Personal one-off listening only, at your own risk |
| Azure Speech free tier | 0.5 million neural characters per month, free (F0) | Best-in-class Japanese and French | Output terms for redistribution were not verified; check the Azure product terms. Safer to keep output out of the repo |
| Google Cloud TTS free tier | Per month free: Standard/WaveNet up to 4 million characters, Neural2 and Chirp 3 HD up to 1 million. Billing must be enabled (a card is needed, a cost risk). Storage/caching rules not stated on the pricing page | Good | Terms unverified; keep out of the repo |
| Browser speechSynthesis | Free, on device, nothing stored. iOS/Safari uses the iOS voices, but downloadable voices are not listed in the API and the best Siri voices are unavailable. Android/Chrome lists voices whether or not a pack is installed and falls back to English if missing; users must install packs. Offline reliability varies. Specific ja-JP/fr-FR voice names not verified | OK to good | Not applicable: nothing is committed |

**Recommended route.**
1. Default at runtime: browser speechSynthesis (ja-JP, fr-FR), with a voice picker and a clear warning when no matching voice is installed. Zero legal exposure, zero repo content.
2. Optional bundled audio for a small core set (example sentences, minimal pairs, the first N shadowing items): pre-generate on your computer with VOICEVOX (ja) and Kokoro or Piper-siwis (fr), commit the audio with a CREDITS file (the VOICEVOX credit with the character name, plus the CC BY credits). Keep the text-to-audio script in the repo so anyone can regenerate.
3. Keep the audio folder separate and lazy-loaded, and store only short sentences (opus at around 24 kbps is small).
4. Do not commit Edge, Azure or Google output; use them only for private listening and never in the repo.
5. Check every chosen VOICEVOX character's terms before the first commit, and keep a licence line per voice.

## R2.4 Size budget (approximate)

Verified: jmdict-simplified release lists JMdict (English) at 113 MB (JSON, uncompressed), JMdict with examples 67 MB, JMnedict 146 MB, KANJIDIC 15 MB. The kaikki French extract is 565.5 MB JSONL (listed as deprecated). spaCy fr_core_news_md is 43 MB (not for the browser). Not verified, my estimates: gzip of JMdict about 20 MB (EDRDG gz), KANJIDIC2 about 1.5 MB gz, KanjiVG about 5 MB zipped and 20+ MB raw (about 6,000 kanji files), Lexique 4.15 zip about 7 MB, Tatoeba all sentences about 50 MB compressed, a filtered set of 20k fr and 20k ja sentences with translations about 2–3 MB.

| Asset | Download (est.) | In-app form | Plan |
|---|---|---|---|
| JMdict slimmed (only English and German-free fields, common entries first) | 5–12 MB packed | SQLite-wasm or sharded JSON in IndexedDB | Ship the top ~30k entries (JLPT plus priority tags) in the repo; fetch the rest at runtime on demand |
| KANJIDIC2 (about 2,500 jōyō plus JLPT kanji) | 0.5–1 MB | JSON | In the repo |
| KanjiVG | ~5 MB zipped | Per-kanji SVG, fetched on demand | Ship only the ~2,200 kanji needed through N1; cache each on first view |
| Lexique 4.15 trimmed to the 15–20k most frequent lemmas | ~1 MB | JSON | In the repo |
| Wiktextract French subset (top 20k lemmas, senses, IPA, gender, forms) | 5–8 MB | JSON shards by first letter | Build with a script; commit only the subset |
| Tatoeba subsets (ja+en/de, fr+en/de, filtered by length and tokens) | 2–6 MB | JSON | Commit the small set; offer a larger one at runtime |
| Pitch accent (Kanjium, runtime) | ~3–4 MB | Map word to accent | Runtime download (Group B) |
| FLELex | <1 MB | Map lemma to CEFR | Runtime download (Group B) |
| Audio (optional) | 10–40 MB for ~1,000 clips | Opus | Lazy, per lesson |

**PWA lazy-loading strategy.** Keep the app shell and a "starter pack" (under ~5 MB) precached by the service worker. Treat everything else as optional packs: on request, fetch, verify the checksum, write to IndexedDB/OPFS, and mark installed. Use runtime caching (stale-while-revalidate) for packs and cache-first for audio. Request navigator.storage.persist() so the browser does not evict data, and show the used-storage figure from navigator.storage.estimate(). Split data into shards by level or first character so a search only opens a few. Use SQLite-wasm over OPFS or IndexedDB for dictionary queries instead of loading huge JSON into memory. Version each pack so the EDRDG update duty can be met by a periodic refresh button or a monthly CI rebuild.

---

Scope: personal use first, possible sharing with a few people later. Author note: this report is written from my own knowledge of these resources, with no live re-check of each licence page in this session. Licence statements marked (verify) are ones I am less sure of. Re-read the licence file of any dataset before you ship it to other people.

Usefulness rating (U): 1 = marginal, 5 = core for this learner (JA N2→N1, FR B1→B2+, all four skills).

Legend for "Use mode":
- BUNDLE = copy the data into the app package.
- CACHE = download at runtime or build time and store on the device (personal use only).
- LINK = deep link or open in the browser/player. No copying.
- API = call a service at runtime.

Licence reminders that matter for sharing:
- CC BY / CC BY-SA allow bundling and redistribution with attribution. SA means anything you derive from the data (for example a merged dictionary file) must be shared under the same licence. Code can stay separate if the data is a separate file.
- CC BY-NC / NC variants block commercial use. For a free app shared with a few friends this is usually fine, but it blocks a store listing with ads or payment.
- ND (no derivatives) blocks chopping texts into exercises if you redistribute them.
- "All rights reserved" content (NHK, RFI, textbooks, Bunpro) can be used personally as a reader of the original site. Do not copy it into your own database and share it.

---

## 1. JAPANESE (N2 → N1)

### 1.1 Lexical datasets

| Resource | What it is / level | Format | Licence (what it permits) | Use mode | U |
|---|---|---|---|---|---|
| JMdict / JMdict_e (EDRDG) | Main free JA-EN dictionary, ~200k entries, with multilingual glosses (de, fr, ru, etc.). All levels. Has priority tags (news1/2, ichi1, spec, nf01–48) that give a rough frequency signal | XML; JSON via jmdict-simplified (scriptin) | EDRDG Licence, in practice similar to CC BY-SA 4.0: attribute, keep notices, share changes under the same terms. Bundling is allowed. Commercial use is allowed too | BUNDLE (SQLite) | 5 |
| JMdict-furigana (Doublevil) | Per-kanji reading alignment for JMdict entries, so you can render furigana without a tokeniser | JSON/txt | CC BY-SA 4.0 (verify; derived from JMdict) | BUNDLE | 4 |
| KANJIDIC2 (EDRDG) | 13k kanji: readings, meanings, grade, JLPT old level (1–4), strokes, frequency rank | XML | EDRDG Licence (as above) | BUNDLE | 4 |
| KRADFILE/RADKFILE (EDRDG) | Kanji → component radicals, for decomposition and mnemonics | text | EDRDG Licence | BUNDLE | 3 |
| JMnedict (EDRDG) | Names dictionary, useful for news reading | XML | EDRDG Licence | BUNDLE (optional) | 2 |
| KanjiVG | Stroke-order SVGs with stroke numbering | SVG | CC BY-SA 3.0. Bundle with attribution | BUNDLE | 3 (writing is N1-relevant but mostly recognition) |
| Tatoeba (ja, en, de, fr, zh) | Sentence corpus with translation links, plus some audio | TSV dumps, weekly | Text mostly CC BY 2.0 FR, with a subset CC0. Audio has per-clip licences (check each). Attribute authors | BUNDLE a filtered subset (text). Audio: CACHE or skip | 4 (quality uneven, many beginner sentences, some wrong) |
| Wiktextract / kaikki.org (en.wiktionary extraction) | Structured JA entries with etymology, examples, some pitch accent | JSONL dumps | CC BY-SA 4.0 and GFDL (Wiktionary) | BUNDLE a subset | 3 |
| Jitendex / Yomitan dictionaries | Community repackaging of JMdict with extra example sentences, as Yomitan zips | zip/JSON | Follows the source licences (EDRDG, CC BY-SA). Check each pack | BUNDLE only after checking | 3 |

**JLPT level lists.** The Japan Foundation and JEES stopped publishing official vocabulary, kanji and grammar lists after the 2010 test revision. They state only rough guidelines. Every N5–N1 list you find is a community reconstruction. They differ from each other by several hundred words at N2/N1, so treat the levels as approximate tags rather than facts.

| List | Notes | Licence | Use mode | U |
|---|---|---|---|---|
| Jonathan Waller's tanos.co.uk lists (vocab, kanji, grammar N5–N1) | The de facto standard. Built from the pre-2010 official lists plus later extrapolation. Often shipped as CSV/Anki | Creative Commons Attribution (stated on the site; verify the current terms) | BUNDLE as tags with attribution | 5 |
| Old official 4-level lists (pre-2010) | Source of the "JLPT" field in KANJIDIC2 | EDRDG | BUNDLE | 3 |
| Jisho.org JLPT tags | Derived from tanos. Jisho's own data and API are not licensed for bulk copying | Site terms | LINK only | 2 |
| Anki shared decks (e.g. "Core 6k", JLPT N1 decks) | Unknown provenance, usually based on textbook or tanos content | Unclear | Do not bundle | 1 |

**Frequency lists.**

| Resource | What it is | Licence | Use mode | U |
|---|---|---|---|---|
| BCCWJ short-unit-word frequency list (NINJAL) | Balanced corpus of written Japanese; frequency lists are public | NINJAL terms; the list is distributed for use with attribution, and I believe a non-commercial clause applies (verify). The full corpus is restricted | CACHE for personal use. For publishing, check | 4 |
| Yomitan frequency dictionaries (JPDB, Innocent Corpus novels, Netflix/subtitles, Wikipedia, CC100, Narou web novels) | Community frequency ranks. Novel and subtitle lists are best for natural reading vocabulary. Wikipedia and news lists favour N1 and written vocabulary | Each is derived from other corpora; licence is usually unstated. Treat as grey | Use as a build-time input to compute your own ranks. Ship only your computed rank number, not their file | 4 |
| Your own frequency computed from CC BY-SA text (Japanese Wikipedia, Wikisource, Aozora) | Tokenise with Sudachi/UniDic and count | Output is facts you computed; safe | BUNDLE the result | 4 |
| JMdict priority tags | See above | EDRDG | BUNDLE | 4 (free, no extra work) |

### 1.2 Pitch accent

| Resource | What it is | Format | Licence | Use mode | U |
|---|---|---|---|---|---|
| Kanjium (mifunetoshiro) | Accent database of ~120k words, derived from NHK and other sources | txt/JSON | The repo declares an open licence (CC BY-SA 4.0, verify), but the underlying data is compiled from copyrighted dictionaries, so the real status is unclear | CACHE for personal use. Do not publish without a legal check | 5 |
| UniDic (NINJAL) accent fields (aType, aConType) | Accent type attached to each token by the analyser | In the dictionary | UniDic is tri-licensed (BSD 3-clause / LGPL / GPL), so bundling is allowed. Accent coverage is for dictionary forms, with compound rules | BUNDLE | 4 |
| Wadoku (JA-DE dictionary) | German-Japanese dictionary with accent data and German glosses. Very relevant for a German speaker | XML dump | CC BY-SA 3.0 (verify the current version) | BUNDLE with attribution | 4 |
| OJAD (Online Japanese Accent Dictionary, Univ. of Tokyo) | Verb conjugation + accent with audio and pitch graphs | Web only, no dump | Site terms; no bulk reuse | LINK | 3 |
| NHK Nihongo Hatsuon Akusento Jiten | The reference accent dictionary | Book/app | Proprietary | Not usable. LINK to purchase | 2 |
| Wiktionary JA | Some entries have accent numbers | Dump | CC BY-SA | BUNDLE a subset | 2 |
| pyopenjtalk / OpenJTalk | Generates accent from text (used by TTS front ends); accuracy is good, not perfect | Library | Modified BSD (code and dictionary; verify) | Build-time tool | 3 |

### 1.3 Grammar sources

| Resource | What it is / level | Licence | Use mode | U |
|---|---|---|---|---|
| Bunpro (N5–N1 grammar points, SRS) | Full N2/N1 grammar lists with examples, subscription | Proprietary, all rights reserved | LINK only. You may take the names of grammar points as a checklist (names and the meaning of a grammar pattern are not protectable in practice, but do not copy Bunpro's explanations or examples) | 4 as a companion app |
| A Dictionary of Basic/Intermediate/Advanced Japanese Grammar (Makino & Tsutsui) | The Advanced volume maps well to N2/N1; the best reference | Proprietary (The Japan Times) | LINK/owning the book. Do not copy | 5 as a reference |
| Imabi (imabi.org) | Large free site, many N1-level lessons, very detailed | Copyright the author; no open licence | LINK | 4 |
| Tae Kim's Guide to Learning Japanese | Beginner to intermediate | CC BY-NC-SA 3.0 (verify the edition). Reuse allowed for non-commercial use with share-alike | CACHE/BUNDLE excerpts for non-commercial sharing | 1 (too basic) |
| Nihongo no Mori (YouTube, JLPT lessons N5–N1) | Native teachers, short grammar lessons | YouTube standard licence | LINK (embed via the YouTube player is allowed) | 4 |
| Japanese Grammar JLPT lists on Wikibooks/Wikiversity (various) | Sparse | CC BY-SA | Optional | 2 |
| Textbooks (Shin Kanzen Master N1/N2 Grammar, So-matome, Nihongo Sou-matome, Try!) | Best exam-aligned content | Proprietary (3A Corporation, Ask, etc.) | Do not copy. Use as the study path; the app can track the user's progress by chapter | 5 as books |

### 1.4 Reading and listening input

| Resource | What it is / level | Licence / terms | Use mode | U |
|---|---|---|---|---|
| NHK News Web Easy | Simplified news with furigana and audio. About N4–N3, so below the learner's level now | NHK copyright. No official API; the JSON feed used by community tools is unofficial. Personal viewing OK. Redistribution not allowed. NHK terms limit automated copying | LINK. Possibly CACHE headlines for personal use (risk: terms, site changes) | 2 |
| NHK News (regular), NHK World Japan | Authentic news, N1 level. NHK World has subtitles and learning pages | NHK copyright | LINK | 4 |
| NHK radio (Radiru Radiru, NHK Radio Japan) | Live and catch-up radio, language programmes | NHK; streams for personal listening only | LINK | 3 |
| Tadoku (tadoku.org free books) | Graded readers by level 0–4. Mostly below N2 | CC BY-NC-ND 4.0 (verify). Can read and share unchanged, no remixing | LINK or BUNDLE unchanged PDFs for non-commercial. Not usable as source for derived exercises if published | 2 |
| Aozora Bunko | Public-domain Japanese literature (Sōseki, Akutagawa, Mori Ōgai, etc.). N1+ and archaic orthography; some modern-spelling editions | Works are PD (authors dead 50+ years at the time of registration). Aozora's own mark-up is free to use; check each work's note | BUNDLE texts. Excellent raw material for N1 reading and for computing frequency | 4 |
| Japanese Wikipedia / Wikisource / Wikinews | Huge free corpus, formal written style | CC BY-SA 4.0 | BUNDLE excerpts with attribution | 3 |
| Satori Reader | Graded stories with grammar notes, native audio, pitch-ish annotation | Proprietary subscription | LINK | 4 |
| Podcasts: Nihongo con Teppei (several levels, Japanese-only), YUYU no Nihongo, Sayuri Saying (Nihongo), others | Natural listening, N3–N1 | Creators' copyright; RSS feeds are public for listening | LINK / RSS player. Do not rehost audio or transcripts. Transcripts on Patreon are paid | 4 |
| YouTube: Nihongo no Mori, Japanese Ammo with Misa (JA-only), Onomappu, JapanesePod101 (paid), Comprehensible Japanese, Kurzgesagt-JP etc. | Video listening | YouTube terms; embed/deep link only | LINK | 4 |
| JLPT official sample questions (jlpt.jp) and past-paper booklets | N1/N2 sample tests, PDF and audio | Japan Foundation/JEES copyright; free to download for personal use | LINK to the official PDFs. CACHE for personal use only | 5 |
| SNOW T15/T23 simplified Japanese corpus (Nagaoka Univ. of Tech.) | Simplified/original sentence pairs | CC BY 4.0 (verify) | BUNDLE if useful for graded-text training data | 1 |

### 1.5 Tools

| Tool | What it does | Licence | Notes | U |
|---|---|---|---|---|
| MeCab + fugashi (Python) + UniDic | Standard tokeniser, lemma, reading, accent via UniDic | MeCab: BSD/GPL/LGPL tri-licence. fugashi: MIT. unidic-lite / UniDic (NINJAL): BSD/GPL/LGPL | Server or build-time on desktop. Not trivial on mobile | 4 |
| Sudachi / SudachiPy / sudachi.rs (WorksApplications) + SudachiDict | Tokeniser with 3 split modes (A/B/C), normalised forms, readings; C mode good for compounds | Apache 2.0 (code and dict; the dict includes UniDic-derived data with NINJAL notices) | Good for a Rust/Python backend | 4 |
| kuromoji.js (or kuromoji-ipadic) | Pure JS tokeniser for browser/React Native/PWA | Apache 2.0; IPAdic has its own permissive licence | Easiest to run offline in a web-tech app. IPAdic is older and weaker than UniDic | 4 |
| Lindera (Rust, MIT) | Rust tokeniser supporting IPAdic/UniDic | MIT | Alternative for Tauri/Rust | 2 |
| jReadability / Japanese readability tools (Lee & Hasebe) | Grades a text on a 1–6 scale | Research licence (verify) | Useful as an extra gate for generated texts | 3 |
| TTS: iOS AVSpeechSynthesizer (Kyoko, O-ren, Hattori) / Android system TTS | On-device free; the pitch is acceptable but sometimes wrong on rare words | Platform terms | Easiest default | 3 |
| TTS: Azure Neural (Nanami, Keita, Aoi, others), Google Cloud WaveNet/Neural2, Amazon Polly (Kazuha, Tomoko) | Best natural pitch among cloud voices; Azure Neural is considered the strongest; SSML allows setting phonemes/accent | Pay per character; output may be stored for your app per the vendor terms | Pre-generate audio at content-build time and cache, to limit cost | 5 |
| TTS: ElevenLabs, OpenAI TTS | Natural but accent errors on some words; OpenAI voices are tuned for English | Commercial terms | Good for dialogue; verify per-word accent | 3 |
| TTS: VOICEVOX engine (LGPL, built on OpenJTalk) + voices | Free, offline, good accent control (accent phrases editable). Every voice has its own terms and requires credit (e.g. "VOICEVOX:Zundamon") | Engine LGPL-3; voices have individual terms | Desktop/server build-time only. A good free choice | 4 |
| TTS: Kokoro-82M, Style-BERT-VITS2 | Open-weight; Japanese quality decent but pitch-accent weaker than Azure; model licences differ per voice | Kokoro: Apache 2.0; SBV2 models vary | Experimental | 2 |
| Whisper / faster-whisper (MIT) | Speech recognition for shadowing and speaking checks | MIT code and weights | Works for both JA and FR. Good for scoring pronunciation roughly | 4 |

---

## 2. FRENCH (B1 → B2/C1)

### 2.1 Lexical datasets

| Resource | What it is / level | Format | Licence | Use mode | U |
|---|---|---|---|---|---|
| Lexique 3.83 (lexique.org, Univ. Savoie/Grenoble) | ~140k forms with lemma, POS, frequency from books and film subtitles, phonology, gender. Gives a clean frequency rank | TSV/XLSX | CC BY-SA 4.0 | BUNDLE | 5 |
| FLELex (CENTAL, UCLouvain; part of CEFRLex) | Word frequencies by CEFR level (A1–C2) computed from FLE textbooks and readers. FLELex-TT or CRF versions; ~14k entries | TSV | Free for research and non-commercial use; the CEFRLex terms are CC BY-NC-SA (verify) | BUNDLE for personal/non-commercial; blocks a commercial release | 5 |
| French Wiktionary and English Wiktionary via Wiktextract (kaikki.org) | Definitions, inflections, IPA, examples, gender, plus French-German, French-English translations | JSONL | CC BY-SA 4.0 (and GFDL) | BUNDLE a subset | 4 |
| Tatoeba (fra + eng/deu/zho/jpn) | Sentences with translations; a French-Japanese link set is a bonus | TSV | CC BY 2.0 FR / CC0 subset | BUNDLE a filtered subset | 4 |
| Lefff (Lexique des formes fléchies du français) | Inflected form and syntax lexicon | txt | LGPL-LR | BUNDLE | 3 |
| Morphalou 3 (CNRTL) | Inflected forms | XML | CC BY-NC-SA (verify) | CACHE | 2 |
| Le Petit Robert / Dico en ligne Le Robert | Reference dictionary | Online and apps | Proprietary (Dictionnaires Le Robert). No licence for bulk reuse; no public API for free | LINK (deep link to a word page) | 4 as a dictionary to look at |
| CNRTL / TLFi (ATILF) | Large historical dictionary | Web | Free access, CNRTL conditions: no mass reuse | LINK | 3 |
| Référentiels pour les langues nationales et régionales: Niveau B1 / Niveau B2 pour le français (Beacco, Didier) | Inventories of functions, notions, grammar and vocabulary for each CEFR level | Books | Didier copyright. The CEFR descriptors themselves belong to the Council of Europe, which allows non-commercial use | Do not copy lists. Build your own checklist of grammar topics as short labels and map each to your own exercises | 4 as a syllabus guide |
| CEFR Companion Volume descriptors (Council of Europe) | Can-do statements | PDF | CoE copyright; free non-commercial use with credit | LINK or paraphrase | 3 |
| Vikidia FR (simple encyclopedia for children) | Easy text | Dump | CC BY-SA | BUNDLE excerpts | 3 |

### 2.2 Grammar sources

| Resource | What it is | Licence | Use mode | U |
|---|---|---|---|---|
| Kwiziq French (grammar map with ~500 points, AI-assessed exercises) | Level-tagged grammar tree A1–C2 with lessons and quizzes; subscription | Proprietary | LINK. Use the grammar map as an inspiration for your own topic list (do not copy lesson text) | 4 as a companion |
| Bescherelle (La conjugaison, La grammaire; Hatier) and online conjugator | Reference | Proprietary | LINK | 3 |
| Grammaire progressive du français, niveaux intermédiaire/avancé (CLE International) | Most-used FLE grammar with exercises | Proprietary | Do not copy. Use as a book and track chapters | 5 as a book |
| Le Point du FLE (lepointdufle.net) | Directory of free FLE exercises; most content is on other sites | Site content copyright per page; the links point elsewhere | LINK | 3 |
| DELF B1 / B2 / DALF C1 sample papers (France Éducation international) | Official model exams with audio, reading, writing prompts, speaking prompts and scoring grids | FEI copyright; free to download for personal preparation | LINK to the PDFs, CACHE for personal use. Do not republish | 5 |
| TCF / TEF model tasks | Exams with similar format | Proprietary | LINK | 2 |

### 2.3 Reading and listening input

| Resource | Level | Licence / terms | Use mode | U |
|---|---|---|---|---|
| RFI Journal en français facile (about 10 minutes, daily, slow speech) | A2–B1+ news | RFI/France Médias Monde copyright; public RSS and podcast feed; transcripts on the site | LINK / RSS player. No copying of transcripts | 4 for a B1 learner |
| RFI Savoirs, TV5Monde Apprendre (7 jours sur la planète, learning sheets A1–B2) | A2–B2 video with exercises | TV5Monde copyright; streaming and sheets free for personal use | LINK | 4 |
| Le Journal des Enfants, 1jour1actu (Milan Presse), Mon Quotidien | Simple, explained news for children; B1-ish, with some paywall | Proprietary | LINK | 3 |
| Podcasts: InnerFrench (B1–B2 intermediate, transcripts paid), Français Authentique (A2–B2), Easy French (street interviews, bilingual subtitles on YouTube), Transfert (Slate.fr, real stories), Les Pieds sur terre (France Culture), Choses à Savoir (short factual episodes) | B1 to C1 | Creator/Radio France copyright; RSS feeds public | LINK / RSS player. No rehosting | 5 (InnerFrench, Transfert, Les Pieds sur terre), 4 others |
| France Culture, France Inter, France Info (Radio France) | C1 authentic audio, documentaries | Radio France terms: personal listening, podcasts public via RSS | LINK / RSS | 4 |
| Arte.tv, Arte Radio | Documentaries and short films with French subtitles; replays have limited availability windows | Arte terms | LINK | 4 |
| Graded readers: Hachette "Lire en français facile", CLE "Lectures CLE en français facile", Didier "Mondes en VF" | A1–B2 | Proprietary | Buy/use as books; not copyable | 3 |
| Project Gutenberg (French titles) and Wikisource FR | Classic literature, mostly C1+ vocabulary and some older style | Gutenberg: PD in the US (trademark rules apply to the PG name); Wikisource: texts PD, wiki layer CC BY-SA | BUNDLE excerpts. Check that the author is PD in the EU (life + 70) | 3 |
| LibriVox (French audiobooks) | PD audio readings that match Gutenberg/Wikisource texts, so reading+listening pairs | PD/CC0 by recorders' declaration | BUNDLE or CACHE; great for shadowing | 3 |
| Common Voice FR (Mozilla), Lingua Libre | Short spoken sentences | CC0 (Common Voice); CC BY-SA (Lingua Libre) | BUNDLE a subset for pronunciation examples | 3 |

### 2.4 Tools

| Tool | What it does | Licence | Use mode | U |
|---|---|---|---|---|
| spaCy fr_core_news_sm/md/lg (and fr_dep_news_trf) | Tokenise, POS, lemma, dependencies; works for gender and agreement checks | spaCy: MIT. French models: LGPL-LR, because the training treebanks (e.g. Sequoia) are under that licence (verify) | Server or build-time. Redistribution allowed under the model licence | 4 |
| Stanza (Stanford NLP) French | Tokeniser, MWT (au/du splitting), lemma, POS, dependencies | Code Apache 2.0; models follow UD treebank licences (CC BY-SA, LGPL-LR) (verify) | Build-time. More accurate on lemma than small spaCy models | 4 |
| LanguageTool (fr) | Rule-based grammar/spelling checker; useful for the writing-feedback loop, with explanations | LGPL 2.1 | Run locally or in a container. Free use of the open-source server | 4 |
| Verbiste (conjugation XML for FR) | ~8,000 verb templates covering all tenses | GPL-2+ (data is GPL) | Build-time conjugation table generation. GPL data blocks bundling in a closed app; fine for personal use | 3 |
| mlconjug3 (Python) | Conjugator for FR and other languages with ML for unknown verbs | MIT (library); training data derived from Verbiste/GPL | Build-time use, then store the output as your own table, and have an LLM or Wiktionary verify irregulars | 3 |
| Wiktextract forms (kaikki.org) | Conjugated forms per verb | CC BY-SA | BUNDLE | 4 |
| Hunspell fr dictionaries | Spellcheck | MPL/LGPL | BUNDLE | 1 |
| French TTS: iOS (Thomas, Amélie, Audrey), Azure Neural (Denise, Henri, Vivienne, Remy multilingual), Google, ElevenLabs; open: Piper (fr_FR voices, engine MIT; voice licences vary), Kokoro (fr), Meta MMS-TTS (CC BY-NC) | French is easier than Japanese: most cloud voices are good | See each | Pre-generate and cache. Use platform TTS offline | 4 |
| Whisper (MIT) | Speech recognition for dictation and speaking scoring | MIT | Same as for JA | 4 |

---

## 3. Recommended "Core content stack"

### Japanese
1. Vocab and kanji: JMdict (+ JMdict-furigana) and KANJIDIC2, in SQLite, with a JLPT tag from the tanos lists (attribution page). Keep the community-list status visible in the UI ("approximate level").
2. Frequency: compute your own ranks over Wikipedia/Aozora with Sudachi, and merge JMdict priority tags. Use the Yomitan novel and Netflix lists only as private cross-checks.
3. Pitch accent: UniDic and Wadoku for the bundle; Kanjium for personal use only (flag: unclear provenance).
4. Stroke order: KanjiVG (CC BY-SA).
5. Sentences: filtered Tatoeba (CC BY) with machine-checked level, plus original LLM sentences (see §4).
6. Tokeniser: kuromoji.js in the app for offline furigana and tap-to-look-up; Sudachi at build time for the content pipeline.
7. Grammar: own N2/N1 grammar checklist (labels only), with your original examples; LINK to Bunpro, DoJG (owned book), Imabi, Nihongo no Mori.
8. Input: Aozora and Wikipedia excerpts bundled; NHK News, JLPT sample questions, podcasts and YouTube as deep links; shadowing audio generated by Azure/VOICEVOX at build time.
9. Exam practice: official JLPT sample PDFs as links; books (Shin Kanzen Master) as a checklist of chapters tracked by the user.

### French
1. Vocab: Lexique 3.83 (frequency) + FLELex (CEFR level; non-commercial) + Wiktextract data (definitions, forms, IPA, gender), plus translations to German/English/Chinese via an LLM and marked as machine-made.
2. Sentences: filtered Tatoeba + original LLM sentences.
3. Grammar: own topic map aligned loosely to B1/B2 (use CEFR can-dos and Beacco topics as private inspiration, not copied), with original explanations; LINK to Kwiziq, Bescherelle conjugator, Le Point du FLE.
4. Conjugation: generate with mlconjug3/Verbiste at build time (personal use) or take forms from Wiktextract (CC BY-SA) to stay clean for publishing.
5. NLP: spaCy fr_core_news_md or Stanza at build time; LanguageTool for checking the learner's writing.
6. Input: RSS podcasts for RFI Journal facile, InnerFrench, Transfert, Les Pieds sur terre, Choses à Savoir; Arte/TV5Monde as links; Vikidia, Wikisource, LibriVox for bundled text and audio.
7. Exam practice: DELF B1/B2 official sample papers as links/personal cache.

---

## 4. Original content with an LLM, without copyright dependence

**What is safe to use as input:** word lists and frequency numbers (facts), CEFR/JLPT level labels, grammar-point names, and your own topic list. Do not paste copyrighted articles, textbook examples or Bunpro/Kwiziq text into prompts to "rewrite". Use news only for topic inspiration (a headline subject), not for text. Output of the LLM belongs to you under typical API terms, but it can still repeat memorised phrases, so the checks below also help here.

**Generation pipeline**
1. Choose a target: level (N1/B2), grammar point, 5–10 target words from your own SRS queue, topic, register, length.
2. Prompt with constraints: use the target grammar once or twice, allow only a given fraction of unknown words (aim at 95–98% known tokens for reading, ~90–95% for stretch texts), no named real events or quotes, and ask for output as JSON (text, translation, glosses, answers, distractors).
3. Types: graded short texts (150–400 words), dialogues (with speaker roles and register: polite/plain; tu/vous), cloze items, reorder-the-sentence tasks, error-correction items, listening scripts with comprehension questions, DELF/JLPT-style questions generated as "in the style of" with original content.

**Quality control (automatic first)**
- Vocabulary coverage: tokenise (Sudachi, spaCy), then compare to level lists (tanos+JMdict tags; FLELex+Lexique). Reject texts above the allowed share of out-of-level words.
- Grammar check: confirm the target pattern appears (regex or lemma pattern); confirm no pattern from a higher level than the one set, using your checklist.
- Readability: jReadability (JA), a FLELex-based average level (FR).
- Cloze validity: the answer must be unique. Test by asking a second model, without the key, to solve the item and flag any with more than one accepted answer. Verify distractors are wrong.
- Cross-model review: a second model checks naturalness, register, grammar errors and mistranslations, and returns a score and corrections. LanguageTool for French errors.
- Round-trip check: translate back to German/English and compare meaning.
- Pronunciation and accent: derive readings with the tokeniser, then compare with the LLM's own furigana. Disagreements get flagged. Do not trust LLM pitch accent; take it from UniDic/Kanjium/Wadoku.
- Dedup and similarity: embedding-based duplicate and near-copy check against Tatoeba (guards against memorised, copied sentences).
- Factual content: restrict to timeless or fictional content; mark anything factual "needs check".

**Quality control (human, light)**
- Review queue in the app: new items start as "draft"; a thumbs-up or edit by the user promotes them to "approved". The user's own French/Japanese is good enough to catch most issues, and the flag buttons ("unnatural", "wrong") feed back to the prompts.
- Spot-check 10% by a native speaker if available (a tutor on iTalki for an hour now and then).
- Keep provenance on every item: model, prompt version, date, check results, human status. Regenerate if the pipeline changes.

**Audio**: generate with Azure Neural or VOICEVOX (JA) and Azure/iOS (FR) at build time; store the files; keep the SSML or text next to them so they can be rebuilt.

---

## 5. Publishing blockers summary

| Item | Issue | Action |
|---|---|---|
| JMdict, KANJIDIC2 (EDRDG) | Attribution and share-alike | Add an attribution page; keep the dictionary as a separate data file |
| KanjiVG, Wadoku, Lexique, Wiktextract | CC BY-SA, share-alike on derived data | Same as above |
| Tatoeba | CC BY, per-sentence authors; audio licences differ | Attribute; skip audio |
| FLELex | NC (verify) | Fine for personal/friends; blocks commercial release |
| Tae Kim, Tadoku (NC/ND) | NC, ND | Link rather than remix |
| Kanjium and Yomitan frequency lists | Unclear provenance | Personal use only; replace with own computed data before sharing |
| Verbiste / mlconjug3 data (GPL) | Copyleft on data | Use Wiktextract forms instead for any release |
| NHK, RFI, TV5, Radio France, Arte, podcasts, YouTube | Copyright, terms against scraping and rehosting | Deep link or standard RSS/embed only |
| Textbooks, Bunpro, Kwiziq, Petit Robert, Bescherelle, Beacco lists | All rights reserved | Do not copy; track progress by chapter name only |
| TTS output | Vendor terms (Azure/Google/ElevenLabs) mostly allow storing output; VOICEVOX voices need credit | Check the terms at build time |
| Official JLPT/DELF samples | Copyright of the organisers, free to download | Link to the official page |

Open items to verify before any sharing: exact current licences of FLELex/CEFRLex, Morphalou, Kanjium, BCCWJ lists, Wadoku, Tanos lists, spaCy/Stanza French model licences, and NHK News Web Easy terms.
