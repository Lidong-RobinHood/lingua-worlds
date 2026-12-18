# ADR-0073 — Reading aids start by level (furigana on below N3, off from N3 up)

- Status: Accepted (owner, 10 Dec 2026)
- Context: ADR-0052 (reading aids, "smart" default), LANGUAGE_PACK_SPEC §3.7, UI_SPEC §3.5, DATA_MODEL `profileLangs.furigana`

## Context
Learner feedback on the Japanese reader: furigana should be a switch, on for N5 and N4 learners and off from N3 up.
The owner chose "N5–N4 on for all words, N3+ off"; the switch stays and is remembered.

## Decision
1. `ReadingAids` gains an optional, language-neutral `levelDefault: { below, mode }`. A learner whose reading level
   estimate (0–100, the displayed reading position of the §6.5 rulers, the same estimate the trip uses) is below
   `below`, or who has no estimate yet, starts with `mode`; everyone else starts with `defaultMode`.
2. A mode the learner picked (stored per language) always wins. A stored value the pack does not offer counts as
   not picked (new profiles store `tap`, which the ja pack does not declare).
3. The ja pack declares `defaultMode: 'never'` and `levelDefault: { below: 44 (N3 d0), mode: 'always' }`.
   A pack test keeps `below` equal to the manifest's N3 `d0`.
4. "Smart" (`auto-known`) stays one tap away.

## Consequences
- Core stays language-agnostic: the level number comes from the pack; core only compares.
- While the estimate loads, a learner who picked nothing sees the beginner default for a moment.
