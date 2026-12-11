<!-- stations brief (owner decisions 9 Dec 2026: more stations, level + visits, culture and geography up to C1) -->
# Building the trip stations of one pack

Lingua Worlds (repo `/home/user/lingua-worlds`) is a language-learning PWA. Each language pack has a train trip
(`packages/packs/<pack>/content/journey/journey.json`): today ONE real place (`places[0]`) and further cities under
`upcoming` that show as "coming". The story red thread (`content/journey/plot.json`, ADR-0062,
`docs/decisions/ADR-0062-story-red-thread.md`) has one chapter per stop. Read ADR-0062, the schema in
`packages/core/src/journey/packJourneySchema.ts` (`packJourneySchema`, `checkPackJourney`, `packPlotSchema`,
`checkPackPlot`) and the pack's current `journey.json`, `plot.json`, `content/hooks/themes.json`,
`content/floor/{scenes,culture}.json`, `tools/content-pipeline/generated/<pack>/floor.json` and `floor-refill.json`.

## Owner decisions you implement
1. **Every stop becomes a real place**, in trip order along the real line, with the stops listed in your task.
   The first place stays first and keeps its id. Keep the existing upcoming cities' ids' city part
   (`ja.upcoming.osaka` → `ja.place.osaka-<spot>`). The `upcoming` block may stay only for stops you were told to
   leave "coming"; otherwise remove it (if the schema needs `upcoming`, keep the last stop there).
2. **Level + visits:** each place gets `opensAt` (0–100, the curriculum difficulty scale; level bands in
   `content/library/meta.json`). The values are in your task. A city opens when the learner reaches its level;
   its chapter still closes by visits (`visits: 3`).
3. **Culture and geography grow with the level:** by the last stop (C1 / N1) a learner knows the country, not just
   the language. Each place teaches its region: where it is and how you get there, landscape, food, a landmark,
   customs and manners, local words or dialect, and at higher levels history, arts, economy and society. The
   target-language texts of a place are written AT that place's level (short and simple at A1/N5, natural adult
   language at C1/N1). Everything also gets en / de / zh help text.

## For each place
- **journey.json `places[]` entry** (schema-valid, `.strict()`): `id`, `city`, `name` (the spot in the city: market,
  harbour, old town…), `station` (the real station of that line), `themeIds` (1–3, see below), `scene` (the
  isometric picture: ground rows and 8–30 `parts` using only the part kinds in the schema; look at the existing
  place for scale and composition; make each city recognisable: coast/harbour for port cities, castle-like gate
  and trees for castle towns, `far: skyline|hills|coast`), `review: "unreviewed"`, `factCheck: "checked"`,
  `opensAt`, `realLife: { tips: 2–4 short practical tips in the target language + glosses, checked: "2026-12-09" }`.
- **Themes:** add 1–2 new session themes per place to `content/hooks/themes.json`, same shape as the existing ones
  (title, `sceneId`, `cultureId`, thread, output…), pointing at the new scene and culture items below. Reuse an
  existing theme only if it truly fits the place.
- **World scene + culture items:** append to `tools/content-pipeline/generated/<pack>/floor-refill.json`
  (same schema as `floor.json`; sections `scenes` and `culture`; ids continue the existing numbering of floor.json +
  floor-refill.json + content/floor/*.json, never reuse an id). Per place: 1–2 `scenes` (a one-sentence scene at the
  place, `setting` in English) and 3–4 `culture` items (`kind`: `capsule` for facts about the place, food, geography
  or history; `pragmatics` for manners and local ways of speaking; `proverb` only for a real, well-known proverb;
  `note` in English). Also add each new culture item's notes in de/zh to
  `tools/content-pipeline/generated/<pack>/culture-notes.json` if that file holds notes per id (follow its shape).
- **plot.json chapter** for each place: `goal`, `visits: 3`, `start` and `end` scenes (3–5 lines each, the guide's
  voice, warm light mystery: following the grandmother's travel journal), `clue` pointing to the next city. The
  chapter's lines are at the place's level and weave in the place's culture/geography. Chapters stay in trip order;
  the second journal (`threads`, if the pack has a second line) follows the same rules.
- Greetings: make sure every place has a guide greeting that can be said there (`guide.greetings`, `placeId`).

## Facts
Every fact (station on that line, order of stops, travel times, landmarks, food, opening customs, history) must be
true. Check anything you are not certain of with web search and prefer official or encyclopaedic sources. No real
living people, no brands or companies, no prices, no opening hours beyond "usually", nothing medical, legal or
political. Respectful, no stereotypes.

## Check
- `npx vitest run --project unit packages/packs/<pack>/test/journey.test.ts packages/packs/<pack>/test/plot.test.ts packages/packs/<pack>/test/hooks.test.ts`
- `pnpm check:packs <pack>`
- `node tools/content-pipeline/src/seed/assemble.ts <pack>` is NOT yours to run (other helpers are filling the
  sentence batches); instead validate floor-refill.json by parsing it with `floorOutputSchema.partial(...)` from
  `tools/content-pipeline/src/qc/schemas.ts` in a small node script.
Only edit: the pack's `journey.json`, `plot.json`, `content/hooks/themes.json`, its `PROVENANCE.md` files (add a
line), `generated/<pack>/floor-refill.json`, `generated/<pack>/culture-notes.json`. Never edit core, apps, tests,
other packs, or `s1-*`/`cues-*` files; never run git or `pnpm build`.

## Report
A few lines: the places added (city, spot, station, opensAt), what culture/geography each teaches, facts you
checked and their sources, anything that failed or that you were unsure about.
