# ADR-0044: Worlds — choices the spec left open (M3 item 3, M7 world)

- Status: Proposed (needs the owner's approval)
- Date: 2026-12-03
- Spec: UI_SPEC §3.16, §4.1–§4.5, §7, §8; LANGUAGE_PACK_SPEC §2, §3.16, §7; ROADMAP M3 item 3, M7; ADR-0014

## Decisions

1. **Which world is shown.** The world follows the language in use: the `?lang=` of the screen (session, reader, commute …), otherwise the study language picked on Home. Each pack's default world comes from `manifest.world.defaultTheme`. After a restart the last pack world is shown until Home reports the language. Settings, About and onboarding use the neutral world (§4.2) **unless the learner pinned a world**.
2. **World switch in Settings.** Settings → Appearance → World: "Follow my language" (default), one of the pack worlds (pinned for every language), or "Plain" (neutral). Pinning a world is not an extra theme: each world still has one theme and one mascot (park list).
3. **Pre-paint script.** The CSP allows only same-origin scripts, so §4.1 is done by a small classic script `apps/web/public/boot-world.js` loaded in `<head>`. Like `bootstrap.ts` it may touch the DOM (an ESLint override names it). It reads two `lingua-worlds:` localStorage keys (`appearance`, `world`) written by the providers' `WebAppearance`, sets every root attribute, the theme colour and a background colour bridge until the world CSS is attached. The bootstrap loads the last world's CSS in parallel with the database, so the first render already has it.
4. **Appearance preferences are device preferences** (localStorage, not the profile DB and not the backup), because they must be read before the first paint. Mode, contrast and motion each have "Like the device" (follows `prefers-color-scheme`, `prefers-contrast`, `prefers-reduced-motion` live).
5. **High contrast is generic** (`modes.css`): one AAA token set per mode for every world (text ≥ 7:1), so no world needs its own high-contrast palette. Worlds keep their ornaments and mascot.
6. **Transitions per pack:** ja `fade`, fr `flip`, es `wipe`, run as the §4.5 overlay in the new `--c-bg` (320 ms after a 120 ms mascot wave; reduced motion: 80 ms fade, no wave). The View Transitions API is not used: while a view transition runs, Chromium sends every tap to the document, so quick taps right after a language switch were lost (seen in e2e E16). The overlay has `pointer-events: none`. Only language/pin changes animate and are announced; the neutral Settings/About switch is instant and silent.
7. **Idle prefetch of other worlds is not built.** §4.3 says others are prefetched on idle; Vite can only fetch a theme by applying it, which would break "only the active world's CSS is loaded" (E13). Revisit with a plain `<link rel=prefetch>` list from the build manifest if needed.
8. **Mascot copy shape:** `copy[event][uiLang] = string[]` (the spec's `Record<string, string[]>` keyed per UI language), events `greet, correct, almost, sessionEnd, empty, welcomeBack, worldLoaded`. Lines are chosen with the injected `Rng`. With the mascot off, the line stays as text ("text-only feedback").
9. **Collectible backs:** `WorldCollectible` = `{ id, category, phrase (TL), backText (gloss per support language) }`; the art lives in the lazily loaded `loadArt()` module, keyed by id. Every engine award category (ALGORITHMS §22) has at least one design; `designForWorld()` picks one stably per trigger key (the `designFor` hook of `awardCollectibles`). Progress shows the album with `earned = []` until the collectibles screens (M6) pass the earned designs from the store.
10. **Fonts:** no font files. Each world uses system font stacks (Mincho for ja headings, a serif for French reading text, a humanist sans for es), so no licence rows are needed. A licensed web font can come later with a ledger row.
11. **Mascot rig in the DOM:** the SVG source keeps the rig slots as `id`s (UI_SPEC §4.4); `MascotSlot` rewrites them to `data-slot` when rendering, so two mascots on one page never repeat an id.

## Consequences
- ES gets the same world code as JA and FR (golden rule 2); the unit tests and e2e run over all three packs.
- The owner should run the reverse-image check of the three mascots and note the result in `DESIGN_PROVENANCE.md`.
- Changing any of the above needs the owner's decision; set this ADR to Accepted or amend it.
