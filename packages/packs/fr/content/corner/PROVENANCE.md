# Library corner — provenance (fr)

Source: `tools/content-pipeline/generated/fr/corner.json` (format `corner-content@1`), built with `pnpm content:corner fr` (ADR-0058 Proposed, LANGUAGE_PACK_SPEC §3.17e).

- **Own content, AI-drafted, unreviewed** (written by Claude Code on 7 Dec 2026; PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Articles** are our own timeless easy-news texts in the style of simple-language news sites. No publisher text was used or adapted, and nothing is tied to a date or a current event. Facts are general knowledge and were **not re-checked** against a source (`factCheck: "not-rechecked"`; the app shows the label).
- **Media cards** name a work or channel and describe it in our own words. No dialogue, lyrics, subtitles, scenes, images, logos, thumbnails or audio are copied; the 3–5 phrases on each card are our own sentences on the card's theme, never quotes (cross-check `long quote`).
- **Links**: one https link per card, opened in the browser only when the learner taps "Open" (no prefetch, no embed, no thumbnail). YouTube cards link to the official channel. Films, series and anime (owner decision 7 Dec 2026, ADR-0058 decision 1) link, in this order, to the official trailer on the official YouTube channel of the studio, distributor or broadcaster (target-language trailer where available), else the official page of the work (studio, distributor or broadcaster), and only when neither could be verified to the Wikipedia article in the target language (en.wikipedia where no target-language article exists) — never to a shop, a stream, an affiliate, piracy, fan-upload or aggregator page. Every card states what its link opens (`linkKind`: trailer / official / wikipedia / channel), and the button says so ("Watch the trailer" / "Official site" / "Read more" / "Open the channel"). Every link was verified on 2026-12-07 by web search (direct page fetches are blocked by the build environment's network proxy); `checked` holds that date.
- **Audio**: see `content/audio/manifest.json`; sentences without a clip are read by the device voice.

## Articles (6, length in words)

- `boulangerie` — A2, food: La boulangerie du quartier
- `marche` — A2, everyday: Le marché
- `train` — A2, transport: Voyager en train
- `vacances-ete` — B1, seasons: Les grandes vacances
- `velo-libre-service` — B1, technology: Le vélo en libre-service
- `pause-dejeuner` — B1, culture: La pause déjeuner

## Media cards (7)

- innerFrench — youtube, B1–B2, Hugo Cotton: <https://www.youtube.com/channel/UCI4xp8qHD1MDErkqxb1dPbA> (checked 2026-12-07)
- Easy French — youtube, A2–B2, Easy Languages: <https://www.youtube.com/channel/UCoUWq2QawqdC3-nRXKk-JUw> (checked 2026-12-07)
- Français Authentique — youtube, B1–B2, Johan Tekfak: <https://www.youtube.com/channel/UCQpM25U6iqaRSO-SZxd5oDw> (checked 2026-12-07)
- Le Fabuleux Destin d'Amélie Poulain — film, B1–B2, Jean-Pierre Jeunet (extends media tip `fr.media.amelie`): <https://ugcdistribution.fr/film/le-fabuleux-destin-d-amelie-poulain/> — official site (distributor UGC Distribution, film page) (checked 2026-12-07)
- Les Choristes — film, B1, Christophe Barratier (extends media tip `fr.media.choristes`): <https://www.pathefilms.com/en/movies/les-choristes/> — official site (Pathé Films, film page; the only address search confirmed is the /en/ one, the page names the film by its French title) (checked 2026-12-07)
- Intouchables — film, B1–B2, Olivier Nakache, Éric Toledano (extends media tip `fr.media.intouchables`): <https://www.gaumont.com/en/movie/the-untouchables> — official site (distributor Gaumont, film page; /en/ address, page title "Intouchables") (checked 2026-12-07)
- Dix pour cent — series, B2, Fanny Herrero, Dominique Besnehard (extends media tip `fr.media.dix-pour-cent`): <https://fr.wikipedia.org/wiki/Dix_pour_cent> — Wikipedia fallback (fr) (checked 2026-12-07)

## Link check 2026-12-07 (films, series, anime)

Owner feedback 7 Dec 2026: Wikipedia is too generic; use the official trailer or official page where one exists. Checked by web search on 2026-12-07; direct page fetches are blocked by the build environment's network proxy, so a link was accepted only when search results clearly showed it as the official channel, video or site.

| Title | Link | What it is | Confirmed by |
|---|---|---|---|
| Le Fabuleux Destin d'Amélie Poulain | <https://ugcdistribution.fr/film/le-fabuleux-destin-d-amelie-poulain/> | official site (distributor UGC Distribution, film page) | web search 2026-12-07 restricted to ugcdistribution.fr: "Le Fabuleux Destin d'Amélie Poulain - UGC Distribution" at this address; no trailer upload on an official UGC YouTube channel could be confirmed (uploads found were unattributed) |
| Les Choristes | <https://www.pathefilms.com/en/movies/les-choristes/> | official site (Pathé Films, film page; the only address search confirmed is the /en/ one, the page names the film by its French title) | web search 2026-12-07 restricted to www.pathefilms.com: "Les Choristes" film page at this address (Pathé is co-producer and rights holder); no official Pathé trailer upload could be confirmed |
| Intouchables | <https://www.gaumont.com/en/movie/the-untouchables> | official site (distributor Gaumont, film page; /en/ address, page title "Intouchables") | web search 2026-12-07 restricted to www.gaumont.com: film page at this address, linked as "Voir la fiche film" from gaumont.com/fr/actualites/intouchables-de-retour-au-cinema; no trailer on a confirmed Gaumont channel |
| Dix pour cent | <https://fr.wikipedia.org/wiki/Dix_pour_cent> | Wikipedia fallback (fr) | no official trailer or page could be verified: France 2 trailers appear on YouTube but search never showed the uploading channel, and france.tv cannot be searched from the build environment |
