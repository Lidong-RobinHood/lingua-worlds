# lexicon-entries@1 — curriculum entries for frequency-ranked lemmas (ADR-0078, LANGUAGE_PACK_SPEC §9.1–9.2)

You draft curriculum lexicon entries for Spanish lemmas that the frequency list (wordfreq, lemma ranks 1–4,000) found
and the course does not have yet. Output is "AI-drafted, unreviewed"; be accurate, never invent meanings.

The course: one Spanish course for learners whose support languages are English, German and Chinese. Neutral content
is Spain Spanish (`es-ES`); Latin American Spanish (`es-419`) comes with the Latin American places. Both are always
right. Learners range A1–C1.

## Input
A JSON array of `[rank, lemma, pos, forms]` rows (rank 1 = most frequent; `forms` = the word forms that were grouped
into the lemma, a hint for the dominant meaning).

## Output
Write ONE JSON array to the output file named in your task, one object per input row, same order:
```json
{"rank": 812, "lemma": "cuenta", "pos": "nf",
 "en": "bill; account", "de": "Rechnung; Konto", "zh": "账单；账户",
 "domain": "money and shopping",
 "register": {"value": "neutral", "flags": []},
 "transfer": {"en": "none", "de": "none", "zh": "none"},
 "active": true,
 "variety": null,
 "keep": true}
```
- `en`, `de`, `zh`: the 1–3 most frequent meanings, short (≤ 40 characters), separated by "; ", the dominant meaning
  first. Verbs: "to …" in English, infinitive in German, plain verb in Chinese. No explanations in brackets except a
  short disambiguator where needed ("(time)").
- `pos`: keep the input pos unless it is wrong; allowed: `v nm nf nmpl nfpl adj adv prep conj pron det num int exp`.
  A noun used for both genders of people (`estudiante`, `periodista`) → `nm`.
- `domain`: one of — greetings and courtesy · people and family · body and health · home, food and daily life ·
  food, shopping and restaurants · money and shopping · town, travel and transport · weather, nature and home ·
  time and numbers · feelings and descriptions · work and study · jobs and places of work · colours and clothes ·
  house and everyday objects · communication and media · society and politics · economy and business ·
  science and technology · culture, art and leisure · sport and games · law and crime · thinking and opinions ·
  abstract nouns · actions and processes · connectors and question words · function words · everyday expressions
- `register`: value `formal | neutral | casual | slang | vulgar`; flags from `written spoken literary business youth
  regional dated` (e.g. `regional` for a word mainly used in one country). Vulgar words: register `vulgar`, `active: false`.
- `transfer` per support language: `cognate` (same form and meaning, e.g. "hotel", "Problem"), `false-friend`
  (similar form, different meaning: "embarazada", "actual"), `partial` (similar form, meaning overlaps only partly),
  else `none`. Chinese is almost always `none`.
- `active` (the tracked tier: typed practice and production; false = recognise-only for reading and listening):
  `true` for useful everyday verbs, nouns with frequent collocations, adjectives and adverbs learners need to produce,
  and connectors; `false` for formal/written-only, specialised, literary, regional, dated or rare-in-speech words,
  near-synonyms of an easier active word, and for function words (`det`, `pron`, `prep`, `conj`, `num`: they are
  taught by the grammar course). Aim for about 40 % `true` over the whole list (more near the top ranks, fewer near 4,000).
- `variety`: `null`, or when Latin America (or Spain) normally uses a DIFFERENT everyday word or meaning:
  `{"variety": "es-419", "text": "carro", "en": "In Latin America: carro (car).", "de": "In Lateinamerika: carro (Auto).", "zh": "拉丁美洲说 carro（汽车）。"}`
  (`variety` = the region of the note; write `es-ES` for a Latin American word whose Spain form differs, e.g. `computadora`
  → `{"variety": "es-ES", "text": "ordenador", …}`). Only well-known differences (coche/carro, ordenador/computadora,
  móvil/celular, zumo/jugo, coger (vulgar in parts of LatAm)/agarrar, conducir/manejar, vale/ok). Never guess.
- `keep`: `false` only for rows that are not real Spanish lemmas or that duplicate another row (a proper name or a
  foreign word that slipped through, an abbreviation, a mis-grouped form); give the reason in `"why"`.

## Check before writing
Valid JSON array, one object per input row in order, all fields present, allowed values only. Use python3 to validate.
