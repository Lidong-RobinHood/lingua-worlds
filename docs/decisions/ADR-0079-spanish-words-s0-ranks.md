# ADR-0079 — Spanish words 1–4,000: S0 lemma ranks from wordfreq, six own sentences per word

- Status: Accepted (owner asked for "all at once", 11 Dec 2026; method decisions below by the implementer, open to owner review)
- Context: ADR-0078 (Spanish full course, words 1–4,000), LANGUAGE_PACK_SPEC §9.1–9.2, CONTENT_PIPELINE §1.1, ALGORITHMS §26.1 (pretest)

## Context
ADR-0078 sets the Spanish vocabulary to frequency ranks 1–4,000, about 40 % tracked (typed practice) and the rest
receptive (recognition). The pack had 792 lexicon entries with provisional ranks and no frequency source.

## Decision
1. **Frequency source (S0).** wordfreq 3.1.1 (Robyn Speer; data CC BY-SA 4.0, licence verified 11 Dec 2026, ledger row
   `wordfreq-3.1.1`) gives the 16,000 most frequent Spanish word forms (90.6 % of running words). AI agents group them
   into lemmas (`prompts/freq-lemmas.md`); forms are summed per lemma; names, foreign words and noise are dropped. The
   top 4,000 lemmas are committed as `packages/packs/es/content/freq/ranks.json` (share-alike, attributed in NOTICE,
   CREDITS and the folder's LICENSE/PROVENANCE).
2. **Entries.** Existing entries keep their content and get their S0 rank as the band source. The 3,334 missing lemmas
   were drafted by AI agents (`prompts/lexicon-entries.md`: glosses en/de/zh, domain, register, transfer, tier,
   variety note) and checked by a final verifier (corrections in `generated/es/lex-review-*.json`, applied by
   `freq/lexicon.ts merge`). Status "AI-drafted, unreviewed" stays on every new entry.
3. **Practice for every word, tracked and receptive.** Every word except function words (taught by the grammar
   course) and vulgar words gets a unit with **six own sentences** (five practice + one held-out). LANGUAGE_PACK_SPEC
   allows a receptive word fewer own sentences plus borrowed ones; borrowing is not built, so receptive words get six
   own sentences and the engine needs no change. Receptive words still get only recognition facets (`fromCurriculum`
   maps them to tier `receptive`).
4. **Vulgar words** stay in the lexicon (dictionary, recognition in texts) with register `vulgar`, `active: false`,
   and never get practice sentences.
5. **Variety notes for words** are drafted with the entries and written to the pack's `content/variety/notes.json`
   next to the grammar notes (both varieties always accepted, ADR-0078).

## Consequences
- The ES pack grows from 193 to about 3,900 word units (≈ 23,000 more sentences and their audio).
- Ranks depend on a lemma map drafted by AI; a later review can re-run `freq/ranks.ts` and `lexicon.ts merge`
  without touching the drafted content.
