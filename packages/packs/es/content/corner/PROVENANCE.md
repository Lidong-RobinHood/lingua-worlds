# Library corner — provenance (es)

Source: `tools/content-pipeline/generated/es/corner.json` (format `corner-content@1`), built with `pnpm content:corner es` (ADR-0058 Proposed, LANGUAGE_PACK_SPEC §3.17e).

- **Own content, AI-drafted, unreviewed** (written by Claude Code on 7 Dec 2026; PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Articles** are our own timeless easy-news texts in the style of simple-language news sites. No publisher text was used or adapted, and nothing is tied to a date or a current event. Facts are general knowledge and were **not re-checked** against a source (`factCheck: "not-rechecked"`; the app shows the label).
- **Media cards** name a work or channel and describe it in our own words. No dialogue, lyrics, subtitles, scenes, images, logos, thumbnails or audio are copied; the 3–5 phrases on each card are our own sentences on the card's theme, never quotes (cross-check `long quote`).
- **Links**: one https link per card, opened in the browser only when the learner taps "Open" (no prefetch, no embed, no thumbnail). YouTube cards link to the official channel; films, series and anime link to the work's Wikipedia article in the target language (en.wikipedia where no target-language article was found) — never to a shop, a stream or an affiliate link. Every link was verified on 2026-12-07 by web search (direct page fetches are blocked by the build environment's network proxy); `checked` holds that date.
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
- Coco — film, A2–B1, Pixar (Lee Unkrich, Adrián Molina) (extends media tip `es.media.coco`): <https://es.wikipedia.org/wiki/Coco_(pel%C3%ADcula)> (checked 2026-12-07)
- Ocho apellidos vascos — film, B1–B2, Emilio Martínez-Lázaro (extends media tip `es.media.ocho-apellidos`): <https://es.wikipedia.org/wiki/Ocho_apellidos_vascos> (checked 2026-12-07)
- La casa de papel — series, B1–B2, Álex Pina (extends media tip `es.media.casa-papel`): <https://es.wikipedia.org/wiki/La_casa_de_papel> (checked 2026-12-07)
- Extr@ en español — series, A1–A2, Extr@ language series (extends media tip `es.media.extra`): <https://en.wikipedia.org/wiki/Extra_(franchise)> (checked 2026-12-07)
