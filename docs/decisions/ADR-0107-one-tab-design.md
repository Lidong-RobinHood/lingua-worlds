# ADR-0107: One design for the five tabs

**Date:** 23 Dec 2026 · **Status:** accepted (owner request) · **Builds on:** ADR-0085, ADR-0100, ADR-0101, ADR-0106

## Context
The owner: "the trip looks from design different than others, please make it as the same ui design unified so it does not stand out". A look at the five tabs side by side showed why:
- Trip and Me used the shared poster styles without loading them. Opened directly, Trip had no card at all.
- The Trip picture ran from edge to edge in a bright turquoise that no other tab uses, with dark name plates.
- The titles had three sizes, two of them with a line underneath.
- The Board button was cut off by the tab bar on a small phone.

## Decision
1. **One title** for every tab: same size, same place, no line under it.
2. **A picture is the top of a card**, never the full width of the screen (`poster-window` in a `poster-card`). This holds for Trip and Me.
3. **Quiet water and sky.** The pictures take calm paper tones by day and the app's own violet night. Names and hints on a picture are plates in card colours (`poster-plate`).
4. **The main button is on the first screen**, down to 360 × 640.
5. Every tab loads the shared styles itself.

The content of the Trip does not change (ADR-0100): the two cities, the train at its true place, the count, Board and "All stops".
