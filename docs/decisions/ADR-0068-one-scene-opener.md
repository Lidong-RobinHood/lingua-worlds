# ADR-0068 — The opener plays one scene

- Status: Accepted (owner, 10 Dec 2026)
- Context: ALGORITHMS §9.1 (`VOICE_FIRST`, `OPENER_SEC`), §9.7; UI_SPEC §3.3; owner test feedback

## Context
The first session of the local day filled its 10–20 s opener by adding scenes until the time was reached. A short place scene was therefore followed by a second, unrelated scene (for example a Seville scene in a Valencia lesson), shown under the first one on the "Listen to a scene" screen. The owner found the second part unnecessary and confusing.

## Decision
The opener always plays **one** scene. In the first session of the day it is the theme scene when there is one, else the scene closest to the 10–20 s window (the longest within or below it, else the shortest above it). Later sessions keep the ≤ 5 s rule. `OPENER_SEC` keeps its values; its meaning changes, so `ENGINE_PARAMS_VERSION` becomes 12.

## Consequences
- The first opener of the day can be shorter than 10 s when the pack has no longer scene; the `VOICE_FIRST` and `WORLD_SCENE` slots are still met by that scene.
- Tests: `packages/core/test/unit/sessionBuilder.test.ts` ("first opener of the day: exactly one scene"), `memoryHooks.test.ts` (theme scene is the only scene).
