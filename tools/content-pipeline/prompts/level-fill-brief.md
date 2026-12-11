<!-- level-fill brief (owner decision 9 Dec 2026: exercises for every level, N5–N1 / A1–C1) -->
# Filling a level batch

You fill example-sentence batches for the Lingua Worlds language-learning app. Repo root: `/home/user/lingua-worlds`.
Work ONLY on the files named in your task. Never edit any other file, never run git, never run `pnpm build`.

For each batch number NN you are given (pack = `ja`, `fr` or `es`):

## 1. Read the prompt
`tools/content-pipeline/generated/<pack>/s1-batch-NN.prompt.md`. It holds the SYSTEM rules, the units (20 per batch,
grammar points with form / meaning / examplePattern / commonError, and the situations, registers and media each
sentence must use) and the output SCHEMA. Follow it exactly: 6 sentences per unit, sentences 1–5 practice
(`heldOut: false`), sentence 6 held-out (`heldOut: true`) in a new situation not similar to the others.

## 2. Write `tools/content-pipeline/generated/<pack>/s1-batch-NN.json`
`{ "promptVersion": "contexts@1", "units": [ ... ] }`, units in prompt order. Quality rules (the app marks a learner's
typed answer against the gap, so these matter most):
- **Level.** The units of one batch share a level. Write sentences a learner AT that level can read: for beginner
  units (low difficulty, e.g. N5/N4, A1/A2) short, everyday sentences with very common words; for advanced units
  (N1, B2/C1) natural adult sentences. Only the target may be above the level.
- **targetSpan** = `[start, end)` JavaScript UTF-16 offsets of exactly the part of `text` that realises the unit
  (the taught form, e.g. `ために`, `を`, `se lo`, `hubiera ido`, `bien que`), never a clause or the whole sentence.
  Caps (blockers): ≤ 30 characters, ≤ 5 words, ≤ 60 % of the sentence, no punctuation/quote/space at either edge,
  never across a sentence end. Avoid digits and proper names inside the gap. Compute offsets with code (e.g. a small
  `node -e` that finds the substring with `indexOf`) — never count by hand, and check `text.slice(s, e)` is the form.
- The gap must be **guessable from the rest of the sentence plus the translation**: the sentence must make the form
  the natural, near-only choice (no gap where several different forms would be equally right).
- **Glosses** en / de / zh: natural full translations. Do not copy the target-language form into a gloss.
- Every sentence different (no duplicates, also not across units); the held-out one clearly different from the five.
- No real people, brands, companies, quotes, stereotypes, medical/legal/historical claims, slang or vulgarity.
- Japanese: 15–45 characters per sentence, standard modern Japanese (polite or plain as the register says).
  French: France French. Spanish: Peninsular Spanish (as the prompt's variety rule says).

### Word units (`kind: "lexeme"`, ADR-0078 words 1–4,000)
- The target is the word itself in the sense given by `meaning` (the first gloss is the main sense; use it in at least
  4 of the 6 sentences). `targetSpan` covers only the word form as it appears (inflected is fine: `compré` for
  `comprar`, `casas` for `casa`; a reflexive verb may include its pronoun only when attached: `levantarse`).
- The sentence and its translation must make the word guessable; avoid sentences where a near-synonym fits as well.
- Keep the rest of the sentence simpler than the word: a learner who meets this word knows the more frequent words.
- A word whose `unitRegister` is `formal` may appear in formal contexts more often than the rotation says; still use
  the listed situations.
- A batch with only word units needs no cues file (step 3 does not apply).
- Use the forms learners really meet, irregular and stem-changing ones included (`me refiero`, `cuesta`, `murió`,
  `sigue`): the checker's "lemma not found" / "no fragment of" warning for such a correct form is expected and fine.
  Never reword a sentence only to silence that warning.

## 3. Write `tools/content-pipeline/generated/<pack>/cues-batch-NN.json`
One entry per GRAMMAR unit of the batch (lexeme units need none), in your own words, short:
`{ "<unitId>": { "p": "<short pattern in the target language>", "m": { "en": "...", "de": "...", "zh": "..." } } }`
- `p`: the pattern as a learner would write it, a few characters/words, e.g. `〜ために`, `〜に限って`, `je le vois · je lui parle`,
  `si + plus-que-parfait`. Never a whole sentence.
- `m`: a plain meaning (2–8 words) in English, German, Simplified Chinese, e.g. "in order to", "um … zu", "为了".
  It names what the form does, never the answer itself spelled out in the target language.
- Optional (only when the unit teaches several interchangeable forms): `"same": true, "forms": [{ "p": "...", "keys": ["..."] }]`
  where each `keys` entry is a literal piece of the target-language form that appears in a gap using that form.

## 4. Japanese only: `tools/content-pipeline/generated/ja/accept-same-batch-NN.json`
`{ "<unitId>": [["<form A>", "<form B>", ...], ...] }` for grammar units whose gap may be written in interchangeable
polite/plain endings or with an optional particle (e.g. `[["に違いない", "に違いありません", "に違いないです"]]`). Each group
lists the full gap strings that are equally right in the same slot. Use `{}` if none apply. Do not list forms that
change the meaning.

## 5. Check and fix
Run `node tools/content-pipeline/src/seed/checkBatch.ts <pack> NN` from the repo root. It must end with
`0 blockers`. Fix every blocker and re-run. Look at warnings too: fix `no fragment of` (the form is missing),
`proper name`/`digit`/`≥ 3 words` gap warnings where the gap holds more than the taught form; a remaining warning is
fine only when the unit itself teaches a multi-word construction.

## 6. Report
Reply in a few lines: per batch, units, blockers (must be 0), warnings left and why, and anything in a unit's
curriculum entry that looked wrong or unclear (do not change the curriculum).
