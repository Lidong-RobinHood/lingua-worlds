# Library corner — provenance (fr)

Source: `tools/content-pipeline/generated/fr/corner.json` (format `corner-content@1`), built with `pnpm content:corner fr` (ADR-0058 Proposed, LANGUAGE_PACK_SPEC §3.17e).

- **Own content, AI-drafted, unreviewed** (written by Claude Code on 7 Dec 2026; PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Articles** are our own timeless easy-news texts in the style of simple-language news sites. No publisher text was used or adapted, and nothing is tied to a date or a current event. Facts are general knowledge and were **not re-checked** against a source (`factCheck: "not-rechecked"`; the app shows the label).
- **Media cards** name a work or channel and describe it in our own words. No dialogue, lyrics, subtitles, scenes, images, logos, thumbnails or audio are copied; the 3–5 phrases on each card are our own sentences on the card's theme, never quotes (cross-check `long quote`).
- **Links**: one https link per card, opened in the browser only when the learner taps "Open" (no prefetch, no embed, no thumbnail). YouTube cards link to the official channel; films, series and anime link to the work's Wikipedia article in the target language (en.wikipedia where no target-language article was found) — never to a shop, a stream or an affiliate link. Every link was verified on 2026-12-07 by web search (direct page fetches are blocked by the build environment's network proxy); `checked` holds that date.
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
- Le Fabuleux Destin d'Amélie Poulain — film, B1–B2, Jean-Pierre Jeunet (extends media tip `fr.media.amelie`): <https://fr.wikipedia.org/wiki/Le_Fabuleux_Destin_d'Am%C3%A9lie_Poulain> (checked 2026-12-07)
- Les Choristes — film, B1, Christophe Barratier (extends media tip `fr.media.choristes`): <https://fr.wikipedia.org/wiki/Les_Choristes_(film)> (checked 2026-12-07)
- Intouchables — film, B1–B2, Olivier Nakache, Éric Toledano (extends media tip `fr.media.intouchables`): <https://fr.wikipedia.org/wiki/Intouchables_(film)> (checked 2026-12-07)
- Dix pour cent — series, B2, Fanny Herrero, Dominique Besnehard (extends media tip `fr.media.dix-pour-cent`): <https://fr.wikipedia.org/wiki/Dix_pour_cent> (checked 2026-12-07)
