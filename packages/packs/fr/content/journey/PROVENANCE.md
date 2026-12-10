# Journey shell data — provenance (fr)

File: `journey.json` (LANGUAGE_PACK_SPEC §3.17d, ADR-0056 "Night train"). Written for this project on 2026-12-07.

- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party
  file is committed, so no licence-ledger row is needed.
- **No image files.** The scene is a list of numbers (a ground grid and parts of the app's own isometric kit); the
  guide's portrait is a list of parts and colours; the palettes are plain hex colours chosen for this project and
  contrast-tested (`docs/worlds/AA-journey-fr.md`). Nothing was traced or copied from a photo, map, logo or livery
  artwork; the train colours only suggest the country's rail feel.
- **The guide (Margaux) is invented.** She is not a real person and not modelled on one.
- **Real-world names** — the place (Lyon, la Croix-Rousse) and the rail names (LGV Sud-Est, corrected from "Ligne Paris – Lyon – Marseille" on 2026-12-07; Paris Gare de Lyon and Lyon Part-Dieu) — are plain facts written from general
  knowledge and were **not re-checked** against a source at first (reference sites are blocked in the build environment); see the fact check below. The
  place carries `review: "unreviewed"` and `factCheck: "not-rechecked"` until the fact check below, and the Journal shows that note. A native
  reviewer should confirm the names, the station on the ticket and the guide's lines before the labels change.
- **Fact check 2026-12-07 (web).** Confirmed: Lyon Part-Dieu is Lyon's main TGV station and the right arrival for
  la Croix-Rousse. Corrected: the TGV from Paris Gare de Lyon to Lyon Part-Dieu runs on the **LGV Sud-Est** (the
  high-speed line); "Ligne Paris – Lyon – Marseille" is the classic line, so `rail.line` now reads "LGV Sud-Est". The
  place now carries `factCheck: "checked"`. The guide's lines and seasonal remarks remain AI-drafted and still need a
  native-speaker check, so `review: "unreviewed"` and the on-screen AI-drafted note stay.
- **Real-life tips 2026-12-07 (web-checked facts; wording AI-drafted).** `places[].realLife` holds three short tips
  for la Croix-Rousse: the food market on the boulevard de la Croix-Rousse runs in the mornings (roughly 6:00–13:30)
  and is closed on Mondays; on Saturdays there is also an organic market on the boulevard; from Hôtel de Ville the
  metro C — a rack railway, the only rack metro in France — climbs the hill (from Lyon Part-Dieu, reach Hôtel de Ville
  by metro first; the tip does not give that route). Sources (not shown in the app):
  https://www.lyon.fr/lieu/marches-alimentaires/marche-alimentaire-de-la-croix-rousse ,
  https://en.visiterlyon.com/taste-the-finest/markets-of-lyon/lyons-markets-by-day ,
  https://en.lyon-france.com/sortir/boutiques-et-shopping/marches-alimentaires/marche-biologique-de-la-croix-rousse ;
  rack metro: https://sytral.fr/uploads/Externe/8f/674_229_CP_MetroC.pdf (SYTRAL press kit) and
  https://en.wikipedia.org/wiki/Lyon_Metro_Line_C . The sources disagree slightly on the market hours and the city page
  lists none, so the tip says "environ". The French wording of the tips is AI-drafted and needs a native check.
- **Guide lines** are short invitations in the target language with translations for every support language; no
  quotations, no links.
- **Upcoming cities 2026-12-09 (owner decision, ADR-0056 P11; web search only).** `upcoming` lists cities further
  along the line that the trip map shows as "Not written yet": names, stations and the train that reaches them —
  no scene, no stamp, never a place to visit. Chosen by the owner: Lyon → Avignon (station Avignon TGV, about 6 km
  from the centre; TGV INOUI on the LGV Rhône-Alpes and LGV Méditerranée) → Marseille (Marseille-Saint-Charles; LGV
  Méditerranée) → Nice (Nice-Ville). **The Marseille → Nice leg is a classic coastal line, not a high-speed line**, so
  it is labelled "Train sur ligne classique (pas de LGV)"; the official name of that line was not confirmed by a source
  opened here, so it is not printed. Operator pages (sncf-connect.com) were read through search summaries only.
  Confidence: high for all three legs. Re-check on the operator's site before any of these cities becomes a real
  place. Sources (not shown in the app):
  - Avignon: https://www.sncf-connect.com/train/trajet/lyon/avignon-tgv , https://www.sncf-connect.com/train/trajet/lyon/avignon ,
    https://en.wikipedia.org/wiki/Avignon_TGV_station , https://en.wikipedia.org/wiki/LGV_M%C3%A9diterran%C3%A9e
  - Marseille: https://www.sncf-connect.com/train/trajet/marseille/avignon-tgv , https://www.sncf-connect.com/tgv-inoui/trajet/marseille/lyon
  - Nice: https://www.sncf-connect.com/train/trajet/marseille/nice , https://www.sncf-connect.com/train/horaires/marseille/nice ,
    https://www.thetrainline.com/train-times/marseille-st-charles-to-nice-ville
  The Chinese and German names are standard exonyms written from general knowledge, not web-checked.
- **Story red thread (ADR-0062), 2026-12-09.** `plot.json` holds the story "the guide's letter" (owner decision 9 Dec
  2026): the guide invites the learner to help find the stops of an old travel journal her grandmother left; one
  chapter per stop of the trip — the place (3 visits close it; scenes of 4 lines at its start and end, a goal and a
  clue) and every upcoming city (goal and a teaser only, shown as "coming").
  **Own content, AI-drafted, unreviewed** (`review: "unreviewed"`; CC BY 4.0 like the rest of this file). The
  grandmother, her journal, the stall keeper and the postcard are **fiction**; no real person is meant. The story
  names only places and cities already in `journey.json` (fact-checked there) and adds **no real-world facts**
  (no opening hours, sights or history). Target-language lines and the en/de/zh help were drafted together and need a
  native-speaker check.
- **Trip stations 2026-12-09 (owner decisions 9 Dec 2026: more stations, level + visits, culture and geography up to
  C1; stations brief).** Every stop is now a real place, in trip order along the TGV line from Paris Gare de Lyon south:
  Lyon (la Croix-Rousse, Lyon Part-Dieu, opensAt 0) → Valence (le Champ de Mars, Valence TGV, 13) → Avignon (la place
  du Palais, Avignon TGV, 25) → Aix-en-Provence (le cours Mirabeau, Aix-en-Provence TGV, 45) → Marseille (le Vieux-Port,
  Marseille-Saint-Charles, 54) → Toulon (le cours Lafayette, Toulon, 63) → Cannes (la Croisette, Cannes, 72) → Nice (le
  cours Saleya, Nice-Ville, 81). The `upcoming` block is removed (no stop is left "coming"); the old upcoming ids
  keep their city part (`fr.upcoming.avignon` → `fr.place.avignon-palais-des-papes`, likewise Marseille and Nice).
  Each new place has a drawn scene (own numbers, no image), a guide greeting, 3–4 real-life tips (`checked:
  "2026-12-09"`) and a story chapter in `plot.json` (3 visits; start/end scenes written at the place's level, A1 → C1;
  the Lyon chapter's clue now points to Valence). The grandmother's trip, the fishmonger and the letters stay fiction;
  the real-world facts woven into the lines (the mistral, the popes in Avignon in the 14th century, Cézanne and the
  Sainte-Victoire, Marseille founded by Greeks c. 600 BC, the siege of Toulon 1793, the Cannes festival in May, the
  prisoner in the iron mask on Sainte-Marguerite, Nice French since the Treaty of Turin 1860, Nissart) were checked.
  **Fact check (web search summaries; reference sites could not be opened directly from the build environment).**
  Line order: TGV services Lyon Part-Dieu → Valence TGV → Avignon TGV → Aix-en-Provence TGV → Marseille-Saint-Charles
  run on the LGV Rhône-Alpes / LGV Méditerranée (not every train calls at every station); east of Marseille the TGV
  to Nice continues on the classic coastal line Marseille – Vintimille, Toulon first, then Cannes and Nice-Ville (not
  every train stops everywhere). Stations: Valence TGV is at Alixan, about 10 km from the centre, TER link to
  Valence-Ville; Aix-en-Provence TGV is on the Arbois plateau, 12–15 km out, shuttle coach; Avignon TGV is outside
  the town with a shuttle train to Avignon Centre. Sources (not shown in the app): sncf-connect.com timetable pages
  (lyon/marseille, marseille/valence-tgv, lyon/aix-en-provence-tgv, paris/nice), en.wikipedia.org (LGV Méditerranée,
  Valence TGV station, Aix-en-Provence station, Nice-Ville, Toulon and Cannes stations, Siege of Toulon), Larousse and
  BnF (Marseille, Festival d'Avignon), festival-cannes.com (1946), whc.unesco.org/en/list/1635 (Nice, 2021),
  valence-romans-tourisme.com / ladrometourisme.com (le suisse, "À Valence, le Midi commence", kiosque Peynet),
  provence-alpes-cotedazur.com (cade, Cours Lafayette market, Aix TGV), aixenprovencetourism.com, routard.com and
  france.fr (calisson, Cézanne, cours Mirabeau). Not confirmed by a source opened here and written from general
  knowledge: the Avignon TGV–Centre shuttle train, the metro lines at Saint-Charles and the Vieux-Port ferry, the
  Mont Faron cable car stopping in strong wind, the Cours Saleya flower market's Monday closure, Nice's pebble
  beaches and tram, the Tanneron mimosa, bilingual street signs in Old Nice. All wording is AI-drafted and needs a
  native-speaker check (`review: "unreviewed"`).

## Food stops (`food.json`, ADR-0076)
Source: `tools/content-pipeline/generated/fr/food.json`, built with `pnpm content:food fr`. One local dish per place of the
trip (lines by level, four words, a culture card). **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3;
CC BY 4.0). Facts are general knowledge; no brand, restaurant, price or health claim. No third-party file is committed.
