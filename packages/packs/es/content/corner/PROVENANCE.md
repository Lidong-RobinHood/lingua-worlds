# Library corner — provenance (es)

Source: `tools/content-pipeline/generated/es/corner.json` (format `corner-content@1`), built with `pnpm content:corner es` (ADR-0058 Proposed, LANGUAGE_PACK_SPEC §3.17e).

- **Own content, AI-drafted, unreviewed** (written by Claude Code on 7 Dec 2026; PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Articles** are our own timeless easy-news texts in the style of simple-language news sites. No publisher text was used or adapted, and nothing is tied to a date or a current event. Facts are general knowledge and were **not re-checked** against a source (`factCheck: "not-rechecked"`; the app shows the label).
- **Media cards** name a work or channel and describe it in our own words. No dialogue, lyrics, subtitles, scenes, images, logos, thumbnails or audio are copied; the 3–5 phrases on each card are our own sentences on the card's theme, never quotes (cross-check `long quote`).
- **Links**: one https link per card, opened in the browser only when the learner taps "Open" (no prefetch, no embed, no thumbnail). YouTube cards link to the official channel. Films, series and anime (owner decision 7 Dec 2026, ADR-0058 decision 1) link, in this order, to the official trailer on the official YouTube channel of the studio, distributor or broadcaster (target-language trailer where available), else the official page of the work (studio, distributor or broadcaster), and only when neither could be verified to the Wikipedia article in the target language (en.wikipedia where no target-language article exists) — never to a shop, a stream, an affiliate, piracy, fan-upload or aggregator page. Every card states what its link opens (`linkKind`: trailer / official / wikipedia / channel), and the button says so ("Watch the trailer" / "Official site" / "Read more" / "Open the channel"). Every link was verified on 2026-12-07 by web search (direct page fetches are blocked by the build environment's network proxy); `checked` holds that date.
- **Audio**: see `content/audio/manifest.json`; sentences without a clip are read by the device voice.

## Articles (6, length in words)

- `plaza` — A2, places: La plaza del pueblo
- `menu-del-dia` — A2, food: El menú del día
- `bici` — A2, transport: En bici por la ciudad
- `horarios` — B1, everyday: Los horarios en España
- `movil-mesa` — B1, technology: El móvil en la mesa
- `navidad-verano` — B1, seasons: Navidad en verano

## Media cards (7)

- Dreaming Spanish — youtube, A1–B2, Dreaming Spanish: <https://www.youtube.com/channel/UCouyFdE9-Lrjo3M_2idKq1A> (checked 2026-12-07)
- Easy Spanish — youtube, A2–B2, Easy Languages: <https://www.youtube.com/channel/UCAL4AMMMXKxHDu3FqZV6CbQ> (checked 2026-12-07)
- Español con Juan — youtube, B1–B2, Juan Fernández: <https://www.youtube.com/channel/UCoHJ7PkM6T92LwgJgrnDhWA> (checked 2026-12-07)
- Coco — film, A2–B1, Pixar (Lee Unkrich, Adrián Molina) (extends media tip `es.media.coco`): <https://www.youtube.com/playlist?list=PLq-EsB1naoo9I9BT9LuW3o29ZJkJwqa_2> — official trailers (Spain Spanish), playlist "Coco de Disney•Pixar" on the Disney España channel (checked 2026-12-07)
- Ocho apellidos vascos — film, B1–B2, Emilio Martínez-Lázaro (extends media tip `es.media.ocho-apellidos`): <https://www.youtube.com/watch?v=YfopzNHLp4o> — official trailer, Universal Spain channel (distributor Universal Pictures) (checked 2026-12-07)
- La casa de papel — series, B1–B2, Álex Pina (extends media tip `es.media.casa-papel`): <https://es.wikipedia.org/wiki/La_casa_de_papel> — Wikipedia fallback (es) (checked 2026-12-07)
- Extr@ en español — series, A1–A2, no creator shown (no producer could be confirmed; the card used to say "Extr@ language series", removed 7 Dec 2026, learner check S2-3) (extends media tip `es.media.extra`): <https://en.wikipedia.org/wiki/Extra_(franchise)> — Wikipedia fallback (en; no es.wikipedia article exists — Wikidata Q309502 lists none) (checked 2026-12-07)

## Link check 2026-12-07 (films, series, anime)

Owner feedback 7 Dec 2026: Wikipedia is too generic; use the official trailer or official page where one exists. Checked by web search on 2026-12-07; direct page fetches are blocked by the build environment's network proxy, so a link was accepted only when search results clearly showed it as the official channel, video or site.

| Title | Link | What it is | Confirmed by |
|---|---|---|---|
| Coco | <https://www.youtube.com/playlist?list=PLq-EsB1naoo9I9BT9LuW3o29ZJkJwqa_2> | official trailers (Spain Spanish), playlist "Coco de Disney•Pixar" on the Disney España channel | web search 2026-12-07: the playlist of the Disney España channel holds the "Tráiler oficial para España (HD)", the teaser and the second trailer for Spain; the single video ids could not be tied to the channel, so the playlist is linked |
| Ocho apellidos vascos | <https://www.youtube.com/watch?v=YfopzNHLp4o> | official trailer, Universal Spain channel (distributor Universal Pictures) | web search 2026-12-07: "EIGHT BASQUE SURNAMES - HD Trailer" published by Universal Spain on 19 Feb 2014, before the release on 14 Mar 2014 (English upload title; the audio language could not be checked); the distributor is Universal (ecartelera, en.wikipedia) |
| La casa de papel | <https://es.wikipedia.org/wiki/La_casa_de_papel> | Wikipedia fallback (es) | no official trailer or page could be verified: Netflix and Antena 3 trailers appear on YouTube but search never showed the uploading channel, and no antena3.com or Netflix page for the series was returned |
| Extr@ en español | <https://en.wikipedia.org/wiki/Extra_(franchise)> | Wikipedia fallback (en; no es.wikipedia article exists — Wikidata Q309502 lists none) | no official site found (the series was produced 2002–2004 for schools; no producer or broadcaster page was returned) |
