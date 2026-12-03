# W7b – Spanish (Castilian) world + multi-language scaling template

Addendum to `/home/claude/research/W7_ui_design.md` (same token system, same rules, same originality guard-rails, same licence ledger). Date: 2026-12-02.
Licence tags: **[known, re-check at build]** = from general knowledge, not opened on a vendor page in this pass. Contrast ratios computed with the WCAG 2.x formula; all text pairs below pass AA (>= 4.5:1) unless noted.

---------------------------------------------------------------------------

## 1. Cultural framing (read first)

- **Variety = Castilian / Iberian.** The default Spanish world is Spain-based. Note for the brief: **papel picado is Mexican** (and Día de Muertos is Mexican). Therefore the requested "Verbena" variant is NOT built on papel picado. Spanish-Iberian equivalents that give the same festive "banner" energy: **banderines/guirnaldas de papel** (paper bunting), **farolillos** (paper lanterns), **cadenetas** (paper-chain garlands), **bombillas de verbena** (string lights), **flecos de mantón** (shawl fringe), **abanicos** (fans), **lunares** (polka dots), **volantes** (ruffles). Use those.
- **Papel picado, Día de Muertos, mariachi, sombreros, cacti, piñatas, lucha libre = Mexican/LatAm.** Keep them out of the default world; offer a later optional **"Latinoamérica" pack** (see 5) with per-country sub-packs, never a merged "Latino" look.
- **Avoid stereotypes:** no bull/bullfighting imagery (contested; skip), no sleepy-siesta/mañana jokes, no sombrero-and-moustache caricatures, no "paella-and-sangria only" food clichés, no Carmen-style stock "fiery gypsy" tropes, no Andalusian-accent caricature in microcopy. Flamenco is a respected art form (UNESCO intangible heritage): reference it with care (guitar, palmas rhythm, duende as a word-of-the-day) rather than costume. Azulejos have Iberian-Moorish roots; present them as craft heritage (Sevilla, Valencia, Lisbon's are Portuguese - keep to Spanish-style tiles) and avoid copying any real, famous tile panel; draw generic geometric tiles.
- **Regional variety:** Spain has Castilian, Catalan, Basque, Galician etc. Keep the world "Spain, broadly": don't equate all Spain with Andalusia. Offer regional micro-skins later (Andalucía = azulejo, Valencia = Mediterranean/fallas colours, Galicia/Asturias = Atlantic green) as palette swaps.
- **Language correctness:** Castilian forms in UI and mascot (tú/vosotros, "ordenador", "coger" in neutral contexts). Mascot jokes reviewed for neutrality.

## 2. The Spanish world

Shared ES flavour kit: **tile (azulejo) geometry** as the base ornament (square 8x8 grid, stars, quatrefoils, interlace), **lunares** dot pattern, **string-light** line with bulbs, bunting triangles, fan and shawl-fringe borders, guitar-rosette circle, **inverted question/exclamation marks ¿ ¡ treated as design elements** (set big, in display font, as bullet and bubble ornaments).

### 2.1 ES-A "Azulejo Sevilla" – DEFAULT (blue/ochre tiles)
- **Mood:** sunlit patio at noon: cobalt and ochre glazed tiles, white walls, terracotta, orange-blossom. Warm but crisp; the best match for the "warm sunset colours + tile mosaics" brief and the cheapest to produce (tile = SVG pattern).
- **Palette (light):**
  | token | hex | contrast |
  |---|---|---|
  | bg (whitewash) | `#F7F1E3` | – |
  | surface (tile white) | `#FFFBF0` | – |
  | text (deep indigo) | `#10243F` | 13.85:1 on bg |
  | text-muted | `#4A5568` | 6.68:1 |
  | primary (cobalt) | `#1F4E8C` | 7.38:1 on bg; white on it 8.31:1 |
  | gold-text (ochre-dark) | `#7A4F00` | 6.33:1 |
  | accent-ornament ochre | `#E0A030` | decorative only |
  | terracotta text/accent | `#A63D2F` | 5.60:1 |
  | ok (olive green) | `#2D5A3D` | 7.06:1 |
  | retry | `#7A4F00` + icon | 6.33:1 |
  | ornament teal/lemon | `#2AA7A0`, `#F2D14B` | decorative only |
- **Dark "Azulejo Noche":** bg `#0E1B2E`, surface `#16283F`, text `#F7F1E3` (15.35:1), muted `#B5C0D0` (9.40:1), gold `#F2B84B` (9.66:1; dark text on gold 9.66:1), light blue `#8FB8F0` (8.46:1).
- **Typography (all OFL, check at download):**
  - Headings: **Fraunces** (variable serif, "soft/wonk" axes give warmth; OFL **[known]**) or **Abril Fatface** (OFL **[known]**) for short titles; **Alegreya** (OFL) as an alternative with calligraphic feel.
  - Body/reading: **Source Serif 4** or **Nunito Sans** / **Atkinson Hyperlegible** (OFL **[known]**).
  - Accent script (greetings only, <= 3 words, >= 28 px): **Pacifico** is cliché; prefer **Caveat Brush** or **Yellowtail** (OFL **[known]**) - test ¿ ¡ ñ.
  - **Glyph checklist before adoption:** render the test string `¿Qué tal? ¡Qué bien! Ñandú, camión, árbol, más, güe, él, ü, Á É Í Ó Ú Ñ Ü` in each candidate at 16/24/48 px. Check (a) all in the `latin` subset (Google Fonts' "latin" subset includes ¿ ¡ and Spanish accents; **verify**, some display fonts lack ¡/¿ or draw them too low), (b) the inverted marks sit on the baseline/descender properly, (c) tilde on Ñ not clipped by line-height, (d) accent on capitals not colliding with line above (use line-height >= 1.25 for headings).
- **Shapes:** small radius 4-8 px (tile-like), **inner tile-frame border** (3 px cobalt + 1 px ochre line 3 px inside), corners as quarter-circle tile notches (CSS `radial-gradient` mask), horseshoe-arch (arco de herradura) top shape for hero cards (SVG path, own-drawn).
- **Patterns (own-drawn SVG, <= 2 KB each, `currentColor`/CSS vars):**
  1. *Eight-point star tile* (two squares rotated 45 deg, stroke only) 48x48.
  2. *Quatrefoil + dot tile* (four circles overlapping + centre dot).
  3. *Interlace/knot band* border (repeated over-under lines) for dividers.
  4. *Lunares tile* (polka dots, 2 sizes) for cards.
  - Colours: cobalt/ochre/teal/white on `#F7F1E3`; opacity 6-10 % as page background, 100 % only in small decorative frames.
- **Icons:** 2 px rounded line icons with tile-corner terminals; spot illustrations: guitar, fan, orange-blossom, olive branch, pitcher (botijo), shutters, bicycle.
- **Motion:** warm, rhythmic: "palmas" 2-step ease (two quick pulses 120 ms apart on success), tiles **flip/lay down** one by one in a stagger (40 ms per tile) when a mosaic piece is earned; slow pan on string-lights only in Verbena.
- **Sound:** nylon-string pluck (single note), soft palmas clap pair, castanet-like click (very short, quiet), cajón tap for UI ticks, soft guitar arpeggio for session end.

### 2.2 ES-B "Verbena" (festival: string lights, bunting, fans)
- **Mood:** summer-night street fiesta in a plaza: warm bulbs, paper bunting, polka-dot dresses, accordion/guitar band feel; the most "party" variant. Dark-native.
- **Palette (dark "Noche de Verbena"):** bg `#1B0F26`, surface `#2A1838`, text `#FFF1E0` (16.55:1), muted `#C5B3D1` (9.40:1), gold bulb `#FFCF6B` (12.59:1; dark text on gold 11.72:1), pink `#FF7FB6` (7.84:1), turquoise `#5FE0D0` (11.43:1). Ornament (non-text): chilli red `#E5383B`, lemon `#FFE066`, magenta `#D6336C`.
- **Palette (light "Verbena de día"):** bg `#FFF4E6`, text `#2A1230` (15.75:1), muted `#4A2B52` (10.99:1), primary magenta `#8E1F5E` (7.71:1; white on it 8.37:1), teal `#0B6E6E` (5.57:1), gold-text `#7A4A00` (6.89:1).
- **Typography:** headings **Rubik** (OFL **[known]**; friendly, supports ¿¡ñ) / **Bevan** or **Alfa Slab One** (OFL **[known]**) for banner-style short titles; body **Nunito** / **Work Sans**; handwritten notes **Caveat**.
- **Shapes:** pennant/triangle "banderín" bunting as the header ornament (SVG, repeating, 24 px), scalloped (festoneado) card bottoms via CSS mask, fan-shaped progress arc, round "bulb" chips, polka-dot (lunares) fills.
- **Patterns:** bunting row (CSS/SVG), string-light catenary curve with 6-8 bulbs (SVG path; bulbs twinkle via opacity), lunares, *volante* (ruffle) edge. **No papel picado cut-out patterns.**
- **Motion:** bulbs sway/twinkle (disabled in reduced-motion and focus), bunting flutter on home only, confetti as small paper circles (reward only, <= 20 particles).
- **Sound:** claps (palmas) on rhythm, tambourine shake, strummed chord on milestone; all under 1.2 s.

### 2.3 ES-C "Costa" (Mediterranean – calm option)
- **Mood:** whitewashed village over a blue sea, linen, sea-salt, lemon and olive; calmest ES variant (good for focus).
- **Palette (light):** bg `#F4FAFB`, text `#12303F` (13.10:1), muted `#4B6270` (6.07:1), primary sea blue `#0B5C7A` (7.05:1; white on it 7.43:1), olive-green `#2D5A52` (7.39:1), sand-brown `#5A4A2A` (8.14:1), coral text `#B0462B` (5.30:1); ornament: sand `#EAD9B5`, lemon `#F5D547`, sea foam `#9EDDE0`.
- **Dark "Costa de noche":** bg `#0C1E27`, text `#EAF6F8` (15.47:1), cyan `#6FD0E8` (9.64:1), apricot `#FFB98A` (10.20:1), muted `#A7BDC6` (8.73:1).
- **Typography:** headings **Playfair** is already FR - use **Fraunces** or **DM Serif Display** (OFL **[known]**); body **Nunito Sans**; avoid reusing FR script fonts so worlds stay distinct.
- **Shapes:** pebble/wave-edged cards (SVG wave mask on top edge), radius 14-18 px, soft shadows, no hard outlines.
- **Patterns:** wave line pattern, sparse blue-and-white small-tile border (reuse azulejo tile in 2 colours), tiny sailing-boat/olive-branch spots, rope (cuerda) divider.
- **Motion:** slow tide ease (500 ms), gentle wave translate in headers (off under reduced motion).
- **Sound:** soft guitar harmonics, wave-like noise whoosh (own synthesis, very quiet), wooden "click".

### 2.4 ES sound sources
| Source | Licence | Note |
|---|---|---|
| **Own synthesis** (WebAudio Karplus-Strong pluck, filtered noise bursts for castanet/palmas/click) | yours | **Recommended for core cues**: 0 KB assets, no licence risk, authentic enough for UI ticks. |
| **Kenney** audio | CC0 (verified earlier) | UI/impact base. |
| **Freesound** / **OpenGameArt** guitar, palmas, castanets | per-file; use **CC0 only** (or CC BY with credit) | Freesound licences verified earlier (CC0 / CC BY / CC BY-NC / Sampling+). Never NC. Search "nylon guitar pluck CC0", "palmas", "castanets"; I did not verify specific files here - choose and log at build time. |
| Own foley | yours | Clap hands, tap a wooden box (cajón-like), phone mic. |
Rules identical to W7 section 1.3 (short, mono, Opus/AAC, <= 150 KB, off until first gesture).

## 3. Spanish mascots (ORIGINAL, words only)

### ES-M1 "Lola la Lagartija" – a small gecko tile-hopper (name changeable)
- Concept: a slim sand-coloured gecko with a **tile-pattern back** (each dorsal scale is a small coloured azulejo square; colours of earned tiles), large round eyes, a tiny fan tucked under one arm. Geckos live on whitewashed walls - natural to the setting and not a known franchise character. Distinct silhouette: long curvy tail forming a "¿" shape when curious and "¡" when excited (the mascot's signature gimmick).
- Personality: curious, warm, a little theatrical, loves rhythm; speaks in short expressive lines ("¡Olé!" sparingly, "¡Vamos!", "Anda…", "Vale").
- Reactions: correct = tail forms "¡", back tile lights up and a clap pair sounds; incorrect = tail curls into "¿", head tilt, shows the right form on a small tile ("casi, casi"), never sad; streak ("racha" - frame as *trail of tiles*) = one new tile added per practised day on the wall behind her, never removed; milestone = she changes fan/scarf; session end = hops onto the mosaic and sets the day's tile, sighs "¡Hasta mañana!" (optional, no pressure).
- Art: own SVG (body path + 12 tile squares + eyes), 6-8 KB; scale squares are recoloured by CSS vars.

### ES-M2 "Pepa la Golondrina" – a swallow with a guitar-pick body
- Concept: a swallow (golondrina) with a guitar-pick-shaped body (rounded triangle, rotated), swallow tail forked like a ribbon, one tail feather has a polka-dot pattern, carries a tiny bell on her ankle. Swallows nest in Spanish patios and symbolise return/home - a gentle "welcome back" metaphor with no guilt.
- Personality: breezy, musical, encouraging, hums in rhythm (♪), jokes about "vuelos" (flights) and "nidos" (nests).
- Reactions: correct = twirl and a short strum, bell tinkles; incorrect = lands on the cable and tilts; a small tile "Casi" appears with the explanation; streak = collects **festival ribbons (cintas)** - one per practised day tied on a string between two balconies; milestone = ribbon pattern unlocks; session end = perches on the string of lights, which switch on for the evening ("¡Buen trabajo!").
- Art: own SVG with a forked tail (2 paths), pick-body (1 path), 3-4 expression sets; <= 6 KB.
- Originality check: avoid a "swallow = Twitter bird" look: use pick silhouette + forked tail + polka dots, no light-blue speech-bubble bird.
- Optional literary nod (public domain, design original): a tiny **windmill** spot icon (molino) for "quixotic challenge" achievements - generic windmill only, no Don Quixote/Sancho figures.

### 3.1 Progress metaphors and dashboard
- **Primary: "Mosaico" (mosaic wall).** Every milestone / practised session fills one tile of a growing wall (azulejo panel). Tile designs unlock by topic (Vocabulary = star tile, Listening = wave tile, Reading = book tile, Speaking = lips/guitar tile, Grammar = knot tile). Complete a 6x6 panel -> a "panel completed" fanfare and a new panel opens. Nothing ever disappears.
- **Secondary: "Pasaporte de fiestas".** A passport with pages for *generic Iberian festival types* (not copying specific events' branding): feria de abril-style "feria", verbena, romería, fallas-style bonfire night, Navidad (Reyes Magos), semana de la tapa, vendimia. Each page earns a **sello** (stamp) after a themed mini-unit (e.g. ordering food, making plans, describing a party). Stamps are own-drawn: a lantern, a fan, a bunting flag, a bonfire, a grape bunch, etc.
- **Ribbons (cintas):** small cumulative collectible per day (Pepa's string). Shown as a garland across the dashboard top.
```
+----------------------------------------------+
| Mi mosaico            Pasaporte  Cintas      |
|  [★][~][~][ ][ ][ ]                          |   6x6 tile wall, earned tiles coloured
|  [★][~][ ][ ][ ][ ]    sello: Verbena ✓      |
|  [ ][ ][ ][ ][ ][ ]    sello: Romería  ?     |
|  Días practicados: 23 · racha actual: 4      |
|  Esta semana: ▇ ▇ ▂ ▇ ▅ · ·                   |
|  Garland of ribbons: 🎀🎀🎀🎀🎀 ... (one per day)|
+----------------------------------------------+
```
- Same "no guilt" rules as W7 section 3.7 (missing days only pauses the current run; all-time counters and tiles stay).

### 3.2 Readability for Spanish
- Latin script rules plus: `lang="es"` (for correct hyphenation and quotation marks); **¿ and ¡ always paired and in text font**, with NO space between mark and word; line-height >= 1.3 for headings with accented capitals; body serif/sans 17-19 px, line-height 1.55-1.65; quotes « » (RAE-preferred, « » first level, " " second); **dash for dialogue (raya —)**; typographic apostrophe not needed; thousands separator: thin space (RAE) or dot tolerated; decimal comma; no space before ? ! (unlike French!) - **do not reuse the French `frTypo()` rule**; have a per-language typography module (see 6).
- Decorative fonts (Abril Fatface, Bevan, Alfa Slab, Yellowtail) headings only; ES exercise/answer text uses the text font; accent bar (á é í ó ú ü ñ ¿ ¡) for writing exercises; accent-tolerant matching option as in FR.

## 4. Spanish screen deltas (same layouts as W7 section 5)
- **Home picker:** tiles as azulejos ("Un ratito" 2 min / "Un café" 5 min / "Una siesta" is avoided (stereotype) -> "Un paseo" 10 min / "Una tarde" 20 min / "Modo coche" drive). Mascot on a balcony.
- **Micro-review:** tile-card with the word on a coloured tile frame; reveal flips the tile (disabled in reduced motion).
- **Chat:** bubbles shaped like "cartelas" (tile plaques) or festival-poster cards; corrections as small "nota al margen" with Caveat; verbena skin uses a bunting header.
- **Drive mode:** world-neutral high-contrast (ES accent `#F2B84B`).
- **Reading/shadowing:** as before, with `lang="es"`, optional "word stress mark" highlighting.

---------------------------------------------------------------------------

## 5. LatAm pack (later) – rules
- Separate **"Latinoamérica" meta-pack** containing *country packs* (México, Argentina/Río de la Plata, Colombia, Perú, Chile...). Each pack = palette + 3-4 motifs + sound + vocabulary variants (vos/voseo, vocabulary, accent audio). Never mix countries in one visual; motifs vetted for respectful representation (e.g. papel picado + Día de Muertos belongs in a *México* pack and is treated respectfully, not as party décor).
- Language-variant switch in settings: "Español de España" (default) / "Español de México" etc. affects content, audio voice and (optionally) the pack.
- Native-speaker or community review of each pack before release (even if the owner is the sole user, keep a "cultural review note" in the repo).

---------------------------------------------------------------------------

## 6. SCALING: the "World Template" (any future language fills this in)

### 6.1 World manifest (one JSON/TS file per world, validated by schema in CI)
```
world/<lang>/
  world.json        // id, lang tag (BCP 47), script, direction, display names, default theme, variants[]
  tokens.css        // semantic tokens x light/dark per variant (names fixed by system)
  ornaments.svg     // sprite: divider, corner, bullet, badge-frame, bubble-tail, pattern tiles (min set below)
  mascot/           // rig + expressions (see 6.3)
  progress/         // metaphor assets (see 6.4)
  sound/            // sound kit (see 6.5)
  season/           // story-season frame (see 6.6)
  typography.ts     // script rules, text-normalisation (spacing/quotes), font stacks + subset list
  copy.<ui-lang>.json // microcopy per mascot voice (short, no guilt)
  CREDITS.md, LICENSES/
```
**Template checklist (must-have to ship a world):** 1 palette set (light+dark) with computed AA table; 3 font roles (display, text, script/UI) with licence files and glyph test pass; 4 ornaments + 2 patterns; 1 mascot rig with 6 expressions; 1 progress metaphor with >= 12 collectible items; 8 sound cues; typography module + unit tests; reverse-image/originality check; cultural-review note; Lighthouse budget pass.

### 6.2 Tokens each world MUST define (semantic names fixed; values per world)
Colour: `--c-bg --c-surface --c-surface-2 --c-text --c-text-muted --c-primary --c-on-primary --c-accent --c-on-accent --c-ok --c-retry --c-line --c-focus --c-ornament --c-ornament-2` (+ dark counterpart).
Shape: `--r-sm --r-md --r-lg --bw --e-1 --e-2 --e-3`, `--frame-style` (outline / double-rule / tile-frame / none).
Type: `--font-display --font-text --font-script --font-ui`, `--lh-text --lh-heading --fs-body-min --fs-reading`.
Motion: `--ease-world`, `--d-*` multipliers (`--motion-energy: 0.6 calm … 1.2 bouncy`), `--reward-style` (burst / unfold / stamp).
Pattern: `--pattern-bg` (SVG data URI or class), `--pattern-opacity`.
Sound: `--sfx-pack` id (JS config rather than CSS).
Rule: components read only semantic tokens; a world can't add new component shapes beyond the shared slots (Bubble skin, Dashboard skin, Reward skin).

### 6.3 Mascot rig (standard slots so a new mascot is "just art")
- SVG with fixed group ids: `#body #head #eyes #mouth #brows #cheeks #prop-left #prop-right #accessory #fx` and a `#speech-anchor` point.
- 6 mandatory expressions: neutral, happy, wow (streak/milestone), oops-kind (incorrect, never sad/crying), thinking, sleepy (session end). Optional: proud, cheering.
- 4 animation classes (CSS only): `idle`, `react-correct`, `react-retry`, `celebrate`; reduced-motion = static expression swap.
- Size classes: 56 px (feedback), 120 px (home), 240 px (session end). Weight <= 10 KB.
- Voice sheet: 12 short lines per event type (correct, near-miss, milestone, session end, welcome back, break suggestion) in the *UI language* and optionally the target language; reviewed for tone (kind, humorous, non-patronising).
- Original-design checklist from W7 section 0.1 applies.

### 6.4 Progress metaphor (pick one per world; same data model underneath)
Data model: `Collectible { id, world, category (vocab|listening|reading|speaking|grammar|culture), earnedAt, source }` + cumulative counters. UI skins: JP stamp book (御朱印帳), FR carnet/postcards, ES mosaic + passport, future: e.g. KR "sticker diary (다이어리 꾸미기)", DE "Wanderpass / hiking stamps", IT "ricettario" cards, PT "azulejo" (careful: overlap with ES - use distinct palette/pattern), AR "calligraphy portfolio", HI "rangoli floor tiles". Rules: cumulative, never reversible, >= 12 collectible designs per world, each carrying a micro-lesson (useful phrase/proverb) on the back.

### 6.5 Sound kit (8 cues, <= 150 KB total, or fully synthesised)
`tap, correct, retry (gentle), streak/milestone, level-up/panel-complete, record-start, record-stop, session-end` + optional `ambient-loop` (off by default, disabled in focus/drive). Instrument palette per world (JP marimba/koto-lite, FR accordion/harp, ES nylon guitar/palmas). Authoring: own synthesis or CC0; ledger entry per file.

### 6.6 Story-season frame
A light narrative wrapper that gives sessions a sense of progression without pressure: a **"season" = 8-12 weeks, 8 "episodes"**, each a themed unit (e.g. ES: "Un verano en la verbena": ordering food, making plans, getting lost, a party invitation...). Elements: episode card (cover art = one SVG scene reused from ornaments), 3-5 micro-lessons per episode, an end-of-episode mini-dialogue (AI chat), unlocked collectible, "season finale" postcard/panel. Rules: seasons are optional, order is flexible, nothing expires (no "limited-time" FOMO), and a season can be skipped. Content outline lives with the curriculum workers; UI needs: `SeasonCard`, `EpisodeList`, `SeasonProgress` components that take cover + theme tokens.

### 6.7 Script readability rules (extend W7 section 4)
| Script | Size (reading body) | Line-height | Specifics |
|---|---|---|---|
| **Latin** (FR, ES, DE, IT, PT, EN) | 17-19 px | 1.55-1.65 | Per-language typography module: FR (NNBSP before ; ! ? :, « »), ES (¿¡ paired, « », dialogue —, no space before ?!), DE („ “ quotes, ß, ‹ › ), IT/PT (« » or “ ”); `lang` attr; `hyphens:auto`; accent bar; ligature/oldstyle numerals only in decorative contexts. |
| **CJK – Japanese** | 18-20 px | 1.8-2.0 (2.1+ with ruby) | See W7 section 4.1: ruby, `lang="ja"`, strict line-break. |
| **CJK – Chinese (Hans/Hant)** | 18-20 px | 1.8-2.0 | `lang="zh-Hans"`/`zh-Hant` for correct glyph forms; **pinyin/zhuyin** as ruby (`rt`) with tone marks (check font coverage of ǎ ǒ ǚ etc., Noto Sans SC has them); never mix JP/ZH fonts for the same text. |
| **Hangul (KR)** | 17-19 px | 1.7-1.8 | `word-break: keep-all` (breaks on spaces, not syllables), `lang="ko"`; optional romanisation line; avoid ultra-thin weights; Pretendard (OFL) / Noto Sans KR / Gowun Dodum (OFL **[known]**). |
| **Cyrillic (RU, UA, BG)** | 17-19 px | 1.55-1.65 | Fonts need Cyrillic + stress marks (U+0301 combining acute) for learner stress display: test PT Serif / Noto Serif / Literata / Source Serif 4; `lang="ru"`; « » quotes and em-dash dialogue; avoid fonts whose Cyrillic italics differ confusingly (test). |
| **Arabic (RTL)** | 20-22 px (looks smaller) | 1.9-2.1 | `dir="rtl"` + `lang="ar"`; **mirror layout** with CSS logical properties (`margin-inline-start`, `inset-inline-*`) from day 1 in the component system; **never letter-space Arabic** (breaks joining); **tashkeel/harakat** toggle (show/hide diacritics) with generous line-height; fonts Noto Naskh Arabic / Amiri / Cairo / Tajawal (OFL **[known]**); keep numerals choice (Western vs Eastern Arabic) a setting; bidi isolation (`<bdi>`, `unicode-bidi: isolate`) for mixed Latin; icons with direction (arrows, progress) must flip; audio controls order keeps LTR media glyphs (play triangle not flipped). |
| **Devanagari (HI, MR, NE)** | 18-20 px | 1.8-2.0 | Tall ascenders/descenders and headline (shirorekha): need taller line-height; conjuncts rendering depends on shaping - test with HarfBuzz-capable browsers (all modern ones); fonts Noto Sans/Serif Devanagari, Hind, Mukta, Yatra One (OFL **[known]**); no letter-spacing; transliteration (IAST/Roman) as optional ruby; `lang="hi"`. |
| **Thai/Vietnamese etc. (future)** | per script | Thai needs line-height >= 1.8 and no spaces between words (needs `Intl.Segmenter` for tap-lookup); Vietnamese needs stacked diacritic headroom (>= 1.5, test font). |
Common rules for any script: set `lang` on each element, supply a `font-family` stack ending in a script-appropriate system font, test with the world's own glyph test string, tap-lookup uses `Intl.Segmenter(lang, {granularity:'word'})` where no spaces exist, and keep decorative fonts for headings only.

### 6.8 Font subsetting per script (builds on W7 section 6.3)
| Script | Strategy |
|---|---|
| **Latin** | `latin` + `latin-ext` WOFF2 (20-40 KB per style); one variable font for text if possible; script fonts subset to used characters. |
| **Japanese** | Tiered unicode-range slices (kana+core kanji / N2 kanji / rare via system font); heading fonts subset to used glyphs; system-font option. |
| **Chinese** | Same tiering: Tier 0 ≈ 3,500 most frequent Hanzi (about 99 % running-text coverage) ~ 250-400 KB WOFF2/weight; Tier 1 up to ~6,500; the rest system fallback. Use Fontsource/`@fontsource/noto-sans-sc` slices. Separate SC and TC subsets. |
| **Korean** | Hangul syllables are 11,172 code points but real usage ~2,350 (KS X 1001) → Tier 0 = 2,350 syllables + jamo + punctuation ~ 150-250 KB; Fontsource Pretendard/Noto Sans KR slices; system font fallback (Apple SD Gothic Neo, Malgun, Noto CJK). |
| **Cyrillic** | `cyrillic` + `cyrillic-ext` subsets (~25-40 KB) + `U+0301` stress mark included. |
| **Arabic** | Use `arabic` subset; Arabic fonts are joined-glyph heavy (50-120 KB per weight) - **limit to 1-2 weights**, include tashkeel range U+064B-0652 and presentation forms only if font requires; test shaping after subsetting (never subset away GSUB/GPOS shaping tables - use `pyftsubset --layout-features='*'`). |
| **Devanagari** | `devanagari` subset (50-90 KB per weight); **keep layout features** (`akhn, half, rphf, blws, pres, abvs, blws`…) or conjuncts break; test with a conjunct-heavy string. |
| **All** | Preload one critical file per world; `font-display: swap`; `size-adjust` fallbacks; licence file per font; unit test that the subset covers a sample of each course's vocabulary (CI check: all characters in lesson data are covered by tier 0/1, else logged). |

### 6.9 Language switcher: transitions between worlds
- Switcher = a persistent control (home header, long-press app icon shortcut, and Settings) showing flag-free chips ("日本語", "Français", "Español" + mascot head) - **avoid flags** (languages ≠ countries; ES vs LatAm; also political sensitivities).
- Transition choreography (all ≤ 450 ms, skipped under reduced motion → instant cross-fade ≤ 80 ms):
  1. User picks a language; the current world's mascot waves; `data-world` starts to change after 120 ms.
  2. **View Transitions API** (where supported) cross-fades tokens; otherwise a fade-through using a neutral overlay in the *new* world's `--c-bg`.
  3. A short **"portal" wipe** per world: JP = petal/sparkle swipe (or panel slam in Manga), FR = pages of a letter/curtain draw, ES = tiles flip across the screen (stagger 20 ms), future worlds define `--transition-style` from {wipe, flip, fade}.
  4. New world's sfx "hello" cue (muted unless sfx enabled) and mascot greeting.
- State: each world remembers its own last session, section, difficulty and dark/light override; the neutral "Settings" and "Home" screens follow the last world unless pinned.
- Performance: only the active world's CSS/ornaments/fonts/sfx are loaded; others are prefetched on idle after the first session (if not save-data); world packs are separately cached by the SW (`world-es-v3`), enabling add/remove of languages without touching the shell. Worlds are code-split modules registered in a `worldRegistry`; adding a language = adding one folder + one registry line.
- Accessibility: announce "Español – world loaded" via `aria-live`; focus moves to the page heading; `lang` attr on `<html>` stays the *UI* language while content blocks carry the target `lang`.

---------------------------------------------------------------------------

## 7. Open points for the owner
- Confirm ES default (Azulejo Sevilla) and mascot choice (Lola the gecko vs Pepa the swallow); the swallow doubles as a "welcome back" metaphor.
- Confirm papel picado is dropped from the Spanish world (it is Mexican) and moved to a later México pack.
- Per-script font licences/glyph tests happen at build time; this pass did not open vendor pages for the fonts listed here (marked [known]).
- Not legal or cultural-consultancy advice; have a native Spanish speaker glance at microcopy and motifs.
