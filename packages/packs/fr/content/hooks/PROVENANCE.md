# Memory hooks, session themes and media corner — provenance (fr)

Source: `tools/content-pipeline/generated/fr/hooks.json` (prompt `hooks@1`), built with `pnpm content:hooks fr` (ADR-0053 Proposed).

- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3 "own generated content … hooks": own; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Works are named and described in our own words only.** No dialogue, lyrics, scenes, images, logos, character art or audio are copied; nothing longer than a short title is quoted (pipeline blocker `long-quote`); no links (blocker `link`).
- **Facts** about works, people and customs come from general knowledge and were **not re-checked** against a source (network access to reference sites is blocked in the build environment); they carry `factCheck: "not-rechecked"` and the app shows that label.
- **No public-domain quotations** are shipped in this version (`pd` is unused).

## Works and media named (17)

- Ah ! ça ira — song of the French Revolution, 1790
- Astérix — comics
- Bel-Ami — novel, 1885
- Dix pour cent — TV series
- Harry Potter (French edition) — novels in translation, 1998
- Il faut que je m'en aille — song, 1966
- Intouchables — film
- Je l'aime à mourir — song, 1979
- Je vais t'aimer — song, 1976
- Journal en français facile — radio news
- L'Homme qui plantait des arbres — short story and animated film, 1953
- Le Fabuleux Destin d'Amélie Poulain — film
- Le Petit Nicolas — illustrated stories
- Les Choristes — film
- Non, je ne regrette rien — song, 1960
- Si j'avais un marteau — song, 1963
- Tintin au Tibet — comic album, 1960

## Trip-station themes (2026-12-09, stations brief)

Seven new session themes, one per new trip place (`fr.theme.valence-champ-de-mars`, `fr.theme.avignon-palais`,
`fr.theme.aix-cours-mirabeau`, `fr.theme.marseille-vieux-port`, `fr.theme.toulon-cours-lafayette`,
`fr.theme.cannes-croisette`, `fr.theme.nice-cours-saleya`), pointing at the new floor items `fr.scene.021`–`027` and
`fr.cul.031`–`053` (in `tools/content-pipeline/generated/fr/floor-refill.json`, de/zh notes in `culture-notes.json`).
Own content, AI-drafted, unreviewed (CC BY 4.0); no works quoted, no links. Place facts were web-checked (see
`content/journey/PROVENANCE.md`, "Trip stations 2026-12-09").
