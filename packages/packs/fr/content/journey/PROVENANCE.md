# Journey shell data — provenance (fr)

File: `journey.json` (LANGUAGE_PACK_SPEC §3.17d, ADR-0056 "Night train"). Written for this project on 2026-12-07.

- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party
  file is committed, so no licence-ledger row is needed.
- **No image files.** The scene is a list of numbers (a ground grid and parts of the app's own isometric kit); the
  guide's portrait is a list of parts and colours; the palettes are plain hex colours chosen for this project and
  contrast-tested (`docs/worlds/AA-journey-fr.md`). Nothing was traced or copied from a photo, map, logo or livery
  artwork; the train colours only suggest the country's rail feel.
- **The guide (Margaux) is invented.** She is not a real person and not modelled on one.
- **Real-world names** — the place (Lyon, la Croix-Rousse) and the rail names (LGV Sud-Est, corrected from "Ligne Paris – Lyon – Marseille" on 2026-12-07; Paris Gare de Lyon and Lyon Part-Dieu) — are plain facts written from general
  knowledge and were **not re-checked** against a source at first (reference sites are blocked in the build environment); see the fact check below. The
  place carries `review: "unreviewed"` and `factCheck: "not-rechecked"` until the fact check below, and the Journal shows that note. A native
  reviewer should confirm the names, the station on the ticket and the guide's lines before the labels change.
- **Fact check 2026-12-07 (web).** Confirmed: Lyon Part-Dieu is Lyon's main TGV station and the right arrival for
  la Croix-Rousse. Corrected: the TGV from Paris Gare de Lyon to Lyon Part-Dieu runs on the **LGV Sud-Est** (the
  high-speed line); "Ligne Paris – Lyon – Marseille" is the classic line, so `rail.line` now reads "LGV Sud-Est". The
  place now carries `factCheck: "checked"`. The guide's lines and seasonal remarks remain AI-drafted and still need a
  native-speaker check, so `review: "unreviewed"` and the on-screen AI-drafted note stay.
- **Guide lines** are short invitations in the target language with translations for every support language; no
  quotations, no links.
