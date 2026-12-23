# ADR-0048: Playful app shell (tab bar, Today, path, daily minutes ring, first-win onboarding)

- Status: Accepted (owner's choices, 3 Dec 2026). **Superseded by ADR-0056 (Night train) for the look.** The pack colour themes (`ja-sakura`, `fr-cafe`, `es-azulejo`), their scene patterns and their AA reports were **removed on 9 Dec 2026 (owner decision: the classic look goes entirely)**; the reading type for the target language that the themes carried (UI_SPEC §6) moved to each pack's journey data (`reading`, LANGUAGE_PACK_SPEC §3.17d). Mascots, the progress-metaphor album and the world change animation stay. The rest of this ADR is history.
- Amends: UI_SPEC §2 (routes), §3.1 (onboarding order), §3.2 (Home → Today), §3.3 (feedback panel, finish), §5 (components), §8 (motion); adds §3.18 (Path) and §3.19 (Practice hub). Engine behaviour is unchanged.

## Context
The owner found that the app "looks too much like a browser": text links, native selects, a long Home page and no clear place for things. The owner asked for a polished look inspired by common language-learning apps and picked a **playful and bright** style. A product review (docs/review/PRODUCT_REVIEW.md) then set the navigation and the limits. The owner also reported that languages could not be picked in onboarding (Continue silently did nothing) and could not be added or removed later.

## Decision
1. **Original look, own assets.** Chunky rounded buttons that press down (3-D edge from `--c-primary-edge`), big cards, soft tints, one 24-px stroke icon set drawn for this app (`ui/components/Icon.tsx`), the pack mascots (Kitsu-tan, Pigeon, Lola) and the worlds (ja-sakura, fr-cafe, es-azulejo) as colour themes. No other product's names, logos, characters or brand colours.
2. **Bottom tab bar: Today · Path · Practice · Library · Me.** Progress lives in Me, together with Settings and "My languages". Library opens `#/library/<lang>` (ADR-0049; merged from work/m1, its temporary Home link and the Home "Library" link were removed because the tab replaces them; Me keeps a per-language Library link). Full-screen lessons, onboarding and the commute player have no tab bar.
3. **Today = one plan card and one Start.** The last language, minutes and place are remembered. Place and sound live in a sheet behind a "Place" chip. Quests, calendar, culture shelf, story, exam practice and collectibles are behind "More for you". The language switcher (pack names, never flags) and "Add a language" sit in the app bar.
4. **Daily minutes ring only; no XP anywhere (owner's decision).** The learner picks the minutes (5/10/15/20/30). The ring shows today only and only fills. A missed day is an empty ring with no comment. Trial packs do not count (ADR-0029).
5. **Path = a view of the frontier.** Units in course order, grouped into steps and chapters, with honest states (new, learning, mastered, needs refresh) from the existing mastery fold. Nothing is locked. "Continue" and "Practise" start a **normal mixed session** (ALGORITHMS §8.1 rule 6: no single-topic lessons), so focused single-node lessons are not supported, by design. Jumping ahead uses the existing challenge route (`#/challenge/<lang>/<scope>`, ALGORITHMS §23).
6. **Lessons are full-screen.** Close (X, "End session"), a progress bar and no score. Feedback comes in a bottom panel: a calm tint for "right", the pack's own `copy.almost` on an **amber** panel for a miss (never red), and Continue always in the same place. Input and answer logic are unchanged.
7. **Finish = three honest facts** (minutes, recalled, new) plus the ring, the mascot, confetti (none in calm mode or with reduced motion) and one optional next step ("One more"). The first lesson shows a small "first win" card.
8. **Onboarding = first win first (owner's decision).** Welcome (mascot, one Start) → pick languages (big cards; Learn it / Just try it; Continue is disabled with a hint until one is picked) → level (pills, including "Just starting" and "Not sure — check later") → straight into a **2-minute first lesson** (a normal engine session; the immersion floor is intact) → finish → then short optional steps with a progress bar: daily goal, languages you know (chips with level pills, "+ Add a language" with search), explanation languages, keep-my-data, app language, then Home or "Check my level". Nothing from UI_SPEC §3.1 is dropped. Stopping halfway leaves safe defaults: repertoire = app language (native), support languages from it, persistence asked later. "Skip for now" skips the first lesson. There are small celebrations per step and no points.
9. **My languages** (`#/languages`, from Me / Settings / the Today "+" button): add a language with the same cards (content installed by the existing `ensureContent` path), switch Learn ↔ Just try, and "Stop studying" behind a confirm sheet. Stopping sets `enabled = false`: every card, event and setting is kept, and "Study again" brings the language back. The last active language cannot be stopped.
10. **Sounds** go through a new `Sfx` port with a WebAudio adapter (short synthesised tones; no files, no licences). They are **off by default**, play only on a right answer and at the finish (**never on a miss**), never play during speech, and there are none in the car or in calm mode.
11. **Motion is CSS only**, using the duration tokens 80/140/240/420/900 ms: screen enter, spring press, lifting cards, bars and ring that fill, a sliding panel, mascot reactions, confetti and skeleton loaders. All of it is off under `prefers-reduced-motion` and with calm or focus mode.

## Inspiration patterns (not copied assets)
These patterns are common across language apps and mobile design: a bottom tab bar, a single primary action per screen, a winding path of nodes, full-screen lessons with a progress bar and a bottom feedback panel, a celebratory finish, a daily goal ring, one question per onboarding screen with big tappable cards, and the "first win before forms" order. We adapted them to the no-guilt rules (UI_SPEC §1, §11): no hearts or lives, no streaks or streak loss, no XP or leagues, no red, no overdue counts and no locked content.

## Consequences
- Several e2e paths changed: Progress is now the Me tab, About is in Settings, Write & talk / Read & listen / Word inbox are on Practice, place and sound are in a sheet, and quests and friends are behind "More". The shared `onboard` helper follows the new order and uses "Skip for now", so tests still start without a session.
- Initial JS stays inside the 150 KB budget (148.4 KB after the merge with word pieces and the Library); the new screens are lazy.
- Word pieces (ADR-0047) use the chunky press style; the screen-enter motion is translate-only so text never starts semi-transparent.
- A next-review line on the finish screen (product review) is not built yet; it needs a small engine read and comes in a later step.

## Addendum — one coherent look, appearance follows the system (owner decision, 3 Dec 2026)
After a learner-perspective check the owner decided:

1. **Settings → Appearance keeps only the sound-effects switch.** The world always follows the language in use (the
   neutral world only before a profile exists); dark mode, high contrast and reduced motion follow the operating
   system. The choices for world (pin / plain), light/dark, contrast, motion and mascot on/off are removed, and the
   calm-mode switch is removed (confetti, quests and surprise rewards always show; reduced motion still hides the
   motion). Older stored choices are **ignored** on read (`normalizeAppearance`, unit-tested); nothing is migrated.
2. **One coherent, more fun cartoon style on every screen and in every world.** Shapes (radii), chunky 2-px outlines,
   hard offset shadows, rounded heading type, the heading accent bar and short bouncy motion are defined **once** in
   `ui/tokens/base.css`; a world theme may set only its colours, the reading typeface for its target language
   (UI_SPEC §6) and its scene pattern. `aa.test.ts` fails if a world sets a shared-look token. Per-world flavour rules
   (italic or letter-spaced headings, awning and tile rules) are gone. Per-world differences: accent colours, mascot
   and scene art.
3. **Mascot reactions at key moments:** the first right answer of a session and every 3rd right answer in a row
   celebrate; other right answers get a happy hop; "almost" shows a gentle, encouraging pose (a tilt, never a shake);
   the finish celebrates; empty states show the mascot thinking. Purely visual: no counts, no streak copy, nothing is
   "lost" on a miss (UI_SPEC §1, §11).
4. **Illustrated empty states** (session with nothing due, quests, culture shelf, mock exam, word inbox): the mascot
   on a small drawn island with sparkles and the message in a speech bubble — CSS only, own work
   (DESIGN_PROVENANCE.md).
5. Budgets hold: initial JS 148.7 / 150 KB gz (the credits text and the calendar screen moved out of the Today
   bundle), each world CSS 0.6 / 12 KB gz, every text pair ≥ 4.5:1 in every world, light and dark.

## Addendum 2 — one current language, a strict design system, small comforts (owner feedback, 4 Dec 2026)
Owner feedback: "the UI still looks too vibe coded … when I did Japanese it also had Library in Spanish … make it
immersive and unified, and separate each language … focus on the little quality of life features."

1. **One current language.** Root cause of the report: three independent mechanisms decided "the language" (Today's
   own preference, a world flag set by whichever screen mounted last, and the address), and several lists mixed all
   languages. Now `ProfileContext.currentLang` is the single source (core settings `currentLang`; the old `home`
   setting seeds it). The tab bar, Today, Path, Practice, Library, Me, the reader and writing lists, the word inbox,
   quests, culture, story and exam links read it and show that language only. The only switcher is the button in the
   top bar of every tab (mascot avatar + the language's own name, no flags) → a sheet with the study languages.
   An address that names another *study* language switches the whole app to it; a *trial* language never becomes
   current (ADR-0029: it stays out of the plan) — it is opened from the sheet's "Just trying" list and only borrows
   the world for its lesson. Each language remembers its last place among the tabs (core settings `langPlace`);
   switching returns there, else stays on the same tab. The world change keeps the §4.5 transition, and is announced
   only on a real change (never when the first lesson loads a world).
   The engine is unchanged: plans, quests and plateau checks still see every study language; only what is *shown*
   is filtered.
2. **Design system** (`apps/web/src/ui/tokens/system.css`, `ui/components/{Screen,Sheet,Kit,LangSwitch}.tsx`):
   spacing 0/4/8/12/16/24/32/40/48 px; five type steps 13/15/16/20/28 px (`--t-hero` 36 px for one displayed word
   only); two screen shapes — a tab ("hub": top bar with the switcher, then a scene header with the world's sky,
   pattern and the mascot as guide) and a sub-screen (Back + title); one card; one list row (icon · title · subtitle ·
   value · chevron, ≥ 60 px); segmented control for 2–5 short choices (never wraps); every on/off choice is a switch;
   bottom sheets for choices and confirmations; toasts for saved actions (with Undo where something can be undone);
   skeletons instead of "Loading…"; form controls restyled once (no browser-default boxes); every control ≥ 44 px.
   One primary action per screen; destructive actions sit behind a quiet link and a sheet. Still no hearts, streak
   loss, red, overdue counts or XP (golden rule 11). Scene art is CSS only, own work (DESIGN_PROVENANCE.md).
3. **Small comforts.** Enter checks and goes on, the answer field keeps focus; the answer row and the feedback panel
   stay above the on-screen keyboard (`--kb` from `visualViewport`, in providers); Listen + slow replay (0.75×) sit in
   the same place on every lesson card; tapping a word of a shown target-language sentence (new-item example,
   feedback, immersion-floor lines — never while an answer is pending, golden rule 6) opens the reader's lookup;
   a lesson ended early is offered again on Today the same day ("Continue", settings key `resume`); after "End for
   now" or a finished lesson the phone's Back does not return into it; an "Offline" badge shows only while offline;
   unknown addresses go to Today; credits are formatted text; the finish screen and Today count minutes the same way.
4. **Not built:** "hide this item" with Undo — the app has no such action yet (only "Rest it for 7 days" on a
   difficult item); Undo was added to "Stop studying" instead. Needs an owner decision before it is built.
5. Budgets: initial JS stays ≤ 150 KB gz by loading Today's extras (quests, recap, language sheet) on demand.
