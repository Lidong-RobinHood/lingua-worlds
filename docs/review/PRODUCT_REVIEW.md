# Product review — Lingua Worlds (3 Dec 2026, branch `work/m1`)

Written for the owner and the lead. Basis: CLAUDE.md, ROADMAP, UI_SPEC, ALGORITHMS (§1, §3, §8, §9, §12, §22, §26), ADR-0047, `docs/progress.md` and the screens in `apps/web/src/features`. I read the code but did not run the app, and the three changes now being built (app shell, word pieces, Library) were not in the code yet — the advice for them is written against their description. A short web check of the named apps and of current research is listed at the end; it gave patterns only.

**The short version.** The engine is already stronger than most apps on the market. The weak spot is the surface: today's Home asks three questions and offers nine links before the learner can start. The single most valuable change is: **one tap from opening the app to hearing the language.**

---

## 1. North star

1. **You hear and use the real language from the first second of every session** — a voice, a scene, a natural-speed moment, a piece of culture and one thing you say or write yourself — and explanations come only after you have had a guess.
2. **The app never flatters you**: "mastered" means you produced it yourself, twice, a week apart, in new sentences, so what the app says you know is what you can use with a real person.
3. **It is kind and small**: one obvious button, sessions that fit 2 minutes or 60, celebration of real progress, and nothing that punishes a missed day.

---

## 2. The ideal daily loop

The learner should never have to choose *what* to study — only *how long*. Every length keeps the same shape, so it feels like one ritual that stretches:

**Arrive (hear) → Recall → Meet something new → Live moment (natural speed + culture) → Finish (one honest line, one small reward).**

| Time | What the learner experiences | Engine pieces behind it |
|---|---|---|
| **2 min** "Keep it alive" | A voice and a scene, 4–8 quick recalls, one line at natural speed, one proverb. Done. | Immersion floor, FSRS due run. No new items (one if nothing is due, ADR-0036). |
| **5 min** "Daily" (default) | The same, plus up to two new items: guess first → short explanation → tap the part → build it from pieces or type it. Missed items return once at the end. | First encounter (§26.1), word pieces on the first attempt, cool-down re-ask. |
| **15 min** "Proper session" | Reviews, then one input or output block: a short text to read with tap-lookup, a listening clip, or a story scene. | Allocator, reader, story season, culture touch. |
| **30 min** "Deep" | Scene and warm-up, longer reading/listening, new items and reviews, then your own writing or speaking, and a quest tick if one fits. | Deep template (§11), writing coach, quests. |
| **Commute** (any day) | Earphones in, screen locked: episode of 10–45 min; a 10-second recap next time the screen is on. | Episode planner (§12). Car stays passive (rule 8). |

How the other pieces fit, as the learner sees them:

- **Word pieces** are the *first step of the ladder*, shown as such: pieces → type → say. A small label "easier step" keeps it honest (ADR-0047); the finish screen never counts pieces answers as "recalled".
- **Library** is where you go *after* a session ("what was that grammar point again?"), not a second curriculum. Every session item links into it; every Library entry links back to practice.
- **Culture shelf** fills by itself from the culture touches you met. It is a collection, not a to-do list.
- **Story, reader, listening, shadowing, writing, conversation** live in one Practice hub and are also *offered once* on the finish screen ("5 more minutes? Chapter 3 is open").
- **Quests** are a quiet weekly suggestion on Home, at most one line.

---

## 3. Screen by screen

Suggested tab bar (5 tabs, icon + word): **Today · Path · Practice · Library · Me.** The session, commute player and placement run full-screen without the tab bar.

### Onboarding — primary action: "Start my first 2 minutes"
- **Keep:** "your data stays on this phone"; native language names, never flags (UI_SPEC §3.2); self-rated level with "not sure"; study vs "just try it".
- **Change:** get to a first win within about 60 seconds: big language cards → level → **first 2-minute session** → only then repertoire, support languages, places and times, transfer preview, level check. Ask the later questions one per screen, each skippable, each with a one-line "why we ask". Tapping a language card should play a short greeting in that language. *(This reorders UI_SPEC §3.1 — needs the owner's OK and an ADR.)*
- **Remove:** any step that blocks the first session. The install hint and storage request can come after the first finish screen, when the learner has a reason to care.

### Today (Home) — primary action: one big "Start"
- **Keep:** greeting with mascot, culture strip, "Welcome back" after a pause, the recap card after an audio episode.
- **Change:** show one plan card ("Français · 5 min · reviews + 2 new") with Start, already set to the last-used time and place. Time is a small row of chips under the button; place (screen / earphones / car) and sound sit behind one "Change" chip. The daily goal ring shows **minutes or sessions done today against a goal the learner chose**, and simply stays full or part-full — yesterday's empty ring is never shown.
- **Remove:** the six text links in the header (they move to tabs), the three always-open question rows, and the "why" line unless tapped.

### Path — primary action: "Continue"
- **Keep:** the idea of a visible journey; the world's own art as the landscape.
- **Change:** make the path a *map of what the engine already decided*, not a second scheduler. Nodes = clusters or story chapters; "Continue" starts a normal mixed session at the frontier. Node states use the honest words (new · learning · strong · mastered · needs refresh). Nothing is locked: far-away nodes offer "Test me out of this" (§26.2).
- **Remove:** padlocks, crowns, per-node star ratings, and lessons made of one grammar point only. A single-topic lesson with a revealing title can never count for mastery (§8.1 rule 6), so the path must not suggest that finishing a node equals mastering it.

### Lesson — primary action: "Check"
- **Keep:** situation line instead of a grammar header; guess-first; sure / not sure; "I was right"; the "AI-drafted" footer.
- **Change:** slide-up panel with two states: **correct** (calm tick, model answer, "see you in ~4 days") and **"Almost"** in the pack's own word (amber, the difference highlighted, one-line reason). Use the pack copy ("おしい / Presque / Casi") rather than "Not quite". Keep the Continue button in the same place in both states so the thumb never moves. With pieces, keep sure/not-sure as a small toggle rather than two big buttons.
- **Remove:** red, shake, score counters, a timer, and any sound on a miss.

### Finish screen — primary action: "Done"
- **Keep:** one summary line, collectible if earned, "One more mini-round?".
- **Change:** show three honest facts at most: *recalled yourself* (typed or spoken), *new today*, *minutes of real-speed listening*. Then one line about what comes next in words ("These come back on Friday"). Offer exactly one optional next thing.
- **Remove:** XP, accuracy percentages as a headline, "come back tomorrow", share prompts.

### Library — primary action: search
- **Keep:** dictionary feel; the learner's real status on each entry; practice links.
- **Change:** level labels must come from the pack's framework (never hard-coded "A1/N5" in shared code — rule 1). Each grammar entry: meaning, pattern, 2–3 example sentences with audio, the common error, the "you know this from German" note, status, and two buttons: "Practise" (clearly labelled *extra practice — does not count for mastery*) and "Test me out". Never show held-back sentences (they are needed for audits).
- **Remove:** completion percentages per level ("N5: 43 %") — they invite ticking boxes; show counts by state instead.

### Practice hub — primary action: the one suggested card on top
- **Keep:** reader, listening, dictation, shadowing, writing, conversation, story, exam practice, word inbox.
- **Change:** group into four plain shelves — **Listen · Read · Speak & write · Play** — with one suggestion on top chosen from the weakest strand. Hide what has no content yet (JA/FR have no writing tasks or story; dictionaries are still blocked) instead of showing empty rooms.
- **Remove:** separate Home links for each feature.

### Progress (inside "Me") — primary action: none; this is a calm reading screen
- **Keep:** skill rulers, honest counters, practice trail that only grows, audit rate, album.
- **Change:** lead with one sentence in human words ("You can now read short messages about plans") before the numbers; put the album above the statistics.
- **Remove:** nothing — but keep it out of the daily path.

### Profile / Settings (inside "Me") — primary action: "Add a language"
- **Keep:** export/import, delete all data, network log, appearance, AI providers behind a passphrase.
- **Change:** adding or removing a language is a top-level row. Removing means "stop studying" (data kept, restorable) with a separate, explicit "delete this language's data". Group everything else under four headings: Languages · Study · Look & sound · Privacy & data.
- **Remove:** jargon in labels (dial, cadence, cooldown) — use plain phrases with the term in the help text.

---

## 4. Rewards, motion and sound

**What to celebrate (only real things):** a correct answer you produced; an item that slipped and came back; the first mastered item and round numbers after it; a finished story chapter; first episode, first long read, first conversation; the practice trail growing; the daily goal reached.

**How often:**
- Every correct answer: a tick and a soft tone — tiny, under half a second.
- Every session: one finish moment.
- At most one "big" moment (collectible, level step) per session; if two are earned, keep the second for the next finish screen.
- Never celebrate a pieces answer as mastery, never celebrate speed, never show what was "lost".

**Motion** (use the existing tokens, UI_SPEC §4.2):
- Tap response: 80 ms. Small changes: 140 ms. Panel slide-up, card change: 240 ms, ease-out, no bounce. Screen-to-screen: up to 420 ms. Reward: 900 ms, **skippable by any tap**.
- Bounce only in rewards and only in worlds whose energy allows it.
- **Stay still** while the learner reads, types or listens; during audio; in the car layout; in focus mode; with reduced motion (cross-fade ≤ 80 ms, static badge). No idle animation next to study text. The goal ring animates once, when it changes.

**Sound:** one short "correct" tone per world, one finish chime, nothing for a miss. Effects must never play over target-language audio (wait for the clip to end or skip the effect). Separate switch from speech audio; off in calm mode and car. Optional light vibration on correct (Android only; iPhones ignore it).

---

## 5. Learning natively, and culture

**Moves that fit the current spec:**
- **Ear before eye:** new words enter by listening first (§2.2 already allows it) — make it the default for packs that declare it.
- **Guess before explanation** (§26.1) is the app's signature. Show it proudly: "Have a guess — wrong guesses help you remember."
- **Chunks, not single words:** in the Library and in pieces, prefer whole phrases the way people really say them, with the "natural variant" toggle.
- **Less translation over time:** surface the immersion dial as a friendly offer after a good week ("Try instructions in French?"), never automatically.
- **Shadowing as a 30-second finish option** after the natural-speed moment: listen, say it along, compare by ear. No scores (speech recognition must not judge pronunciation).
- **Culture as situations:** pragmatics scenes ("how do you refuse politely?") answered by producing the line, the calendar strip tied to today's date, proverbs on the back of collectibles, a region-aware "this week" card.
- **Reading for pleasure:** short texts sorted by "≈ % known", tap-lookup, and the word inbox feeding back into reviews (own words are not scheduled yet — this is worth finishing).
- **Unblock the basics:** dictionaries (downloads were blocked), furigana and liaison marks (switched off), JA/FR story chapters and writing tasks. Without these, "native-like" input exists only for Spanish, which the owner does not study.

**On the park list — must wait** (ROADMAP): dialogue waves, word blending in pasted text, branching audio stories, dual bilingual/monolingual episode renders, extra themes and second mascots, sync, on-phone FSRS tuning, JA-R3 / FR C1 content. Also out by rule: leaderboards, friends feeds, anything needing accounts or a server.

---

## 6. Top 15 changes for the current build

| # | What | Why | Effort | Rule touched |
|---|---|---|---|---|
| 1 | Today tab: one plan card + one Start, last choices remembered; pickers behind chips | One tap to learning; today nine links compete | M | 7, 11 |
| 2 | First win in onboarding: language → level → 2-min session → the rest later (ADR) | Motivation comes from doing, not from forms | M | 9, spec §3.1 |
| 3 | Feedback panel in pack words ("Almost"), amber, same Continue position, no sound on a miss | The most-seen screen; must be kind and fast | S | 11, 1 |
| 4 | Path = view of the frontier; "Continue" starts a mixed session; nothing locked; honest node states | A path of one-topic lessons would quietly break honest mastery | M | 6 |
| 5 | Pieces shown as "easier step", with "Type instead"; pieces never in the "recalled" count | Keeps ADR-0047's promise visible | S | 6 |
| 6 | Finish screen: three honest facts, next-review line, one optional next step | Rewarding without XP | S | 6, 11 |
| 7 | Daily goal ring: self-chosen minutes, today only, no history of misses, no reminders | A goal without guilt | S | 11, 9 |
| 8 | Library level labels and statuses from the pack; hide held-back sentences | No language literals; protects audits | S | 1, 6 |
| 9 | Library "Practise" clearly marked as extra practice (single-topic = not mastery-eligible) | Avoids false expectations | S | 6 |
| 10 | Practice hub with four shelves; hide empty features per pack | Minimalism; no dead ends | S | 1 |
| 11 | Motion and sound pass on the tokens above; reduced-motion and calm mode checked | "Feels like a real app" comes from timing | M | 11, a11y |
| 12 | Keep the session opener (voice + scene) inside the new animated lesson; verify the floor report | The redesign must not skip the immersion floor | S | 7 |
| 13 | Add/remove language: "stop studying" keeps data; delete is separate and explicit; trial packs stay out of the ring and path | Safe and reversible | M | 9 |
| 14 | Audio never late or doubled: preload the next clip, one audio element, effects never over speech | Audio lag is the main thing that feels "not smooth" on iPhone | M | 3 |
| 15 | Schedule own captured words; unblock dictionaries with licence rows | Closes the read → capture → review loop | L | 10, 5 |

**Do NOT:**
- hearts, lives, streak freezes, "you'll lose your streak", overdue numbers, red;
- XP, gems, leagues, leaderboards, shops;
- push or email reminders by default;
- multiple choice outside perception tasks and exam practice;
- count pieces, Library practice, path nodes, challenges or car listening as mastery;
- copy another app's mascot, colours, sounds, names or layouts;
- hard-code a language or level name in shared screens;
- animate next to text the learner is reading;
- build parked features "while we are there".

---

## 7. Phone checklist for the merged build

Try each on an iPhone (installed to the Home Screen) and an Android phone, one thumb, no keyboard unless stated.

**Tap-only flows**
- [ ] Fresh install → pick a language card → level → first session finished, without typing anything except answers (pieces allowed).
- [ ] Open app → Start → finish a 2-minute session: **≤ 2 taps to the first sound**.
- [ ] A new grammar item end to end: guess → explanation → tap the part → pieces → "Type instead" works.
- [ ] Miss an item on purpose, once sure and once unsure: amber panel, pack wording, no red, contrast card when sure.
- [ ] Finish screen → "One more mini-round" → Done → Today shows the ring updated once.
- [ ] Path → tap a far node → "Test me out" offered, nothing locked.
- [ ] Library → search → entry → Practise → back lands on the same entry and scroll position.
- [ ] Me → add a language → world changes → remove it → data still restorable.
- [ ] Tabs: switch all five quickly ten times; the back gesture never leaves the app mid-session without the close sheet.
- [ ] Sound off; airplane mode; phone locked during a commute episode; Japanese keyboard (Enter while composing does not submit).
- [ ] After a three-day pause (change the phone's date): only "Welcome back", ring simply empty, no counts.

**What "smooth" means**
- [ ] Visible response to any tap within 100 ms; Check → panel visible within 150 ms; panel slide 240 ms; tab switch under 300 ms; reward ≤ 900 ms and skippable.
- [ ] Cached audio starts within 300 ms of the tap; never two clips at once; no effect over speech.
- [ ] No dropped frames you can see when scrolling the path or Library (60 frames per second); nothing jumps when the keyboard or accent bar opens; Continue is never hidden behind the keyboard or the iPhone home bar.
- [ ] App usable within 2 s on a second open; offline start works.

**Accessibility**
- [ ] All targets ≥ 44 px, study buttons ≥ 56 px, 8 px apart; tab bar clear of the safe area.
- [ ] Text size XL: no cut-off text on Today, lesson, panel, finish.
- [ ] Reduced motion on: no slides or bounces, rewards are static.
- [ ] Correct and "Almost" differ by icon and words, not colour only; contrast AA in every world, light and dark.
- [ ] Screen reader: panel result is announced; target-language text is read with the right voice (`lang` set); mascot is skipped; tab names are read.
- [ ] Automated axe check: no new serious or critical findings on the new screens (CI).

---

## Research note

The web check was brief and mostly returned third-party design write-ups, not primary studies; I found nothing usable on LingoDeer, HelloChinese or SuperChinese, so statements about those apps are deliberately absent. What it supported: a first lesson before any sign-up and one clear "next" action on the home screen; spaced, successful retrieval beats massed practice; and motivation holds better when people feel choice and competence than when driven by loss (a case study describes streak pressure as a "dark nudge"). Comprehensible input, shadowing and pushed output were not covered by the search; the advice on them above rests on the project's own spec and general teaching practice, not on sources checked today.

- https://goodux.appcues.com/blog/duolingo-user-onboarding
- https://screensdesign.com/articles/language-learning-app-onboarding/
- https://pressto.amu.edu.pl/index.php/ssllt/article/view/35602
- https://d.lib.msu.edu/etd/48649/FULL_TEXT/view
- https://www.arxiv.org/abs/2203.16175
- https://link.springer.com/article/10.1007/s11528-024-00968-9
