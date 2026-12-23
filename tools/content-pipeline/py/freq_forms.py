# /// script
# requires-python = ">=3.11"
# dependencies = ["wordfreq==3.1.1"]
# ///
"""`uv run py/freq_forms.py <lang> [n]` (CONTENT_PIPELINE S0, LANGUAGE_PACK_SPEC §9.1, ADR-0078).

Writes generated/<lang>/freq-forms.json: the top n word forms of the wordfreq list for <lang> (default 16,000) with
their frequency (`word_frequency`, a share of all running words) and Zipf value. wordfreq ranks word FORMS
("es", "está"); the pack needs LEMMA ranks ("ser", "estar"). The lemma map is drafted separately
(generated/<lang>/freq-lemmas-*.json) and `src/freq/ranks.ts` sums the form frequencies per lemma.

Licence: wordfreq's data is CC BY-SA 4.0 (code Apache-2.0); verified on the project README 11 Dec 2026, ledger row
`wordfreq-3.1.1`. This file is a build intermediate under generated/ and is not shipped; the derived lemma ranks are
committed only in the pack's share-alike folder packages/packs/<lang>/content/freq/ with its LICENSE.
"""
import json
import sys
from pathlib import Path

import wordfreq

lang = sys.argv[1]
n = int(sys.argv[2]) if len(sys.argv) > 2 else 16000
out = Path(__file__).resolve().parent.parent / "generated" / lang / "freq-forms.json"
out.parent.mkdir(parents=True, exist_ok=True)
rows = []
for i, w in enumerate(wordfreq.top_n_list(lang, n), start=1):
    rows.append({"rank": i, "form": w, "freq": wordfreq.word_frequency(w, lang), "zipf": wordfreq.zipf_frequency(w, lang)})
meta = {
    "source": "wordfreq",
    "version": "3.1.1",
    "licence": "CC BY-SA 4.0 (data); Apache-2.0 (code)",
    "lang": lang,
    "n": n,
    "note": "word forms, not lemmas; build intermediate (not shipped)",
}
out.write_text(json.dumps({"meta": meta, "forms": rows}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
print(f"{lang}: {len(rows)} forms -> {out}")
