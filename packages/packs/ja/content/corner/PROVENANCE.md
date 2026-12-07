# Library corner — provenance (ja)

Source: `tools/content-pipeline/generated/ja/corner.json` (format `corner-content@1`), built with `pnpm content:corner ja` (ADR-0058 Proposed, LANGUAGE_PACK_SPEC §3.17e).

- **Own content, AI-drafted, unreviewed** (written by Claude Code on 7 Dec 2026; PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Articles** are our own timeless easy-news texts in the style of simple-language news sites. No publisher text was used or adapted, and nothing is tied to a date or a current event. Facts are general knowledge and were **not re-checked** against a source (`factCheck: "not-rechecked"`; the app shows the label).
- **Media cards** name a work or channel and describe it in our own words. No dialogue, lyrics, subtitles, scenes, images, logos, thumbnails or audio are copied; the 3–5 phrases on each card are our own sentences on the card's theme, never quotes (cross-check `long quote`).
- **Links**: one https link per card, opened in the browser only when the learner taps "Open" (no prefetch, no embed, no thumbnail). YouTube cards link to the official channel; films, series and anime link to the work's Wikipedia article in the target language (en.wikipedia where no target-language article was found) — never to a shop, a stream or an affiliate link. Every link was verified on 2026-12-07 by web search (direct page fetches are blocked by the build environment's network proxy); `checked` holds that date.
- **Audio**: see `content/audio/manifest.json`; sentences without a clip are read by the device voice.

## Articles (6, length in characters)

- `konbini` — N4, everyday: 便利なコンビニ
- `densha-manaa` — N4, transport: 電車の中のマナー
- `ohanami` — N3, seasons: 春のお花見
- `ekiben` — N3, food: 旅の楽しみ、駅弁
- `cashless` — N2, technology: 現金かスマホか
- `sento` — N2, culture: 町の銭湯

## Media cards (8)

- 日本語の森 — youtube, N5–N1, 日本語の森: <https://www.youtube.com/channel/UCVx6RFaEAg46xfAsD2zz16w> (checked 2026-12-07)
- Comprehensible Japanese — youtube, N5–N3, Kimura Yuki: <https://www.youtube.com/@cijapanese> (checked 2026-12-07)
- Japanese Ammo with Misa — youtube, N5–N2, Misa: <https://www.youtube.com/channel/UCBSyd8tXJoEJKIXfrwkPdbA> (checked 2026-12-07)
- 日日是好日 — film, N3–N2, 大森立嗣 (Ōmori Tatsushi) (extends media tip `ja.media.nichinichi`): <https://ja.wikipedia.org/wiki/%E6%97%A5%E6%97%A5%E6%98%AF%E5%A5%BD%E6%97%A5_(%E6%98%A0%E7%94%BB)> (checked 2026-12-07)
- 深夜食堂 — series, N3–N2, 松岡錠司 (Matsuoka Jōji) and others (extends media tip `ja.media.shinya`): <https://ja.wikipedia.org/wiki/%E6%B7%B1%E5%A4%9C%E9%A3%9F%E5%A0%82_(%E3%83%86%E3%83%AC%E3%83%93%E3%83%89%E3%83%A9%E3%83%9E)> (checked 2026-12-07)
- となりのトトロ — anime, N4–N3, Studio Ghibli (宮崎駿 Miyazaki Hayao) (extends media tip `ja.media.totoro`): <https://ja.wikipedia.org/wiki/%E3%81%A8%E3%81%AA%E3%82%8A%E3%81%AE%E3%83%88%E3%83%88%E3%83%AD> (checked 2026-12-07)
- 魔女の宅急便 — anime, N4–N3, Studio Ghibli (宮崎駿 Miyazaki Hayao): <https://ja.wikipedia.org/wiki/%E9%AD%94%E5%A5%B3%E3%81%AE%E5%AE%85%E6%80%A5%E4%BE%BF_(1989%E5%B9%B4%E3%81%AE%E6%98%A0%E7%94%BB)> (checked 2026-12-07)
- ちびまる子ちゃん — anime, N4–N3, さくらももこ (Sakura Momoko), Nippon Animation (extends media tip `ja.media.maruko`): <https://ja.wikipedia.org/wiki/%E3%81%A1%E3%81%B3%E3%81%BE%E3%82%8B%E5%AD%90%E3%81%A1%E3%82%83%E3%82%93> (checked 2026-12-07)
