# ADR-0106 — Painted posters of the places

- Status: Accepted (owner, 22 Dec 2026: "The whole UI should be the same style like carmen though with all the languages keep that in mind so it
  does not stand out"; "it should not be too real though")
- Context: ADR-0056 (window view, stamp), ADR-0097 (hosted, not installed), ADR-0104 (the painted guides); golden rules 1, 10, 14

## Decision
1. A place may have a `picture`: a painted poster in the guides' travel-poster style, `packages/packs/<lang>/picture/<slug>-<hash>.webp`
   (960 x 540, at most 160 KB), hosted at `pictures/<lang>/<file>`. Optional pack data: a pack without pictures works as before.
2. It is shown in three spots: the window of the place screen, the window strip of a lesson at that place, and the end of a lesson, where the
   stamp lands on the postcard. Only pictures, no new text and no new control; decoration for screen readers (the window keeps its label).
   The guide's small round head (story, tips, greetings) is the painted face too: a crop of the call portrait, over the drawn head.
3. The drawn scene stays underneath. The poster fades in when it has arrived and is simply absent offline or on an error; nothing moves.
4. Never in the start-up files or the precache. The last 10 pictures stay in `lingua-worlds-pictures` (about 0.7 MB).
5. The pictures show the real sight, simplified. Known liberties: Avignon's bridge crosses the whole river, faint hills behind Chichen Itza.
   No lettering, no real persons. Hiroshima shows the Peace Park quietly.

## Consequences
- `tools/content-pipeline/py/place_pictures.py` crops, sizes and names the files and writes the field into `journey.json`.
- A pack test keeps places and files in step. ES has 11 posters (Spain and Mexico), FR 8, JA 8.
