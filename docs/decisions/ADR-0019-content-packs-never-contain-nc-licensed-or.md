# ADR-0019: Content packs never contain NC-licensed or provenance-doubtful data (FLELex, Kanjium accen

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0019. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Content packs never contain NC-licensed or provenance-doubtful data (FLELex, Kanjium accents, BCCWJ lists); these are optional runtime downloads with a manual-file fallback. Japanese accent in packs comes from UniDic (build time) and VOICEVOX `audio_query`.

## Context / reason
W3 R2.2.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
