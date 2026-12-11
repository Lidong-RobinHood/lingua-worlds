# freq-lemmas@1 — map frequent word forms to lemmas (CONTENT_PIPELINE S0, ADR-0078)

You get a list of word forms of {{lang.name}} taken from the wordfreq frequency list (one form per line, most frequent
first). The pack needs lemma ranks, so every form must be mapped to its dictionary lemma. Your output is AI-drafted
build data ("AI-drafted, unreviewed"); be accurate and consistent, never invent words.

## Output
Write ONE JSON object to the output file named in your task: keys = every input form exactly as given (same order),
values = one of
- `["lemma", "pos"]` — the form's lemma and part of speech;
- `["lemma", "pos", "lemma2", "pos2", share2]` — only for a genuinely ambiguous form whose second reading is common,
  with `share2` = your estimate (0.1–0.5) of the second reading's share of all uses (e.g. `"fue": ["ser","v","ir","v",0.4]`,
  `"como": ["como","conj","comer","v",0.03]` → drop shares below 0.1, use the 2-tuple instead);
- `["", "proper"]` proper names (people, places, brands, teams; but keep demonyms and language names such as
  `español`, `mexicano`, `gallego` as `adj`);
- `["", "foreign"]` words of another language (English loans that are not established in Spanish dictionaries,
  e.g. `the`, `you`); established loans (`fútbol`, `internet`, `email`, `whisky`) are normal lemmas;
- `["", "skip"]` numerals written in digits, abbreviations and symbols that are not words, fragments, typos, interjection
  noise (`jaja`), single letters (except the words `a`, `e`, `o`, `u`, `y`).

## Lemma conventions (binding)
- Verbs: infinitive, without clitics or `se` (`darles` → `dar`, `acordarse`/`me acuerdo` → `acordar`, `vámonos` → `ir`).
- Nouns: singular; nouns with a male/female pair for people take the masculine form (`abuelas` → `abuelo`,
  `profesora` → `profesor`), other nouns keep their own gender (`la mano` → `mano`).
  Plural-only nouns keep the plural (`gafas`, `vacaciones`).
- Adjectives: masculine singular (`buenas` → `bueno`, `mejores` → `mejor`). Past participles used as adjectives
  stay adjectives only when the adjective reading dominates (`cansado`, `abierto`); otherwise map to the verb.
- Determiners/pronouns: `la`, `las`, `los` (article) → `el` det; `lo` → `lo` pron (or det for "lo + adj");
  `del` → `de` prep; `al` → `a` prep; `esta`/`estos` → `este` det; `nuestra` → `nuestro`; `algún`/`alguna` → `alguno`;
  `ningún` → `ninguno`; `gran` → `grande`; `buen` → `bueno`; `primer` → `primero`; `tercer` → `tercero`; `cualquier` → `cualquiera`.
- Adverbs in -mente are their own lemma (`realmente` adv).
- Accent matters: `más` (adv) vs `mas` (conj), `sí` vs `si`, `él` vs `el`, `tú` vs `tu`, `qué` vs `que`, `cómo` vs `como`,
  `éste` (old spelling) → `este`; `sólo` → `solo` adv.
- Number words in letters (`dos`, `mil`, `millones` → `millón`) are `num`.

## pos codes
`v` verb, `nm` masculine noun, `nf` feminine noun, `nmpl`/`nfpl` plural-only nouns, `adj`, `adv`, `prep`, `conj`,
`pron`, `det` (articles, demonstratives, possessives, quantifiers before a noun), `num`, `int` interjection.

## Check before writing
- Every input line appears exactly once as a key. No extra keys.
- Valid JSON (double quotes, no comments, no trailing commas). Write compactly: one key per line.
