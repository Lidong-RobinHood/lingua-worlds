# UI_SPEC.md — screens, components, tokens, worlds, accessibility, commute player

Status: binding, v1.1 (reconciled with `REVIEW_FABLE.md`, 2026-12-02). Code: `apps/web/src/{features,ui,state}`. Visual direction from W7/W7b; everything here is generic: a world is a pack-provided token set + flavour kit (ADR-0021). Screens never branch on a language code; they ask the active pack (`usePack()`) for typography, reading aids, input method, world and copy.

---

## 1. Principles

1. **One component system, many worlds.** Components read only semantic tokens. A world (pack `WorldDefinition`) supplies tokens, ornaments, mascot, progress metaphor, sound kit, scenes, transition style.
2. **Fun for adults, in moments.** Reward moments (correct, session end, collectible) carry the fun; study surfaces stay calm.
3. **Decoration never in the reading path.** Display/script fonts only in headings, rewards, empty states. Study text, answers, chat and furigana use the text font.
4. **No guilt.** No hearts/lives, no streak-loss copy, no red for errors (`--c-retry` amber/brown), no overdue counts, no nagging, no leaderboards.
5. **Screen-light and one-thumb.** Primary actions in the bottom third; targets ≥ 44 px (study buttons ≥ 56 px, commute player ≥ 96 px, car auto layout ≥ 120 px).
6. **Target language first.** Every session opens with TL audio (immersion floor). UI chrome follows the UI language; instructions follow the immersion dial.
7. **Honest numbers.** Progress shows mastered (audited), learning, input hours, θ with uncertainty, honest-mastery rate; never XP. The reward meters are the self-chosen **daily minutes ring** (today only, it only fills; ADR-0048), the self-chosen **weekly goal** (N days a week, resets quietly on Monday) and the **milestone badges** for units known/met (once reached, they stay) — owner decision 16 Dec 2026, ADR-0081. None of them can be lost, none shows a miss.
8. **Minimal and rewarding (ADR-0048, ADR-0080).** One primary action per screen, white space, few colours, progressive disclosure ("More"), short copy; reward = press bounce, a rotating praise word and a short rising chime on every right answer (sound effects on by default, never on a miss, never over the voice), "N in a row!" at 3, 5, 10 …, a bar that fills with each answer, the ring filling, a celebratory finish. Never XP or points; a miss stays quiet (no streak loss, nothing "lost").
9. **Less text everywhere (ADR-0087, owner 18 Dec 2026).** On every screen only the target-language content, the one primary action and at most one short label per block stay in view; how-it-works paragraphs, "why" lines, setting explanations and secondary counts open behind a small ⓘ beside the title, heading or row (or fold under "More"); empty shelves show a faint placeholder; Journal prompts are one short question with big one-tap choices. Never hidden: consent and provider data notes, warnings, "not mastery" notes at the moment of choice that ADR-0087 lists, AI-written labels, licence credits, error and blocked states. Screen readers get every sentence (in the sheet or `sr-only`).

---

## 2. Routes (hash routing)

**One current language (ADR-0048 addendum 2).** The app has exactly one current language (core settings `currentLang`), chosen in the top bar of every tab. Every tab, list and link shows that language only; no screen has its own language pills. A route that names another *study* language (`?lang=` or a language argument) makes it the current language for the whole app; `#/learn/:lang` and `#/library/:lang` with any other language redirect to the current one; a *trial* language never becomes current (ADR-0029). Each language remembers its last tab address (`langPlace`); switching returns there, else keeps the same tab. An unknown address redirects to `#/`. Leaving a lesson ("End for now", "Done") replaces the history entry, so Back never re-enters it.

| Route | Screen |
|---|---|
| `#/welcome`, `#/onboarding/:step` | Onboarding (§3.1) |
| `#/` | Journal (§3.2), the home of the Journey shell (ADR-0056). An old `#/?shell=journey` / `#/?shell=classic` address of the review time opens the Journal (the switch was removed at the flip) |
| `#/place/:lang/:placeId?minutes=&context=&sound=` | Place screen: arrive, the guide's line, one "Board" (§3.2; opened from the ticket's city or a Trip stop, ADR-0089) |
| `#/learn/:lang?` | Trip — the trip map of places (§3.18, ADR-0056 phase 4) |
| `#/practice` | Practice: Revise deck, Call, Listen, More (§3.19) |
| `#/revise/:lang?from=` | Revise: a quick round over what you have met (§3.19a, ADR-0096) |
| `#/mistakes/:lang`, `#/drill/:lang/mistakes`, `#/drill/:lang/level?level=&part=grammar\|words`, `#/levels/:lang` | Your mistakes, its "Practise these" round, a Library level round, the levels page (§3.19, ADR-0064) |
| `#/quiz/:lang?level=` | Grammar quiz, optionally limited to one Library level (§3.19) |
| `#/languages?add=1` | My languages (§3.16) |
| `#/play?minutes=15&context=transit-audio&lang=<pack>` | Deep link: start a session or episode directly (Shortcuts/Routines, .ics) |
| `#/session/:id` | Session runner (§3.3) |
| `#/commute/:episodeId` | Commute player, incl. the car auto layout (§9); there is no separate drive route |
| `#/placement/:lang` | Placement probing (§3.4) |
| `#/read/:textId`, `#/read/paste` | Reader; paste mode (§3.5; word blending is [P]) |
| `#/listen/:id`, `#/shadow/:id`, `#/dictation/:id` | Listening, shadowing, dictation (§3.6) |
| `#/write/:taskId` | Writing coach (§3.7) |
| `#/talk/:scenarioId` | AI conversation (§3.8) |
| `#/partner?lang=` (also `#/partner/chat`) | The call: talk to the story guide (§3.8c) |
| `#/partner/situations`, `#/partner/:dialogueId?lang=` | Built-in partner: the prepared situations of the language, and one talk (§3.8a) |
| `#/phrase` | "How do I say…?" (§3.8a) |
| `#/watch`, `#/watch/:itemId` | Watch Library (§3.9) |
| `#/capture` | Capture inbox (§3.10) |
| `#/progress/:lang` | Progress (§3.11) |
| `#/challenge/:lang/:scope` | Jump-ahead challenge (§3.4b) |
| `#/vocab-test/:lang` | Yes/no vocabulary test (§3.4) |
| `#/culture/:lang`, `#/calendar/:lang` | Culture shelf and seasonal calendar (§3.12) |
| `#/story/:lang/:seasonId` | Story season (§3.13) |
| `#/quests`, `#/games/:gameId` | Quest board, games (§3.14) |
| `#/exam/:lang` | Mock-Exam room (§3.15) |
| `#/settings/:section` | Settings (§3.16) |
| `#/about` | About, credits, licences, provenance (§3.17) |
| `#/library/:lang`, `#/library/:lang/grammar/:id`, `#/library/:lang/word/:id` | Library: grammar, vocabulary, can-dos by level (§3.17a) |

**Bottom tab bar (ADR-0056):** Journal · Trip · Practice · Library · Me (Me = Progress, with Settings and My languages; Trip opens the trip map of places, §3.18). It is shown on the top-level screens only; lessons, the place screen, onboarding, placement, challenge and the commute player are full-screen without it. Tabs are ≥ 48 px, carry `aria-current="page"`, and never show counts or badges.

**One design for the five tabs (ADR-0107).** Every tab has the same title (same size, same place, no line under it) and shows its content on poster cards (`ui/worlds/poster.css`; the Journal keeps its ticket, with the same side edges). A picture is the top of a card, never the full width of the screen, on calm paper tones by day and the app's violet night, with names and hints on card-coloured plates. The main button is on the first screen down to 360 × 640, and every tab loads the shared styles itself. Guarded by `e2e/one-design.spec.ts`.

**3D on every tab (ADR-0107 addendum).** Each tab has one 3D piece in the same paper world and the same frame (2 px ink line, 10 px corners, 16 px side margins): the Journal's rail map, the Trip's two cities, the Practice deck, the Library's shelf, Me's town. The Journal's ticket and cards wear the same ink line. The 3D kit loads after the first paint; with reduced motion the pictures stand still.

---

## 3. Screens

### 3.1 Onboarding (≤ 6 minutes; every step skippable except language choice; nothing leaves the device)
**Since ADR-0086 ("3-tap start", owner decision 18 Dec 2026) the first run is a ticket booking in the design A look:** Welcome (the train rolling in on its rail, the app name, one short line, one gold **Board**; a globe for the app language top left, the Day/Night switch top right; "Stays on this device" with an ⓘ for the privacy text and the install tip; "Import a backup file" as a small link) → **tap 1, where to** (one big ticket card per pack: target-language name big, app-language name small, the first trip city, the pack's train colours; a tap picks and goes on; the city in the target script with its reading, e.g. "京都 Kyoto" from the pack's gloss; "Just try it" lives in My languages since ADR-0089) → **tap 2, how much you know** (New to it = beginner; I know a bit = the pack's first label; I know a lot = the pack's labels with their CEFR range plus "Not sure — check my level") → **tap 3, the ticket** (language, first stop, level, minutes) and **Board**: the **2-minute first lesson** starts at once (normal engine session, immersion floor intact; "not sure" boards the level check instead; a trial pack boards the Journal; "Skip for now" is a small link) → its finish → the Journal. One language in the first run (more in My languages). The app language follows the device (en/de/zh, else English). Daily goal, your languages (Settings → Languages you know), keep your data (Settings → Backup), app language and AI helpers (ADR-0066) are in Settings, not in the first run; the safe defaults stay (repertoire = app language native). Steps 1–10 below describe what the app offers and where; 6, 7 and 9 stay where they are offered today (Home place sheet, Progress, calendar). No points. *(Before ADR-0086, ADR-0048 "first win first": welcome → pick languages → level pills → first lesson → short steps with a progress bar → done.)* ADR-0088: on the ticket of a "New to it" learner whose pack has a script course (JA) a second button **"Start with the script: ひらがな · カタカナ"** sits under Board and opens the course before the first lesson (Board still starts the lesson).

1. **Welcome**: what the app is, "your data stays on this device", install-to-home-screen instructions per platform (detected by the platform adapter), then `StoragePersistence.persist()` request with a plain explanation. *(ADR-0086: "Stays on this device" and the install tip sit behind an ⓘ on Welcome; the persistence request is a button in Settings → Backup, asked only on a tap.)*
2. **UI language** (en / de / zh at launch). *(ADR-0086: taken from the device, else English; the Welcome globe and Settings change it.)*
3. **Your languages** (repertoire): add every language you know with a level (native, C2…A1), whether it is learned or native, whether you still use it, scripts you read (e.g. Chinese: simplified/traditional). Free choice of any language from the typology registry.
4. **Support languages**: ordered list for explanations (default from step 3 by the transfer engine; editable).
5. **What do you want to learn?** Pack chips (pilot packs show a "Pilot" badge). Each chip offers **Learn it** (`role: 'study'`) or **Just try it** (`role: 'trial'`: never in your plan, opened only when you choose; ADR-0029). Packs not chosen stay hidden. Per study pack: **your level now** (the pack's framework labels shown with their official CEFR range, e.g. "N2 (≈ B1–B2)", plus "beginner" / "not sure"; seeds the starting point, ALGORITHMS §6.5), goal (free text), profile (Grow / Maintain / Pause), optional target label + deadline, weekly minutes, immersion dial (default from pack, explained with a live preview), slang setting, furigana/reading-aid default if the pack has one, "learn new words by ear first" (listening-first entry).
6. **When and where do you practise?** Context chips (transit, walk, gym, home, desk, car); transit asks "Listen with earphones (default) or use the screen?" (`transit-audio` / `transit-screen`); typical session lengths; optional if-then plans ("If I start my walk, then I play an episode") → offers .ics/Shortcut deep links.
7. **Transfer preview** (per pack): "What your languages give you here" — script track, cognate fast track size, expected hours as a range with source, interference watch with other targets. Wording: "may help / may interfere". Editable assumptions ("I don't read traditional characters").
8. **Placement** (optional now, recommended): 10 / 20 / 40 minutes (§3.4); or "Start easy and let the app find my level". **Until M4** only the minimal probe exists: "Check my level (about 5 minutes)" (ALGORITHMS §6.4a; written production and reading, 6 items each per study pack), also offered under Settings → Languages; the 10/20/40-minute choice appears from M4.
9. **Region** for the calendar: the study language's own region(s) from the pack by default (ADR-0057), shown for confirmation, changeable (the device region is one of the choices).
10. **Done**: Home with the first 5-minute session suggested.

### 3.2 Journal — the home of the Journey shell "Night train" (ADR-0056; the app's shell since the flip of 7 Dec 2026)
The first screen (a 412 × 839 phone) holds, without scrolling, items 1–5:
1. Top bar: language switcher, offline badge, Settings. Kicker: date and the pack's rail line, a small train in the pack's colours.
1a. **Chapter card** (ADR-0062, owner decision 9 Dec 2026; only for a pack with story data, LANGUAGE_PACK_SPEC §3.17d `plot`): the story's red thread. "Chapter 1 · Valencia" (header type; "· Coming" for a chapter not written yet), "Read" (opens the story sheet: the journal's title, the chapter's opening letter, the last closed chapter's end scene and clue, and the chapter list with each state in words — Closed, Now, Open, Coming; a second journal per separate line), the chapter's goal in the app language, and ONE next step: "Next: your first visit. Carmen's letter waits there." / "Next: visit 2 of 3 here, any day you like." / "Next: chapter 2 is still being written. Visit Valencia any time meanwhile." When the card shows, the date/line kicker is hidden and the window strip is a little lower (ADR-0062 P2), so items 1–5 still fit. Nothing is locked and the card never disables Board.
2. **"Next stop" / "Arrived"** and the city in large header type; city and place in the target language below (normal case).
3. **Window view** as a low header strip: the place as an isometric scene behind a rounded train-window frame, sky and a distant layer; gentle parallax, off under reduced motion. One labelled image for screen readers.
4. **Today's ticket** = today's session plan: from → to (stations in the target language), place, guide, and the ride ("8 steps · about 5 min"). On the ticket's stub two chips: the **time chip** ("5 min ▾" → a small sheet with 2 / 5 / 15 / 30 / 60 min, or the episode lengths for audio; the deep-session note and its why-lines for 30/60 are in this sheet) and the **place · sound chip** (→ the "Where are you?" sheet). Both are the remembered settings.
5. **One** start button (**Board**, ADR-0089: the same name and the same gold everywhere; "Continue the ride" for an unfinished session, with "Start a new session instead" under it). Board starts the lesson at once (the city name on the ticket opens the **place screen**; the ticket shows "visit n of N" and one time estimate); audio contexts open the commute player (no place, no stamp); "Continue the ride" goes straight back into the session. **Caught up** (learner check round 6 N6): when the plan has no steps (usually today's new-item budget, ALGORITHMS §15, is met and every review is scheduled later) the ride reads "All caught up for now · next reviews from 18:40 / tomorrow / on Friday, 11 Dec" (no "Leaves when you do"), and the start button becomes "Read in the station bookshop" (Library; reading only, nothing graded) — never a disabled button.
5a. **Station kiosk** (ADR-0058, owner decision 7 Dec 2026): directly below the start button, one small card with one tip a day from the Library corner ("From the corner · Easy read / Watch tip · level", the title in the target language, at most two lines of description, one button "Read it" / "More in the corner" into Library → Corner). It never pushes the start button off the first screen, shows nothing for a pack without a corner, and makes no request. Its own chunk, loaded after the first paint. ADR-0088: it shows only tips whose level starts at most one level above the learner's (self-rated level, else beginner, or the level the reading position holds), so a beginner sees no B1 tip; when none fits, no kiosk. The theme's media tip under a lesson's culture card follows the same rule, and later lessons of a day open with a scene not shown earlier that day (its question only the first time).
5b. **Celebration card** (ADR-0081, owner decision 16 Dec 2026): directly under the ticket's section, only when, since the last visit, the current language crossed a milestone — units **known** (honestly mastered, ALGORITHMS §8: 10, 25, 50, 100, 250, 500, 1000, 2000, 4000) or, as first steps, units **met** (10, 50) — or this week's goal was reached. Mascot (`wow`, celebrate), a drawn rosette badge with the number, one sentence ("{n} known for good" + what known means / "First {n} met" / "Week goal reached"), CSS confetti and "Lovely, thanks". Inline, never modal: Board stays usable. Announced through a polite live region. Each milestone is celebrated once per profile and pack (core setting `milestones:<lang>`), the weekly goal once per week (`weeklyGoalCelebrated`). Reduced motion: no confetti, static badge.
6. Daily-minutes ring (tap: daily goal), then the **weekly goal card** (ADR-0081): "This week" with seven dots Monday → Sunday (short weekday names in the UI language) that fill on a day with ≥ 1 finished session of a study language (local day, `DAY_START_HOUR`); today has a focus ring; other days are plain open dots. Line: "{done} of {goal} days" or "Week goal reached — lovely."; a settings button opens a sheet with 2–7 days. While no goal is chosen, the card is the **one-time offer** ("How many days a week feel right?", 2–7 with 4 preselected, "Keep N days a week"). The week resets quietly on Monday; no past weeks, no counts of days not practised, no "missed/lost/behind", no red, no "weeks in a row" count. No points, no streaks, nothing "missed".
7. **The guide:** portrait, name, one invitation in the target language (reading size, sentence case) with "Listen" (device voice, where one exists) and "Show translation".
8. **No passport here (owner decision 9 Dec 2026: one passport, in Me, §3.11).** Each journal page carries the stamp of its visit, and below the pages a quiet link "Your passport is in Me — open it" (`#/progress?show=passport`, which brings the Me passport into view) appears once a place has a stamp.
9. **Journal pages**, newest first: the visit's stamp, city, date, the learner's own verified line ("Written by you" / "Built by you from word pieces" / "Copied from the scene" for a copy-typed echo line / none that day; the same label shows on the stamp moment), the three facts, and — when kept — "Play voice note" / "Remove voice note".
10. The unreviewed note for AI-drafted places; the week's culture strip, the commute recap and "More for you" (quests, calendar, culture shelf, story, exam practice, collectibles). A pack without journey data shows the same screen without a place (plain ticket, no window, no pages).

**Place screen** (`#/place/:lang/:placeId`, full screen, no tab bar): a close button back to the Journal and "Arrived · <city>"; the place's name in the target language (largest), its translation and city; the scene in the full window; the guide's short line ("Listen", "Show translation") — at a chapter's first visit the chapter's **opening scene** instead (3–5 lines in the guide's voice, target language first with tap words and the reader's reading aids, "Listen", "Show translation", the AI-drafted note; ADR-0062); "Here today": listen · speak · read · write, mixed in one visit, and "Visits: n" on a later visit; ONE button docked at the bottom edge, **"Start the visit"**, with the plan under it ("8 steps · about 5 min"). An address the pack does not know goes back to the Journal.

**First-day tour** (ADR-0062 P6; three tips since ADR-0089: 1 the Journal, 2 the stamp moment below the rail, 3 the trip map; shown while at most one stamp exists; before it four): short tips, each a small card in the page (never a modal; no focus trap; "Tip n of 3 · First-day tour", the guide's small portrait, "Next tip" and "Skip the tour"): 1 the Journal and the card (in the window strip's place), 2 the place screen, 3 the stamp moment, 4 the trip map ("Open the trip map" / "Got it"). Only for a profile made today with nothing stamped; Board, Start the visit and Close the journal also move it on; kept in the profile's settings, so a reload shows the same tip; forward only.

**The session in the frame** (§3.3): the lesson's top bar shows the place's name (target language first; translation and city under it), the progress is a thin rail under the bar with "2 / 5" on the right, and the window view sits as a low strip above the card. The strip folds away while the keyboard is open and is absent on a short screen (≤ 560 px high). A session started elsewhere (Trip tab, Library, a language's quick start) takes today's place and wears the same frame; only the very first lesson of the welcome has no frame.

**Stamp moment** (the end of every session at a place, the first lesson included since ADR-0089; the rail with the drive sits under the big numbers and is scrolled into view, the stamp is smaller on short screens): title "<City> is in your passport" ("Back in <City>" on a later visit), the scene as a small picture with the stamp, "Your line for the journal", the three facts, the ring, the note that mastery is checked separately, when the pack gives one a small **"If you go there — or have been"** card (target-language tips first, "Show translation", "Checked <date> — opening times can change, check before you go."; no links), when this visit closes a chapter the **end scene** ("Chapter 1 closed", 3–5 lines, the clue to the next city; ADR-0062), optional **"Add a voice note"** (record → listen → keep / discard; on this device and in the learner's own backups only; never graded), then "Close the journal" and "Take a short walk" (2 more minutes at the same place).

When answers were built from word pieces the moment says so ("n built from pieces", ADR-0047).

**Look of every screen.** **Tab screens** (Trip, Practice, Library, Me) open with the language switcher, the title in large condensed header type and one quiet line — no scene art or mascot. **Shapes:** flat cards, chips and buttons with thin lines; the main action is one solid slab. **Type:** uppercase condensed type only for tickets, headers and labels; all learning text in normal sentence case. **Colours:** the pack's day (light) and night (dark) palettes, painted before the first paint (§4.1); a neutral paper-and-ink train palette on the welcome and for a pack without journey colours; "not quite" is amber in every pack; high contrast as everywhere.

> **ADR-0107 addendum (23 Dec 2026):** the rail is a small 3D picture in a card, made with the Trip's kit: the stops as
> small islands with their landmark, the winding line, the train at its true place, names on small plates, the waiting
> chest as a button. A tap on an open stop's island opens that place; a drag turns the picture; after a lesson the train
> drives there once (not with reduced motion). The flat drawing described below stays as the fallback without WebGL and
> on the stamp moment.

**Design A (ADR-0083, owner decision 17 Dec 2026) — supersedes the layout of items 1–9 above where they differ.** The
first screen is **one ticket, one rail, one button**: top bar (language switcher, the week's seven dots once a weekly goal
is chosen, offline badge, Settings); the ticket — "Next stop" and the city in large header type, "n of N" and the place in
the target language, the daily ring on the stub, the time and place·sound chips and the ride line; under it the **rail**
(departure, the main line's stops — visited with a check, next ringed, open plain, later dashed — the small night train
(ADR-0083 addendum: own SVG, lit windows, facing along the line; its windows glow softly now and then, not under
reduced motion; the stop it stands on keeps a visible ring over it; stop names sit on the outer side of the bend and
never touch the train, a stop, a visit dot, the chest or the line — `railLabels` moves a name further out, to the inner
side, below or above only when needed, inside a 320 px screen) and,
when one waits, the **surprise chest**); then one gold **"▶ Board"** (or "Continue the ride" / the bookshop). The next
stop is the story chapter's place (start/visit step) else today's place; the token stands (visit − 1) / need of the way
to it and never moves back (`railView`). No window strip, kicker, from/to rows or ring caption. The milestone card, chapter
card, kiosk, weekly-goal card, guide and culture strip follow below; the first-day tour's tips 1 and 4 sit right under the start button. **Journal pages fold**: stamp, city and date; a tap
opens the line, facts and voice note. **Stamp moment (design A):** a big stamp, the title, three big counted-up numbers
(recalled · new · most in a row), badges (ring with "n / goal min", kept for good, personal best), the rail where the
night train **drives along the drawn line** from before this visit to now (ADR-0083 addendum: 1.5–2.5 s, ease-in/out,
turning with the line, the line filling behind it; on arrival a puff of steam and one pulse of the next stop's ring)
with a soft synthesised clack-clack and an arrival chime (`Sfx.drive`; only when it really moves, with Sound effects and
`rewardSoundAllowed`, never over the voice or in focus mode, stopped when the screen is left; reduced motion or focus
mode: no drive, the train fades in at its new place, silently), then **"More"** (journal line, voice note, minutes, pieces, real-life card,
next teaser, end scene stays visible). Dock: a small close button and one gold **"Next stop ▶"**, which starts the next
lesson exactly as Board does. **Surprise chest:** earned once a day when the ring fills and once a week when the weekly
goal is reached; tap to open (lid, sparkles, `chest` sound) → a sheet with one find (a place postcard or a metaphor
tile, deterministic from the injected Rng, unowned first) and "Keep it". Cosmetic only; never expires; nothing "missed".

**Addendum (ADR-0094, owner 22 Dec 2026), cities open after a fixed count — replaces the level rule of the next-city
progress below.** The next city is not open until the learner has met 30 more course words and patterns than at the
start (the k-th city after the last one the starting level opened: 30 × k). The ticket reads "Tarragona · 12 of 30 words &
patterns" (the count inside the current leg, 0 … 29, and a small bar), the chapter card "On the way to Tarragona: 12 of
30 words & patterns.", the Trip's rows and the place screen "30 more words & patterns" / "{City} opens after 60 more
words & patterns" (never a level, never "locked", never "keep practising"). The train moves a little after every lesson
(also while a chapter still has visits to make), is never on a closed city, and is on it exactly when the count reaches
30 — the city opens at that moment. A level estimate that moves later neither opens nor closes anything, so the train on
the Journal and on the stamp screen never slides back. A starting level (self-rating or placement) that already reaches a
city has it open from the start and the next one counts a fresh 0 of 30; a visited city and, for an existing tester, every
city their level opened before 22 Dec stay open. The rest of the plot rule (visits per chapter) is unchanged.

**Addendum (ADR-0091, owner 18 Dec 2026), next city progress and a compact Journal.** When the story's next city opens
at a level not reached yet, the ticket shows a line under "Stop n of N · Visit n": the city (target-language name with
its reading) · "12 of 292 words & patterns" and a small bar of the same share; the chapter card says "On the way to
<city>: 12 of 292 words & patterns." The count is the course units of that city's level band (from the level the stop
before it opens at up to its own) that are learned (Library state not "new"); the train stands at that share of the way
on the rail (never on the city before it opens) and drives a little after every lesson on the stamp moment; once the city
opens it has arrived. No "locked", no "keep practising". The ticket's line is plain "Stop 1 of 6 · Visit 4" (the place's
own name is on the place screen); the city name is sized to the ticket's width and never breaks inside a word, the ring
shrinks first (52 px on a ticket ≤ 380 px wide), and its reading sits small under it. On screens ≤ 760 px high the ticket
is tighter, the chips stay on one row and the rail is shorter, so Board is fully above the tab bar at 320 × 640 and
360 × 740 without scrolling. Rail stop names in another script carry the reading ("京都 Kyoto"). Journal pages of the
same place on one day are one stamp "×3" (each line inside). The script course on a JA Journal is a secondary button
(Board is the only gold one). Stamp moment: zero tiles (and a "row" of one) are left out; one new word reads "1 new word —
forma"; the first screen fills the space above the dock, so "Take a short walk" starts under the dock and is never half
cut. Chest: a tile's meaning shows small under its sentence; a full daily ring shows a check mark.

### 3.2-old Today (ADR-0048) — removed at the flip (historical)
The Today screen below was the home until 7 Dec 2026. It is no longer in the app; its remembered settings (time, place, sound, daily goal), "More for you" and the plateau notice live on the Journal (§3.2). Kept for reference only.

**Today (ADR-0048):** app bar with the language switcher (pack names), "+ Add a language" and Settings; one **plan card** (daily minutes ring — tap to change the goal — pack name, plan line, deep-session why-lines) with **one ▶ Start**, the time pills, and a "Place: … · Sound …" chip that opens a sheet with "Where are you?" and the sound choice. Everything else (quests, calendar, culture shelf, story, exam practice, collectibles) sits behind **More for you**; the plateau notice stays visible. Read & listen, Word inbox and Write & talk moved to the Practice hub; Progress is the Me tab. The sketch below shows the content, not the layout.

```
+----------------------------------------------+
| (mascot 72px)  Good evening!          [⚙]    |
| this week: 節分 · Chandeleur · Reyes strip    |  culture strip from CalendarEngine (current packs)
| Where are you?                               |
|  (transit ▸ listen|screen)(walk)(gym)(home)(desk)(car·secondary)
| How much time do you have?                   |
|  [2] [5] [15] [30] [60] min      (screen)     |  big segmented pills
|  [10] [15] [20] [30] [45] min    (audio)      |  shown instead when the context is audio
|  (🔈 Sound on / off)                          |  off → text-first session (floor fallback)
| ┌ Today's plan · fits 15 min ───────────────┐ |
| │ 日本語 · 6 min reviews + 9 min listening  │ |  allocator output (one line per block)
| │ why? "18 cards are fading; listening is   │ |  1–2 explanation lines
| │  behind this week"     [Swap language ▾]  │ |
| └───────────────────────────────────────────┘ |
| [ ▶ Start ]                                   |  56 px, bottom third
| Practice trail: 23 days · this week ▇▇▂▇▅··  |  cumulative; no loss copy
| Quests (2 open) · Story: chapter 4 · Watch    |  quiet links
+----------------------------------------------+
```
- Defaults preselect the last used time/context (or inferred from time of day). Transit defaults to **listen** (`transit-audio`).
- Screen contexts show 2/5/15/30/60 min; audio contexts (`transit-audio`, walk, gym, car, home with audio) show the episode lengths 10/15/20/30/45 min (ADR-0003).
- Language chips use the pack's own name (日本語 · Français · Español) and mascot head, never flags. Pilot badge where applicable. **Trial packs** never appear in "Today's plan"; the "Swap language" menu lists them under "Trial packs" and opening one starts a single-language session.
- Car context shows a safety line: "Start before driving. No taps needed. Only when it is safe and legal."
- No due counts anywhere; at most "Today's plan fits N minutes".

**Addendum 2 (4 Dec 2026).** The top bar of every tab holds the one language switcher (mascot avatar + native name → sheet with the study languages, a "Just trying" list for trial packs, "Add a language", "Manage languages"), an "Offline" badge only while offline, and the tab's actions. Below it a scene header: the world's sky and pattern, the title, one target-language line from the mascot. Today shows the current language only (no chips, no trial section). A lesson ended early the same day turns the primary button into **Continue** ("You stopped after 3 of 12") with a quiet "Start a new session instead". Changing the daily goal confirms with a toast.

### 3.3 Session runner and task renderers
Layout: thin progress (`7 / 20`, no score; counted over the planned items, so a re-ask added after a miss never grows the total or moves the bar back), focus toggle, close. ADR-0080: the bar starts slightly filled (8 %, endowed progress) and a checked answer fills its share at once with a short gleam (before Next); the text and aria values stay the honest counts. The session end's "recalled" number counts checked-correct typed answers only (an "I was right" override counts; misses and word-pieces builds never do). Blocks render through the **task renderer registry** (`TaskDef.renderer` → React component). Every renderer receives `{ item, pack, onEvidence }` and never computes ratings (core does).

**Recall card (typed/spoken)**
```
+------------------------------+
| 7 / 20                [◐] [✕]|
| situation: "You text a friend"|  situation line, never a grammar header
|  明日、映画を見に＿＿？         |  context sentence (pack typography, ruby per mode)
|  [▶ audio]                    |  TL audio auto-plays on first card (floor)
|  ┌──────────────────────────┐ |
|  │ answer…                  │ |  AnswerInput: IME-safe, accent bar from pack.input
|  └──────────────────────────┘ |
|  [ Check · sure ] [ Check · not sure ] |  two submit buttons (ADR-0002); Enter = sure, Shift+Enter = not sure
|  AI-drafted, unreviewed   (footer, small) |  only on items whose content is not reviewed (ADR-0032)
+------------------------------+
after check (correct):  "✓"  + model answer + natural variant toggle + tip chip (if any) + "see you in ~4 days" (small)
after check (incorrect): "Almost / おしい / Presque / Casi" (copy from pack) + diff highlight + explanation + [I was right]
```
- "I was right" is a text link (not a button) and logs an override (ALGORITHMS §3).
- **New-item card headline** (learner check round 6 N4): a grammar unit whose `form` is a name rather than a TL pattern (pack `grammarFormLang`) is headed by its short title in the app language (the unit's gloss there); without one the name stays and a small line says "in English only" (the Library's rule). The Trip's "Along the line" sheet follows the same rule. A meaning line equal to the headline is not repeated.
- **The main button is always on screen** (learner check, 4 Dec 2026). While asking, the answer dock (field, accent bar, the two Check buttons — or the Check buttons alone under word pieces, with "Type instead" below them) sticks to the bottom edge, above the on-screen keyboard (`--kb`); the single big button of the other lesson screens (Next, Check on the echo) sticks the same way, as an opaque dock down to the screen edge (ADR-0090). In the feedback panel the content scrolls inside the panel and Next stays pinned under it; the panel never grows over the top bar. With a short viewport (≤ 560 px high) or the keyboard open (`--kb-open`), the prompt card is compact and stays pinned under the top bar, tips and bottom padding are dropped, so the question cannot scroll away above the answer field.
- **Say it** (ADR-0055 addendum): on the natural-speed or opening-scene screen a small card "Say it" with the speaking control may appear under the text (after the voice): optional, at most once per lesson, skipped by the screen's own Continue. See ALGORITHMS §9.5a.
- **Can't listen now / Can't speak now** (ADR-0084, owner 17 Dec 2026): every card that needs sound (opening scene, natural-speed moment, listening exercise, deep input / fluency) carries a small pill **🔇 Can't listen** under its kicker (accessible name "Can't listen now: read instead for the rest of this lesson"; screen lessons with sound on only, never car or audio-only). A tap turns this card into its reading version (the listening exercise shows the sentence with "Read it instead:" and the same options; the scene and the natural-speed lines show as text) and every later card of **this lesson** into its sound-off version; the cards show no play buttons and play nothing, and there is no sting or chime until the lesson ends. A short neutral line says "Reading for the rest of this lesson. Sound is back next lesson." The Say it card always carries **Can't speak** (struck-through mic); a tap replaces it with **Read it** (the line large, nothing graded) and no speaking step follows in this lesson. Neither tap counts as an answer or a miss (ALGORITHMS §9.5b).
- **Word pieces** (ADR-0047): for a new item's first typed attempt, the re-ask after a miss and reviews with stability < 2 d (screen only, setting "Offer word pieces", default on) the answer area starts as an answer line plus a bank of chunky piece buttons (≥ 48 px, `lang` set, pack typography on labels); tapping a piece places it, tapping a placed piece returns it; the same two Check buttons submit. A calm caption says it is an easier step that does not count towards mastered, and a "Type instead" link is always visible (the typed input then offers "Use pieces"). Pieces answers are listed apart on the session end ("1 built from pieces"), never as retrievals.
- **Beginner on-ramp (ADR-0088):** while a "New to it" learner is on the on-ramp (ALGORITHMS §6.3b) every recall and guess-first card starts with pieces, a one-word answer as whole-word pieces (e.g. です among に / と). **Every recall card has "Don't know"** next to Pieces/Type (it records a miss, like the guess-first card's). **Copy the line** (echo) offers **Pieces** (the line's own words, no extras) next to typing, and starts with them on the on-ramp; it is still the lesson's output, checked the same way.
- **Over-confidence rule** (ALGORITHMS §3.4): while active, Enter alone does nothing; keys 1 = sure, 2 = not sure; a one-line tip explains why. Progress shows the calibration line.
- **Sure but wrong** (misconception, ALGORITHMS §26.4): after the normal feedback a small contrast card shows "you wrote X — here it is Y, because …"; no colour change, no penalty copy.
- **Spoken items without speech recognition** (offline route, ALGORITHMS §3.1): type the answer → [● Record] say it → [▶ mine] [▶ model] → "Matched" / "Not yet". With a transcript-sensitive item and an enabled STT provider the recording is transcribed instead; the screen shows "checked by speech recognition" only after the pack's accuracy check passed.
- Hints: a "hint" link reveals the first character or the mnemonic (if faded); using it caps the rating at Hard.
- Perception tasks (minimal pairs, pitch pattern, "tap the words you heard") show choice buttons only for perception (pack `perception: true`), always with near-miss distractors.
- "Why?" probe sheet (ALGORITHMS §19): bottom sheet with a text/voice field "Why this form here?" and [Check my reason] (LLM) or [Show the reason] (offline self-compare).
- Lapse-rescue sheet (§14): "This one keeps escaping. Want a memory hook?" with three option cards (suggested hooks / my sentence / my own hook) and "Not now", "Never for this item".
- First-encounter sequence for new grammar and chunks (ALGORITHMS §26.1): **guess first** (one typed attempt, "I don't know" allowed, no feedback colour) → 1-screen explanation (support language per dial; collapsed to one line after a correct and sure guess), the "you already know this from X" note, contrast card for interference items → **notice step** (2 sentences; tap the part that means "…"; then hear it) → the first typed attempt. The one re-ask of a missed item later in the session (ALGORITHMS §9.4) keeps a visible "I don't know" (a plain miss, no penalty beyond Again). A deeper spiral pass may be preceded by the 2-minute clean run ("Quick check of what you know" with "Show it anyway").
- Cue line: the gloss/cue under a prompt rotates between the learner's support languages and modes (ALGORITHMS §26.6); a small language tag shows which one. On a gap sentence the meaning is hidden behind "Show the meaning"; the first look counts as a hint (rating at most Hard, not mastery-eligible) and it is shown again on the feedback screen (ADR-0069).
- Session end: mascot (large), one summary line ("14 retrievals, 2 new, 1 hook made"), collectible if earned, [One more mini-round?] [Done]. No "come back tomorrow" pressure.
- **Full-screen lesson (ADR-0048):** top bar with ✕ ("End session"), a thin progress bar (no score), no tab bar. After a check, a **bottom feedback panel** slides up: "✓ Right" on a calm tint, or the pack's `copy.almost` on an **amber** panel (never red), with the explanation, "I was right" and **Next/Continue always in the same place**. A soft tone plays only on a right answer when sounds are on; never on a miss.
- **Right-answer moment (ADR-0080, owner 16 Dec 2026):** under the verdict a large praise word springs in ("Great!", "Spot on!", "Nice!", "Exactly!", "You got it!" …; rotated by core from the session's injected rng, never twice in a row; none on a "mind the …" slip); a re-ask answered right says **"Got it this time!"**; the check stamp pops; a short rising chime plays after the target-language voice has finished (screen contexts with sound on only). At 3, 5, 10, 15 … right answers in a row a pill **"N in a row!"** pops and the bar gets a soft accent ring; a miss ends the run silently (the ring fades, no copy, no counter). "I was right" continues the run. All of it is presentation only: ratings, events, FSRS, mastery and the measured response time are untouched.
- **Finish (ADR-0048):** "Nice work", the mascot celebrating (ADR-0048 addendum), confetti (none in focus mode or with reduced motion), three honest facts (minutes, recalled, new), the daily minutes ring, [Done] as the primary action and [One more mini-round] as the optional next step (hidden after the first lesson, which shows a "first win" card instead). A next-review line is planned. **Celebration (ADR-0080):** confetti falls once (CSS pieces; none on the first lesson's finish, in focus mode or with reduced motion), the three facts count up, then up to two more tiles when there is something to celebrate — **"in long-term memory"** (items whose FSRS stability crossed 21 days this lesson) and **"most in a row"** (from 3) — and **"New personal best: N in a row!"** only when an earlier record exists and was beaten (stored per profile in the core settings). The stamp moment shows the same tiles. **End celebration and next-time teaser (owner, 10 Dec 2026):** the facts pop in one after another and count up, a small burst goes off, the ring fills, then a "Next time" card shows the next story step and its place (picture, city, the chapter goal; a pack without a story names the next place) — about 2 s in all, movement only on text, nothing with reduced motion; no score, no deadline, no streak.

**Addendum 3 (ADR-0082, owner 17 Dec 2026), design A "Night train, polished": lighter, more visual cards.** Each card has one short kicker with an icon ("Complete the sentence", "Listen to a scene", "Find it in the sentence", "Real speed", "Culture note", "Echo"); the instruction sentence, the guess-first line and the word-pieces caption ("Easier step …", ADR-0047) open behind a small ⓘ next to it. The target-language sentence is the largest thing on the card and centred; its tools are round icon buttons under it (meaning, pattern tip, memory hook — each still a hint). The answer dock sits at the bottom: word pieces as rounded chips, then one big primary **Check** (= sure) with a compact **Not sure** beside it, then small pills with an icon and a word or two (**Pieces / Type**, **Don't know**). Listening and floor steps are a row of small icons (the current one lit) and the big round speaker is the main control; feedback and new-item cards use two small round speakers (Listen, Slower). Every control keeps its full accessible name. **Feedback:** a right answer shows the ✓ stamp, the praise word as the headline (ADR-0080; the panel is still named "✓ Right") and the sentence with its speakers — the meaning, other accepted forms, variety notes and "see you in about N days" fold under **More**; a miss keeps "Not this time" on the amber panel, shows **the right answer big**, "Your answer: …" small and the sentence, folds the meaning, variety notes and the memory hook under **Why?**, and keeps "I was right" one tap away; a "Right — mind the …" slip keeps that headline and its "You wrote … — it is written …" line in view. **Sting:** each new card (not the first card, not an opening scene) arrives with a short sting whose pitch rises with the lesson's progress (§8).

**Addendum 4 (ADR-0090, 18 Dec 2026), polish after the beginner walk-through.** One main-button style on every card (sentence case like Check) and one word, **Next**, for going on. The sticky big button is an opaque dock down to the screen edge. After Can't listen the reading card says **Read** and asks "What does it mean?"; the natural-speed moment in text-first mode says Read. The opener's result keeps verdict, line and meaning; Say it is one mic button + Can't speak with its sentences and the setup link behind ⓘ; the scene of the day folds under More. The new-item card: short label, one meaning line, the example; the full name, second gloss, variety notes, hook, culture and "Fact not re-checked" under More. The keyboard hint shows only with a fine pointer that hovers on a ≥ 600 px screen. Accent keys: equal columns, no sideways scroll, one row while keys stay ≥ 34 px wide (44 px tall), else the fewest even rows.

**Addendum 5 (ADR-0092, 18 Dec 2026), after the second walk-through.** Copy the line with pieces says "Build the line.", keeps the line to copy and the built line pinned together under the top bar, lets the pieces bank grow (no inner scroll, no gaps; compact on small phones so the card fits) with only Check and the Type pill docked, and after Check keeps the built or typed line on the card, read-only. The lesson top bar is opaque and above every docked part. A text-first opener is headed "Read a scene". The natural-speed moment as text leads with one short passage (≤ 40 tokens, else its first sentences); the rest of the planned text is under More. Every pill's accessible name starts with its visible word (en, de, zh). A notice step for a cue marked `find` says "Find: <pattern>". A new-item card whose form is notation (N1はN2です) leads with the plain meaning; the notation is under More. The lesson skeleton shows the little train and "Getting your train ready…".

**Addendum 2 (4 Dec 2026), lesson comforts.** The target-language sentence is the largest thing on the card. Enter checks ("sure") and Enter again goes on; the answer field keeps focus after a hint. The answer row and the feedback panel sit above the on-screen keyboard (CSS variable `--kb`, set by the providers' `trackKeyboardInset` from `visualViewport`). **Listen** and **slow replay** (0.75×) are always the first controls of a card that has a clip. A shown target-language sentence (new-item example, feedback, immersion-floor lines) is tappable word by word and opens the reader's lookup sheet; never while an answer is pending (§1, golden rule 6). The finish screen counts minutes exactly like Today's ring and says "1 minute" / "< 1".

### 3.4 Placement probing
(M2a ships the minimal version described in onboarding step 8: same item screen and controls, no length choice, no yes/no check, result = the two rulers. The full version below arrives in M4.)
One item at a time, production formats by default, a visible "I don't know" (no penalty), "I know this" and "Show me easier" controls, a time bar (soft). Lengths 10 / 20 / 40 minutes. Optional 3-minute yes/no vocabulary check with made-up words (ALGORITHMS §26.7; also offered monthly, never forced; result "≈ 6,000–7,500 words (estimate)"). Result: per-skill ruler with milestone ticks (official CEFR ranges) and uncertainty, gap list, suggested profile; "This is a starting guess; the app keeps adjusting."

### 3.4b Jump-ahead challenge ("no cut-off at levels")
Every cluster, milestone band and single unit page — including ones far above the learner's frontier — has **"Test me out of this"** (ALGORITHMS §26.2): 10–15 mixed items across skills (production and listening), no headers, no timer. Pass (≥ 80 % correct and sure) → "Welcome to this level. These items are on probation for two weeks."; fail → "Not yet — these are the ones to look at" with the list. Any unit can also simply be opened and studied (soft prerequisites, bridge card).

### 3.5 Reader (pack texts, PD originals, retellings, pasted text)
- Toolbar: text size, reading-aid mode (pack-specific: furigana always/tap/never/auto-known; IPA; liaison marks; stress marks), audio (reading-while-listening, sentence highlight), focus, "how natives say it" toggle for dialogues.
- Tap a word → bottom-sheet lookup (pack dictionary, deinflection) with [▶] [+ capture] [✓ known]; long-press sentence → translation in support language.
- **Word sheet (ADR-0052, Proposed):** dictionary form in large type with the reading aid over it; reading; status chip (new / learning / known, from evidence only) and level ("≈" when estimated); the form in the text; part of speech; meaning in the support language; facts (gender, plural, tense and person); "How this form is built"; an example from our own texts with its translation; characters (readings and words from our texts); source line (AI-drafted entries are labelled); ▶ sentence clip, ▶ word through an on-device voice when there is one; "+ Add to my words". Closes with ✕, Escape, the backdrop or a swipe down on the handle. Reading-aid switch: Show all / Smart / None, remembered per language. The same tap words work in story lines and lesson sentences; in lessons only where no answer is pending (feedback, new-item example, immersion-floor lines).
- Coverage badge before opening ("≈ 96 % known · standard"), from CoverageEstimator.
- Inline culture notes: a small marker at the end of the anchored dialogue line; tap → note card (counts as culture touch).
- PD originals show the credit block and "public domain" note; retellings are labelled "retelling inspired by …".
- **Paste mode**: paste TL text (tokenised locally) for tap-lookup and capture. Word blending of a known-language article is **[P]** (ALGORITHMS §25).


**As built (ADR-0074, owner 10 Dec 2026).** Texts with sentences are shown one sentence per line; each sentence's translation appears directly under it on a tap of its translate button (or all at once with "Show translation"). A tapped word opens a small card under its sentence with Word and Grammar tabs; "More about this word" opens the full word sheet.

### 3.6 Listening, dictation, shadowing
- Listening player: speed 0.75–1.25×, loop sentence, A–B repeat, reveal ladder (no text → TL transcript → support translation); transcript hidden until first listen ends.
- Dictation: type what you hear; diff with normalisation; error classes (contraction, segmentation, homophone, accent).
- Shadowing: model ▶, slow, loop, hold-to-record; waveform/pitch overlay (PitchyScorer) for packs with prosody `full`; qualitative feedback (✓ / ✓✓ / ✓✓✓), never a percentage gate. Recordings stay local.

### 3.7 Writing coach
Task card (situation + register target) → editor with accent bar / IME-safe input, word count → [Get feedback] (needs an LLM provider; otherwise [Compare with model answer]) → feedback ladder (PROMPTS §2): step 1 hints on underlined spans → learner edits → step 2 rule → step 3 explicit correction → natural rewrite + register slider ("formal ⟵ you ⟶ casual") → errors to error bank (learner sees "3 items added to your practice").

### 3.8 AI conversation
- Scenario cards ("cartes du jour") with persona, register, goal; push-to-talk or typing; STT transcript editable before send.
- Bubbles follow the world's bubble skin; text uses the text font; every word tappable for lookup; ruby per message for packs with reading aids.
- [How would a native say that?] on each learner line; [Finish & get feedback] → report (goal reached, register report lines, corrections, words wanted → capture inbox).
- Visible "talking to: <provider>" chip; first-use consent sheet (PROMPTS §0.1).

### 3.8a Built-in partner and "How do I say…?" (ADR-0093)
- Entry: the first card on `#/talk` ("Talk with your partner", works offline, nothing asks for a key or a model) and a second card "How do I say…?" on `#/write` and `#/talk`.
- A talk: a person-like illustrated partner (hair, face, shoulders; blinks, moves its mouth while the clip plays, turns its head a few degrees towards a touch; reduced motion switches the movement off), the situation and the goal, then one partner line at a time with sound first. While a clip plays the text is behind "Show subtitles"; with no sound the text is shown; "Meaning" is one tap; tap-a-word opens the normal word sheet. The reply goes in a text box (accent bar, the normal speak box for dictation).
- **Nothing is suggested at the start of a turn** (no reply, no list, no chips). Help in steps only when stuck (≈ 10 s without input, or a reply the partner did not understand, or the small "I'm stuck" button, one step at a time): 1) the partner says it again, 2) the first word or two, 3) a whole line, marked "with help" (not counted as said on one's own); "Move on" only after step 3. "Did you mean this?" appears for a near match.
- End: the goal, lines said alone / with help, at most three gentle notes. No score, no streak, no red; no review evidence.
- "How do I say…?": write what you want to say in your own language; up to three real course sentences with sound and tap-a-word; the first use shows "Getting ready: n sentences read…" while the index builds in short slices.
- 44 px targets, 320 px wide, day and night, en / de / zh; all chunks load lazily and are not in the install precache.

### 3.8b Chat freely (ADR-0098)
- Entry: the **first card** of `#/partner` ("Chat freely", with the pack's story guide: Carmen, Margaux, Haruko), above the dialogue cards; route `#/partner/chat?lang=`. Nothing asks for a key or a model.
- The same person and the same style as the partner (the guide's current avatar `lookFor(guideId)` until the painted travel-poster portraits arrive; the runner exposes `guideId` for them). One short line says what answers: "Prepared small talk. Works offline, no key." (built in, starts at once for everyone), "AI chat on your device. It may be wrong." (a ready on-device model) or "AI chat with your own key. It may be wrong." (own cloud key with consent already given). A tap on "Details" explains in two sentences. Quiet row only when the built-in answers: "For a real AI chat, set one up in Settings › AI." (one link, no nagging, never the recommended default). When the on-device model could be downloaded, one quiet line offers it **with its size** ("about N MB, downloaded once", or "the size is set by your browser"); never a blocker.
- A model writes the replies when one is ready; the built-in small talk takes over for that turn, with one muted line, whenever the model is missing, too slow (9 s), offline, over its limit or its reply fails the checks (≤ 3 short sentences, ends with a question, target language, no markup, link, emoji or repeat); after two failures in a row it stops waiting for the model for the rest of the chat. Model lines carry "AI, may be wrong" and have no translation (tap a word still works).
- Voice first (clips for prepared lines, the browser voice for model and slot lines), subtitles switch, "Meaning" on tap, tap-a-word with the normal word sheet (saving a word is the only thing that keeps anything), help in steps exactly as in the partner and **nothing suggested up front** (step 1 she says it again, step 2 the first words, step 3 one possible reply from the prepared phrases of the topic, in a model chat too), text or speech in, "New topic" and "Finish". "Written by AI, not yet checked" on the intro.
- End: the whole chat to read, lines on your own and with help, the note that it was not saved. No score, no streak, no FSRS, no mastery, no review evidence. The chat exists in memory only and is gone when the screen closes.
- Runner interface (`PartnerRunner`, core/tutor): `say()`, `hear(line)` (may be async), `help(step)`, `end()`, `ended`, implemented by `DialogueRunner`, `ChatEngine` and `ChatModel`, so a later spoken video call can drive any of them; `ChatEngine.guideId` names the story guide whose portrait it should show.

### 3.8c The call (ADR-0104)
- Entry: `#/partner` (Practice's call button, the Talk list's first card). Full screen without the tab bar, a column of at most 520 px. The portrait runs edge to edge at the top (the pack's `portrait` kit: painted poster figure, a small 3D turn from a depth map, breathing, blinking, a moving mouth); over it the guide's name (left), a Back button before the call, and the call time (right) during it. Almost no text.
- **Before the call:** the role in one line, one short honest line the first time only ("<name> is a character with prepared lines, not a real person."), one gold button "Call <name>", one quiet row "Situations" (`#/partner/situations`: the prepared dialogues) and one quiet row "How <name> answers" (engine line, details, the on-device model download, the link to Settings › AI).
- **During the call:** below the portrait only the lines the learner needs: a calm note when subtitles came on by themselves, what she said when subtitles are on (tap: its meaning), a danger line with its meaning always as text, what was understood from speech (tap to correct, sent after 2.5 s), the help (see below); then **Speak** (gold), a row **Type · Subtitles · Hang up**, and one quiet row "I'm stuck" and "New topic". Subtitles are off at first; with no sound (no clip, no voice, the platform refused) they are on and one calm line says why.
- **Help** is core `HelpSteps` (ADR-0093): nothing is suggested at the start of a turn; after about 10 s of silence (counted from the end of her speech; not while the learner speaks or a model thinks), or on "I'm stuck", one step at a time: she says it again more slowly, then the first word or two, then a whole line marked "with help". Starting to type or speak starts the wait again.
- **Speak** uses the existing speech route (ADR-0055): a recogniser the learner enabled (browser, on-device, own provider); with none (iPhone Home Screen app) it opens the text version with one calm line and a link to set speaking up. **Type** is the text version: the message list (tap a word, meaning on a tap), the input with the accent bar, Send, Voice (back to the call), Hang up, "I'm stuck", "New topic".
- **After the call** one short end: what was talked about, up to three of her lines worth keeping (tap a word to keep it), "Call <name> again", the call to read one tap away, Done. No score, no counts, no streak; nothing is saved, no mastery (ADR-0093 §5).
- Reduced motion: a still portrait. No WebGL: the same picture on a 2D canvas. The picture cannot be fetched (offline before the first call): the drawn guide portrait, the talk works. Drawing stops when idle and while the app is in the background; voice, microphone and the graphics context are released on leaving. 44 px targets, 320 px wide, the keyboard never covers the input or the last line (`--kb`), live region for the subtitles, day and night, en / de / zh.

### 3.9 Watch Library (YouTube and others are a library)
List of items the learner added (URL + own label + level/topic tags + moments). Item page: [Open in YouTube] (deep link to the app/site, ADR-0012), timestamps "save moment" with notes, mined sentences typed or dictated by the learner (→ capture inbox), input-minutes logger ("I watched ≈ 25 min"; shown on Progress beside the natural-speed minutes, never counted as the floor slot). Seed suggestions from the pack media canon (links only). No embeds, no thumbnails fetched, no API.

### 3.10 Capture inbox
Captured words/phrases with source; actions: add (creates `mined`/`captured` unit with the captured sentence as first context), dismiss, edit. Batch "add all".

### 3.11 Progress (world-skinned, same data in every world)

> **ADR-0100 (22 Dec 2026) supersedes the layout below:** Me is (1) a 3D town, one house, tree or lamp per word or pattern met, stable places, tap to see and hear the word, new ones rise once, a list of the words for screen readers; (2) the big number, the next badge and a bar; (3) rows Collection (badges, passport, finds, picture tiles), Level (days, rulers, counts, focus, "Test me out"), Languages (more than one only) and Settings. Content of the cards below is unchanged, only folded.
>
> **ADR-0107 (23 Dec 2026):** the town is the top of a poster card, no longer edge to edge, and Me has the same title and card style as the other tabs.


*ADR-0089:* one "Test me out" (the next level) folded under More; no internal codes in the focus list; one heading style.
- **Skill rulers**: the frontier position per skill (θ − skill offset, ALGORITHMS §6.5) on the 0–100 scale with milestone ticks from the pack carrying the official CEFR range ("≈ N2 (B1–B2)", "≈ N3 (A2–B1)", "≈ B1"), uncertainty band, and the expected-hours range to the next milestone (transfer profile; "estimate").
- **Mastered** (productive) and **mastered for reading/listening**, with "needs refresh: n" beside them; **Speaking** as a separate track ("self-checked" / "verified"); honest-mastery audit rate (with n); learning (incl. "needs more example sentences"), known (unverified); calibration line ("When you say *sure*, you are right 93 % of the time").
- **Grammar map** colours: a unit is coloured "strong" at K ≥ 0.75 — a display threshold, not mastery (F-19).
- **Vocabulary size** estimate from the latest yes/no test (range, date).
- **Input/output hours**, four-strand balance this week vs target, eyes-free minutes; natural-speed minutes with their source (TTS / human / public-domain recording) and, beside them, logged Watch Library minutes (never counted as the floor slot).
- **Passport** (ADR-0056 phase 4): every place visited in the current language with its stamp, "First visit … · last visit …" and "Visits: n", and the note that a stamp means "I was there" and mastery is counted above it; nothing for a pack without journey data.
- **Milestones** (ADR-0081): one badge per reached milestone of the language ("25 known", "10 met"), from the same honest counters as above, placed above the passport; a badge stays once reached, also when a count later dips. Before the first one: "Your first milestone comes when you have met 10 words and grammar points."
- **Progress metaphor** (pack): stamp book / carnet / mosaic / … with collectibles (cumulative).
- **Design A (ADR-0083):** the practice trail is one big number of days practised with seven bars for the last week (the sentences stay for screen readers); the passport is a page of stamps with "×n" for repeat visits (dates and visits in words for screen readers); the milestone explanation sits behind the info button; **Your finds** — the surprise chest's album (postcards and tiles, "×n" for doubles) — sits above the metaphor; empty: "Fill your daily ring and a surprise chest appears on the rail.".
- **Culture can-dos** ladder (Notice → Name → Explain → Compare → Mediate) and "future me" card.
- **Error profile**: top tags this month with trend; interference meter per source language ("French influence on Spanish: 4 per 100 productions").
- Plateau message (if active): "Time for a new challenge?" with the chosen actions.

### 3.12 Culture shelf and seasonal calendar
Shelf of capsules seen (by strand, 3P colour), poems, proverbs; calendar view for the region (by default the language's own region(s) from the pack, else the learner's remembered choice, which may be the device region — ADR-0057) with upcoming events and archive (nothing locked by date; a date in another year than today shows its year; when a manually chosen region has no event in the pack, a calm hint names the pack's regions and no empty heading is shown); per-language toggle "calendar skin on/off".

### 3.13 Story season
Season card (cover from world ornaments), chapter list (open/done/skipped; never locked by time), chapter page: audio episode (opens commute player), reading scene (reader), speaking scene, curiosity hook; [Skip to scene] always available. Dialogue-wave status is [P].

### 3.14 Quests and games
Quest board: ≤ 3 optional quests per week; accept/ignore; no debt. Games: typed word games (wordle-like, crossword from known items, speed round over items with R ≥ 0.9), branching visual-novel dialogue with production responses. Games log events with their format's evidence rules (speed round never mastery-eligible).

### 3.15 Mock-Exam room
Framework-shaped sets (pack `examFrameworks`), timed or untimed "practice raid", result as a skill map. Banner: "Exam practice does not change your reviews or mastery" (ADR-0005). Only frameworks whose official sample papers the owner has checked manually are offered (F-34).

### 3.16 Settings
Sections: Profile & languages (repertoire, support languages, packs with **study / trial** role, self-rated level, profiles, deadlines, dial, slang, listening-first entry, contrast modules); Sessions / Study (**weekly goal: 2–7 days a week**, default 4, ADR-0081; default time/context, transit listen/screen default, cadence, "New items in the evening", interference cooldown info); Appearance (ADR-0048 addendum, owner decision 3 Dec 2026: **only the sound-effects switch** — "Sound effects", **on by default** since ADR-0080; a choice the learner makes is remembered; **ADR-0085 (18 Dec 2026): "Day or night" — Day / Night / Auto (default Auto = follow the phone), the same choice as the Journal's sun/moon button**; the world follows the language in use, high contrast and reduced motion follow the operating system, and older stored appearance choices are ignored; text size follows the OS text size); Audio & offline (download shards with sizes, storage used/quota, persistence status); AI & speech providers (**ADR-0066, on top:** two switches — "On-device AI: on" (default on where the browser has a built-in model; status line ready / "Get on-device AI" with progress / downloading / "Not available on this device", then disabled) and "Cloud AI: on" (usable once a key is saved, then on) — the guided "Get a free AI key (2 min)" step (what is sent and to whom, link to the provider's key page, passphrase, paste, "Save and allow", "Test (one tiny request)", "Not now"), and one line on the priority (short tasks on-device first, long ones cloud first); below, per kind: chain order — suggested Mistral → Groq; keys; test connection; data-use notes; "free tier may train on your text" badges; "terms checked on <date>" with a link per provider; Gemini shows "Google's API terms allow only paid use for apps offered to users in the EEA, Switzerland or the UK — use a paid key"; speech: Groq Whisper key, the **speech-recognition check** per pack); Privacy (network request log, hidden items, error log, delete all data); Backup (export, import, last backup date; Gist sync is [P]); About.

**My languages** (`#/languages`, ADR-0048; from Me, Settings and the Today "+"): one card per active language (role pills Learn it / Just try it, "Check my level", "Stop studying"), a "+ Add a language" sheet with the onboarding cards and level pills (content installs through the existing ensure-content path), and a "Paused" list with "Study again". "Stop studying" asks in a sheet and sets the language inactive; no data is deleted. The last active language cannot be stopped. Settings itself lists My languages and About as rows; Appearance adds **Day or night** (ADR-0085) and **Sound effects** (on by default, ADR-0080).

**Addendum 4 (ADR-0090, 18 Dec 2026).** The Sound effects explanation sits behind the section's ⓘ; "Languages you know" has no subtitle and its intro is behind the screen's ⓘ. Daily and weekly goal use the same wrapping pills here and in the Journal's sheets (nothing clips at 320 px in German).

**Addendum 3 (ADR-0087, 18 Dec 2026).** Section headers and controls only: each setting's explanation (app language, weekly goal, evening items, word pieces, romanisation) opens behind an ⓘ at the row's end, the AI & speech one beside its section heading; "Data is kept by the browser" sits behind the Backup heading's ⓘ, while the "may clear data" warning stays in view.

**Addendum 2 (4 Dec 2026).** Settings is grouped list rows (icon · title · subtitle · chevron) and switches; saved choices confirm with a toast; "Export" comes before "Delete all data", which is a quiet link that opens a confirmation sheet. The network log and About are rows. "Stop studying" on My languages confirms with a toast that offers **Undo**. About shows CREDITS as formatted text (headings, lists, bold), never raw Markdown, and fits 390 px without sideways scrolling.

### 3.17 About
App version, pack versions, provenance summary per pack ("AI-assisted, reviewed: 12 %; AI-drafted, unreviewed: 88 %"), the content ceiling per pack ("≈ B2 now"), CREDITS and NOTICE rendered, JMdict/EDRDG and other required attributions, VOICEVOX character credits, licence texts, DESIGN_PROVENANCE link.

### 3.18 Trip (`#/learn/:lang`, ADR-0056 phase 4; replaces the ADR-0048 Path map)

> **ADR-0100 (22 Dec 2026) supersedes the map below:** the Trip is a 3D window (the two stops of the leg the Journal's train is on, the train at the same spot — ADR-0100 addendum, 23 Dec 2026; the departure has no place page; "in N" only on the city that opens next), "Opens next: {city} · n of 30 words" (about the next city that opens, which need not be in the picture), a bar, the one gold Board button, and one folded row "All stops" holding the city list, the second line, the course steps, the chapter and the bookshop. Tapping an island opens that place. Without WebGL the isometric picture stands in.
>
> **ADR-0107 (23 Dec 2026)** changes the look, not the content: the 3D window is the top of the Trip's poster card, in quiet water and sky, and the gold Board button (the same as the Journal's) is on the first screen.

A tab screen: the title ("Your trip") and one line naming the pack's rail line ("Places along the … Nothing is locked."). Then:
1. **The trip map** in the window frame: one rail line from the pack's departure station through its places in pack order, drawn with the isometric kit (a station per stop, the train at today's stop, a few trees; no image files; the layout is generic, packs give no coordinates). The stop names in the target language sit over the picture; for screen readers the map is one image whose label lists the stops and their states.
2. **The stops** as a list on one line: the departure (label "Departure"), then each place as a button — city (reader's language, header type), city and place in the target language, "Visits: n" once visited, and its state in words: **Today's trip** (the Journal's rule for today's place), **Visited**, **Open — go any time**. **Nothing is locked**; there is no locked or "missed" state. A place opens its place screen (§3.2) with the Journal's remembered time and sound.
2a. **The story** (ADR-0062; a pack with story data): above the map "Chapter 1 of 4 · <goal>" and what closes it ("2 more visits to Valencia close this chapter; then the clue points to Barcelona."); each stop names its chapter ("Chapter 1 · Visits: 1 of 3", "Closed", "Coming"); a separate line names its second journal. Never a lock or deadline.
3. **Continue**: one main button, a **normal mixed session** (ALGORITHMS §8.1 rule 6) at today's place.
4. **Station bookshop**: one row into the Library of the current language (the Journal keeps the kiosk, §3.2 item 5a).
5. **Units** (ADR-0089; was "Along the line"; each group is named by its first units, "Part n" when unnamed): the course in order — up to 8 units a step, five steps a chapter ("3 / 5 mastered"); chapters fold, the one with the next step is open. Step states are honest and come from the mastery fold (ALGORITHMS §8): new, learning, mastered, needs refresh, always in words; the next step is marked "Next". A step opens a sheet with its units (state per unit), a note that practice is a mixed session, ▶ Practise, and "Test me out of this" (the jump-ahead challenge, §3.4b). Never a single-topic lesson.
*ADR-0091 (Fable item 5):* the units are grouped by the pack's Library level bands first (A1 before A2 …), in course order
inside a band (a group or part never straddles two bands); only the part with the next group shows ("A1 · Part 2",
"3 / 5 mastered"), every other part is behind **All units**; groups are named by short glosses (two at most, never the
syllabus line); the unit sheet's title is one line; the "Next" label is dropped below 380 px (the thick border marks it).
A pack without journey data shows items 3–5 only. Trial packs have no trip (ADR-0029). No counts of what is "due", no red, no streaks.
Design A (ADR-0083): the Trip keeps this map and list; its "Today's trip" and the Journal's next stop and rail follow the same rule (the story chapter's place, else today's place).

### 3.19 Practice (`#/practice`, ADR-0048, ADR-0101)
The tab opens on the **Revise deck** (§3.19a, embedded: same round and rules, drawn in the tab; no close button, no "Stop here", the phone keyboard does not open by itself, nothing is written before the first answer): beside the language pill the **level pill** (ADR-0108, §3.19a; same shape, 44 px; hidden for a pack without levels), title **Revise**, five dots, a 3D deck (ADR-0107: a real stack of thick paper cards, up to three under the top one, fewer as the round goes on; the card turns over, the next comes up from the stack, a drag on an empty part tilts it, not with reduced motion), the answer area and the lesson card's Check row. With nothing met, or nothing worth revising now: one friendly line and one gold button to the next lesson (and, with nothing met, a quiet "Revise a level" that opens the level sheet). The ⓘ has one sentence about levels. End: "3 of 5 from memory", one real fact, "5 more". Below it two buttons, **Call <guide name from the pack>** (opens the built-in partner's talk list until a call screen exists; one constant) and **Listen** (the episode player), then one row **More** that unfolds every other way to practise in four groups: *Read and listen* (Read & listen, Story where the pack has one, Save words, Culture, Calendar where the pack has one), *Speak and write* (Talks, How do I say, Write & talk where the pack has writing tasks), *Look again* (Mistakes, By level, Quiz where the pack has quiz data, Script drills where the pack has a script course, Exam), *Play* (Quests). Poster look (ADR-0101, `ui/worlds/poster.css`). Strings in `i18n/shelf*.ts`.

**Grammar quiz** (`#/quiz/<lang>`, ADR-0061; only for packs with quiz data): a short round of 8 questions mixing the five types (choose the grammar, which nuance fits, sentence order ★, particle / small word, spot the mistake) over grammar points the learner has met; full-screen lesson shell with "3 / 8" (no score). Options are large buttons; ★ ordering taps pieces onto the line (tap a placed piece to return it) and Check; spot-the-mistake taps a whole word. After each answer the calm feedback panel ("Right" / "Not quite" in amber) shows the right answer and the explanation in the app language (target-language text with `lang`). A one-line note says the quiz counts a little toward reviews and never toward mastery. The end screen says "6 of 8 right" without colour judgement and offers another round. Never in sessions, the commute player or car mode. Keyboard: Tab / Enter on every option and piece; the ja IME rules apply where text is typed (no typing here).

**Your mistakes** (`#/mistakes/<lang>`, ADR-0064, ALGORITHMS §13a): a calm list of typed misses from the last four weeks, derived from the review log, grouped per grammar point or word, newest first. Each group shows the point (app language or TL with `lang`), the why (the unit's pattern tip or meaning in the app language), and for up to three misses the sentence with the answer marked, "Your answer: …" and the answer line with every accepted form. A group drops into **Got it since** (✓, names only) once each miss was answered right on its own in another sentence. No counts, dates, red or "overdue"; an empty list says so plainly. One primary button **Practise these** (note: new sentences, never the one missed; counts like normal practice) starts a round in the lesson shell: each open point once in another context, typed recall with Check / Check — I'm not sure, "Show the pattern" as a hint, the calm feedback panel, "I was right" and the rescue sheet as in lessons. The end screen: "That's the round.", a one-line note (mastery still needs spaced recalls in mixed practice; or, for a one-topic round, that it trains but does not count toward mastery), Practise again, Close.

**Practise by level** (`#/levels/<lang>`): one card per level of the pack's Library with the level actions (§3.17a), the first of them **Revise N2** (the level round of §3.19a; also on the Library's level view; closing returns there).

### 3.19a Revise (`#/revise/:lang?from=<local path>`, ADR-0096)
A quick, calm round of **five** typed recalls over every word and pattern the learner has met, weakest first (ALGORITHMS §13a). Entry: the Practice tab itself (ADR-0101: it opens on the first card; the full-screen route stays as a link target); the Library and the Journal are unchanged. It opens on the first card: no set-up screen. Top bar: ✕, the title, **five dots** (they fill as each item gets its first answer, in the OK colour when it came from memory and the amber one when it comes back soon; never red), ⓘ (what the round is and that it never counts towards mastery).
- **Card:** the lesson recall card (§3.3) unchanged: typed recall, "Not sure", "I don't know", "Show the pattern", word pieces under the ADR-0047 rule, accent bar; a composing Enter (Japanese, Chinese) never submits.
- **Turn:** after Check the card turns over (CSS 3D `rotateY`, no library, about 0.45 s in total; with the system's or the app's reduced motion there is no turn, the back replaces the front at once). The back shows **From memory** (right, typed, no hint, sure) or **It comes back soon** (anything else), the sentence in the target language with the answer in it, your answer and the right form after a miss, and says the sentence once when the device has a voice (▶ "Hear it again"). One primary **Next**.
- **A miss** returns once later in the round (about three cards on), in another sentence, tagged "Once more"; it adds no dot. The miss counts like any (no new same-day lapse rule).
- **End:** "4 of 5 from memory", one real before/after fact from the memory data in plain words (which word had how much chance of coming back and how long it should now hold; absent when nothing was recalled from memory), one primary **5 more** (the count the next round really has), and a quiet **Stop here** (back where the learner came from). No streak, no loss, nothing owed. When nothing is worth revising, the screen says so honestly and offers **Go to the next lesson**; strong items are never drilled to fill the round.
- **A level (ADR-0108, `?level=<label>`, unknown = all levels):** the level pill opens the language pill's kind of sheet: "All levels" (hint: what you have met so far), then one row per level of the pack with "23 of 412 learned" (the Library's own states). A tap closes the sheet and shows that level's first card; no set-up, no confirm. Remembered per language (setting `reviseLevel:<lang>`; the full-screen route takes the level from its address). The full-screen title is "Revise N2". While a round loads, the deck's quiet placeholder. A unit no lesson has taught: the turned card says **You know it**, **Right. Once more another day** (pieces, a hint or not sure) or **It comes back** (missed); pieces are offered as for a new item. The end adds one line with a thin meter, "N2 · 23 of 412 learned"; no fact line without card values. A level with nothing left: one line and the levels to choose from. After an answer **Next stays on screen** (docked above the tab bar; the turned card scrolls under it).
- Strings en/de/zh in `i18n/revise*.ts` (loaded with the route); 44 px targets; 320 × 640 with the keyboard; day and night.
- **Where rounds and tests close (review of 22 Dec 2026):** a screen that starts a level round, the level quiz or the level test passes its own path as `?from=`; close, "End session" and "Stop here" return there (Practice → levels stays in Practice; the Library stays in the Library; Progress remains the default for a test started there).

### 3.17a Library (ADR-0049 Proposed)
A dictionary of the pack's curriculum, joined with the learner's own evidence. It is a top-level screen (a bottom tab in the app shell); detail pages have Back. Generic: everything comes from the pack's `library` capability, and nothing in the UI names a language or a level.
- **Shelf** (`#/library/:lang`, ADR-0101, poster look): the tab opens on a card (ADR-0107) whose picture is a shelf of solid CSS 3D books (page block, side and ink outline, standing on a board, the sky behind them as on the Trip, day and night), with a **Words | Grammar** switch: one book per word topic (names in the app language from the pack's `domainGloss`, easiest first) or per grammar level, each filled as far as its items are learned; the shelf scrolls sideways inside itself. The tapped book comes forward; under the shelf, as the card's head, its name and "5 of 9 learned" (ⓘ explains it); below the card its items as chips (learned solid, the rest dashed; grammar by short plain meaning), 24 at a time then "More". A tapped chip is said in a real practice sentence with its recording, the word marked, its meaning and one link to the page (single-word recordings do not exist yet). **Search** is one search over words and grammar: form, reading, romaji where the pack has a romaniser, meaning in any language. Rows under the shelf: **Read something** (corner, with the count of fitting texts), **Levels, quiz and tests** (the list below), Can-do list, Mistakes, the writing-system guide where the pack has one. Opening reads only the library; sentence data is read when a word is tapped.
- **List** (`#/library/:lang?view=list&tab=&level=&q=&group=`; any of these parameters opens it; the filters stay in the URL, so Back from a detail page keeps them), the former index: language pills (enabled packs that have a library), a segmented **Grammar | Vocabulary | Can-do** switch (German "Ich kann"; the three shrink and wrap between words at 320 px, ADR-0090), a search box (form, word, reading, example, meaning in any support language; accents folded, other scripts kept), and **level chips** with the pack's own labels plus the manifest's `≈ CEFR` when it differs ("N2 ≈ B1–B2"). One bar per level (or one for the chosen level) shows real counts only: "12 of 40 learning · 3 mastered", needs-refresh and in-course counts beside it. Searching covers every level.
- **Grammar list**: by level, then cluster; each card shows the form, a short meaning in the first support language that has one, and a status badge. A chevron opens the example inline.
- **Vocabulary list**: by frequency band (labelled as an estimate) or by topic; each card shows the lemma (pack typography, `lang` set), the reading if the pack has one, the meaning, the status, and ▶ (a practice-sentence clip) when the build has one.
- **Can-do**: the curriculum's can-do statements by level and skill (reference only; nothing is tested here).
- **Status words** (from the §8.4 fold, same as Progress): *not in your course yet* (not a pack unit), *new*, *learning*, *mastered*, *needs refresh*. Each has a badge with an icon and a text, never colour alone, never red. Detail pages explain the status in plain words, using the real mastery rule.
- **Grammar detail**: form and meaning, the curriculum example (TL `lang`) with its translation, up to 3 of the unit's **practice** contexts (never held-out ones) with ▶ when a clip exists, "watch out" (common error), "compare", "often confused with", **Builds on** / **Leads to** links, related can-dos, the status card, the "AI-drafted, not yet reviewed" note, and **one primary action**: *Practise now* (a normal session; the note says extra practice does not count as mastery by itself). For a unit not met yet, a secondary link offers the jump-ahead challenge (§3.4b) for its level band when one is open.
- **Word detail**: lemma, reading, meaning, badges (false friend for one of your languages, reading/listening only, register), band and topic, practice sentences, status, and one primary action: *Practise now* for course words, or *Capture to my words* (to the capture inbox, §3.10) for words not in the course.
- **Level actions** (ADR-0064): with one level chosen, the level card shows *Practise grammar*, *Practise vocabulary* (a round of up to 8 met units of that level, same shell as "Practise these"; when units of the level are not met yet, "Start new ones of this level in a lesson" opens a normal lesson limited to that level), *Grammar quiz* (the quiz limited to the level, packs with quiz data only) and *Test this level* (the jump-ahead challenge over the level's band, §3.4b), with one line saying the test never counts as mastery. With "All" chosen, a line asks to choose a level.
- **How we track this**: a fold-out with spaced repetition (FSRS) and the honest-mastery rule in plain words; no other numbers.
- **Motion**: content fades and slides in with a short stagger, chips pop, the section switch slides, level bars fill, cards expand, and a skeleton shows while loading. Everything uses the duration tokens; reduced motion (OS) and focus mode switch the motion and decoration off.
- **Loading**: the data, strings and styles load with the route (§10); only the "Library · {lang}" link (Home, Progress) is in the start-up bundle.

### 3.17b Library corner (ADR-0058 Proposed)
Easy reads and things to watch, for any pack that declares the `corner` capability (LANGUAGE_PACK_SPEC §3.17e). Reading and watching only: nothing here writes evidence, cards or mastery, and the screen says so once in its intro.
- **Entry**: a "Corner — easy reads and things to watch" card at the top of the Library index (also when the pack has no library). Routes: `#/library/:lang/corner?tab=news|youtube|film|anime&card=<id>`, `/corner/article/:id`, `/corner/own/:id`; Back goes to the Library index or the corner.
- **Tabs** News · YouTube · Film & series · Anime as chips; a tab the pack (and the learner's own articles) does not fill is hidden, and with one tab there is no tab row.
- **News**: the pack's articles by level (TL title with `lang`, title gloss, level and topic labels), then the **fetch panel**, then **Your AI articles** (dashed cards with "Written by your AI — check facts", level, topic, and a Delete button). Articles open in the shared reader view (§3.5): paragraphs kept, tap words and reading aids from the pack, ▶ per sentence and "Listen to all" where clips exist, translation; under the text the notes ("Words and phrases") and the open questions ("Think about it": answer in your head or out loud, then "Show a possible answer"; nothing graded or saved). Labels: level, topic, "AI-drafted, not yet reviewed · facts not re-checked". No listening/dictation/shadowing links (those belong to the reader list's texts).
- **Fetch panel** ("New articles from your AI"): level select (default: the learner's self-rated level when it is a pack level), optional topic field (≤ `CORNER.topicMaxChars`), one button "Fetch new articles". It goes through the AI gate (consent sheet once per provider, unlock). The help line says exactly what is sent (language, level, topic). With no provider set up: a calm note "New articles are written by an AI provider with your own key…" and a link "Open AI settings" (`#/settings/ai`); nothing is sent. Failure: "Your AI could not write articles just now…". AI articles in a pack that taps by build-time tokens show "Tap words and reading aids are not available in AI-written articles for this language."
- **Media cards**: kind and level labels, original title (TL `lang`), romanised and translated title where the pack has them, creator, description and "Why it helps" in the support language, a fold-out "Phrases for this one" (own example sentences, not quotes, with glosses), the **Open ↗** button with an accessible name naming the host ("Open … on youtube.com in your browser") and the line "Opens {host} in your browser. Nothing loads until you tap.", and "Link checked {date} · AI-drafted…". No images, thumbnails, embeds or prefetch; "Open" goes through the `ExternalLinks` port (new context, noopener, no referrer). `?card=<id>` scrolls to and outlines that card (used by the kiosk).
- **CornerKiosk** (mounted on the Journal home as the station kiosk, §3.2 item 5a): one card "From the corner · Easy read / Watch tip · {level}" with the TL title, a gloss or description and one button ("Read it" / "More in the corner"). Props: `lang`, `dayKey?`, `learnerLevel?`, `className?` (ADR-0058).
- **Look and motion**: Library tokens and components (cards, chips, headings), an ornament stripe on the entry, fetch panel and kiosk; staggered card entrance with the duration tokens; reduced motion switches it off. No red, no counts of unread items, no nagging.
- **Loading**: the corner is its own chunk inside the Library chunk; pack data loads on opening; only the kiosk's five strings are in the start-up catalog.

---

## 4. Worlds, tokens and theming

### 4.1 Root attributes (set before first paint by the bootstrap script from local settings)
`<html lang="<uiLang>" data-shell="journey" data-world="<packId|neutral>" data-mode="light|dark" data-motion="full|reduced" data-focus="off|on" data-calm="off|on" data-contrast="normal|high">`. ADR-0056: the pre-paint script also puts the journey colours last used on the root (`--jd-*` day, `--jn-*` night, `--sd-*` / `--sn-*` scenes, and the pack's reading type `--font-text --lh-text --fs-reading`; stored by the appearance adapter under `lingua-worlds:shell-skin`, custom properties with plain values only) and sets `<meta name="theme-color">` to the page colour of the mode; `ui/tokens/train.css` (first stylesheet) maps them onto the §4.2 tokens, so no other colours flash at start. **ADR-0085:** `data-mode` is the learner's day/night choice (`train` in `lingua-worlds:appearance`: `day` → `light`, `night` → `dark`, `auto` or none → the phone's colour scheme; core `trainMode`); the pre-paint script applies the same rule, so a chosen look never flashes the other one. The day train has a sunny sky behind the rail (sun, slow clouds), the night train faint stars (Journal and stamp moment only; `RailSky.tsx`; still under reduced motion and focus mode; none in high contrast). Content blocks carry their own `lang` attributes (TL, support language).

### 4.2 Token set (names fixed; W7b §6.2)
ADR-0048 addendum (owner decision, 3 Dec 2026): **one coherent cartoon look.** Shape, the shared type tokens and motion are defined once in `base.css`; a world defines only the colour tokens, its reading type (`--font-text --lh-text --fs-reading`) and its pattern. A world never overrides a shape, outline, shadow, UI/heading type or motion token (checked in `aa.test.ts`).
- Colour (every world, light and dark): `--c-bg --c-surface --c-surface-2 --c-text --c-text-muted --c-primary --c-on-primary --c-cta --c-on-cta --c-cta-edge --c-accent --c-on-accent --c-ok --c-retry --c-line --c-focus --c-ornament --c-ornament-2` (light and dark).
- Shape (base.css only): `--r-sm --r-md --r-lg --r-pill --bw --e-1 --e-2 --e-3 --frame-style` and the app-shell tokens `--r-btn --r-card --r-sheet --depth --bw-chunky`; elevation is a hard offset shadow in `--c-line-edge` (cartoon outline language).
- Type: `--font-display --font-script --font-ui --lh-heading --fs-body-min` (base.css only; rounded display face) and `--font-text --lh-text --fs-reading` (per pack: the reading face for the target language, §6; from the pack's journey data `reading`, base.css otherwise); global scale `--t-xs … --t-hero` and `--text-scale: 1 | 1.15 | 1.3 | 1.5`.
- Motion (base.css only): `--ease-world` (short bouncy spring), `--motion-energy` (1), durations `--d-instant 80ms --d-fast 140ms --d-base 240ms --d-slow 420ms --d-reward 900ms`, `--reward-style`.
- Spacing `--s-0 … --s-8` (4 px base). Z-layers: base 0 / sticky 10 / sheet 20 / toast 30 / modal 40.
- Neutral world (`data-world="neutral"`) for Settings/About when no pack is pinned.

### 4.3 Files
```
apps/web/src/ui/tokens/base.css            # world-neutral scales
apps/web/src/ui/tokens/modes.css           # reduced motion, focus, calm, high contrast, forced-colors
apps/web/src/ui/tokens/train.css           # ADR-0056 journey look: maps the pack's journey palettes onto the tokens
```
The pack colour themes of ADR-0014/ADR-0048 (`ja-sakura`, `fr-cafe`, `es-azulejo`) were removed on 9 Dec 2026 (owner decision; superseded by ADR-0056): colours and reading type come from the pack's journey data. One mascot per world until after the ES pilot. Only the active world's art (mascot, album) is loaded.

### 4.4 Mascots, collectibles, originality
- Mascot rig slots: `#body #head #eyes #mouth #brows #cheeks #prop-left #prop-right #accessory #fx #speech-anchor`; 6 expressions (neutral, happy, wow, oops-kind, thinking, sleepy); CSS classes `idle react-correct react-retry celebrate`; sizes 56 / 120 / 240 px; ≤ 10 KB; `aria-hidden`.
- Since ADR-0056 the mascot stands alone only on the welcome, empty states and About (no mascot lines; the ADR-0048 mascot copy was removed on 9 Dec 2026).
- Collectibles carry a micro-lesson on the back (phrase/proverb in TL + support gloss).
- **Surprise chest finds** (ADR-0083): a postcard of a pack place (its existing scene) or a tile of the pack's progress metaphor; the chest and the rail's night train are own SVG (DESIGN_PROVENANCE). Cosmetic only, kept per profile in the core settings (`chest`), shown in the Me album.
- Originality guard-rails (W7 §0.1): geometric primitives, no franchise resemblance, reverse-image check, `DESIGN_PROVENANCE.md` entry; AI imagery only for mood boards, then hand-redrawn SVG.

### 4.2a Design system (ADR-0048 addendum 2; `ui/tokens/system.css`, `ui/components/{Screen,Sheet,Kit,LangSwitch}.tsx`)
- **Spacing:** `--s-0 … --s-8` = 0 / 4 / 8 / 12 / 16 / 24 / 32 / 40 / 48 px. Blocks on a screen are 16 px apart; a section heading has 32 px above.
- **Type:** five steps `--t-xs 13 · --t-sm 15 · --t-md 16 · --t-lg 20 · --t-xl 28` px (× `--text-scale`); `--t-hero` (36 px) only for one displayed target-language word.
- **Screens:** `Screen hub` (the five tabs: switcher bar + scene header) or `Screen back` (Back + title). One primary button per screen (`.btn-primary`, full width, always the gold `--c-cta`, ADR-0089); other actions are rows or quiet links.
- **Card:** one style (`.card`, 16 px padding). **List row** (`Row` in a `RowGroup`): icon tile · title · subtitle · value · chevron, ≥ 60 px high. **Switch row** (`SwitchRow`) for every on/off choice.
- **Segmented control** (`Pills variant="seg"`): 2–5 short options on one line, equal columns; longer option sets use wrapping chips (`variant="wrap"`).
- **Sheet** for choices and confirmations; **toast** (`useToast`) for saved actions, one optional action ("Undo"), 3.2 s (6 s with an action), `role="status"`; **Skeleton** while loading (never the word "Loading…" as content).
- **Form controls** are styled once (text, password, select, textarea, switch, tick box `.check`); every control and stand-alone link is ≥ 44 px high.
- **Press feedback** is CSS only (`:active`), and every motion follows §8 (reduced motion: none).

### 4.5 World transitions
On language switch: mascot wave → `data-world` change after 120 ms → View Transitions cross-fade (or overlay fade in the new `--c-bg`) → pack transition style (`wipe | flip | fade`) ≤ 450 ms → `aria-live` "Español – world loaded"; reduced motion: instant cross-fade ≤ 80 ms.

---

## 5. Key components (`apps/web/src/ui/components`)

| Component | Props (abridged) | Rules |
|---|---|---|
| `TlText` | `text, lang, tokens?, aids?, natural?` | sets `lang`; applies `pack.text.typography.display` (display only); renders ruby/IPA/stress via pack reading aids; tap-to-lookup segments |
| `RubyText` | `segments, mode` | native `<ruby>`, `rt` 0.5–0.55 em, `user-select: none` on `rt`, reserved height in tap mode |
| `AnswerInput` | `pack, mode, onSubmit(sure: boolean)` | IME-safe (ignore Enter while composing / until `compositionend`), accent bar from `pack.input.accentBar` (equal columns, never a sideways scroll: one row while each key stays ≥ 34 px wide and 44 px tall, else the fewest even rows — ADR-0090; replaces the scrolling row of learner check round 6), `autocapitalize/autocorrect/spellcheck` off, `lang` attr |
| `SubmitPair` | `onSure, onUnsure, disabled` | two 56 px buttons, labelled text (not colour only) |
| `TaskRenderer` | `item, pack, onEvidence` | registry lookup by `TaskDef.renderer`; renderers never compute ratings |
| `ChoiceGrid` | `options, perception: true` | refuses to render if `perception` is false and not in Mock-Exam mode (dev assertion) |
| `NoticeSpans` | `context, targetSpan, meaning` | recognition step (ALGORITHMS §26.1): any span tappable, no options; logs exposure only |
| `SelfCompare` | `modelClip, onResult` | record → play mine / play model → "Matched" / "Not yet" (offline spoken route) |
| `ReviewFooter` | `review` | "AI-drafted, unreviewed" for unreviewed content |
| `AudioControls` | `clip, speeds, loop, ab` | uses `TTS`/player ports only |
| `RecorderButton` | `onBlob` | hold-to-record; mic permission explained; local only |
| `TipChip` | `unitId, tips, defaultSource` | one chip; "Tips for speakers of: [de ▾]" switcher; "may help / may interfere" wording |
| `CultureNoteMarker` | `noteId` | anchored to a dialogue line; opens a note card |
| `RegisterSlider` | `target, detected` | "formal ⟵ you ⟶ casual" |
| `NaturalToggle` | `careful, natural, audio` | swaps text and audio together |
| `SkillRuler` | `theta, offset, se, milestones` | shows θ − offset; milestone ticks labelled "≈ N2 (B1–B2)" with the official range; uncertainty band |
| `ImmersionDial` | `value 1–4, preview` | live preview of instruction language |
| `MascotSlot` | `expression, size` | reduced motion → static swap |
| `Sheet`, `Toast`, `Stamp`, `ProgressBar`, `Segmented`, `Chip`, `Card`, `Button`, `EmptyState` | — | W7 §3.8 inventory |

i18n: all UI strings in `apps/web/src/i18n/{en,de,zh}.json` (keys checked in CI).

---

## 6. Typography rules (pack-provided; values from W7 §4 and W7b §3.2, §6.7)

| Script / pack | Reading size | Line-height | Rules |
|---|---|---|---|
| Japanese | 18–20 px body (never < 16), study targets 28–40 px | 1.8–2.0; ≥ 2.1 with ruby | `lang="ja"` everywhere (correct Han glyph forms for a Chinese reader); full-width punctuation; `line-break: strict`; `palt` headings only; romaji hidden by default; decorative fonts ≤ 8 chars in headings; system-font option |
| French | 17–19 px serif | 1.55–1.65 | `frTypo` NNBSP rules on display strings; « » quotes; `hyphens: auto` in reader; script fonts only in headings |
| Spanish | 17–19 px | 1.55–1.65 | `esTypo` (¿¡ paired, no inner space, « », raya —); no space before ? ! (never reuse `frTypo`); accent bar |
| Any new script | from the pack (W7b §6.7) | — | `Intl.Segmenter` for tap-lookup where no spaces; logical CSS properties for RTL from day 1 |
Font loading: preload one critical file per world; JP tiered subsets (kana + core kanji tier 0, N2 tier 1 lazy, rest system); Latin `latin` + `latin-ext`; `font-display: swap`; `size-adjust` fallbacks. Each font ships its licence file.

---

## 7. Accessibility (WCAG 2.2 AA minimum)

- Contrast ≥ 4.5:1 text, ≥ 3:1 UI/large text, AA tables per theme in the pack; high-contrast option (AAA 7:1); never colour alone (gender edges also use a shape/icon; correct/incorrect also use text and icon).
- Targets ≥ 44 × 44 px (study 56, commute player 96, car auto layout ≥ 120).
- Focus ring 3 px, offset 2 px, `--c-focus` ≥ 3:1; full keyboard support (1–4 for perception options, Enter/Shift+Enter for sure/unsure, Space for audio).
- Screen readers: `lang` on every TL/support node; ruby read order base→rt; mascots `aria-hidden`; reward and world changes announced via polite `aria-live`; audio-only content has transcripts in screen mode.
- Respect `prefers-reduced-motion`, `prefers-contrast`, `prefers-reduced-transparency`, `forced-colors` (ornament hidden, borders via `CanvasText`), OS text scaling; in-app text size S/M/L/XL.
- Dyslexia-friendly UI font option (Atkinson Hyperlegible) for Latin UI text.
- No time limits on practice items by default; timers only in Mock-Exam and speed round, both optional.

---

## 8. Motion, reduced motion, focus mode

| Mode | Effect |
|---|---|
| Motion tokens (ADR-0048) | `--d-instant` 80 ms, `--d-fast` 140, `--d-base` 240, `--d-slow` 420, `--d-reward` 900; spring press, screen enter, lifting cards, bars and ring fill, panel slide, mascot reaction, confetti, skeletons — CSS only. |
| Playful taps (ADR-0071, owner 10 Dec 2026) | tappable words wave in when a line appears (≤ 18 ms stagger), lift and tint on hover/focus, pop when tapped; buttons and cards lift under the pointer and spring back; each lesson card slides in from the side; the feedback title springs in; a right answer stamps the check mark with a ring and sparks; the current listening step pops. CSS only (`ui/tokens/play.css`), motion tokens only. |
| Reduced motion (`data-motion="reduced"` or OS) | durations ≤ 80 ms or 0; slides/bounces → cross-fades; idle loops off (mascot, petals, bulbs, waves); reward = static badge; no shake on retry (icon + text). |
| Calm mode | **removed** (ADR-0048 addendum, owner decision 3 Dec 2026): there is no calm switch; rewards, quests and confetti always show, and the OS reduced-motion setting still turns motion and confetti off. |
| Rewards (ADR-0080, owner 16 Dec 2026) | right answer: praise word springs in, the check stamp pops with ring and sparks, rising chime after the voice; combo pill pops at 3, 5, 10 …; the bar fills with a gleam on each right answer and wears a soft accent ring during a combo, which fades after a miss; finish: confetti once, tiles count up, personal-best pill. CSS only (`features/session/rewards.css`; ring and sparks from `ui/tokens/play.css`, in every shell; confetti shared with the milestone card, `ui/components/confetti.css`). Reduced motion: colour + text + sound, no movement, no confetti. Focus mode: no confetti, combo pill or bar ring; the praise text stays. |
| Card sting and motion (ADR-0082, owner 17 Dec 2026) | each new lesson card slides in and pops slightly as it lands, the target-language sentence rises in just after it, and a short sting plays: 2 notes a third apart on a C-major pentatonic scale (3 on the last card), pitch rising with the lesson's progress (step of the planned cards), softer than the chime, synthesised by the `Sfx` adapter (`card(step, total)`). Never on the first card or an opening scene (the lesson opens on the target-language voice, golden rule 7); skipped — never delayed — while the target-language voice plays; only where reward sounds are allowed (screen lessons, Sound effects on; never car or audio-only contexts); none in focus mode. Reduced motion: a 160 ms cross-fade, no movement (the sting stays). |
| Mascot reactions (ADR-0048 addendum) | first right answer of a session and every 3rd right answer in a row: celebrate (`wow`, double hop); other right answers: happy hop; "almost": gentle encouraging pose (`oops-kind`, a tilt, never a shake); finish: celebrate; empty states: `thinking` on a drawn island. Visual only — no counts or streak copy. Reduced motion: static expression swap. |
| Focus mode (`data-focus="on"`, per session type) | removes pattern, ornaments, mascot (tiny static icon), confetti, streak toasts, the combo pill and bar ring (the praise text stays, ADR-0080); keeps card, answer controls, "12 / 20" text + thin bar, pause/finish; body font only, ×1.1 text, flat elevation; optional chrome dim after 8 s; soft break prompt at 25 min (dismissible). |

---

## 9. Commute player (flagship) — transit-audio, walk, gym, home audio, car

### 9.1 Commute player (`#/commute/:episodeId`)
```
+------------------------------------------+
| 日本語 · Transit · 15 min                  |  context: transit-audio (default for transit)
| Chapter 6 / 22 · "突然 — drill"           |
|   ┌──────────────────────────────────┐   |
|   │            ▶ / ❚❚                │   |  96 px
|   └──────────────────────────────────┘   |
|  [⟲ Again]          [Knew it ✓]          |  on-screen one-thumb buttons, active in the grading window
|  [🐢 Cadence: standard ▾]  [Chapters ▾]  |
|  Headset: ⏮ = again · ⏭ = skip · ⏯ = pause |
+------------------------------------------+
```
- Build flow: Home picks context × episode length (10/15/20/30/45) → `EpisodePlanner.plan` → playlist of pack clips and silence files (progress "Preparing your episode…") → `EpisodePlayer.load` → play on the learner's tap (user gesture for iOS). Pre-building the next day's episode is a v2 option (M4).
- Media Session: title = episode name, artist = pack name + world, album = chapter title, artwork = world icon; handlers `play`, `pause`, `previoustrack`, `nexttrack`, `seekto` (if supported). Chapter semantics per ALGORITHMS §12: **headset ⏮ = again** (the only audio grade), **⏭ = skip** (logged as exposure, never as "knew"), no action = exposure.
- "Knew it" exists only as the on-screen button above (glance and one thumb, never required) and in the recap.
- `transit-audio`: glance-only screen; gaps say "answer in your head" (silent rehearsal); nothing requires speaking aloud.
- Screen can be locked. Wake lock is NOT requested for audio episodes.
- End: a 10-second optional on-screen recap at the next screen use: the episode's drilled items with two toggles "knew / not yet" (nothing selected = no event; "knew" → self-report weight 0.6; "not yet" → again).
- Story-branch choices **[P]** never occur inside drill chapters; when built, each choice window starts with a distinct audio cue.

### 9.2 Car (auto mode of the commute player; no separate drive mode, ADR-0027)
- Started before driving (Home with context car, a Shortcut/Routine deep link, or a Bluetooth-connect automation set up by the learner).
- The same route shows the **car auto layout**: high contrast (AAA), one full-width ▶/❚❚ (≥ 120 px), no grading buttons, no ornament, animation or sfx.
- Episode is `auto`: no grading, no required responses, no new items, only items with stability ≥ 7 days, comfort-band content, constant loudness, predictable cadence, say-aloud gaps optional. Never mastery-eligible.
- Safety copy on entry (once per session, dismissible before starting): "Hands-free only. Start before you drive. Follow local law."
- Steering-wheel/headset buttons: play/pause; next/previous only move between chapters.

## 10. Performance budgets (W7 §6.1)

| Item | Budget |
|---|---|
| HTML + critical CSS | ≤ 14 KB |
| Initial JS (shell + React + router) | ≤ 150 KB gz (React; route-level code-split; providers lazy) |
| Fonts on first load | ≤ 150 KB WOFF2 |
| Mascot | ≤ 10 KB per world |
| SFX per world | ≤ 150 KB |
| LCP / TTI (throttled 4G mid phone) | < 2.0 s / < 3.0 s |
| Precached install (no packs) | ≤ 1650 KB + 400 KB per bundled language (owner decisions 9 Dec 2026: 1536 → 1600 KB for the grammar quiz, then 1650 KB for the mistakes list and level practice next to on-device AI; 10 Dec 2026: each language's clip list `clips/<lang>/index.json` is precached and grows with its audio, so every bundled language adds 160 KB; 16 Dec 2026: raised to 400 KB per language and the lists stay precached, not loaded on first use). The per-language allowance is **summed across the bundled languages** and checked as one total, not per list: the es list (25k clips, ≈ 870 KB) is over 400 KB on its own and fits because the ja and fr lists are small |
Lighthouse (performance, accessibility, best practices) ≥ 90 in CI.

---

## 11. Copy rules
- Wrong answer: "Almost" family from the pack copy + the reason; never "Wrong!", never red.
- Every other screen (ADR-0087): no explanatory paragraph under a title, a heading or a setting — it goes behind ⓘ beside it; a label is an icon plus one to three words.
- Lesson cards (ADR-0082): no instruction sentences on the card — one short kicker with an icon; help sentences and captions behind ⓘ; the reason after a miss behind "Why?". Short words on buttons are always part of the button's full accessible name.
- Missed days: "Welcome back" only. Never mention streak loss or overdue counts.
- AI and estimates: "may", "estimate", "≈"; never promise levels by a date.
- Privacy: say what is sent and where, in one sentence, before it happens.
