# Library corner — provenance (ja)

Source: `tools/content-pipeline/generated/ja/corner.json` (format `corner-content@1`), built with `pnpm content:corner ja` (ADR-0058 Proposed, LANGUAGE_PACK_SPEC §3.17e).

- **Own content, AI-drafted, unreviewed** (written by Claude Code on 7 Dec 2026; PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.
- **Articles** are our own timeless easy-news texts in the style of simple-language news sites. No publisher text was used or adapted, and nothing is tied to a date or a current event. Facts are general knowledge and were **not re-checked** against a source (`factCheck: "not-rechecked"`; the app shows the label).
- **Media cards** name a work or channel and describe it in our own words. No dialogue, lyrics, subtitles, scenes, images, logos, thumbnails or audio are copied; the 3–5 phrases on each card are our own sentences on the card's theme, never quotes (cross-check `long quote`).
- **Links**: one https link per card, opened in the browser only when the learner taps "Open" (no prefetch, no embed, no thumbnail). YouTube cards link to the official channel. Films, series and anime (owner decision 7 Dec 2026, ADR-0058 decision 1) link, in this order, to the official trailer on the official YouTube channel of the studio, distributor or broadcaster (target-language trailer where available), else the official page of the work (studio, distributor or broadcaster), and only when neither could be verified to the Wikipedia article in the target language (en.wikipedia where no target-language article exists) — never to a shop, a stream, an affiliate, piracy, fan-upload or aggregator page. Every card states what its link opens (`linkKind`: trailer / official / wikipedia / channel), and the button says so ("Watch the trailer" / "Official site" / "Read more" / "Open the channel"). Every link was verified on 2026-12-07 by web search (direct page fetches are blocked by the build environment's network proxy); `checked` holds that date.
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
- 日日是好日 — film, N3–N2, 大森立嗣 (Ōmori Tatsushi) (extends media tip `ja.media.nichinichi`): <https://www.youtube.com/watch?v=ojfkRsr_xMg> — official trailer (Japanese), 東京テアトル公式チャンネル (@tokyotheatres, distributor Tokyo Theatres) (checked 2026-12-07)
- 深夜食堂 — series, N3–N2, 松岡錠司 (Matsuoka Jōji) and others (extends media tip `ja.media.shinya`): <https://ja.wikipedia.org/wiki/%E6%B7%B1%E5%A4%9C%E9%A3%9F%E5%A0%82_(%E3%83%86%E3%83%AC%E3%83%93%E3%83%89%E3%83%A9%E3%83%9E)> — Wikipedia fallback (ja) (checked 2026-12-07)
- となりのトトロ — anime, N4–N3, Studio Ghibli (宮崎駿 Miyazaki Hayao) (extends media tip `ja.media.totoro`): <https://www.ghibli.jp/works/totoro/> — official site (Studio Ghibli work page) (checked 2026-12-07)
- 魔女の宅急便 — anime, N4–N3, Studio Ghibli (宮崎駿 Miyazaki Hayao): <https://www.ghibli.jp/works/majo/> — official site (Studio Ghibli work page) (checked 2026-12-07)
- ちびまる子ちゃん — anime, N4–N3, さくらももこ (Sakura Momoko), Nippon Animation (extends media tip `ja.media.maruko`): <https://www.chibimaru.tv/> — official site (ちびまる子ちゃん オフィシャルサイト) (checked 2026-12-07)

## Link check 2026-12-07 (films, series, anime)

Owner feedback 7 Dec 2026: Wikipedia is too generic; use the official trailer or official page where one exists. Checked by web search on 2026-12-07; direct page fetches are blocked by the build environment's network proxy, so a link was accepted only when search results clearly showed it as the official channel, video or site.

| Title | Link | What it is | Confirmed by |
|---|---|---|---|
| 日日是好日 | <https://www.youtube.com/watch?v=ojfkRsr_xMg> | official trailer (Japanese), 東京テアトル公式チャンネル (@tokyotheatres, distributor Tokyo Theatres) | web search 2026-12-07: result "『日日是好日』予告編" listed under 東京テアトル公式チャンネル (youtube.com/channel/UCIfX73iNlxOuMBNU9o07wmQ, "映画配給会社東京テアトルの公式チャンネル"); the film's distributor is 東京テアトル / ヨアケ (eiga.com/movie/88063) |
| 深夜食堂 | <https://ja.wikipedia.org/wiki/%E6%B7%B1%E5%A4%9C%E9%A3%9F%E5%A0%82_(%E3%83%86%E3%83%AC%E3%83%93%E3%83%89%E3%83%A9%E3%83%9E)> | Wikipedia fallback (ja) | no official trailer found; a TV listing (tvguide.myjcom.jp/program/1011608, 深夜食堂6, TBS) gives 番組HP http://www.meshiya.tv/, but only as an http address and the site itself could not be opened or searched, so it is not used until the owner confirms it opens over https |
| となりのトトロ | <https://www.ghibli.jp/works/totoro/> | official site (Studio Ghibli work page) | web search 2026-12-07 restricted to www.ghibli.jp: "となりのトトロ - スタジオジブリ｜STUDIO GHIBLI" at this address; no official trailer upload by Studio Ghibli or Toho could be confirmed (uploads found were unattributed) |
| 魔女の宅急便 | <https://www.ghibli.jp/works/majo/> | official site (Studio Ghibli work page) | web search 2026-12-07 restricted to www.ghibli.jp: "魔女の宅急便 - スタジオジブリ｜STUDIO GHIBLI" at this address; no official trailer upload could be confirmed |
| ちびまる子ちゃん | <https://www.chibimaru.tv/> | official site (ちびまる子ちゃん オフィシャルサイト) | web search 2026-12-07: "ちびまる子ちゃん オフィシャルサイト" at www.chibimaru.tv (also linked from nippon-animation.co.jp news); a TV series without a trailer — the official YouTube channel 【公式】ちびまる子ちゃんねる (youtube.com/channel/UCBqA04GYbwNh_oP6tJEvYuw, Nippon Animation) exists as an alternative |
