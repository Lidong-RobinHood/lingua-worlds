# ADR-0051: Reader word lookup — pack glossary and build-time Japanese tokens

- Status: Proposed (implemented on the working branch; waiting for the owner's review, 3 Dec 2026)
- Concerns: UI_SPEC §3.5 (tap a word → lookup); LANGUAGE_PACK_SPEC §3.1 (tokeniser; ja "pre-tokenised at build time with fugashi + UniDic"), §3.2 (deinflection, basic); ADR-0042 items 2 and 13 (lookup order, no dictionary fetched); ADR-0050 (retellings); PRIVACY_AND_LICENSES §5 (UniDic row).
- Field report (3 Dec 2026, Chromium phone): Practice → Read & listen → any story → 0 of 14 taps found anything in FR ("il", "et", "barbe") and JA; Japanese was split per character ("じ") with no readings.

## Why it failed
The lookup only searched the learner's installed **units** (about 100 seed lexemes per pack, mostly business words), so story words and function words were never found. Japanese had no segmenter at all, so the core fallback cut it into single characters. No licensed dictionary ships (ADR-0042 item 13: the dictionary hosts were unreachable, and JMdict/Lexique/Wiktextract are CC BY-SA, which needs its own folder and an owner decision).

## Decision
1. **Pack glossary (own data only).** New optional pack capability `glossary: { load(): Promise<PackGlossary> }` (`packages/core/src/ports/pack.ts`), loaded on demand from `content/lookup/glossary.json`: entries `{h, r?, g: {en, de, zh}, src}` plus `forms: {surface → entry indexes}`. Built by `node tools/content-pipeline/src/lookup/build.ts <pack>` from
   - `docs/curriculum/<pack>/lexicon_slice.json` entries whose lemma occurs in a reader text (`src: 'curriculum'`), and
   - `tools/content-pipeline/generated/<pack>/glossary-drafts.json`: **AI-drafted** glosses (en/de/zh) for every word of the PD retellings, with the inflected forms seen in the texts (FR/ES) (`src: 'drafted'`). Own content, CC BY 4.0, shown as "AI-drafted, not reviewed yet".
   No third-party dictionary is used or committed.
2. **Lookup order** (core `lookupAt`): longest unit form → unit via token lemma or lemma candidates → **glossary** (listed form, headword, token lemma) → glossary via a lemma-candidate **guess** (marked `guessed`; the sheet says "possible base form") → licensed dictionary (none yet) → "Not in the word list of this language yet" **plus the sentence's translation** (never a silent no-op, never an invented gloss).
3. **Japanese tokens at build time.** `uv run py/tokenise_ja.py ja` (fugashi 1.5.2 + unidic-lite 1.0.8 = UniDic 2.1.2, BSD option; build tool, dictionary not shipped) writes `content/lookup/tokens.json`: per retelling sentence, floor passage and shown context, the tap words as `[surface, lemma?, reading?]`. UniDic short units are grouped into tap words (prefix + word, word + suffix, verb/adjective + auxiliaries + て/で + auxiliary verb: 流れてきました → 流れる, ながれる). Readings come from UniDic only, never from an LLM; numeral + counter groups get **no** reading because UniDic short units do not apply counter sound changes (一本 would read いちぽん). New optional capability `tokens: { load() }`; core `readerSegments` uses a sentence's tokens when they still match the text and falls back to the pack segmenter otherwise. Coverage badges use the same segments.
4. **French rule segmenter** (`text.segmentWords`, LANGUAGE_PACK_SPEC §3.1): elision split (l', qu', jusqu' …), hyphenated inversion and clitics (a-t-il → a + il, dis-le-moi). Word pieces (ADR-0047) keep space-joined pieces whole, so "l'eau" is still one piece.
5. **Lemma-candidate guard:** a verb ending never leaves a one-letter stem in FR (mais ↛ mer) or an empty stem in ES (es ↛ ir). Found by the build's `--audit` mode, which lists retelling words found only through a guess.

## Results (3 Dec 2026)
Retellings, every tap word through the app's own code (pack golden tests): ja 3,848/3,848, fr 3,250/3,250, es 985/985 (100 %; target ≥ 90 % of content-word taps). Other reader texts (floor passages, example sentences) are not fully glossed yet: build estimate ja ≈ 71 %, fr ≈ 77–79 %, es ≈ 83–86 % of words; the rest shows the honest fallback with the sentence translation.
Sizes (raw / gzip, loaded only when the reader opens): ja glossary 132 KB / ~45 KB, tokens 264 KB / ~50 KB; fr glossary 95 KB; es glossary 58 KB. Initial JS +≈ 0.7 KB gz (fr segmenter, the extra lookup step, three UI strings); the glossary code itself loads with the reader. `pnpm check:bundle` is over its 150 KB initial-JS budget (150.9 KB; work/m1 alone was already at 150.2 KB before this change) — needs a separate trim.

## Open for the owner
- Accept AI-drafted glosses in the reader (labelled) until a licensed dictionary (JMdict/Lexique/Wiktextract, CC BY-SA) is fetched and approved.
- Gloss the remaining floor/example-sentence words too (≈ 1,400 ja, 900 fr, 600 es lemmas), or wait for a dictionary.
- Furigana (`readingAids`) could now be built from the same tokens (LANGUAGE_PACK_SPEC §3.7); not done here.
- ES enclitic split in the segmenter (dámelo → da + me + lo) is still not built; the glossary's form list covers the retelling forms.

## Addendum (4 Dec 2026)
Furigana, the word detail sheet, part of speech, levels, examples and per-character notes build on this data: see ADR-0052.
