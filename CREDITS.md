# Credits

## Voices
- **VOICEVOX:四国めたん** — the Japanese sentence audio uses the VOICEVOX voice 四国めたん (Shikoku Metan, SSS LLC), under its voice terms (`assets/LICENSES/voice-shikoku-metan-terms.txt`).
- **VOICEVOX** by Hiroshiba Kazuyuki — the free speech engine used to render the Japanese audio (`assets/LICENSES/voicevox-software-terms.txt`).
- **Kokoro-82M** by hexgrad — Apache-2.0 (`assets/LICENSES/kokoro-82m.txt`). The French sentence audio uses the voice `ff_siwis`, trained on the **SIWIS French Speech Synthesis Database** (CC BY 4.0, `assets/LICENSES/cc-by-4.0.txt`).
- The Spanish sentence audio uses the Kokoro-82M voice `ef_dora` (Apache-2.0); it was also used for the Spanish test clips of the M0 device spike. Rendered with kokoro-onnx (MIT).

## Art
- Spike icon (`spike/public/*.png`): own drawing, see `DESIGN_PROVENANCE.md`.
- World art (M3): mascots Kitsu-tan, Pigeon and Lola la Salamanquesa, stamp-book stamps, carnet stickers, mosaic tiles, ornaments and pattern tiles: own work (CC BY 4.0), see `DESIGN_PROVENANCE.md`. No third-party fonts: worlds use the device's system fonts.

## Software
The app is built with open-source software, each under its own licence: React and React DOM (MIT), Dexie.js (Apache-2.0), ts-fsrs (MIT), Zod (MIT), Workbox and workbox-window (MIT), Vite and vite-plugin-pwa (MIT, build only).

On-device speech recognition (an optional download, Settings → AI & speech): the **Whisper** "base" model by OpenAI (MIT; ONNX export by Xenova, Apache-2.0; `assets/LICENSES/whisper-base-onnx.txt`), run with **ONNX Runtime** by Microsoft (MIT, `assets/LICENSES/onnxruntime-mit.txt`).

## Dictionaries and word data
- **UniDic** 2.1.2 by the UniDic Consortium (BSD licence, `assets/LICENSES/unidic-bsd.txt`) — the Japanese reader's word boundaries and kana readings come from UniDic at build time (run with fugashi, MIT); the dictionary itself is not shipped.
- **JMdict** and **KANJIDIC2** by the Electronic Dictionary Research and Development Group (EDRDG), CC BY-SA 4.0 (`assets/LICENSES/CC-BY-SA-4.0.txt`) — the meanings of Japanese words and kanji in the word sheet. *This publication has included material from the JMdict (EDICT, etc.) and KANJIDIC dictionary files in accordance with the licence provisions of the Electronic Dictionaries Research Group. See https://www.edrdg.org/ (licence: https://www.edrdg.org/edrdg/licence.html).* Taken from the jmdict-simplified JSON release 3.6.2+20261201004531 by Dmitry Shpika (dictionary date 30 Nov 2026), reduced to the words and characters of our texts; the derived files `packages/packs/ja/content/lookup/glossary.json` and `script.json` are shared under the same licence (CC BY-SA 4.0).
- **wordfreq** by Robyn Speer, CC BY-SA 4.0 (`assets/LICENSES/CC-BY-SA-4.0.txt`) — how common each Spanish word is (its rank 1–4,000 and its level band). wordfreq contains data from Google Books Ngrams, OPUS OpenSubtitles 2018 (from opensubtitles.org), Wikipedia, the Leeds Internet Corpus and ParaCrawl. *Word frequencies from wordfreq by Robyn Speer (https://github.com/rspeer/wordfreq), CC BY-SA 4.0.* We grouped word forms into dictionary words (AI-drafted) and summed their frequencies; the derived file `packages/packs/es/content/freq/ranks.json` is shared under the same licence (CC BY-SA 4.0).
- The reader's other word lists ("From this language's word list") are our own: the project curriculum lexicon plus glosses drafted with AI assistance for the words of the reader texts (CC BY 4.0, "AI-drafted, unreviewed"). For Japanese, AI drafts remain only where JMdict has no meaning (names, some sound words) or no meaning in your language.

## Content
The recorded sentence audio files are not covered by the code's MIT licence: they may only be reused under the voice terms above.

Seed sentences, glosses and floor starter lines were drafted with AI assistance from the project curriculum and are labelled "AI-drafted, unreviewed" until reviewed.

Story retellings in the reader ("Well-known stories") are our own words (CC BY 4.0, "AI-drafted, unreviewed"), inspired by public-domain works; no original text is quoted. Sources per work: `packages/packs/<lang>/content/pd/PROVENANCE.md`.
- Spanish: «La lechera» after Félix María de Samaniego's fable (1781–1784); «El Ratón Pérez» after Luis Coloma's tale (1894; A1–A2 and B1); «La ratita presumida», traditional folk tale.
- French: « Le Corbeau et le Renard » and « La Cigale et la Fourmi » after Jean de La Fontaine's *Fables* (1668); « Le Petit Chaperon rouge » and « La Barbe bleue » after Charles Perrault (1697); « La Chèvre de M. Seguin » after Alphonse Daudet's *Lettres de mon moulin* (1869). Levels A1–A2 to B2.
- Japanese: 桃太郎, 浦島太郎 and 鶴の恩返し, traditional folk tales (昔話); かぐや姫 after the anonymous 竹取物語 (9th–10th century); 「蜘蛛の糸」 after 芥川龍之介 (1918). Levels N5–N4 to N2.
