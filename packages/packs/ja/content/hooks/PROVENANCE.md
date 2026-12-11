# Memory hooks, session themes and media corner — provenance (ja)

Source: `tools/content-pipeline/generated/ja/hooks.json` (prompt `hooks@1`), built with `pnpm content:hooks ja` (ADR-0053 Proposed).

- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3 "own generated content … hooks": own; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Works are named and described in our own words only.** No dialogue, lyrics, scenes, images, logos, character art or audio are copied; nothing longer than a short title is quoted (pipeline blocker `long-quote`); no links (blocker `link`).
- **Facts** about works, people and customs come from general knowledge and were **not re-checked** against a source (network access to reference sites is blocked in the build environment); they carry `factCheck: "not-rechecked"` and the app shows that label.
- **No public-domain quotations** are shipped in this version (`pd` is unused).

## Works and media named (10)

- NEWS WEB EASY — news in simple Japanese
- ちびまる子ちゃん — anime
- となりのトトロ — animated film
- 下町ロケット — TV drama
- 傷だらけの天使 — TV drama, 1974
- 半沢直樹 — TV drama
- 名探偵コナン — anime, 1996
- 孤独のグルメ — TV drama
- 日日是好日 — film
- 深夜食堂 — TV drama

- **Trip-station themes, 2026-12-09 (stations brief, owner decisions 9 Dec 2026).** Seven session themes, one per new trip place (`ja.theme.osaka-food`, `kobe-harbour`, `himeji-castle`, `okayama-garden`, `hiroshima-rivers`, `kokura-strait`, `fukuoka-yatai`), pointing at the new floor items `ja.scene.021`–`034` / `ja.cul.031`–`058` drafted in `tools/content-pipeline/generated/ja/floor-refill.json` (they reach `content/floor/*.json` with the next `seed/assemble.ts` run). Own content, AI-drafted, unreviewed; no works named, no media tips added; the Okayama theme calls back the pack's own public-domain Momotarō retelling.
