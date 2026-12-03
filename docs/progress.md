# Progress

## 2026-12-03 — M0 device spike built (work/m0)
**What changed.** A throwaway test page in `spike/` checks what a web app can do on your phones: installing to the Home Screen, keeping data, background audio with the screen locked (clip-by-clip playlist versus one long file), lock-screen and headset buttons, keeping the screen on, recording yourself, speech recognition, Japanese and accent typing, and whether the browser may call Mistral and Groq. The Spanish test clips were made with the free Kokoro voice (Apache-2.0, recorded in `licence-ledger.csv`). `.github/workflows/deploy.yml` publishes the page to `https://lidong-robinhood.github.io/lingua-worlds/spike/` once `work/m0` is merged into `main`.
**How to try it.** After the deploy, open the link on your iPhone (Safari) and Android phone (Chrome), add it to the Home Screen, work through the cards and tap "Copy results".

- Done: spike page, Spanish audio, deploy workflow, licence row.
- Device tests: the owner reported every M0 item passed on both phones (measured values not captured). `docs/spike-report.md` and `docs/known-pitfalls.md` were written from that report.
- ADRs approved by the owner and written: `docs/decisions/ADR-0016-episode-player-playlist.md` (playlist player) and `ADR-0034-speech-grading.md` (incl. the speech note). The other ADR files follow in M1.
- Next 3 tasks: merge `work/m0` into `main` (owner approval) to close M0; start M1 with the pnpm workspace + CI; keep the spike online at `/spike/` in the M1 deploy.
- Open questions: Web Speech on the iPhone Home Screen app reported as passed although the spec expects it to be unavailable (unconfirmed, re-check before M5); training-data credits for Kokoro (model card unreachable from the build environment; check before packs use Kokoro audio).

## 2026-12-03 — M1 started (work/m1)
**What changed.** M0 is closed and deployed. M1 began with the project skeleton: a pnpm workspace with all packages, strict TypeScript, lint rules that block language literals, browser APIs in the engine and non-deterministic time/randomness, architecture rules (dependency-cruiser), CI (all gates + WebKit/Chromium end-to-end tests + secret scan) and the Pages deploy (app at `/lingua-worlds/`, spike still at `/spike/`). The curriculum schema is copied verbatim and a generated Zod validator checks the JA/FR/ES curriculum files. The engine now has its data types, ports, the FSRS scheduler wrapper (ALGORITHMS §1), the evidence/rating rules (§3: derived ratings, response-time classes, misconception and over-confidence checks) and the replay service that rebuilds card state from the review log; property tests check replay equality and the scheduler limits.
**How to try it.** Nothing visible yet; `pnpm test` and `pnpm test:prop` run the engine tests.

- Next 3 tasks: storage (Dexie repositories, request log, key vault, backup), seed content (JA/FR/ES) with your check of 10 items per language and the floor starter set, then the first screens (onboarding, Home, recall card, Settings).
- Open questions: (1) JA grammar `priority: "V"` is outside the schema (fix data or widen schema?). (2) ALGORITHMS §3 test list says a 20 s short typed answer is "normal", but the §3.2 formula gives "slow" with the cold-start numbers; I followed the formula. (3) Over-confidence alert: I check it only once 100 answers exist (not earlier).

## 2026-12-03 — M1 storage layer (work/m1)
**What changed.** Everything the app stores now has a home on the phone: one database for profiles, settings and sessions and one per language for cards and the review log, all named `lingua-worlds:…` so they never collide with your tracker app on the same site. A review is written to the log and the card in one step (if one fails, neither is saved). Backups: an export file with checksums, an import that merges with what is already on the phone (the review logs are combined, newer edits win) and then recalculates every card from the combined log; tests prove that export → delete everything → import gives back identical data and that importing the same file twice changes nothing. Also: the network gateway that records every outbound request in the network log, encrypted key storage (saving a key stays blocked until passphrase protection arrives in M5, because the site address is shared), and the reader for packs bundled with the app.
**How to try it.** Not visible yet; `pnpm test` runs the storage tests. Note: "hidden items" are never put into a backup file (privacy rule P6), although the backup section lists them among the merged tables; I followed the privacy rule.

## 2026-12-03 — M1 seed content and first screens (work/m1)
**What changed.** The seed content exists: Japanese (100 units: 60 N2 grammar items + 40 seed-list words), French (80 units: 50 B1 grammar items + 30 seed-list words) and the Spanish fixture (30 units), each tracked unit with 6 example sentences (one held back for later checks), glosses in English, German and Chinese, plus the floor starter sets (JA/FR 20 scene openers, 30 natural-speed items, 30 culture lines; ES 5/8/8). Everything is labelled "AI-drafted, unreviewed". `docs/review/M1-owner-check.md` is the sheet for your check: 10 random units per language and every floor line, each with an id. The app now has real screens: a short onboarding (app language, your languages, which packs to learn or just try, your level, explanation languages, or "Import a backup file" on a new phone), Home (where you are, 2 or 5 minutes, "Today's plan fits N min", trial packs listed apart), the session (a new item is shown once, then you type the gap or the meaning, with "Check · sure" / "Check · not sure"; Enter = sure, Shift+Enter = not sure, and the Japanese input's own Enter is ignored), feedback ("Almost" from the pack, the answer, the "I was right" link), the session end, Settings (app language, learn/try switch, backup export and import with a preview, storage status, network log, delete all data with "Export first") and About (version, how much content is unreviewed, credits). Audio is not rendered yet: it waits for your content check.
**How to try it.** `pnpm dev`, open the link, go through onboarding and start a 2-minute session. Browser tests: `pnpm e2e` (E1, E2, E10, E15 with accessibility checks).

- Next 3 tasks: (1) your content check (delete doubtful lines, record `content/floor/CHECKED.md`), (2) render audio for the checked lines and add `check:packs --tier seed`, (3) the M1 acceptance checklist and the merge to `main` with your approval.
- Open questions: see the end-of-M1 summary.

## 2026-12-03 — M1 content check (work/m1)
**What changed.** On your instruction, Claude did the content check in your place: independent review agents read the check sheet (10 random units per language plus every floor line) and marked 26 lines as doubtful (JA 11, FR 7, ES 8). They were deleted, not fixed, and are listed with reasons in `tools/content-pipeline/generated/<pack>/deleted.json`, which the content builder always leaves out from now on. The gaps (items below 6 sentences, two missing held-back sentences, 3 natural-speed items each in JA and FR) were filled with newly drafted lines, which passed the automatic checks and a separate review; 3 of them were flagged there and replaced again. Each pack's `content/floor/CHECKED.md` records the check and says plainly that it was Claude, not you. Phones reload the content automatically (content version bumped).
**How to try it.** `pnpm check:packs ja` / `fr` / `es`: everything passes except audio for JA and FR, which is the next step.

- Next 3 tasks: render the seed audio (Kokoro/Piper, licence rows for the voices); your three real 5-minute sessions on the phone; then M2a.

**M2a — session builder and immersion floor (ALGORITHMS §9).** The engine can now put together a whole screen session plan for 2, 5 or 15 minutes. Every plan opens with a short spoken scene in the language you are learning (a longer 10–20 s opener for the first session of the day; text first when sound is off or the pack has no audio). Reviews come next, with new items mixed in after at least two reviews (none in a 2-minute plan, at most two in a 5-minute plan). Each plan also contains a natural-speed moment that meets the §9.1 minimum, a culture touch, and one checked piece of your own output; if no typing task is in the queue, an "echo" item fills that slot. A floor report records which item filled each of the five slots. If any slot cannot be filled, the plan fails loudly instead of quietly shipping an incomplete session. A 1,000-run property test found no violations. The app does not use the planner yet; wiring it in is the next step.

**M2a — the app now runs the §9 session plan.** A session no longer starts straight with flashcards. It opens with a short scene in the target language, then runs your reviews and new items, then gives you a natural-speed moment (a longer real-sounding line or dialogue) and a culture touch. If the queue held nothing you had to type yourself, an "echo" asks you to copy-type a target-language line. Each of these screens has a "Meaning" fold-out in your support language. With audio, the text stays hidden until you press ▶ Listen or "Show text" (voice first). The session row now stores the floor report (which item filled each of the five floor slots). To try it: start any 5-minute session. Spanish has no audio, so it shows text first.
Owner decision (ADR-0036): a 2-minute session offers exactly one new unit when nothing is due; with reviews due it still has none.

**M2a — "sure but wrong" handling (ALGORITHMS §26.4).** When you answer wrongly but said you were sure, the app now does three new things on top of the "you wrote X, it is Y" card. (1) The same item comes back 3–5 items later in a different example sentence, but never after the natural-speed and culture screens. (2) Its next two scheduled reviews use example sentences you have not seen before. (3) The mistake goes into your local error bank. If the same mistake happens again, its counter goes up instead of adding a new row. Tapping "I was right" removes the pending re-ask. To try it: answer a cloze wrongly with "Check · sure"; the item returns a few cards later.
Owner decision: until the packs tag errors, error-bank rows are filed as "GR" for grammar and "LX" for vocabulary.

**M1-9 audio — seed audio rendered and wired.** Every Japanese and French example sentence and every floor scene, natural-speed line and culture item now has a recorded voice clip. Japanese uses the VOICEVOX voice 四国めたん (679 clips, 25 MB) and French uses Kokoro ff_siwis (559 clips, 19 MB). All clips are loudness-normalised AAC. The app downloads a clip only when you play it and then keeps it in its own offline cache; clips are not part of the install download. The session opener and natural-speed moment are now voice-first in Japanese and French: you hear the line first and the text appears after ▶ Listen (or "Show text"). Spanish stays text-first because the pilot has no audio. To try it: start a 5-minute Japanese or French session and press ▶ Listen on the first screen. Note: the open-source Chromium used in automatic tests cannot play AAC; Safari, Chrome and Firefox can.

**M2a — first meeting with new grammar (ALGORITHMS §26.1).** New grammar points and chunks no longer start with the explanation. (1) You first get a "Have a guess" item: type your guess or tap "I don't know". The guess is logged as a pretest, which counts only a little towards the level estimate and never schedules anything. (2) Then comes the explanation. If your guess was right and you were sure, it shrinks to "Looks familiar — tap for the full explanation". (3) Then come two "Tap the part that means …" items in other example sentences: you tap any word (any character in Japanese), the right part lights up, and the sentence plays when audio exists. These are logged as exposure only, never as recall. (4) Finally you get the normal first typed attempt. Vocabulary keeps its old path. Also fixed: a brief flash of the previous feedback when moving to the next item. To try it: start a 5-minute session with a pack that has new grammar waiting.
Known gap: the `check:i18n` and `check:bundle` scripts named in CLAUDE.md do not exist yet (backlog).

**M2a — rescuing items that keep escaping (ALGORITHMS §14).** If you miss an item twice in one session, or it lapses a second time, the feedback screen once offers: "This one keeps escaping. Want a memory hook?" You can write your own sentence, write your own hook, pick a suggestion (when the pack has a hook pool; the packs get pools in M3), choose "Not now", or choose "Never for this item". A saved hook brings the item back 3–5 cards later and then shows on later reviews. After two correct reviews spaced more than a week apart, the hook hides behind a "Hint" link; using the hint caps that answer at "Hard". If the item still lapses a third time, you get the options "Use simpler sentences", "Rest it for 7 days" (it returns with its schedule intact) or "Keep as is". Limits: at most 3 offers per session and 5 per day. To try it: in a session, answer the same item wrongly twice.
Not yet: voice-note hooks (they need the recorder adapter) and the "split" leech option (no pack supports it yet).
Content note: some seed clozes blank more than half the sentence (ES 50/180, FR 65/480, JA 6/600 contexts). The engine already prefers a fairer sentence when one exists; worth fixing in the M3 content pass.

**M2a — evening new, morning review (ALGORITHMS §26.5).** With the new setting "New items in the evening" (Settings → Study, on by default), sessions after 17:00 leave a bit more room for new items. Before noon, items you met the previous evening come first in the review queue, so their first review tends to land in the morning. The daily new-item budget does not change, and nothing is blocked: mornings still bring new items and evenings still review.

**M2a — "Check my level" (ALGORITHMS §6.4a).** If your self-rating was off, you can now check your level in about 5 minutes. The last onboarding screen has a "Check my level, about 5 minutes" button, and Settings → each study language has a "Check my level" link. For writing and then reading, the app asks up to 6 items. It starts at an item you should get about half the time, then narrows in between the hardest item you got right and sure and the easiest one you missed. You can skip at any point. The result screen shows your new estimate next to the old one. These answers never schedule cards or count towards mastery. Simulated learners end within 4 points of their true level in at least 90 % of 200 runs, across the whole range of the Japanese, French and Spanish starter content.
Needs your OK (ADR-0037): the spec's step-by-4 rule reached only about 37 % on that test. The app therefore uses the narrowing-in rule, counts "right but unsure" as a miss, and places you just below the easiest item if you miss everything (the spec kept your self-rating in that case).
Also fixed: a rare Unicode input could make the Japanese answer normaliser give a different result when run twice. It now repeats its steps until the result is stable.

**M2a — Progress screen v1 (UI_SPEC §3.11).** Home now has a "Progress" link. For each language you study, it shows five rulers: reading, listening, speaking, conversation and writing. Each ruler marks your estimated position on the 0–100 scale against the pack's level steps, labelled like "≈ N2 (B1–B2)" or "≈ B1". Below the rulers come the honest counters:
- Mastered.
- Mastered for reading/listening, for words you only need to understand.
- "Needs refresh", shown beside a count when an item slipped once.
- Learning.
- Speaking as its own track ("self-checked" / "verified").

Mastered follows the strict rule: recalled on two days at least a week apart, in different sentences, plus one use in a new sentence. Trial languages do not appear. To try it, tap Home → Progress.
Not yet:
- The uncertainty band and the "hours to the next level" estimate (they need the transfer profile, M4).
- The other §3.11 panels (grammar map, vocabulary size, hours, error profile), which belong to later milestones.

**M2a acceptance — property suites completed (TEST_PLAN §4.1–§4.3, 200 runs each).** New automatic checks:
- Burying never touches the schedule and ends the next day.
- Facets unlock only forwards, and only after 7 days of stability.
- Probes, pretests and challenges can never grant mastery.
- Recognition-only items never get typing or speaking cards.
- An item with too few example sentences is shown as "learning", never mastered. The engine now enforces this too.
- The immersion floor is checked against the real Japanese, French and Spanish starter sets for 2, 5 and 15 minutes, sound on and off: complete floor, time budget, short opener in later sessions, natural-speed minimum, items from the starter set.

One fix came out of this. When reviews pile up, items overdue by more than 3 days now always come first, oldest first, so they cannot be pushed back day after day by newer items. This needs your OK (ADR-0038) because the spec's formula alone could not keep its own "within 2 days" promise.

**M2a acceptance — end-to-end scenarios and small app fixes.** New browser tests:
- E3: full Japanese and French sessions, voice first.
- E4: typing with a Japanese input method, and the accent bar.
- E5: memory-hook rescue.
- E11: offline after install.
- E16: a trial language stays out of your plans.
- E17: sound off.
- E20: floor screens carry the "AI-drafted, unreviewed" note.

Changes you can see:
- Home offers 15 minutes and a "Sound on / Sound off" switch. Sound off starts the session with text instead of audio. A bug had silently dropped this setting when the session opened; it is fixed.
- French and Spanish answers have a row of accent keys (é, ç, ñ, ¿ …) under the answer box. A tap inserts the letter where the cursor is.
- With lenient accent checking, an answer that only misses an accent now says "Presque/Casi — counted as right. Mind the accents." instead of a plain "✓ Right". It still counts as correct and is logged with the accent tag.

**Status at end of session (3 Dec 2026, work/m1).**
- Done: all M2a deliverables and the automatic part of the M2a acceptance list, including the Spanish proof. Checklist below.
- Open questions for the owner:
  1. Approve ADR-0037 (narrowing-in level check).
  2. Approve ADR-0038 (old overdue items first when reviews pile up).
  3. Say "merge" to deploy `work/m1` to `main`.
- Next 3 tasks:
  1. On-device M2a check on both phones (iPhone Safari PWA + Android): a 5-minute JA and FR session with audio, sound off, and "Check my level". Record the results in `known-pitfalls.md`.
  2. Run the e2e suite on WebKit in CI (only Chromium runs locally).
  3. Start M2b (commute player).
- Backlog:
  - `check:bundle` and `check:i18n` scripts.
  - Voice-note hooks.
  - Leech "split".
  - Seed clozes with very large blanks.
  - Ruler uncertainty band and hours estimate (M4).

**M2b — commute player (ALGORITHMS §12).** Home now has four audio choices under "Where are you?": transit · audio, walking, gym and car. Picking one switches the time choices to episode lengths of 10, 15, 20, 30 or 45 minutes, and Start opens the new audio episode screen. An episode is one playlist: a scene opener in the target language, practice items from your reviewed cards (you hear the sentence, a pause to answer, then the sentence again), a natural-speed moment at about 40 %, a culture item at about 70 %, and a goodbye scene. Weak items come back 20–60 seconds and 3–5 minutes after their first drill. Headset and lock-screen buttons work: "previous" during the answer pause means "not yet" (counted as Again) and replays the item; "next" skips (counted only as listening, never as "knew"); an item you just let play is also counted only as listening. The screen has big one-thumb buttons and a "Knew it" button (counted as Hard). In transit the pause says "Answer in your head"; elsewhere "Say it aloud". Car and gym only navigate (nothing is graded). Car shows a safety line and no text. When you next open the app, a short recap lists the drilled items with "knew / not yet" toggles; nothing is recorded unless you tap one. Audio evidence never counts towards mastery. To try it: after a few screen sessions, choose "walking", 10 min, Start, then "Start episode". The episode runs the drills straight from the example sentences at runtime, so no separate episode-script generator was needed for the seed slices.

**M4 — engine completion, part 1: the remaining engine rules are built and tested (not yet visible in the app).** The engine now contains every non-parked rule from ALGORITHMS that was still missing:
- §7: how much of a text you already know.
- §13: an error bank that groups your mistakes and finds your top three problem areas.
- §15: a new-item budget based on a 30-day forecast of your review load.
- §17: weekly audits of mastered items. A failed audit takes the mastery away again.
- §18: a plateau detector that suggests a new challenge only when you practise enough and still stall.
- §19: "Why?" questions that never schedule anything.
- §6.4: full placement in 10, 20 or 40 minutes.
- §26.2: a jump-ahead challenge with a two-week probation.
- §26.3: a two-minute "clean run" of earlier items.
- §26.7: a yes/no vocabulary-size check with made-up words, so guessing is caught.
- §10: the full time allocator across languages and contexts. Two study languages that interfere are never mixed, plus a 4-hour cooldown.
- §11: the 30-, 45- and 60-minute deep-session template.
- §20: register rules.
- §21: a culture calendar engine.
- §22: a practice trail (counted days, no streak loss), collectibles and weekly quests.
- §23: the transfer engine, which uses the languages you already know to speed up, warn or explain.

About 210 new unit and property tests cover these rules, including the Spanish placement proof. Where the spec was silent or contradicted itself, ADR-0039 lists what the code does (proposed, waiting for your review). The engine parameter version is now 2, and the new parameters are listed in ALGORITHMS §0. Next: connect these rules to the app screens.

**M5 — AI providers, part 1: adapters and prompts are built and tested (no screens yet, no real calls made).** The app now has code for the optional AI helpers. They stay off until you switch one on in Settings and enter your own key, and they only send something when you press a button.
- **Text providers:** Mistral, Groq, OpenRouter and Gemini.
- **Speech recognition:** Groq Whisper, plus the browser's own speech recognition where it exists.
- **How every call is made:** it reads the key from the encrypted key vault, goes through the request log, sends only the minimum data, and never puts the key into logs or error messages.
- **Passphrase:** the key vault now has a passphrase mode. It locks after 15 minutes idle, and keys are never stored or exported in plain text.
- **Prompts:** eight versioned prompts (writing correction, conversation turn and report, "say it like a native", "Why?" grading, transfer grading, more examples, memory hooks).
- **Checking replies:** each reply is checked against a strict format, repaired or retried once, and then the next provider is tried.
- **On top of this:** a writing coach (prompt → rule → correction ladder), a conversation service (30 turns maximum), and speech grading. Speech grading only grades the words of the pack's transcript-sensitive items and never judges pronunciation.

Every test uses fake providers. Still yours to do:
- re-read the provider terms and record the date (`packages/core/src/config/providers.config.ts`);
- correct and extend the small Spanish gold sets (TEST_PLAN §5 wants 30/20/30/30 per language);
- run the speech-recognition accuracy check with your own voice.

**M4 wiring, step 1 — budget, error bank and weekly audits in the daily session (ALGORITHMS §13, §15, §17).**
- New items per day now follow the 30-day forecast: the app looks at the reviews already coming up over the next month and only adds as many new items as keep that load inside your weekly time. A light week brings more new items (up to the profile cap), a heavy one brings fewer or none. Nothing else changes: the backlog guard still halves or pauses new items when reviews pile up.
- Wrong-and-sure answers go into the error bank with the new grouping (one row per error type and answer; repeats raise the count). The Progress screen will show your top three focus areas in a later step.
- Weekly audits: once a week, the app picks a few items you have mastered and asks them again inside a normal screen session, in a sentence you have not practised (a "held-out" sentence when there is one). They look like any other review; there is no label. A miss takes the mastery away again; "I was right" undoes that. Audio sessions never contain audits. If a week passes without the audit coming up, it is simply skipped (no penalty).
- Storage: the language databases move to version 2 (one new index for audits). Your data is kept as is; an automatic test checks the upgrade with sample rows.
To try it: nothing to do, it runs in every screen session. Audits only appear once something is mastered (two recalls a week apart plus a use in a new sentence), so expect them after a few weeks of use.

**M4 wiring, step 2 — level check in 10 / 20 / 40 minutes, "Test me out of this", clean run (ALGORITHMS §6.4, §26.2, §26.3).**
- "Check my level" (last onboarding screen, and Settings → each study language) now first asks how long: Quick · 5 min (the check you already know), 10, 20 or 40 minutes. The longer checks ask writing and reading overall, then topic by topic. Items you clearly know (right and sure) are marked as known: they skip the "new" stage and come back for a check in about 10 days. The result shows the rulers and how many items were marked known. Nothing here counts towards mastery.
- Progress → each language now offers "Test me out of <level>" for the next level steps above you. You get 10–15 typed items, no headers, no timer, "I don't know" allowed. Pass (80 % right and sure) → "Welcome to this level"; those items go on a two-week probation: they appear in your reviews, and one you miss in that time starts again from the beginning. Not passed → "Not yet — these are the ones to look at" with the list. Each level can be tested once a week.
- Clean run: before the deeper second pass of a grammar topic, a short "Quick check of what you know" asks a few items of the first pass. All right and sure → the new part follows at once. Otherwise it waits two days, and you practise the first part meanwhile. "Show it anyway" skips the check.
- Not yet: "I know this" and "Show me easier" inside the level check, spot checks, and the yes/no vocabulary check (the packs do not have their made-up word lists yet). Choices made on the way are listed in ADR-0040 (waiting for your review).
To try it: Settings → a study language → "Check my level" → 10 min → Begin. Then Home → Progress → "Test me out of …".

**M4 wiring, step 3 — 30- and 60-minute screen sessions (ALGORITHMS §10, §11; UI_SPEC §3.2, §3.3).**
- Home now offers 2 / 5 / 15 / 30 / 60 minutes on screen. 30 and 60 minutes are a "deep session": scene and warm-up, a longer reading/listening block (open the meaning only when you need it; up to three questions, nothing graded), the usual new items and reviews, then your own output (write about 120–200 words, or speak 3–4 minutes at home or at a desk with sound on) and a self-review where you rewrite the two sentences you like least. 60 minutes adds a fluency activity (listen again, speak along, or re-read with your own timer) and a second reading/listening block. The close has the culture touch, "Keep something" (a word or phrase goes to your capture inbox) and "Today I can…" with the situations you practised.
- After 25 minutes a calm note suggests a short break; "Carry on" hides it. Nothing stops.
- Home shows "Why?" with one or two short reasons from the planner (for example "about 6 min of reviews keep what you know fresh"). The session record stores these reasons as short codes, so they can be shown again in any language.
- Not yet: the packs have no long reading texts or writing prompts of their own, so the reading block reuses the natural-speed lines and the writing prompt is a general one; the AI feedback ladder, and two languages in one 30/60-minute session. Choices are listed in ADR-0040 items 11–16.
To try it: Home → desk → 30 min → (Sound off for writing) → Start.

**M4 wiring, step 4a — Progress: honest mastery, practice trail, focus areas (ALGORITHMS §13, §17, §22; UI_SPEC §3.2).**
- Progress now starts with the practice trail: how many days you have practised in total (this number only ever grows) and a small strip of the last 7 days. After a longer pause it simply says "Welcome back!", never anything about a lost streak.
- Each language shows how the weekly checks of mastered items went over the last weeks, with the count, for example "3 of 4 still known (75 %)". With no checks yet it says so and shows n = 0.
- "Worth a look (last 4 weeks)" lists up to three error types from your error bank (for example Grammar, Accents and marks), with the pack's own tag in brackets.
To try it: Home → Progress.

**M6 step 1 — Home: "Time for a new challenge?", quests and collectibles (ALGORITHMS §18, §22; UI_SPEC §3.2, §3.14).**
- Once a week the app checks each language for a plateau: you practised enough but your level, mastered items or a recurring error stayed flat for two weeks in a row. Then Home shows a friendly "Time for a new challenge?" with up to two ideas (for example a "stretch week" where new items are a bit harder for 7 days, an audio episode, or checking your level again) and "Not now". Whatever you pick, the message rests for two weeks. If you are not practising much, nothing is shown.
- Home now lists up to three optional quests for the week, for example "¡A repasar! Do 3 screen sessions in español. 1 / 3". They count by themselves after each finished session; "I'm in" on the quest board is optional. Old quests disappear quietly at the end of the week. Trial languages never get quests.
- Collectibles: your first audio episode, first culture note, first longer reading or writing block and real milestones (for example 100 mastered words, or an item that slipped and is mastered again) add a piece to your world's collection (stamp book, notebook or mosaic). Each piece has a short phrase with its meaning. Home shows one quiet line and a count; Progress lists the pieces. Nothing pops up, and nothing is ever taken away.
- Calm mode (on the quest board for now) hides quests and the "new piece" line.
Choices the spec left open are in ADR-0041 (waiting for your review). To try it: Home → look below Start; tap "Quest board".

**M6 step 2 — culture calendar (ALGORITHMS §21; UI_SPEC §3.2, §3.12).** Each language now has a small calendar of festivals and holidays (Japanese 14, French 16, Spanish 18), for example Día de Reyes, Semana Santa, las Fallas, la Chandeleur, le beaujolais nouveau, 七五三 and 成人の日. Dates are fixed days, "nth weekday of a month" rules or Easter-based rules, so each one can be checked; golden tests check a few years for each language. Home shows "This week:" with the events that are near (one week before to three days after), and each name opens the calendar. The calendar screen shows what is around now, what comes later this year and earlier events (nothing is locked by date). The "Region" menu there decides which regional events you see: for example las Fallas only for Valencia (ES-VC), Día de Muertos only for Mexico (MX). By default it uses your device's region. Notes are short and in your support language, and everything is marked "AI-drafted, unreviewed" until you check it. To try it: Home → "Calendar · español" → set Region to Spain.

**M6 step 3 — culture shelf (UI_SPEC §3.12).** Every culture line you meet in a session (proverbs, short culture notes, "how people say it" and calendar facts) now goes onto a culture shelf for that language. Home → "Culture shelf · español" lists them newest first, grouped by kind. You can read each one again, open its meaning, and play its recording again where it has one. Reading or listening again never changes your reviews. The first culture line you meet also adds a piece to your collection. To try it: do one 5-minute session, then Home → "Culture shelf · español".

**M6 step 4: exam practice (UI_SPEC §3.15).** Home now has "Exam practice · español" (and the same for every language you study). It gives you a short set of up to 10 gap sentences from words and grammar you have already met, each with 4 options. This is the only place in the app with multiple choice. A note at the top says it plainly: exam practice does not change your reviews or mastery. Your answers are kept as "practice" evidence only and never move your review dates or your mastery. You can switch on a time limit (45 seconds per question, no ticking clock). At the end you see how you did in words and in grammar. It is a practice mock, not an official exam format; real exam-style sets come once you have checked the official sample papers yourself. To try it: Home → "Exam practice · español" → Start practice.

**M6 story: not started.** Story chapters need written chapters and recorded audio first (pipeline stage S4 and audio rendering). No pack has them yet, so the story screens wait.
