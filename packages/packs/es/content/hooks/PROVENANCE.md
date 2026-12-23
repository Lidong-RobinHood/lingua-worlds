# Memory hooks, session themes and media corner — provenance (es)

Source: `tools/content-pipeline/generated/es/hooks.json` (prompt `hooks@1`), built with `pnpm content:hooks es` (ADR-0053 Proposed).

- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3 "own generated content … hooks": own; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Works are named and described in our own words only.** No dialogue, lyrics, scenes, images, logos, character art or audio are copied; nothing longer than a short title is quoted (pipeline blocker `long-quote`); no links (blocker `link`).
- **Facts** about works, people and customs come from general knowledge and were **not re-checked** against a source (network access to reference sites is blocked in the build environment); they carry `factCheck: "not-rechecked"` and the app shows that label.
- **No public-domain quotations** are shipped in this version (`pd` is unused).

## Works and media named (14)

- ¡Hola! — magazine, 1944
- ¿Y cómo es él? — song, 1982
- Casablanca — film, 1942
- Celia Cruz — salsa singer
- Coco — animated film (Spanish-language version)
- El patito feo — fairy tale (Spanish title), 1843
- Extra en español — sitcom for learners
- La casa de papel — TV series
- La isla bonita — song, 1987
- Me gustas tú — song
- Ocho apellidos vascos — film
- Terminator 2: Judgment Day — film, 1991
- Vamos a la playa — song, 1983
- Vivir mi vida — song

- **Station themes 2026-12-09 (stations brief).** Ten session themes, one per trip stop (Tarragona, Barcelona, Zaragoza, Córdoba, Sevilla, Cancún, Valladolid, Chichén Itzá, Izamal, Mérida), point at new floor scenes es.scene.013–023 and culture items es.cul.017–051 in `tools/content-pipeline/generated/es/floor-refill.json`; they reach `content/floor/*.json` with the next `seed/assemble.ts es` run. Own content, AI-drafted, unreviewed; facts as in `content/journey/PROVENANCE.md` ("Trip stations 2026-12-09"). No works named, no media.
