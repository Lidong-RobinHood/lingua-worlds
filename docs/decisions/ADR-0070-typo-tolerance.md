# ADR-0070 — One slipped letter is right, but weaker

- Status: Accepted (owner, 10 Dec 2026)
- Context: ALGORITHMS §3.1 (correctness), §3.3 (weak answers → Hard), golden rule 6 (honest mastery), ADR-0063 (verdicts), owner test feedback

## Context
A typed answer was correct only after an exact match (pack normaliser, accepted variants, accents in lenient mode). A single slipped letter on a phone keyboard ("hablamso") made a known answer wrong and scheduled it as a lapse. The spec said nothing about typos.

## Decision
- In the lenient accent mode, a target-language answer of at least 4 letters that is **one letter** away from an accepted form (a wrong, missing or extra letter, or two neighbouring letters swapped; compared after the pack normaliser with accents folded) is **correct with `partial: 'minor'` and the tag `TYPO`**. The verdict reads "Right — mind the spelling" and shows the right form.
- Like every partial answer it is rated **Hard** and is **never mastery-eligible** (EvidenceService: `partial != null` is weak).
- It is **not** forgiven when a word that differs from the accepted form is itself a word of the pack's word list (the ADR-0051 glossary), so a wrong ending ("hablo" for "habla") or another real word stays a mistake.
- Strict accent mode forgives nothing. Meaning-recall answers (support language) are unchanged.
- Parameters: `TYPO = {minLen: 4, maxEdits: 1}` in `config/defaults.ts`; `ENGINE_PARAMS_VERSION` 13.

## Consequences
- Known items are no longer lapsed by keyboard slips, while progress stays honest (a slip never proves mastery).
- Generic: works for every pack with a normaliser; the word-list guard needs the pack glossary (all three packs have one).
- Tests: `packages/core/test/unit/answerCheck.test.ts` (typoMatch), `apps/web/src/app/typo.test.ts` (real ES word list), `apps/web/e2e/task-cards.spec.ts` (ES, step 2c).
