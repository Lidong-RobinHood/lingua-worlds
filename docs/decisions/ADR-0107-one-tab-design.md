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

## Addendum (23 Dec 2026): 3D on every tab
The owner, after seeing the cards: "but not everything is 3D, can't you match with each other?" Trip, Me and Library were 3D; the Journal's map and the Practice card were flat.

6. **Every tab has one 3D piece in the same paper world**, in the same frame (2 px ink line, 10 px corners):
   - Journal: the rail map as a small 3D picture made with the same kit as Trip and Me: the stops as small islands with their own landmark, the winding line, the train at its true place, the chest beside it. The flat drawing stays as the fallback without WebGL and on the stamp moment.
   - Trip: two cities and the bridge. Me: the town. Library: the shelf of books.
   - Practice: the deck is a real stack of thick cards; it tilts with the finger, and the card turns over.
7. The Journal's ticket and cards wear the same ink outline as the other tabs.
8. The kit loads after the first paint; the first-load budgets do not change. Reduced motion: the pictures stand still.
