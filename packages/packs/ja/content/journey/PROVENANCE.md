# Journey shell data — provenance (ja)

File: `journey.json` (LANGUAGE_PACK_SPEC §3.17d, ADR-0056 "Night train"). Written for this project on 2026-12-07.

- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3 own generated content; CC BY 4.0). No third-party
  file is committed, so no licence-ledger row is needed.
- **No image files.** The scene is a list of numbers (a ground grid and parts of the app's own isometric kit); the
  guide's portrait is a list of parts and colours; the palettes are plain hex colours chosen for this project and
  contrast-tested (`docs/worlds/AA-journey-ja.md`). Nothing was traced or copied from a photo, map, logo or livery
  artwork; the train colours only suggest the country's rail feel.
- **The guide (春子さん) is invented.** She is not a real person and not modelled on one.
- **Real-world names** — the place (京都, 錦市場) and the rail names (東海道新幹線; 東京駅 and 京都駅) — are plain facts written from general
  knowledge and were **not re-checked** against a source at first (reference sites are blocked in the build environment); see the fact check below. The
  place carries `review: "unreviewed"` and `factCheck: "not-rechecked"` until the fact check below, and the Journal shows that note. A native
  reviewer should confirm the names, the station on the ticket and the guide's lines before the labels change.
- **Fact check 2026-12-07 (web).** Confirmed: the Tōkaidō Shinkansen (東海道新幹線) runs from Tokyo Station (東京駅)
  to Kyoto Station (京都駅); Nishiki market (錦市場) is a covered market street of about 400 m in central Kyoto; from
  Kyoto Station the Karasuma subway line (烏丸線) reaches Shijō (四条) in about 4 minutes, then a short walk. The place
  now carries `factCheck: "checked"`. The guide's lines and seasonal remarks remain AI-drafted and still need a
  native-speaker check, so `review: "unreviewed"` and the on-screen AI-drafted note stay.
- **Real-life tips 2026-12-07 (web-checked facts; wording AI-drafted).** `places[].realLife` holds three short tips
  for visiting Nishiki market: the market asks visitors not to eat while walking (eat in front of or inside the shop
  where you bought it); every shop sets its own hours (most open in the late morning and close in the early evening,
  some close on Wednesdays or Sundays); from Kyoto Station the Karasuma subway line to Shijō takes about 4 minutes,
  then a short walk. Sources (not shown in the app): https://kyoto-nishiki.or.jp/en/manner ,
  https://kyoto-nishiki.or.jp/en/access , https://www.kyoto-nishiki.or.jp/en/stores/ . The Japanese wording of the
  tips is AI-drafted and needs a native check.
- **Guide lines** are short invitations in the target language with translations for every support language; no
  quotations, no links.
- **Upcoming cities 2026-12-09 (owner decision, ADR-0056 P11; web search only).** `upcoming` lists cities further
  along the line that the trip map shows as "Not written yet": names, stations and the train that reaches them —
  no scene, no stamp, never a place to visit. Chosen by the owner: 京都 → 大阪 (station 新大阪, Tōkaidō Shinkansen;
  not 大阪駅) → 姫路 (San'yō Shinkansen; only some trains stop there, so nothing says every train does) → 広島 → 福岡
  (station 博多). The map shows the city names; the station is a sub-line. Operator timetable pages were read through
  search summaries and the Nov/Dec 2026 timetable pages. Confidence: high, except **姫路 → 広島 medium** (direct trains
  are implied by the のぞみ list but no single train's stop list showing both was read). Re-check every leg on the
  operator's site before any of these cities becomes a real place. Sources (not shown in the app):
  - 大阪 (新大阪): https://timetable.jr-odekake.net/train-timetable/65671?date=20261119 , https://timetables.jreast.co.jp/2612/train/020/021311.html
  - 姫路: https://timetable.jr-odekake.net/train-timetable/314521?date=20261119 , https://timetables.jreast.co.jp/2611/train/085/089611.html ,
    https://ekitan.com/timetable/shinkansen/section/601/sf-2590/st-5884/nozomi
  - 広島: https://timetables.jreast.co.jp/2612/train/020/021311.html , https://ekitan.com/timetable/shinkansen/section/601/sf-2590/st-5884/nozomi
  - 福岡 (博多): https://timetables.jreast.co.jp/2612/train/020/021311.html , https://timetable.jr-odekake.net/train-timetable/65671?date=20261119
  The Chinese and German names are standard exonyms written from general knowledge, not web-checked.
- **Story red thread (ADR-0062), 2026-12-09.** `plot.json` holds the story "the guide's letter" (owner decision 9 Dec
  2026): the guide invites the learner to help find the stops of an old travel journal her grandmother left; one
  chapter per stop of the trip — the place (3 visits close it; scenes of 4 lines at its start and end, a goal and a
  clue) and every upcoming city (goal and a teaser only, shown as "coming").
  **Own content, AI-drafted, unreviewed** (`review: "unreviewed"`; CC BY 4.0 like the rest of this file). The
  grandmother, her journal, the stall keeper and the postcard are **fiction**; no real person is meant. The story
  names only places and cities already in `journey.json` (fact-checked there) and adds **no real-world facts**
  (no opening hours, sights or history). Target-language lines and the en/de/zh help were drafted together and need a
  native-speaker check.
- **Trip stations 2026-12-09 (stations brief; owner decisions 9 Dec 2026: every stop a real place, level + visits, culture and geography up to N1).** The upcoming cities became places, in trip order along the Tōkaidō then San'yō Shinkansen, and the `upcoming` block was removed: 京都 錦市場 (opensAt 0) → 大阪 道頓堀 (新大阪駅, 13) → 神戸 メリケンパーク (新神戸駅, 25) → 姫路 姫路城 (姫路駅, 35) → 岡山 後楽園 (岡山駅, 45) → 広島 平和記念公園 (広島駅, 63) → 北九州 小倉城 (小倉駅, 72) → 福岡 中洲の屋台 (博多駅, 81). Each new place has a drawn scene (numbers only, own kit), `factCheck: "checked"`, real-life tips checked 2026-12-09, a guide greeting and a written chapter in `plot.json` (3 visits, start/end scenes at the place's level; the grandmother's friend, her granddaughter, the shop and stall keepers, the photo, drawing, crane, ticket, note and letter are **fiction**). Facts web-checked 2026-12-09 through search summaries (encyclopaedia, JR/operator, city and tourism pages; reference sites could not be opened directly): San'yō Shinkansen order Shin-Ōsaka → Shin-Kōbe → … → Himeji → … → Okayama → … → Hiroshima → … → Kokura → Hakata, Shin-Kanmon Tunnel (about 18.7 km, 1975, Kokura first stop in Kyushu); Midōsuji line Shin-Ōsaka–Namba about 15 min; Shin-Kōbe–Sannomiya subway about 2 min; Kobe port opened 1 Jan 1868; Himeji Castle about 20 min on foot from the station, World Heritage 1993 with Hōryū-ji, "White Heron Castle"; Kōrakuen one of the three great gardens, tram to Shiroshita then about 10 min on foot; Hiroshima trams 2/6 to Genbaku-Dome-mae about 15–20 min; Kitakyushu formed 1963 from five cities; yaki udon said to come from Kokura just after the war; Nakasu yatai, Nakasu-Kawabata on the Airport Line. Written from general knowledge, not separately web-checked: dialect examples (おおきに, 〜とう, でーれー/じゃ, じゃけん, 〜っちゃ, 〜けん/よか), Himeji oden with ginger soy sauce, Okayama's sunny-climate reputation, Hakata–Fukuoka merger 1889, Mongol landings 1274/1281, Yawata steelworks 1901, Kokura monorail, Seto-Ōhashi Line, Miyajima ferry. Wording AI-drafted; a native check is still due (`review: "unreviewed"`).

## Food stops (`food.json`, ADR-0076)
Source: `tools/content-pipeline/generated/ja/food.json`, built with `pnpm content:food ja`. One local dish per place of the
trip (lines by level, four words, a culture card). **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3;
CC BY 4.0). Facts are general knowledge; no brand, restaurant, price or health claim. No third-party file is committed.
