# Japanese lookup data — provenance

Licence of each file: see `LICENSE` in this folder. `glossary.json` and `script.json` are **CC BY-SA 4.0** (they contain
JMdict / KANJIDIC2 material); `tokens.json` is our own texts split into words with UniDic (no EDRDG data).

## Owner decision
7 Dec 2026: the owner approved JMdict (words) and KANJIDIC2 (kanji) under CC BY-SA 4.0 with attribution and
share-alike, so words and characters show reviewed dictionary meanings instead of AI drafts (ADR-0052 addendum 2,
PRIVACY_AND_LICENSES §5.3, licence-ledger rows `jmdict` and `kanjidic2`).

## Sources (pinned)
| Data | Release | File (SHA-256 of the downloaded zip) | Dictionary date |
|---|---|---|---|
| JMdict, all languages | jmdict-simplified `3.6.2+20261201004531` (github.com/scriptin/jmdict-simplified, CC BY-SA 4.0, derived from the EDRDG XML) | `jmdict-all-3.6.2+20261201004531.json.zip` (`356af617ab9ee1404befffb2263e260dbc3c8b9a56f31983ae9ab123aa130649`) | 2026-11-30 |
| KANJIDIC2, all languages | same release | `kanjidic2-all-3.6.2+20261201004531.json.zip` (`d90987e77140692dd21c2e69cf155c8a998f94aaa12da6dffb2c9ee1f9ec15ae`) | 2026-11-30 (database version 2026-334) |

The pins live in `tools/content-pipeline/src/lookup/edrdg.ts` (`EDRDG_RELEASE`). The build downloads the zips once into
`tools/content-pipeline/.cache/edrdg/` (not committed) and stops if a checksum differs.

## How the files are built
`pnpm content:glossary ja` (`tools/content-pipeline/src/lookup/build.ts`):
- **glossary.json** — every headword of our texts is matched in JMdict by kanji form + reading (readings from UniDic),
  then by the form with a reading that differs only by sequential voicing (箱 ばこ ~ はこ). Kana headwords match a kana
  form; among homographs our own English gloss and part of speech pick the entry, and when none of several entries
  shares a word with our gloss there is no match (たいじ = 退治 in our texts, not JMdict's たいじ "fetus"). A form whose
  reading does not match is treated as a different word (一つ目 "first" ≠ JMdict ひとつめ "one-eyed").
  Kept per entry: up to 3 senses in English and up to 3 in German (JMdict has no Chinese), up to 3 glosses each, the
  part of speech mapped to the pack's codes, the JMdict priority ("common") mark. Senses tagged X are never kept.
  Our own AI-drafted gloss is kept only for the languages JMdict does not cover (Chinese, and German where JMdict has
  none) and keeps its "AI-drafted" label; words JMdict lacks (names, some onomatopoeia) keep the AI draft only.
  Words of our texts without any gloss get a JMdict-only entry when the kanji form + UniDic reading match exactly (a
  kana word only when JMdict has exactly one entry for it, written in kana).
- **script.json** — for every Han character of our texts: the readings and example words from our own tokens (ADR-0052)
  plus, from KANJIDIC2, up to 4 English meanings (KANJIDIC2 has English, French, Spanish and Portuguese meanings — no
  German or Chinese), on and kun readings, stroke count, school grade and the JLPT level (KANJIDIC2 still lists the
  pre-2010 four-level JLPT; the sheet shows it as "≈ N5 (old level 4)").

## Coverage and size (build of 7 Dec 2026, rebuilt after the 38 pretest sentences)
- glossary: 2,421 entries; 2,284 with JMdict senses (94.3 %): 1,843 matched by form + reading, 3 by a voiced reading,
  438 JMdict-only entries added for words that had no gloss; German senses on 2,199; AI-drafted only: 137.
- script: 1,034 characters, 1,033 with a KANJIDIC2 meaning (々 is a repetition mark, not in KANJIDIC2).
- Sizes (raw / gzip): glossary.json 651 KB / 211 KB (before JMdict: 292 KB / 82 KB); script.json 203 KB / 58 KB
  (before KANJIDIC2: 68 KB / 20 KB). Both load on demand with the reader or the first word tap, never with the app start.

## Refresh
EDRDG updates the files continually and asks publishers to keep derived copies reasonably current. To refresh: bump
`EDRDG_RELEASE` (tag, asset names, SHA-256) in `edrdg.ts`, run `pnpm content:glossary ja`, review the golden tests
(`packages/packs/ja/test/glossary.golden.test.ts`), update the table above and the ledger rows. No automatic job runs.
