# ADR-0052: Word details and reading aids — furigana, the word sheet, taps inside lessons

- Status: Proposed (implemented on the working branch; waiting for the owner's review, 4 Dec 2026)
- Concerns: UI_SPEC §3.5 (reader toolbar, tap a word → sheet); LANGUAGE_PACK_SPEC §3.1 (tokens), §3.2 (deinflection → form explanation), §3.7 (reading aids), §3.17 (script aids, subset); ALGORITHMS §3 (hints make an attempt weak; the answer is never shown before the attempt); CONTENT_PIPELINE §3; ADR-0051 (pack glossary and build-time tokens); PRIVACY_AND_LICENSES §5.
- Owner feedback (4 Dec 2026): "for clicking words in Japanese, like furigana and meaning and detail work is missing".

## Decision
1. **Reading aids are a pack capability drawn from build-time tokens only.** `ReadingAids.annotate(segment)` returns ruby spans for one word. The Japanese pack aligns the token's surface reading with the word per kanji run at run time (食べる → 食[た]べる; 持って帰る keeps kana uncovered). When the reading cannot be aligned with certainty the word gets **no** ruby rather than a wrong one (number + counter groups, irregular compounds get one span over the whole run or nothing). No reading ever comes from an LLM. FR and ES declare no reading aids yet (no IPA or stress data is committed), so the switch does not appear there.
2. **Three modes, no settings page.** `always` ("Show all"), `auto-known` ("Smart", default) and `never` ("None"), switched with one tap in the reader toolbar and remembered per language in the existing `profileLangs.furigana` field (no schema change). The `tap` mode of §3.7 is not offered; a stored `tap` falls back to the pack default.
3. **Smart rule (generic, in core).** A word is treated as known — and its reading hidden — when (a) the learner has evidence for its unit (the CoverageEstimator's `isKnown`), or (b) its glossary difficulty lies below the learner's level for that pack, or (c) its lowest retelling level lies entirely below the learner's level. Otherwise the reading shows. This replaces "R ≥ 0.9" in §3.7 for words that are not study units, which have no R.
4. **Word sheet = lookup hit + pack `details`.** A new optional pack capability `details: { load(): Promise<WordDetailProvider> }` explains a tapped form in plain words in the support languages: part of speech, facts (gender with article, plural, verb tense and person) and a piece-by-piece breakdown. It is loaded on the first tap, so the initial JavaScript does not grow.
   - ja: the breakdown comes from the token's own morpheme chain (流れてきました = 流れ ← 流れる · て · き ← くる · まし ← ます · た), each piece with a fixed note written by us.
   - fr / es: analysis by ending tables for a **known** dictionary form (not a full conjugator), full tables for the most frequent irregular verbs, and for es the enclitic split (dámelo = da + me + lo) with the written-accent rule. When the tables do not match, the sheet shows the dictionary form and no claim about tense.
5. **Glossary carries the details.** `content:glossary` adds to each entry a part-of-speech code (`p`), the curriculum difficulty (`d`) or the lowest retelling level (`l`), and example sentence ids (`e`, resolved against our own texts when the sheet opens). FR/ES part-of-speech tags for glossary words are AI-drafted (`tools/content-pipeline/generated/<pack>/glossary-pos.json`); ja tags come from UniDic.
6. **Characters without a character dictionary.** `content/lookup/script.json` (ja; any pack with tokens) lists for every Han character of our texts the words that contain it and the readings where the alignment is certain (one Han character between matching kana). It has **no meanings**: KANJIDIC2 and JMdict are CC BY-SA 4.0 and share-alike data is not approved, and AI-drafted meanings for ~1,000 characters were not written in this step.
7. **Pinned everyday readings.** UniDic prefers formal readings for a few very common words. The tokeniser pins 私 → わたし, 日本 → にほん, 明日 → あした, 今日 → きょう, and 何 → なん before t/d/n sounds and counters, else なに. This is an editorial list in `tokenise_ja.py`, kept short on purpose.
8. **Taps inside lessons keep mastery honest.** Lesson sentences (ADR-0048 addendum 2 `TapText`) and story lines use the same tap words, reading aids and sheet as the reader. In lessons they are offered only where **no answer is pending**: after the answer (feedback), on a new item's example and on the immersion-floor lines. An open question shows plain text with no tap words and no reading aids, so nothing can give the answer away (golden rule 6). The tap line also has a guarded mode for an open question (target span closed, a lookup overlapping it refused, no translation or example in the sheet, lookup reported as a hint → `hintsUsed`, ALGORITHMS §3); it is built but **not switched on** — see open question 6.
9. **Pronunciation.** The sentence's pack clip plays where one exists. The word itself is spoken through the `TTS` port by a new `BrowserTTS` adapter that uses **on-device voices only** (`localService`), so no text leaves the device (golden rule 9). Without a local voice for the language the ▶ button is not shown.
10. **Romaji** stays hidden (§3.7 "hidden by default (setting)"): the profile has no such setting yet, so none is shown.

## Coverage and size (4 Dec 2026)
| Pack | Glossary entries | Words found: retellings / floor / example sentences | glossary.json raw / gzip | Other |
|---|---|---|---|---|
| ja | 1,225 | 100 % / 71.4 % / 70.1 % | 179 KB / 50 KB | tokens.json 378 KB / 73 KB (857 texts, 14,328 words); script.json 65 KB / 21 KB (1,011 characters) |
| fr | 1,070 | 100 % / 77.3 % / 79.5 % | 137 KB / 35 KB | — |
| es | 757 | 100 % / 85.9 % / 82.5 % | 95 KB / 23 KB | — |

Part of speech on 99–100 % of entries, a level on ≈ 100 %, an example on 94–96 %. All of these files load on demand.

## Limits (known, accepted for now)
- FR/ES form analysis covers regular endings and the frequent irregular verbs; rare irregular forms show only the dictionary form.
- Furigana exists only for texts that went through the tokeniser (retellings, floor texts, example sentences of units). Story seasons exist only for ES today.
- A level on an AI-drafted entry is the level of the easiest text it occurs in, shown as "≈".
- UniDic quirk: お願い is given the dictionary form お願う.

## Open questions for the owner
1. Approve CC BY-SA 4.0 data (JMdict, KANJIDIC2) with attribution and share-alike for the derived pack files? That would give reviewed meanings for all words and characters.
2. Otherwise: should AI-drafted character meanings be written (labelled "AI-drafted, not reviewed yet")?
3. Add a "show romaji" setting to the profile?
4. Reading aids for FR/ES (IPA, stress marks) need data with a clear licence — which source?
5. Gloss the remaining floor and example-sentence words (about 30 % ja, 20 % fr, 15 % es)?
6. Should words be tappable while a question is still open, counted as a hint (weak, not mastery-eligible) and with the answer span closed? Built but off; today lookups are only offered when no answer is pending.

## Addendum (4 Dec 2026, learner check S2 / S3 / S6): lesson texts use the same words as the reader

**Why.** In lessons, Japanese lines were tappable one character at a time and had no furigana, because only reader texts were looked up by id. Many sheets were thin (no meaning, "stem of …", inflected FR/ES headwords), and particles showed "New for you" to an advanced learner.

**Decisions.**
1. **Tokens by text.** The tokeniser run now also covers each unit's own example (`<unitId>#example`), memory-hook anchors (`<hookId>#tl`) and theme titles (`<themeId>#title`). Core indexes the token table a second time by the text itself (letters only), so any lesson line that shows a tokenised text finds its words without knowing an id (`withTextKeys`, `readerSegments`).
2. **Never single characters for a pack with a word table.** A pack that ships tokens (or a segmenter) and has none for a line shows the line untappable; the per-character fallback remains only for packs with neither. A pack test fails when a lesson-visible ja text has no tokens.
3. **Readings still come only from UniDic**, plus a small reviewed table in the tokeniser: 塵 → ちり; お供する → おとも; 日 after a Sino-Japanese noun joins the compound and is voiced (最終日 さいしゅうび). The compound rule covers 日 only. お/ご + verb stem at the end of a word is a noun (お願い keeps お願い as its dictionary form; the earlier UniDic quirk is fixed).
4. **Dictionary form on the sheet.** With no glossary entry, the headline is the token's dictionary form (限って → 限る). When the form analysis is only a guess, the sheet keeps the tapped word as the headline and adds a "Possible base form" line.
5. **FR/ES lemma rules widened** (golden tests): French -re verbs, future/conditional stems, feminine and plural endings, -ger/-cer spelling; Spanish stem changes (ie→e, ue→o, i→e), spelling changes (qu→c, gu→g, c→z), -ces → -z, -iones → -ión, longest ending first. Forms the rules would get wrong are listed in `generated/<pack>/glossary-forms.json` (reviewed form → headword).
6. **"Basic" status.** A word that is not yet in the learner's cards shows "Basic word" instead of "New for you" when its level is below the level the learner chose, or when the pack lists it as closed class and the learner is past the first level. The ja closed class gained the everyday particles (よ, って, けど, たら, だけ …); particles that are study targets at higher levels (ばかり, ほど, さえ …) stay out.
7. **More AI-drafted glosses** for the words of lesson texts (ja +752, fr +602, es +374 headwords), merged from batch files with `tools/content-pipeline/src/lookup/mergeDrafts.ts`. They carry the same "AI-drafted" label as before; no dictionary data was used (JMdict/KANJIDIC remain not approved).
8. **New-item card (S6).** It has a Listen button (the example's pack clip when the build has one; otherwise the device's own voice through the `TTS` port, local voices only; otherwise no button) and, for items without an example of their own (vocabulary), one of the unit's shown sentences with its translation — never a held-out sentence and never one the step is about to ask on (`introExample`, core).
9. **Label once per card.** Memory-hook notes inside a session card no longer repeat "AI-drafted, unreviewed" when the card already says it.

**Coverage and size after this round** (share of words found, guesses included; build audit `--audit --all`).
| Pack | Entries | Retellings | Floor | Example sentences | Lesson lines (new group) | glossary.json raw / gzip |
|---|---|---|---|---|---|---|
| ja | 1,228 → 1,980 | 100 → 100 % | 71.3 → 100.0 % | 70.0 → 93.6 % | 67.9 → 99.5 % | 292 KB / 85 KB |
| fr | 1,070 → 1,666 | 100 → 100 % | 77.3 → 100.0 % | 79.5 → 100.0 % | 83.5 → 99.8 % | 226 KB / 61 KB |
| es | 757 → 1,123 | 100 → 100 % | 85.9 → 96.9 % | 82.5 → 96.4 % | 79.2 → 98.3 % | 166 KB / 44 KB |

ja tokens.json: 944 texts, 14,877 words, 402 KB raw / 76 KB gzip; script.json 68 KB / 21 KB. All load on demand (not in the initial bundle). A level is now on 62–68 % of entries (the new drafts occur in no levelled text).

**Limits.** About 410 ja and 600 es words that occur once in example sentences have no gloss yet. Lines shown while an answer is pending (pre-test, notice step) are unchanged: no lookup and no furigana there. Hook notes in the Library stay plain text. Guessed base forms are labelled, not verified.

**Open questions for the owner.** (a) The wider ja closed class slightly raises coverage estimates that count closed-class words as known (ALGORITHMS §7) — acceptable? (b) Gloss the remaining single-occurrence words? (c) Should the voiced-compound rule be extended beyond 日 from a reviewed list?

## Addendum 2 (7 Dec 2026, owner decision): JMdict and KANJIDIC2 meanings, Show romaji

**Owner decision** (7 Dec 2026, in the owner's words "Ok und ja" to open questions 1–3 above): (1) use JMdict (words)
and KANJIDIC2 (kanji) under CC BY-SA 4.0 with attribution and share-alike; (2) therefore no AI-drafted kanji meanings;
(3) add a "Show romaji" setting. Recorded here and in PRIVACY_AND_LICENSES §5.3 (status: approved).

**Decisions.**
1. **Data.** jmdict-simplified release `3.6.2+20261201004531` (JMdict/KANJIDIC2 of 2026-11-30), pinned with SHA-256 in
   `tools/content-pipeline/src/lookup/edrdg.ts`; downloaded at build time into a git-ignored cache. Only the subset our
   texts use is committed. `glossary.json` and `script.json` become CC BY-SA 4.0 files (folder `LICENSE` and
   `PROVENANCE.md` in `packages/packs/ja/content/lookup/`; ledger rows `jmdict`, `kanjidic2`; NOTICE; CREDITS on About;
   `assets/LICENSES/CC-BY-SA-4.0.txt`). `pnpm check:licences` now maps these derived files to their ledger rows and
   checks the folder notice and the attribution in CREDITS and NOTICE.
2. **Matching** (`content:glossary ja`): kanji form + UniDic reading; then the form with a reading that differs only by
   sequential voicing (箱 ばこ ~ はこ). A form with any other reading, or with no reading, is treated as a different word
   (一つ目 "first" is not JMdict's ひとつめ "one-eyed"), so the AI draft stays. Kana headwords: among homographs our own
   English gloss and part of speech choose; with several entries and no shared word there is no match. Words without
   any gloss get a JMdict-only entry (`src: 'dictionary'`) on an exact form + reading match (kana words only with a
   single JMdict entry written in kana). Senses tagged X are never shipped.
3. **Glossary format** (core `PackGlossaryEntry`): `s` = senses per support language `[glosses, pos codes?]` (≤ 3 per
   language, ≤ 3 distinct glosses each, codes only where they change), `c` = JMdict priority mark; `PackGlossary.credit`.
   A drafted entry keeps its own gloss only for languages JMdict lacks (zh always; de where JMdict has none), still
   labelled "AI-drafted". Characters (`PackScript = { credit, chars }`): `m` meanings (KANJIDIC2 has English only among
   our support languages — no German), `rd` on/kun readings, `n` strokes, `lv` grade and the old four-level JLPT; the
   pack's `details.charFacts` turns `rd`/`lv` into plain words ("≈ N5 (old level 4)").
4. **Word sheet.** Dictionary senses in the most preferred support language that has them, each with its part of
   speech in plain words; an own gloss only when it is in a more preferred language (then with "AI-drafted" next to
   it). A "Common word" chip. Kanji rows: meaning, on/kun readings, grade/JLPT, stroke count, readings in our texts.
   Source line: the pack's credit "JMdict / KANJIDIC2 (EDRDG, CC BY-SA 4.0)", plus the AI-drafted line only when a
   drafted gloss is shown.
5. **Romaji.** New optional pack capability `romanisation: { name, load(): Promise<Romaniser> }` (core port); ja ships
   modified Hepburn (own code, no dependency; golden tests: long vowels with macrons, a verb's final う, っ, ん before a
   vowel or y, particles は/へ/を → wa/e/o when the word's part of speech is a particle). Profile setting
   `showRomanised` (settings table, no DB change), off by default, in Settings → Study, shown only when an enabled pack
   declares a romanisation ("Show romaji"). When on, the sheet shows the word in romaji under its reading and the
   tapped line in romaji — only if every word of the line has a reading — never over the text, never while an answer
   is pending. This settles item 10 above.

**Coverage and size.** Glossary 2,383 entries, 2,246 with JMdict senses (94.3 %; German on 2,162), 137 still AI-drafted
only (names, onomatopoeia, homographs left alone); 403 added for words that had no gloss. Characters: 1,023 of 1,024
with a KANJIDIC2 meaning. glossary.json 640 KB / 205 KB gzip (was 292 / 82), script.json 201 / 56 KB (was 68 / 20) —
both on demand. Initial JS: see progress note.

**Limits / open.** The EDRDG licence page (edrdg.org) was not reachable from the build environment: the licence was
checked via the jmdict-simplified README, and the attribution sentence follows the EDRDG wording as known — re-read it
once. Kana homographs (つく, もの) can still pick a sense the text does not mean. No automatic refresh job (EDRDG asks for
reasonably current copies). JLPT levels in KANJIDIC2 are the pre-2010 ones.

## Addendum 3 (7 Dec 2026, learner check S3): two editorial reading fixes
- **茶畑** was two tap words 茶 ちゃ + 畑 はたけ (UniDic short units). A new editorial list `JOINED` in
  `tools/content-pipeline/py/tokenise_ja.py` joins listed compounds into one word with the dictionary reading: 茶畑 →
  ちゃばたけ (JMdict entry; the glossary now has it).
- **宝物** read ほうもつ (UniDic's first reading, "temple treasures") in the 桃太郎 retellings; in folk tales it is
  たからもの. Added to `PINNED` (every 宝物 in our texts is the folk-tale word).
- Golden test in `packages/packs/ja/test/reading.golden.test.ts`; tokens, glossary and script rebuilt.

## Addendum 4 (7 Dec 2026, owner decision): "Show romaji" also under the text
**Owner decision** (7 Dec 2026): with "Show romaji" on, romaji appear under the Japanese text itself — lesson and
session lines, the reader (Practice → Read & listen) and the line of the Speak/"Say it" sheet — in addition to the word
sheet. Off (the default) = no romaji anywhere. This replaces "never over the text" of addendum 2 decision 5 for lines
*under* the text; there is still no romaji ruby over the words.
- **Generic:** core `romaniseLine(segments, romaniser, posOf?, blocked?)` (`core/reader/Romanise.ts`) joins the tap words
  in Latin letters only when every word can be romanised (no guess). The capability gains `bcp47` (the romanised line's
  `lang`; ja `ja-Latn`). Packs without a romanisation show nothing; the romaniser and glossary (parts of speech, for
  particles) load only when the setting is on.
- **Honest mastery:** the open recall card uses the plain sentence (no tap words), so no romaji appear before an answer
  is checked; any line with a closed span (`blocked`) gets no romaji line at all.
- **Accessibility:** the romaji line is smaller and uses the muted text token (AA in every theme). It is `aria-hidden`:
  the Japanese line above is real text with accessible words, so the romaji would only repeat it (and a Japanese voice
  misreads Latin text). Sighted learners get it; screen-reader users get the Japanese once.
- Setting text updated (en/de/zh). Unit test `packages/core/test/unit/romaniseLine.test.ts`; e2e
  `apps/web/e2e/romaji-jmdict.spec.ts` (on → a line under reader sentences and the lesson's opening scene; off → none; axe).

