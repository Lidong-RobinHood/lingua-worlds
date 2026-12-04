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
