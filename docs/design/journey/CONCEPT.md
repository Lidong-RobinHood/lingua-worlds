# Journey — a travel journal instead of a lesson path (concept)

Status: **concept for the owner's decision, 7 Dec 2026.** Nothing in the app has changed. Open `index.html` in this folder to click through three looks of the same idea (`variant-a.html`, `variant-b.html`, `variant-c.html`); `prototype.html` is the recommended look (A). Screenshots are in `shots/`. All text, sound and recording in the prototype are samples and mock-ups.

## 1. The idea in five sentences

You are not climbing a path of lessons; you are **travelling through the country** whose language you learn, and you keep a **journal**. Each day there is one small trip to one place — a market street in Kyoto, a bakery in Lyon, the Central Market in Valencia. A **local guide** who lives there (Haruko, Margaux, Carmen — a neighbour, not a mascot) takes you and speaks only the target language. At the place you handle **one real situation that needs all four skills**: you hear the shopkeeper, you answer aloud, you read the sign on the door, you write one line. That line, in your own words, goes into your journal with a stamp — so the journal fills with **what you said and wrote**, not with points.

## 2. The daily loop

1. **Open the journal.** Today's page shows the place, the guide's invitation (her voice first) and one button.
2. **Today's trip.** A small isometric place — a street you can look around like a diorama.
3. **The situation**, about 10 minutes: *Listen* (the shopkeeper at natural speed; you pick what you heard among near-identical choices) → *Speak* (you answer from memory, record, compare with the guide by ear; never scored) → *Read* (a real sign; you type the answer) → a short **tip from the guide** about how people do it here → *Write* (one journal line, typed and checked).
4. **Stamp and journal entry.** The stamp says "I was there". The page keeps your sentence, your voice clip, the guide's tip, and three honest facts: minutes, recalled, new. The daily-minutes ring fills. No points, no streak.
5. Optional: a 2-minute "short walk" (mixed review with no new place).

## 3. How geography and culture grow with your level

- The **Trip map** is a small isometric country. Cities appear **as their lessons are written**. A city is "Visited", "Today's trip", "Open — go any time" or "Not written yet". There are no locks, prices, countdowns or streak gates, and the map says so.
- At A1 a country has a few everyday places (market, café, station). With each level the same cities gain harder situations (the town hall, a job interview, a debate at dinner) and new regions open — because the content exists, not because you paid or kept a streak.
- Old words **return in new places** ("限定 came back from your Tokyo trip"). That is the review system, shown as travel.
- A stamp is a memory of a visit and is never taken away. **Mastery is separate and honest**: it is still earned only by recalling something twice, a week apart, in different situations, and it is shown in *Me*.

## 4. How the existing engine fits (nothing in the engine changes)

| Journey piece | Engine piece it is a new face for |
|---|---|
| Today's trip | the normal mixed session from the session builder; the place is the session's world scene and theme of the day |
| Listen / Speak / Read / Write steps | the same task formats as today, put in one story order; reviews and new items stay mixed, with no heading that names a grammar point |
| Guide's first words | immersion floor: target-language voice first + the natural-speed moment |
| Guide's tip | immersion floor: culture touch; memory hooks appear on new items and after a miss, never while an answer is open |
| Journal line | immersion floor: the one verified learner output |
| "I'm not sure" tick, typed answers, word pieces as the easier step | honest mastery rules as they are (ratings are worked out, never self-graded; word pieces never count for mastery) |
| Record → compare by ear | the speaking route of ADR-0055; never graded, never blocks progress |
| Short walk, commute player | existing review sessions and audio episodes (car stays passive) |
| Bookshop in every town | the Library, A1–C1, nothing locked |
| Stories | chapters set in cities you have visited |
| Tab bar | **Journal · Trip · Practice · Library · Me** (was Today · Path · Practice · Library · Me) |

The design is the same for every language: a pack supplies its country map, places, guide, colours and sample lines as data. Spanish works with Spanish data and no special code — it is in the prototype.

## 5. What changes compared with today

- *Today* becomes the **Journal** (today's page + passport + earlier pages). *Path* becomes the **Trip** map. The mascots give way to the guides; chunky game buttons and the lesson path go.
- Sessions get a **story order** (listen → speak → read → write) on top of the same mixed content.
- New pack content is needed: places, guide lines, map layout, one tip per place.
- The daily-minutes ring, the Library, the Practice hub, Me, full-screen lessons and all engine rules stay.

## 6. Three looks to choose from

- **A · Sketchbook diorama** — the journal is home; ink-and-wash places taped into a paper notebook. Calm, personal, cheapest to draw.
- **B · Pocket world** — the town is home and you scroll around it; the passport slides up. Most playful, most "world"; needs the most art and care for speed.
- **C · Night train** — a wallet of tickets and stamps; places appear in a train window. Most striking, strongest type; the train idea fits some countries better than others.

Recommendation: **A as the base, with B's scrollable town inside the Place screen.** It puts the learner's own words first, keeps study screens calm, and is the least art to maintain per language.

## 7. Risks

- **Art workload.** Every place needs a small scene per language. Mitigation: scenes are built from about 12 reusable drawn-by-code parts (house, roof, tree, stall, sign, person) placed by pack data; no 3D engine, no image files. In the prototype all art for three countries is about 16 KB of compressed script.
- **Story order vs. honest mixing.** The four steps must not turn into single-topic lessons. The session builder still decides the items; the place only gives them a setting. Needs an ADR and the existing property tests run with the new order.
- **Content load.** Places, guide lines and tips are new pack content with fact checks ("AI-drafted, fact not re-checked" stays visible until reviewed).
- **Speaking on iPhone** stays record-and-compare unless the learner downloads the on-device model (ADR-0055).
- **Stereotypes.** Guides and places must feel like real neighbours and streets, not postcards; reviewers for each language should look at them.
- **Accessibility of the map and scenes.** Every city and hotspot is also a normal button with a text label; scenes are decoration for screen readers; motion is off with "reduce motion". The prototype's colour pairs were chosen at contrast ≥ 4.5 but have not had a full audit.

## 8. Build plan (after the owner picks a look)

| Phase | What | Size |
|---|---|---|
| 0 | Decision: look A, B or C; ADR "Journey shell" replacing parts of ADR-0048; tokens and provenance entry | 1–2 days |
| 1 | Isometric kit + pack scene data (one place each for ja, fr, es), behind the existing screens | 3–4 days |
| 2 | Journal home and new tab bar (Today → Journal), stamps, ring, journal entries stored on the device (new table + migration test) | 4–5 days |
| 3 | Place screen: session runner in story order, guide, feedback panel; floor and honest-mastery property tests | 5–7 days |
| 4 | Trip map (Path → Trip) with honest city states; bookshop → Library | 3–4 days |
| 5 | Content: 6–8 places per language at the owner's levels, tips, guide lines; reviews | 1–2 weeks, grows with the course |
| 6 | Polish: sounds, reduced motion, screen-reader pass, bundle check, ES proof, on-device checks | 3–4 days |

Each phase keeps `main` usable; the old shell stays until Phase 3 is green.
