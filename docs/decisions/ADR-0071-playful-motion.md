# ADR-0071 — Playful, quick motion on every tap

- Status: Accepted (owner, 10 Dec 2026: "playful but quick")
- Context: UI_SPEC §8 (motion tokens, reduced motion), ADR-0048 (motion tokens), golden rule 11 (no guilt UI), owner test feedback ("clickable things are static")

## Context
Tappable words were a dashed underline with no response, and lesson cards changed without movement. The owner asked for dynamic, animated feedback so lessons feel engaging; asked how lively, they chose "playful but quick" (not subtle, not confetti and sounds).

## Decision
One stylesheet, `apps/web/src/ui/tokens/play.css`, CSS only and built on the existing motion tokens:
- Tappable words wave in when a line appears (staggered via `--i`, capped), lift and tint on hover/focus, shrink on press and pop when tapped.
- Buttons, pills, choices and pieces lift under the pointer and spring back; link buttons nudge.
- Each lesson card slides in from the side (the lesson body is keyed by the step); the feedback title springs in.
- A right answer stamps the check mark: a ring and four sparks burst once (~0.4 s). A miss stays calm: no shake, no red.
- The current listening step's number pops when reached.
Reduced motion (OS setting or `data-motion="reduced"`) removes every one of these (durations are tokens that drop to 0, plus explicit `animation: none` / no transforms).

## Consequences
- About 4 KB of CSS; no JavaScript, no dependency.
- Checked by the existing axe sweeps and reduced-motion e2e (`m3-worlds.spec.ts` E13 reduced motion).
