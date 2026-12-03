# ADR-0005: MC only for perception tasks (minimal pairs, pitch type, homophone-by-audio, "tap the word

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0005. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
MC only for perception tasks (minimal pairs, pitch type, homophone-by-audio, "tap the words you heard", variety identification by ear). Pragmatics "choose the best line", register "which would you say" and "order a register ladder", "which fits?" mini-scenes, choose-your-path dialogue choices, JLPT ★ ordering and DELF/DELE MC exist only inside Mock-Exam mode, which never feeds FSRS or mastery (learner model weight 0.3). In normal practice these items are answered by production; native options are shown afterwards as feedback. The binding curriculum→format mapping is LANGUAGE_PACK_SPEC §3.13a (ADR-0028).

## Context / reason
W19/W18/W9 proposed MC formats; binding honest-mastery rules forbid them as evidence.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
