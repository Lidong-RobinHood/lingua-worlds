# ADR-0021: Everything is generic; Spanish is the proof

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0021. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Everything is generic; Spanish is the proof.** No feature may be built as a JA/FR special case. Features that research described for one language (kanji reading families, furigana, pitch accent, liaison, faux amis, keigo, goshuin stamp book…) become instances of pack-declared capabilities (`scriptAids`, `readingAids`, `prosody`, `transferMaps`, `register`, `progressMetaphor`). A milestone is done only when its ES acceptance test passes with ES data.

## Context / reason
Binding user rule (coordinator message, 2026-12-02).

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
