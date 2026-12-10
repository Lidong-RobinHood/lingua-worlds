# Journey shell data — provenance (es)

File: `journey.json` (LANGUAGE_PACK_SPEC §3.17d, ADR-0056 "Night train"). Written for this project on 2026-12-07.

- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party
  file is committed, so no licence-ledger row is needed.
- **No image files.** The scene is a list of numbers (a ground grid and parts of the app's own isometric kit); the
  guide's portrait is a list of parts and colours; the palettes are plain hex colours chosen for this project and
  contrast-tested (`docs/worlds/AA-journey-es.md`). Nothing was traced or copied from a photo, map, logo or livery
  artwork; the train colours only suggest the country's rail feel.
- **The guide (Carmen) is invented.** She is not a real person and not modelled on one.
- **Real-world names** — the place (Valencia, el Mercado Central) and the rail names (Línea de alta velocidad Madrid – Valencia; Madrid Puerta de Atocha and Valencia Joaquín Sorolla) — are plain facts written from general
  knowledge and were **not re-checked** against a source at first (reference sites are blocked in the build environment); see the fact check below. The
  place carries `review: "unreviewed"` and `factCheck: "not-rechecked"` until the fact check below, and the Journal shows that note. A native
  reviewer should confirm the names, the station on the ticket and the guide's lines before the labels change.
- **Fact check 2026-12-07 (web).** Confirmed: the AVE runs from Madrid Puerta de Atocha (official name now
  Madrid-Puerta de Atocha-Almudena Grandes; the ticket keeps the short everyday name) to Valencia Joaquín Sorolla in
  about 2 hours. The place now carries `factCheck: "checked"`. The guide's lines and seasonal remarks remain
  AI-drafted and still need a native-speaker check, so `review: "unreviewed"` and the on-screen AI-drafted note stay.
- **Real-life tips 2026-12-07 (web-checked facts; wording AI-drafted).** `places[].realLife` holds three short tips
  for the Mercado Central: open Monday to Saturday, 7:30–15:00, closed on Sundays and public holidays; entry is free
  (you only pay for what you buy); going in the morning, when the stalls are fullest, is a soft suggestion. Sources (not
  shown in the app): https://www.visitvalencia.com/en/what-to-do-valencia/valencian-culture/monuments-in-valencia/central-market ,
  https://www.valencia.es/cas/infociudad/-/asset_publisher/DFHqZCbLF0Iv/content/infociudad-mercado-central . The Spanish
  wording of the tips is AI-drafted and needs a native check.
- **Guide lines** are short invitations in the target language with translations for every support language; no
  quotations, no links.
- **Upcoming cities 2026-12-09 (owner decision, ADR-0056 P11; web search only).** `upcoming` lists cities further
  along the line that the trip map shows as "Not written yet": names, stations and the train that reaches them —
  no scene, no stamp, never a place to visit. Chosen by the owner: Valencia → Barcelona (Euromed) → Zaragoza (AVE) →
  Sevilla (AVE, direct — "sin transbordo", no change of train; some of these trains pass through Madrid Puerta de
  Atocha with passengers staying on board, so the wording never says "without passing Madrid"), and a separate second
  line in Mexico on the Tren Maya, Cancún (station Cancún Aeropuerto, next to the airport) → Mérida (Yucatán) (station
  Mérida-Teya, in Teya). Both Mexican stations lie outside the city centre; nothing in the wording says the train
  arrives in the old town. The Mexican line is drawn on its own and never joined to the Spanish one. Operator pages
  (renfe.com, trenmaya.gob.mx) could not be opened in full from the build environment; they were read through search
  summaries. Confidence: Barcelona and Zaragoza high; **Zaragoza → Sevilla medium** (direct AVE resumed March 2026
  after the Adamuz accident, two a day from 4 May 2026; no timetable for Oct–Dec 2026 found); Tren Maya high (no
  suspension reported up to 9 Dec 2026, nothing dated Nov–Dec 2026 found). Re-check every leg on the operator's site
  before any of these cities becomes a real place. Sources (not shown in the app):
  - Barcelona: https://grupo.renfe.com/es/es/sala-de-prensa/noticias/2026/05/renfe-incrementa-oferta-servicios-euromed-valencia-castello-barcelona ,
    https://www.renfe.com/es/es/experiencias/rutas/valencia-barcelona , https://es.wikipedia.org/wiki/Renfe_Euromed
  - Zaragoza: https://www.omio.es/trenes/barcelona-sants/zaragoza-delicias-npaq9 ,
    https://help.raileurope.com/article/43819-spain-renfe-trains , https://www.seat61.com/trains-and-routes/barcelona-to-madrid-by-train
  - Sevilla: https://www.elespanol.com/aragon/actualidad/20260429/oficial-zaragoza-recupera-viajes-directos-ave-ciudades-turisticas-espana/1003744226985_0.html ,
    https://www.soydezaragoza.es/nuevas-conexiones-zaragoza-andalucia ,
    https://en.ara.cat/society/renfe-restores-the-barcelona-seville-ave-high-speed-train-service-after-month-and-half-of-inactivity_25_5673657.html ,
    https://www.thespanisheye.com/2026/03/10/direct-trains-between-sevilla-and-barcelona-resume-after-deadly-adamuz-crash/
  - Cancún → Mérida (Tren Maya): https://www.trenmaya.gob.mx/horarios.php , http://www.trenmaya.gob.mx/comunicado130926.php ,
    https://www.trenmaya.gob.mx/comunicado220926.php ,
    https://www.poresto.com/yucatan/2026/7/8/viaja-en-tren-maya-de-merida-a-cancun-en-verano-2026-costos-tiempo-de-recorrido-y-como-comprar-boletos.html ,
    https://www.cronica.com.mx/nacional/2026/10/09/tren-maya-2026-precios-y-tarifas-actualizadas/
  The Chinese and German names are standard exonyms written from general knowledge, not web-checked.
- **Story red thread (ADR-0062), 2026-12-09.** `plot.json` holds the story "the guide's letter" (owner decision 9 Dec
  2026): the guide invites the learner to help find the stops of an old travel journal her grandmother left; one
  chapter per stop of the trip — the place (3 visits close it; scenes of 4 lines at its start and end, a goal and a
  clue) and every upcoming city (goal and a teaser only, shown as "coming"), plus a second journal (cousin Lucía's) along the
  separate Tren Maya line, all coming.
  **Own content, AI-drafted, unreviewed** (`review: "unreviewed"`; CC BY 4.0 like the rest of this file). The
  grandmother, her journal, the stall keeper and the postcard are **fiction**; no real person is meant. The story
  names only places and cities already in `journey.json` (fact-checked there) and adds **no real-world facts**
  (no opening hours, sights or history). Target-language lines and the en/de/zh help were drafted together and need a
  native-speaker check.
- **Trip stations 2026-12-09 (owner decisions "level + visits", stations brief; web search only).** New real places in
  trip order, each with `opensAt`, scene, themes, real-life tips (`checked: "2026-12-09"`), a greeting and a written
  chapter (3 visits): Tarragona (el anfiteatro romano; station Camp de Tarragona, outside the city; 13, A1) →
  Barcelona (el Port Vell; Barcelona Sants; 25, A2) → Zaragoza (la plaza del Pilar; Zaragoza Delicias; 45, B1) →
  Córdoba (la judería; "Córdoba Central", the everyday name — the station's official name since 2025 honours a
  politician, so the ticket's short name is used; 63, B2). Valencia keeps its id and gets `opensAt: 0`; its clue
  now points to Tarragona. **Sevilla (Santa Justa, planned 81, C1) stays "coming"** in `upcoming.stops`: the
  schema needs `upcoming` to keep the Tren Maya line and `upcoming.stops` needs at least one stop (brief: "keep the
  last stop there"). The **Tren Maya** journal (cousin Lucía's) now lists Cancún (Cancún Aeropuerto) → Valladolid →
  Chichén Itzá → Izamal → Mérida (station renamed to its official name **Teya Mérida**, in the municipality of
  Kanasín, outside Mérida); intermediate stations Leona Vicario, Nuevo Xcán and Tixkokob are skipped, not
  reordered. These stops stay "coming": `checkPackPlot` only lets a second journal follow `upcoming.lines[i]`,
  whose ids must be `es.upcoming.*`, so a thread chapter cannot be a written place yet (needs a core change).
  Their floor scenes, culture items and session themes are already written. Rail geography stated honestly:
  Zaragoza → Córdoba normally runs via Madrid (few direct trains), said in the Zaragoza clue, the Córdoba scene and
  a real-life tip. Facts checked (sources not shown in the app): Euromed Valencia Joaquín Sorolla – Camp de
  Tarragona – Barcelona since the Mediterranean corridor change of Jan 2020
  (https://www.diaridetarragona.com/tarragona/Tarragona-dice-adios-al-Euromed-20200111-0009.html ,
  https://www.diarimes.com/es/camp-tarragona/260520/renfe-amplia-euromed-barcelona-valencia-parada-tarragona-sexto-tren-diario_220572.html);
  Camp de Tarragona in La Secuita, about 8–11 km from the city (https://www.ouigo.com/es/en/camp-de-tarragona-station ,
  https://en.wikipedia.org/wiki/Camp_de_Tarragona_railway_station); Barcelona – Sevilla AVE stops Camp de Tarragona,
  Zaragoza, Madrid, Córdoba (https://www.spain.info/es/ruta/explore-spain-on-high-speed-trains/ ,
  https://en.ara.cat/society/renfe-restores-the-barcelona-seville-ave-high-speed-train-service-after-month-and-half-of-inactivity_25_5673657.html);
  Córdoba station name (https://boe.es/boe/dias/2025/06/27/pdfs/BOE-B-2025-24193.pdf); Tren Maya station order
  Cancún Aeropuerto, Leona Vicario, Nuevo Xcán, Valladolid, Chichén Itzá, Izamal, Tixkokob, Teya Mérida
  (https://www.trenmaya.gob.mx/horarios.php , https://www.gob.mx/cms/uploads/attachment/file/806379/Fonatur_Tren_Maya__27feb23.pdf ,
  https://en.wikipedia.org/wiki/Teya_M%C3%A9rida_railway_station , https://en.wikipedia.org/wiki/Chich%C3%A9n_Itz%C3%A1_railway_station
  — near Pisté); Mérida–Cancún service running in 2026 (https://www.poresto.com/quintana-roo/2026/10/9/tren-maya-amplia-conectividad-turistica-rutas-quintana-roo.amp.html);
  Valladolid 1543/1545 and cenote Zací (https://en.wikipedia.org/wiki/Valladolid,_Yucat%C3%A1n); Izamal convent and
  Kinich Kak Moo (https://www.lonelyplanet.com/mexico/izamal/attractions/convento-de-san-antonio-de-padua/a/poi-sig/501692/361709 ,
  https://www.mexicodesconocido.com.mx/lugares-turisticos-en-izamal.html). Landmarks, food and customs (Tarraco and
  castells, Sant Jordi, Sagrada Família, cierzo, Pilar, Mezquita-Catedral, Patios, salmorejo, Casa de Contratación,
  Giralda, Kukulkán equinox, cochinita pibil, cenote from Maya) are encyclopaedic general knowledge, not re-fetched
  (es.wikipedia.org is not reachable from the build environment). Story lines remain fiction (grandmother, stall
  and shop keepers, the patio family); **own content, AI-drafted, unreviewed**, native check due. Mexican places use
  Mexican usage (ustedes, ¿mande?, ahorita, nomás, padre, ¿les late?, jitomate, platicar).
- **Trip stations, second step 2026-12-09 (core: places on a separate line, ADR-0062 §5.5).** Every stop is now a real
  place and nothing is left "coming": Sevilla (Triana, a orillas del Guadalquivir; Sevilla Santa Justa; 81, C1) closes
  the main journal and its clue hands over to Lucía's journal; the Tren Maya places carry `line: 0` — Cancún (la playa
  del Caribe; Cancún Aeropuerto; 25), Valladolid (Yucatán) (el cenote Zací; Valladolid; 45), Chichén Itzá (la pirámide
  de Kukulkán; Chichén Itzá; 54), Izamal (el convento de San Antonio de Padua; Izamal; 63), Mérida (Yucatán) (la Plaza
  Grande; Teya Mérida; 72) — each with scene, theme, real-life tips (`checked: "2026-12-09"`), greeting and a written
  chapter (3 visits). `upcoming.stops` and the line's stops are empty; the line keeps its name only. Extra facts
  checked: Valladolid's Tren Maya station lies on the northern outskirts, about 10 minutes by taxi from the centre
  (https://yucatanmagazine.com/valladolids-tren-maya-station-to-begin-operations-in-january-2024/ ,
  https://everythingplayadelcarmen.com/everything-about-the-valladolid-tren-maya-station-and-connections); Chichén
  Itzá station is near Pisté, a few km from the site; climbing the pyramid is no longer allowed. This supersedes the
  "Sevilla stays coming / Tren Maya stays coming" sentences of the entry above.

## Food stops (`food.json`, ADR-0076)
Source: `tools/content-pipeline/generated/es/food.json`, built with `pnpm content:food es`. One local dish per place of the
trip (lines by level, four words, a culture card). **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3;
CC BY 4.0). Facts are general knowledge; no brand, restaurant, price or health claim. No third-party file is committed.
