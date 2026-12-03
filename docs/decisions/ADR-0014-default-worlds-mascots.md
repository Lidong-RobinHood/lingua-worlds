# ADR-0014: Default worlds/mascots: ja ja-sakura + Kitsu-tan; fr fr-cafe + Pigeon; es es-azulejo + Lol

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0014. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Default worlds/mascots: ja `ja-sakura` + Kitsu-tan; fr `fr-cafe` + Pigeon; es `es-azulejo` + Lola la Salamanquesa (a gecko; *salamanquesa* is the Spanish word for gecko). One theme and one mascot per world until after the ES pilot; extra themes (`ja-tokyo`, `ja-manga`, `fr-nouveau`, `fr-provence`, `es-verbena`, `es-costa`) and the alternative mascot Mochi are parked. `data-world` uses language codes (`ja|fr|es`), not `jp`.

## Context / reason
W7 build order (cheapest originals first); consistency with pack ids. Amended after review F-25, D4.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
