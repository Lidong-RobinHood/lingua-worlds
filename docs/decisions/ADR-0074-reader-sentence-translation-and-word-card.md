# ADR-0074 — Reader: translation under each sentence, and a word card at the word

- Status: Accepted (owner, 10 Dec 2026)
- Context: UI_SPEC §3.5 (reader), ADR-0050 (retellings sentence by sentence), ADR-0052 (word detail sheet)

## Context
Learner feedback on the Japanese reading stories: the translation should be sentence below sentence, and tapping a
word should show the word and a grammar explanation close to it, not in a sheet at the bottom of the screen.
The owner chose "below, shown when tapped" and "a small card at the word" with Word and Grammar tabs.

## Decision
1. A reader text with sentences (retellings, stories, corner articles) is shown one sentence per line. Each sentence
   has a translate button; its translation then appears directly under it (and hides on a second tap). "Show
   translation" shows every sentence's translation, each under its own sentence. A text without sentences shows its
   translation directly under the text.
2. Tapping a word opens a small card directly under that word's sentence (inside the reading flow, so no floating
   position and no browser API in the feature code). Tabs: **Word** (dictionary form with reading aid, reading,
   meaning in the support language, part of speech, level, the tapped form) and **Grammar** (how the form is built,
   the word's grammar facts from the pack, and the grammar points the text was written for). When there is nothing,
   the Grammar tab says so. Sources and rules are the sheet's (nothing invented; an unknown word shows the sentence
   translation).
3. "More about this word" opens the full word sheet (example, characters, "Add to my words"). Escape or × closes
   the card; focus goes back to the tapped word.
4. Lessons keep the sheet (no change there); this decision is about the reader.

## Consequences
- Every pack gets it (generic: sentences and glosses come from the text, grammar from units and `details`).
- Grammar points for retellings appear only when the text names its units; matching grammar patterns inside free text
  is not done (it would guess).
