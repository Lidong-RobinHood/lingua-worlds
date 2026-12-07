# ADR-0056: Journey shell — "Night train" (amends ADR-0048)

- Status: **Accepted by the owner on 7 Dec 2026** for the look (design C "Night train") and the four decisions in §1; everything else in this ADR is **Proposed** (built on the working branch behind a review flag, waiting for the owner's review).
- Concerns: UI_SPEC §2, §3.2, §3.3, §4, §7, §8, §11; LANGUAGE_PACK_SPEC new §3.17d and §7 rows; DATA_MODEL §0, §3.2, §5, §6; ALGORITHMS §0, §9, §17; PRIVACY_AND_LICENSES §5.3; ADR-0048 (playful app shell) and its addenda; concept and prototypes in `docs/design/journey/`.
- Scope of this ADR's build: phases 0–2 (foundations, isometric kit and pack scenes, Journal home with stamps and journal pages). Phases 3–4 are listed in §6 and are not built.

## 1. Decided by the owner (7 Dec 2026)
1. **Look: C "Night train".** A travel wallet of tickets and stamps; places are seen as the view from a train window; strong typography. Light mode is a warm **day train**, dark mode the **night train** (dark keeps following the phone).
2. **A passport stamp means "I was there".** It is awarded for finishing a session at a place and is **never taken away**. Mastery stays separate and honest in Me (ALGORITHMS §17 is untouched).
3. **One local guide per language** (names are pack data: Haruko, Margaux, Carmen in the first three packs).
4. **A journal entry keeps the written line plus an optional voice note** — on the device only, and inside the learner's own backups.

Earlier decisions hold: the four skills stay mixed inside every place; isometric mini-world style; the daily-minutes ring stays (no XP, no streaks); the Library stays as reference; a bottom tab bar adapted to the look (Journal · Trip · Practice · Library · Me); no appearance options beyond the sound switch.

## 2. How it is built (Proposed)
1. **A second shell behind a flag; `main` stays usable.** `#/?shell=journey` switches the Journey shell on, `#/?shell=classic` off; the choice is a device preference (`shell`). Default: **off** until phase 3 is green. With the flag off, none of the Journey code is downloaded and the ADR-0048 shell is unchanged.
2. **The place is a session's scene, not a lesson.** The engine keeps building the normal mixed session (ALGORITHMS §9, immersion floor intact; no fixed listen → speak → read → write order). The ticket on the Journal shows that plan — steps and minutes — with ONE start. A 2–5 minute day simply has fewer steps. Today's place is the one visited today, else the next place without a stamp, else the one visited longest ago; nothing is locked and nothing is "missed".
3. **Stamps (core `journey/`, lang DB table `stamps`).** Append-only, id `stamp:<profile>:<place>:<session>`, one per finished session at a place; written together with the journal page in one transaction; a stamp that exists is never rewritten or removed — not by lapses, revoked mastery, restore or merge (property tests). Awarding a stamp writes **no** review event, card or mastery row.
4. **Journal pages (table `journal`).** One page per session at a place: the session's **verified** learner output — the latest typed answer that was checked correct (the learner's own letters inside the sentence; the model sentence when the answer was accepted with a tolerated slip), an answer built from word pieces only when nothing was typed, and no line at all when nothing was checked correct. Plus the three honest facts of the finish screen (minutes, recalled, new).
5. **Voice note (table `journalVoice`).** Offered only after the learner asks on that entry; record → listen → keep or discard; at most 30 s and 600 KB (`JOURNAL_VOICE`). Never graded, never sent anywhere, never used for mastery (the speaking track is untouched). Stored as bytes in the language database — a **documented exception** to DATA_MODEL §0 "no large binaries in IndexedDB", because the note must travel in the backup file; it is written to the backup as base64 text. Removing a note leaves a small marker so an older backup does not bring it back.
6. **Pack capability `journey`** (LANGUAGE_PACK_SPEC §3.17d): rail (line, service, origin), day and night palettes for the UI and for the drawn scenes, the guide (name, role, portrait parts, greetings in the target language with translations) and the places (city, name, station, session themes, scene). Loaded on demand. Core and the web shell contain no language data; a pack without the capability keeps the classic screens.
7. **Colours.** The appearance adapter (the only DOM writer) sets `data-shell="journey"` and the pack's colours as custom properties on the root; `journey.css` maps them onto the UI_SPEC §4.2 tokens by `data-mode`, so every existing screen wears the palette. High contrast keeps the generic AAA set. Every text pair of both palettes of every pack is contrast-tested (≥ 4.5:1; reports `docs/worlds/AA-journey-<pack>.md`).
8. **Type.** Uppercase condensed type only on tickets, headers and labels. Learning text — guide lines, the learner's line, everything in the target language — stays in normal sentence case at the reading size.
9. **Isometric kit.** Twelve reusable parts drawn by code (house, shop front, station, stall, tree, lantern, bridge, train, gate, table, sign, person) plus the ticket, the stamp and the guide's portrait frame. A pack ships numbers, never image files. The window view has a gentle two-layer parallax, off under reduced motion.
10. **Storage.** Language databases go to Dexie version 3 (three new stores; migration test with fixture data). Backup `formatVersion` goes to 2 (owner decision 7 Dec 2026, §5; version 1 files are still restored); the three tables are added to the language section (`stamps` and `journal` merge as a union by id, `journalVoice` newest-wins with its removal marker).

## 3. Deliberately left out of phases 0–2
- The place screen and running the session inside the window view (phase 3); the trip map of places replacing the Path map, the station bookshop entry to the Library and the Me passport (phase 4). Until then the Trip tab opens the existing Path map.
- More than one place per pack. The data model and "today's place" rule handle many; one each is shipped.
- The guide's recorded voice: her line is read by the device voice where one exists (no pack clips yet).
- Painting the palette before first paint (`boot-world.js`): with the flag on, the classic colours can show for a moment at start-up.
- Car and other audio contexts: unchanged commute player, no place, no stamp (golden rule 8).

## 4. Consequences and risks
- A backup written with journal data cannot be restored by an **older** app version (its strict schema rejects unknown tables). With `formatVersion` 2 (§5.1) the older app says "made by a newer version". Newer versions read old backups.
- The app can now hold up to 600 KB per kept voice note in IndexedDB and in backup files.
- Place and rail names are real-world facts; they were drafted from general knowledge and web-checked on 7 Dec 2026 (§5.3). Guide lines still need a native check and keep their AI-drafted label.
- A stamp can be earned with a very short session. That is intended ("I was there"); the copy next to every stamp says that mastery is checked separately.

## 5. Owner decisions on the open questions (answered 7 Dec 2026)
1. **Backups: `formatVersion` 2 — yes.** Backups are written as version 2 now that they can carry the journal tables (`stamps`, `journal`, `journalVoice`), so an older app version says "made by a newer version" instead of "not a valid backup". Version 1 files are still restored (DATA_MODEL §6.1–6.2; unit and repository tests).
2. **A copy-typed line gets its own label.** A journal line the learner only copy-typed from the scene (the floor's echo) is stored with `lineFormat: 'echo'` and shown as "Copied from the scene" in the Journal and on the stamp moment, never as "written by you". It is used only when the session has no typed recall and no word-pieces line (a recall beats word pieces beats a copied line; property test). Word-pieces lines keep "Built by you from word pieces". The field is optional and not indexed, so no new Dexie version; the backup carries it.
3. **The first three places were fact-checked on the web (7 Dec 2026); the native check is still due.** Confirmed: Tōkaidō Shinkansen Tokyo Station → Kyoto Station and Nishiki market (about 400 m; Karasuma line Kyoto → Shijō about 4 min plus a short walk); Lyon Part-Dieu as Lyon's main TGV station and the arrival for la Croix-Rousse; AVE Madrid Puerta de Atocha (official name now Madrid-Puerta de Atocha-Almudena Grandes) → Valencia Joaquín Sorolla (about 2 h). Corrected: the French rail line is the **LGV Sud-Est**, not the classic "Ligne Paris – Lyon – Marseille". The places now carry `factCheck: "checked"`; guide lines and seasonal remarks remain AI-drafted (`review: "unreviewed"`), and the Journal keeps an AI-drafted note ("…still await a native-speaker check; the place facts were checked on the web"). Notes in each pack's `content/journey/PROVENANCE.md`.
4. **No way back to the classic look once the journey shell is the default.** When the flip happens (after phase 3 and the ES proof, §6) the ADR-0048 classic shell is removed entirely; there will be no `#/?shell=classic` afterwards. Until the flip, the classic shell stays the default and `#/?shell=classic` keeps working.
5. **A stamp after a session of under a minute is fine** ("I was there"; mastery is checked separately).

## 6. Phase plan
- Phases 0–2 (this ADR's build): foundations, isometric kit and pack scenes, Journal home with stamps and journal pages — behind `#/?shell=journey`.
- Phase 3: the place screen and running the session inside the window view.
- ES proof (TEST_PLAN §8) on the journey shell.
- **Flip:** the journey shell becomes the default and the classic shell (ADR-0048 look, its screens and its `#/?shell=classic` switch) is **removed entirely** in the same step (owner decision 4, §5). The `shell` device preference is then dropped.
- Phase 4: the trip map of places replacing the Path map, the station bookshop entry to the Library and the Me passport.

## Addendum (7 Dec 2026): real-life tips on the stamp moment
Owner request: "put in a small tip when doing the visits with real-life reference, for people who want to visit there in real life or have been." A place may carry optional pack data `realLife` (1–4 short target-language tips, glossed, no links, plus the `checked` date; LANGUAGE_PACK_SPEC §3.17d). The stamp moment shows a small card "If you go there — or have been": tips in the target language first, the translation behind "Show translation", and "Checked <date> — opening times can change, check before you go." No links and no outbound calls (golden rule 9); the web sources are in each pack's `content/journey/PROVENANCE.md`. The first three places have three tips each (facts web-checked 7 Dec 2026; the target-language wording is AI-drafted and needs a native check). Not added to the Journal's next-stop area (optional; left out to keep the home calm).

