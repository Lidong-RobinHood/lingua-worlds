# ADR-0086 — 3-tap start (the first run as a ticket booking)

- Status: Accepted (owner decision, 18 Dec 2026)
- Amends: UI_SPEC §3.1 (onboarding order and content), ADR-0048 §8 (first win first: the short steps after the first
  lesson), ADR-0066 (the optional AI step at the end of onboarding). Keeps: ADR-0029 (trial packs), ADR-0059 (one app
  language), ALGORITHMS §6.4a / §6.5 (self-rated level and the level check), golden rules 6, 7, 9, 11.

## Context
The owner (18 Dec 2026): the first-run screens still used the old plain look with explaining sentences. The start
should be a **"ticket booking" in the night-train / day-train look of design A, 3 taps to the first lesson**, for a
very lazy beginner: everything explanatory behind ⓘ, the app language detected, and the remaining questions out of
the first run.

## Decision
1. **Welcome:** the train rolling in on its rail (the existing `TrainArt`; static under reduced motion), the app name,
   one short line, one big gold **Board**. Top left a globe opens the app-language choice; top right is the place of
   the Day/Night switch (`Onboarding`'s `modeToggle` slot). "Stays on this device" with an ⓘ carries the privacy text
   and the install tip. "Import a backup file" stays a small link.
2. **Tap 1 — where to:** one big ticket card per pack (target-language name big with `lang`, app-language name small,
   the pack's first trip city, the pack's train colours; no flags). A tap picks it and goes on — one language in the
   first run; more are added in My languages. "Learn it" is the default; **Just try it** (ADR-0029) is a small switch
   under the cards with an ⓘ, and a trial pick skips the level.
3. **Tap 2 — how much you know:** three big cards. **New to it** = "beginner" (no self-rating, seed 0).
   **I know a bit** = the pack's first framework label (e.g. A1, N5) as the self-rated level (its §6.5 seed).
   **I know a lot** opens the pack's full label list (with the official CEFR range) and **Not sure — check my level**
   ("not sure": seed 0, the level check recommended). No new placement logic: the labels are the existing self-rating
   (a prior only; it never grants mastery), the check is the existing §6.4a/§3.4 placement.
4. **Tap 3 — the ticket:** language, from → first stop, level and the lesson's minutes, and one gold **Board**:
   the first lesson starts at once (the existing 2-minute first lesson, a normal engine session with the immersion
   floor intact); with "not sure" Board opens the level check instead; for a trial pack Board opens the Journal.
   "Skip for now" stays a small link.
5. **After the first lesson** its finish leads to the Journal (with the first-day tour, ADR-0062). The old short steps
   are gone from the first run and live in Settings: **daily goal** (Settings → Study, and the Journal ring),
   **languages you know** (Settings → Languages you know, new screen `#/settings/known`; the first run keeps the safe
   default "app language, native"), **keep my data** (Settings → Backup: the persistence request is a button there,
   only on a tap, as before; never requested silently), **install tip** (ⓘ next to it and on Welcome), **app language**
   (Settings and the Welcome globe), **AI helpers** (Settings → AI). An old `#/onboarding/<step>` address with a
   profile leads home.
6. **App language** is the device language when there is a catalog (en / de / zh), else English (existing
   `pickUiLang` over the platform adapter's device languages, ADR-0059).

## Consequences
- 3 taps from Welcome to a lesson card for a beginner; 4 for "I know a lot".
- The ticket shows the real first-lesson length (2 min, ADR-0048), not 5 min.
- e2e: the shared `onboard` helper books the first pack in 3 taps and adds further packs through My languages and the
  languages you know through Settings, which is the way a learner now does it; `e2e/start.spec.ts` covers the flow,
  axe light and dark on each step, the JA "I know a lot" path and the de-DE device language.
- Engine, data and schema are unchanged.
