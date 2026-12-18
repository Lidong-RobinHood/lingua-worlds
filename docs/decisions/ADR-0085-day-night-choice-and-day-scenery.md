# ADR-0085 — Day train / Night train / Auto, and the day scenery

- Status: Accepted (owner, 18 Dec 2026)
- Context: UI_SPEC §3.2, §3.16, §4.1, §7, §8; ADR-0048 addendum (one coherent look, OS decides dark mode), ADR-0056
  (journey shell, day and night palettes), ADR-0083 and its addendum (rail, night train that drives); golden rules 3, 11, 14

## Context
The journey shell already had a **day train** (light palette) and a **night train** (dark palette), but only the
phone's colour scheme chose between them (ADR-0048 addendum removed every appearance choice except sound effects). The
owner (18 Dec 2026) asked whether there is a day mode and how to switch it, and chose: **a sun/moon toggle plus Auto**,
and **a sunny day scenery** like the night train's night feel. The ADR-0048 addendum is changed only for light/dark;
contrast and reduced motion still follow the phone.

## Decision
1. **Choice.** `AppearancePrefs.train`: `'day' | 'night' | 'auto'` (default `'auto'` = follow the phone). A **new
   field**, so a light/dark `mode` stored by an older version stays ignored (the addendum's rule still holds for it).
   Pure core function `trainMode(choice, phoneDark) → 'light' | 'dark'` (unit-tested); the appearance adapter uses it,
   and `public/boot-world.js` applies the same rule before the first paint from `lingua-worlds:appearance`, so a reload
   never flashes the other look. `data-mode` keeps its two values, so every screen (all of `train.css`, `base.css`,
   `modes.css`, the packs' world CSS) follows the choice without new selectors. High contrast keeps its own AAA
   palettes for both modes.
2. **Controls.** `ui/components/ModeToggle.tsx` exports two shapes of the one choice:
   - `ModeToggle` — a round icon button in the Journal's top bar, next to the settings gear. **One tap switches day ↔
     night** (the most obvious action for a beginner); it shows what it switches *to* (a moon by day, a sun by night),
     its name says it in words ("Night train" / "Day train"). Reusable (the Welcome screen may use it).
   - `ModeChoice` — Settings → "Day or night": **Day / Night / Auto**, one line "Auto follows your phone.". Auto lives
     here only (a long-press would be invisible to a lazy beginner).
3. **Day scenery.** `ui/components/journey/RailSky.tsx`, behind the rail on the Journal and the stamp moment only
   (lesson cards and other reading screens stay calm): by day a very light sky blue that fades into the page at its
   edges, a sun and three clouds drifting slowly (70 s); by night a dozen faint stars, every third twinkling (4 s).
   Decorative (aria-hidden), drawn in code, no image files. The sky top (`#e6f2fa`) is lighter than every pack's day page,
   so the stop names keep at least their page contrast. The day train is drawn with a **warm red engine**
   (`#c4472f`), pale sky-glass windows, no headlight glow, and **white steam** with a thin line edge; the night train keeps its
   look. Drift and twinkle stop under reduced motion and in focus mode; high contrast shows no sky.

## Consequences
- The Settings Appearance section has two groups (Day or night, Sound effects); `m3-worlds.spec.ts` checks it.
- `e2e/day-night.spec.ts`: the toggle, persistence over a reload with only the pre-paint script running (no flash),
  Settings, Auto following the emulated scheme, and axe by day and by night on the Journal, a lesson card, Me and
  Settings. Screenshots on request (`DAY_SHOTS=<dir>`).
- No new dependency, no browser API outside the adapter and the pre-paint script; the storage key keeps the
  `lingua-worlds:` prefix.
