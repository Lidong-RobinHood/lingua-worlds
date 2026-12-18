# content/freq — provenance

## `ranks.json` (S0 lemma ranks, ADR-0078; CC BY-SA 4.0, see LICENSE)
- Source: wordfreq 3.1.1 by Robyn Speer (https://github.com/rspeer/wordfreq), Spanish list; data snapshot up to about
  2021. Licence verified on the project README on 11 Dec 2026 (data CC BY-SA 4.0, code Apache-2.0); ledger row
  `wordfreq-3.1.1`. The library runs only at build time (`tools/content-pipeline/py/freq_forms.py`).
- Method: the 16,000 most frequent word forms (90.6 % of running words) were grouped into lemmas by AI agents
  (`tools/content-pipeline/prompts/freq-lemmas.md`; AI-drafted, unreviewed). Forms skipped as typos for a missing
  accent take the accented form's lemma when exactly one exists. Frequencies are summed per lemma (an ambiguous form
  is split by an estimated share); proper names, foreign words and noise are dropped
  (`tools/content-pipeline/src/freq/ranks.ts`). Rows: `[rank, lemma, pos, summed frequency]`, top 4,000.
- Use: the band, difficulty and CEFR level of the Spanish curriculum lexemes (`docs/curriculum/es/lexicon_slice.json`,
  `frequencyBand.basis` "S0 rank"), and which lemmas the course covers.
