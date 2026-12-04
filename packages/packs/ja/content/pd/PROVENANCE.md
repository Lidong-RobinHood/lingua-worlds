# PD retellings — provenance (ja)

`retellings.json` holds **own-words graded retellings** written for Lingua Worlds (Claude Code session, 3 Dec 2026; "AI-drafted, unreviewed"). They are original text, released under **CC BY 4.0** like the rest of the pack content. They retell traditional Japanese folk tales (昔話) that have no author and are in the public domain; **no printed version is quoted or bundled** (no Aozora Bunko text, no Iwaya Sazanami or school-song wording copied), so the triple test (CONTENT_PIPELINE §6.1) applies only to confirm the plot may be retold freely, and no licence-ledger row is needed. Modern picture books, translations and adaptations were not used. Source: `tools/content-pipeline/generated/ja/pd-retellings.json` → `node src/pd/assemble.ts ja`.

Facts in the culture notes are general knowledge (e.g. early written forms of Urashima in the Nihon Shoki and Man'yōshū; Kinoshita Junji's play *Yūzuru*, 1949, is named only as a reference, nothing from it is used); the build network could not reach Wikipedia or other reference sites, so they were **not re-checked against a source in this session** — check them at review.

Level labels: N5–N4 versions use です/ます narration, short sentences and common kanji (harder words in kana); N3 versions use longer sentences with ました narration; N2 versions (added 3 Dec 2026, second session) use plain written narration (〜た, 〜のである), varied conjunctions, onomatopoeia and keigo in dialogue where the story calls for it. The reader has no furigana yet (ADR-0042 item 4).

The N3/N2 versions and the two added works (竹取物語, 蜘蛛の糸) were written in the same way (Claude Code session, 3 Dec 2026). 蜘蛛の糸 is an authored work: the plot is retold from general knowledge of the story, not from a copy of the text; its culture note names Paul Carus's *Karma* (1894) as the usual source, which is general knowledge and **not re-checked**.

| workId | Source work | Status | Retellings |
|---|---|---|---|
| `ja.pd.momotaro` | 桃太郎, traditional folk tale (printed versions from the Edo period on) | PD: anonymous traditional tale | N5–N4, N3, N2 |
| `ja.pd.urashima` | 浦島太郎, traditional tale (early forms in 8th-century texts; popular version with the turtle and 玉手箱 from the Muromachi/Edo periods) | PD: anonymous traditional tale | N5–N4, N3, N2 |
| `ja.pd.tsuru` | 鶴の恩返し, traditional folk tale (many regional versions) | PD: anonymous traditional tale | N5–N4, N3, N2 |
| `ja.pd.kaguya` | 竹取物語 (かぐや姫), anonymous, usually dated 9th–10th century | PD: anonymous classical text, over 1,000 years old; no modern edition, modern-Japanese translation or annotation was used (the formulaic opening 今は昔 and the names of the five treasures and of the princess are traditional) | N2 |
| `ja.pd.kumo-no-ito` | 「蜘蛛の糸」, 芥川龍之介 (1892–1927), first published in 赤い鳥, July 1918 | PD-A by the triple test: JP author died 1927 (≤ 1967); EU life+70 expired 1997; US published 1918 (< 1931). Only the plot is retold; **no sentence of Akutagawa's text is quoted** — his best-known images and Kandata's shout were deliberately reworded | N3 |
