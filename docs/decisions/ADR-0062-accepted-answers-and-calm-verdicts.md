# ADR-0062: Accepted answers, whole-answer meaning check and three calm verdicts

- Status: **Proposed** (9 Dec 2026). Drafted from the owner's complaint ("answers are not always marked correctly, some
  feedback shows unrelated text") and the tester's report of the same day. Waits for the owner's confirmation; all
  pack data it adds is AI-drafted and stays marked unreviewed.
- Touches: ALGORITHMS §3 (answer check, "I was right" guard), §26.1 (guess-first pretest); LANGUAGE_PACK_SPEC §3.13a
  (`typedShort` cloze); CONTENT_PIPELINE §4 Q3 (gap QC); UI_SPEC §3.3 (feedback), §11 (no guilt UI). No default in
  `defaults.ts` changed, so `ENGINE_PARAMS_VERSION` stays.

## Context
The tester typed realistic answers into ja, fr and es lessons (en and de help languages). Right answers were marked
wrong when written another accepted way (kana for a kanji gap, the polite form of a pattern, "pensez vous" without the
hyphen, "classes" for *clase*, the word the sentence's own translation uses). Wrong answers were accepted when they
merely *contained* the gloss ("not class at all"), which is an honest-mastery leak. Feedback said "Almost" for
unrelated answers, the guess-first card gave no verdict at all, and a few gaps swallowed punctuation, names or a
second clause.

## Decision
1. **Accepted gap forms are pack data.** A build-time step (`pnpm content:accept <id>`, CONTENT_PIPELINE) writes
   `content/seed/accept.json`: per context the gap's kana reading (from the pack's UniDic tokens; only when the cut
   tokens agree) and same-meaning variants from `generated/<id>/accept-rules.json` (`same` groups such as
   に違いない / に違いありません). The runtime merges it into the context rows (`json.accept`), and the cloze expects
   `[gap, ...accept]`. The pack normalisers also drop « » " and edge punctuation (es/fr), and fr folds hyphens to
   spaces (counted with a spelling note).
2. **Meaning answers match whole answers.** `checkMeaning` (core) compares the whole answer with each alternative:
   leading words (to/the/a, der/die/das, zu, sich …) and inflection suffixes come from
   `@lw/language-data/gloss` per help language; everything else must be equal. Containing the gloss is no longer
   enough. Alternatives are the unit gloss plus pack synonyms (`unitMeaning`) and the sense the sentence's own
   translation uses (`meaning` per context). A property test checks that padded or negated answers never pass.
3. **"I was right" needs a real overlap**: offered only when the answer shares ≥ 50 % of its letters with an accepted
   form (`OVERRIDE_MIN_OVERLAP`, a code constant of the override offer, not a scheduler parameter).
4. **Three verdicts, always calm**: "✓ Right", "Right — mind the accents / spelling / register" (a slip that counts,
   with "You wrote … — it is written …") and a neutral "Not this time" with "Your answer: …" and the answer line. The
   answer line lists every accepted form ("Also right: …"). The guess-first card shows the sentence with the answer
   and one verdict line. The notice card says plainly when the tap missed. No red, no "almost" for unrelated text.
5. **Gap shape QC**: a gap never starts or ends with punctuation or quotes and never crosses a sentence end (blocker
   in `content:qc` Q3 and `check:packs`); digits, names inside and ≥ 3 words are warnings for review. 62 existing gaps
   were trimmed or shrunk to the taught word (fr 6, es 56).

## Consequences
- Ratings and mastery rules are unchanged; only what counts as a right answer is wider (for real alternatives) and
  narrower (for padded ones).
- Synonyms and context meanings are AI-drafted; until the owner reviews them, a learner may meet an over- or
  under-accepting item. Mixed kanji/kana partial spellings (half kanji, half kana) are still not accepted.
- New packs get the same behaviour by adding `accept-rules.json` and running `content:accept`; no code changes.
