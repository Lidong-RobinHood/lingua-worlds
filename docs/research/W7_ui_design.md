# W7 – UI / Visual Design Direction: "Two Worlds" Language PWA (JP N2 + FR B1→B2)

Status: design direction spec (no code). Date: 2026-12-02. Author: worker W7.
Licence checks marked **[verified]** were read on the vendor's own page on 2026-12-02; **[known, re-check at build]** means from general knowledge and must be re-confirmed when the asset is actually downloaded (store the licence file next to every asset, see section 6.6).
Contrast ratios were computed with the WCAG 2.x relative-luminance formula (script run during research); all text pairs listed pass AA (>= 4.5:1 body, >= 3:1 large/UI) unless flagged.

---------------------------------------------------------------------------

## 0. Design principles

1. **One component system, two worlds.** Every component (Button, Card, Chip, Bubble, Progress, Sheet, Toast, Mascot slot) is built once against semantic tokens. A world = a token set + a small "flavour kit" (ornament SVGs, pattern, bubble/card shape, sfx pack, mascot). No per-world component forks except the *Chat bubble* and *Dashboard* skins (sections 4.5, 4.7), which are the same components with different slot templates.
2. **Fun for an adult.** Playful and witty, never infantile: sophisticated palettes, restrained ornament, humour in microcopy. Fun is concentrated in *moments* (correct answer, session end, stamp) rather than smeared on every surface.
3. **Decoration is never in the reading path.** Decorative fonts and ornaments appear only in headings, empty states, rewards and chrome. Body text, cards under study, furigana and chat text always use the calm "text" font.
4. **No guilt.** No hearts/lives, no streak-loss shaming, no "you broke your streak!", no red alarm colours for absence, no push nagging, no leaderboards. See 3.7.
5. **€0 and clean provenance.** Every asset is own-made, CC0, or OFL/Apache/MIT with a recorded licence (6.6). Nothing that resembles a known character, studio look or logo.
6. **Offline, tiny, fast.** SVG first, CSS-drawn ornament, subsetted fonts (section 6).

### 0.1 Originality guard-rails (HARD RULE)
- Allowed generic genre conventions: cel-shaded flat colour with one hard shadow step, sparkles/stars, chibi proportions (big head, small body), manga speed lines, screentone dots, speech-bubble shapes, sakura petals, neon city-pop gradients, kawaii emoticon faces, sweat-drop / vein / blush marks (as generic manga emotive symbols).
- Forbidden: any known character, mascot, logo or franchise prop; "a fox with nine tails + red scarf + specific markings" if it ends up resembling a franchise; Ghibli-like soot sprites / forest spirits / cat-buses; Pokémon-like creature design or ball motifs; Sailor-Moon-like transformation wands/crescent brooches; Amélie-style green/red grading with a named character; Little Prince scarf-on-asteroid imagery; Ratatouille-like rat chef.
- Process: (a) mascots are designed from **geometric primitives** (circles, rounded triangles) with an original silhouette and a unique colour signature; (b) before adopting, run a reverse-image search of the final SVG render and a text search of the concept description; (c) keep a `DESIGN_PROVENANCE.md` in the repo noting who drew what and when; (d) never prompt an AI generator with an artist/studio/franchise name (see 2.4).
- Studio-look avoidance: no hand-painted soft-gouache backgrounds in the manner of a specific studio; our JP world is flat vector + gradients + screentone; our FR world is vector ornament + CSS-texture watercolour washes, not painterly backgrounds.

---------------------------------------------------------------------------

## 1. Theme concepts

Both worlds ship **light and dark** for every sub-variant (dark palettes listed). Choose **one default sub-variant per world** to build first (recommendation: JP "Sakura Shōjo", FR "Café de Paris"); the others are theme packs that cost only tokens + a few SVGs, because the system is token-driven. This keeps scope sane.

Naming for tokens: `--c-bg`, `--c-surface`, `--c-surface-2`, `--c-text`, `--c-text-muted`, `--c-primary`, `--c-on-primary`, `--c-accent`, `--c-on-accent`, `--c-ok`, `--c-retry` (not "error"), `--c-line`, `--c-ornament` (decorative only, no contrast requirement).

### 1.1 JAPANESE WORLD

Shared JP flavour kit: rounded-corner "sticker" cards with a 2-3 px outline and an offset hard shadow (cel-shade feel); sparkle (4-point star) ornaments; speech-bubble tails; speed-line burst for rewards; kana-in-circle decorative badges; emoticon-style faces on the mascot; "katakana sound effects" (ピコッ, キラキラ, ドン) as tiny overlay stamps on reactions (these are plain words, not a branded look).

#### JP-A "Sakura Shōjo" (pastel) – DEFAULT
- **Mood:** soft, dreamy, school-notebook-meets-stationery shop; gentle but crisp.
- **Palette (light):**
  | token | hex | use | contrast |
  |---|---|---|---|
  | bg | `#FFF5F8` | page | – |
  | surface | `#FFE3EC` | cards/bubbles | text on it 10.98:1 |
  | text | `#3B2A3F` | body | 12.38:1 on bg |
  | text-muted | `#6B4A6E` | secondary | 6.95:1 on bg |
  | primary | `#C2386E` | buttons | white on primary 5.14:1 |
  | primary-text (links, accent text) | `#B0245F` | on bg | 6.03:1 |
  | accent (lavender, deco) | `#B8A4F0` | ornament only | n/a |
  | accent-2 (mint, deco) | `#A8E6CF` | ornament only | n/a |
  | ok | `#1F7A55` | correct | 5.2:1 on bg (computed class: >= 4.5) |
  | retry | `#B45309` (amber-brown) | "try again" | >= 4.5 on bg |
  | line/outline | `#3B2A3F` | 2 px outlines | – |
- **Palette (dark "Sakura Night"):** bg `#241A2B`, surface `#33243D`, text `#F7E9F0` (14.21:1), muted `#B9A3C4` (7.23:1), primary `#FF8FB8` with text-on-primary `#1F1626` (8.22:1), pink text on bg 7.85:1.
- **Typography:** headings **Zen Maru Gothic** (OFL-1.1 **[verified]** via the googlefonts repo) or **M PLUS Rounded 1c** (OFL **[known]**); body JP **Zen Maru Gothic Regular/Medium** or system `"Hiragino Sans", "Noto Sans JP"` fallback; display flourishes (rare, <= 8 characters, e.g. "できた！") **Yusei Magic** (OFL **[known]**, a hand-brush marker look). Latin/French text inside the JP world: **Nunito** or **M PLUS Rounded 1c** Latin glyphs.
- **Shapes/borders:** radius 20-28 px cards, pill buttons, 2 px dark-plum outline + 3 px offset shadow `#3B2A3F` (no blur), dashed "stitch" inner borders on stats cards.
- **Iconography:** rounded 2 px-stroke line icons (own SVG, or Lucide ISC / Phosphor MIT **[known]**), filled with pastel; sparkle and petal glyphs own-drawn.
- **Pattern:** sparse sakura petals (5-petal notched shape) in `#FFC6D9` at 12 % opacity as a repeating SVG tile (<= 2 KB) plus a faint diagonal "notebook" grid in focus-off mode.
- **Motion:** bouncy (overshoot spring, 280-420 ms), petals drift on reward only; micro-wiggle on tap.
- **Sound:** soft glock/marimba plinks, "pop", sparkle chime; no loud stingers.

#### JP-B "Tokyo Night City-Pop" (neon)
- **Mood:** 80s-90s city-pop poster at night: dusk gradients, neon signs, vaporwave grid, rainy windows. Cool but adult.
- **Palette (dark-native; light variant provided):**
  | token | hex | contrast |
  |---|---|---|
  | bg | `#0E0B26` | – |
  | surface | `#1A1540` | – |
  | text | `#E8EBFF` | 16.22:1 on bg |
  | text-muted | `#A9A6D6` | 8.33:1 |
  | primary (neon pink) | `#FF4FA3` | 6.30:1 on bg; dark text `#0E0B26` on pink 6.30:1 |
  | secondary (cyan) | `#22E0F0` | 11.87:1 on bg; dark text on cyan 11.87:1 |
  | highlight (sun yellow) | `#FFE14D` | 14.74:1 |
  | gradient deco | `#FF4FA3` -> `#7A4DFF` -> `#22E0F0` | ornament only |
  - Light variant "Tokyo Morning": bg `#F3F0FF`, text `#1B1740` (15.06:1), pink text `#B0116B` (5.96:1), cyan-teal text `#0A6A78` (5.59:1), white on violet `#5B3FD6` 6.72:1.
- **Typography:** headings **Dela Gothic One** (OFL **[known]**, chunky, use only for short titles) or **Zen Maru Gothic Bold**; body **M PLUS Rounded 1c** or **Zen Kaku Gothic New** (OFL **[known]**). Latin neon-sign headings: **Monoton** or **Righteous** (OFL **[known]**) - headings only, <= 20 characters.
- **Shapes:** sharper than Sakura (radius 10-14 px), 1.5 px neon-line borders with outer glow (box-shadow blur, disabled under reduced-motion/focus mode), chamfered corner on primary buttons.
- **Iconography:** thin-stroke neon line icons, two-tone (cyan + pink).
- **Pattern:** perspective grid horizon (pure CSS gradient), skyline silhouette SVG (own-drawn rectangles, generic - no real landmark), faint rain streaks (CSS, off under reduced motion).
- **Motion:** snappy, flicker-on neon (3-frame opacity flicker, 180 ms), parallax on home only.
- **Sound:** synth blips, soft slap-bass note on streak milestones, vinyl-click tick; all short.

#### JP-C "Manga Ink" (black-and-white screentone)
- **Mood:** the page of a manga: bold ink, dot screentone, panels, speed lines; the most original-looking and the cheapest (CSS + a few SVGs); great for focus.
- **Palette:** paper `#FAFAF7`, ink `#111111` (18.06:1), grey text `#555555` (7.13:1), single spot colour red `#C8102E` (5.63:1 on paper) for emphasis/ok moments, screentone grey `#E5E5E0` (decorative only; text never sits on dense tone - put a paper-coloured label chip behind it).
  - Dark "Negative Ink": bg `#121212`, text `#F2F2EE` (16.69:1), spot `#FF5A6E` (6.19:1), muted `#A8A8A8` (7.88:1).
  - Correct = red circle stamp (not green) + word; incorrect = a neutral hatch + "もう一度". Never rely on colour alone anyway.
- **Typography:** headings **Dela Gothic One** or **Yusei Magic** for shout panels; body **Zen Kaku Gothic New** / **Kosugi Maru** (Apache-2.0 **[known]**; the Google Fonts licence page did not render the licence text, so re-check) ; for "sound effect" lettering use heavy italic transform of Dela Gothic One.
- **Shapes:** rectangular panels, 3 px black borders, irregular gutters (CSS clip-path slight skew <= 2 deg), bubbles with jagged "shout" outlines for emphasis.
- **Pattern:** screentone via CSS `radial-gradient` dot tile (`background-size: 6px 6px`), speed-lines via `repeating-conic-gradient` masks; zero image bytes.
- **Motion:** stepped (steps(3)) "frame" animations, panel slam-in 120 ms, shake on retry (replaced by fade under reduced motion).
- **Sound:** paper flip, pen scratch, taiko-lite "don", short.

### 1.2 FRENCH WORLD

Shared FR flavour kit: ornamental corner brackets and rule dividers (Art Nouveau whiplash curves, drawn as simple SVG paths), wax-seal and stamp motifs, café-menu cards with leader dots, handwritten-letter paper with faint ruled lines, toile-de-Jouy-style one-colour pastoral line-art tile (OWN-drawn generic motifs: flowers, birds, ribbons - no figurative scenes lifted from an existing toile), postmark circles, lace-edge borders (CSS mask).

#### FR-A "Café de Paris" – DEFAULT
- **Mood:** zinc-counter Parisian café at golden hour: chalk-menu, bistro chairs, steaming crème, brass and bottle-green.
- **Palette (light):**
  | token | hex | contrast |
  |---|---|---|
  | bg (cream) | `#F6EEDC` | – |
  | surface (paper) | `#FFFAF0` | – |
  | text (espresso) | `#2B1D14` | 14.11:1 on bg |
  | text-muted | `#5E4A38` | 7.24:1 |
  | primary (bottle green) | `#1F3D2F` | cream on green 10.29:1 |
  | accent (bordeaux) | `#7A1F2B` | 8.83:1 on bg |
  | link/brown | `#6E4B2F` | 6.71:1 |
  | gold-text | `#7A5A12` | ~5.4:1 on cream (**do not use `#8A6A1E`: 4.37:1 fails**) |
  | gold-ornament | `#C9A24B` | decorative only |
  | ok | `#2F6B3A` | >= 4.5 on bg |
  | retry | `#9A4A12` | >= 4.5 on bg |
- **Dark "Café le Soir":** bg `#1C1511`, surface `#2A201A`, text `#F3E7CF` (14.72:1), muted `#BFAE96` (8.34:1), gold `#D9B45B` (9.13:1), rose-red `#E0847F` (6.68:1).
- **Typography:** headings **Playfair Display** (OFL **[known]**) - italic for decorative taglines; body **Lora** (OFL) or **Source Serif 4** (OFL) for reading; UI labels/numbers **Inter** or **Work Sans** (OFL) at small sizes; menu-style prices/counters **Cormorant Garamond** (OFL) at >= 20 px only (thin strokes).
- **Shapes:** radius 6-10 px (paper-like), 1 px double-rule borders (outer 1 px + inner 1 px, 3 px apart), notched "ticket" corners via CSS mask on cards, brass-pin dots on card corners.
- **Iconography:** fine 1.5 px line icons with slight serif terminals (own-drawn or Phosphor "thin"/Lucide at 1.5 stroke; MIT/ISC **[known]**); café props as spot illustrations (cup, croissant outline, macaron, bicycle, baguette - generic).
- **Pattern:** subtle bistro tile (checker 6 % opacity) or tiny fleur-style dots; chalkboard texture for dark mode (CSS noise via SVG feTurbulence data-URI, < 1 KB, disabled in focus mode).
- **Motion:** slow, eased "ease-out-quint", 240-500 ms, cards slide like menu cards; steam wisp loop (SVG path dash animation) only on home/reward.
- **Sound:** soft bell (shop-door), cup-on-saucer clink, pencil on paper, muted accordion note on milestones.

#### FR-B "Art Nouveau Romance"
- **Mood:** Belle Époque metro-entrance elegance: whiplash curves, botanical frames, peacock-feather abstractions, jewel tones, gold line-work.
- **Palette (light):** bg `#F4EBD3`, text `#24352E` (10.88:1), primary deep green `#2F5D50` (6.31:1, cream-on-green 6.31:1), gold-text `#7A5A12` (5.36:1), rose-wine `#8C2F4B` (6.74:1), muted `#5A5A46` (5.92:1), gold ornament `#C9A24B`, peacock teal ornament `#2A8C8C` (deco).
  - Dark "Nuit Nouveau": bg `#14231E`, text `#EFE6CC` (13.08:1), gold `#D8B65A` (8.35:1), rose `#E58AA5` (6.60:1), muted `#9FB5AA` (7.50:1).
- **Typography:** headings **Cormorant Garamond** semi-bold or **Playfair Display SC**; an Art-Nouveau display option for titles only: **Federo** (OFL **[known]**) or **Limelight** (OFL **[known]**) - verify glyph coverage for accented capitals (é, è, ç, œ) before adoption; script flourishes **Parisienne** or **Great Vibes** (OFL **[known]**) for greetings only (<= 3 words, >= 28 px). Body **Lora**.
- **Shapes:** arched top corners ("window" shape, radius 999 px 999 px 12 px 12 px) on hero cards, thin gold frame with corner curls, asymmetrical flower-stem dividers.
- **Pattern:** repeating lily/iris stem line pattern in `#2F5D50` at 8 % opacity; OWN-drawn.
- **Motion:** vines "grow" (stroke-dashoffset 600 ms) when a section unlocks; gentle parallax; fade-through for sheets.
- **Sound:** harp pluck, music-box notes, soft chime.

#### FR-C "Provence Aquarelle"
- **Mood:** lavender fields, linen, ochre walls, sun-bleached shutters, watercolour washes; the calmest FR variant (great for focus/long sessions).
- **Palette (light):** bg `#FBF7F0`, text `#2D2A3E` (13.00:1), primary lavender-violet `#5B4B8A` (6.98:1; white on it 7.45:1), rose-clay `#8A4A5E` (6.10:1), olive `#4F6B3A` (5.62:1), muted `#665F78` (5.66:1); decorative washes: lavender `#CDBFEF`, apricot `#FFD9B3`, sage `#C6D8B5`, sky `#BFE0EE`.
  - Dark "Provence Soir": bg `#1B1829`, text `#EEE9F7` (14.58:1), lavender `#B9A6F0` (8.08:1), rose `#F0A6BB` (8.99:1), muted `#A9A3BD` (7.16:1).
- **Typography:** headings **Cormorant Garamond** or **Libre Baskerville** (OFL); handwritten notes **Caveat** or **Homemade Apple**-style (Caveat OFL **[known]**) for margin annotations only; body **Lora**.
- **Shapes:** soft-edge cards with irregular "deckled" paper border (SVG filter feDisplacementMap on border layer only - or a pre-made SVG mask), radius 14 px, no hard outlines; watercolour blob behind headings (SVG blob + `mix-blend-mode: multiply`).
- **Pattern:** toile-de-Jouy tile in one colour (lavender on cream) with own-drawn sprigs/birds; lavender-row stripes at footer.
- **Motion:** slow bleeds (opacity + scale 0.98 -> 1, 500 ms), petals/pollen drift on reward only.
- **Sound:** soft guitar pluck, cicada-free (avoid noisy ambience), wooden shutter tap, light bell.

### 1.3 Sound design – sources and licences
| Source | Licence | Notes |
|---|---|---|
| **Kenney** audio packs (Interface Sounds, UI Audio, Digital Audio, Impact) | **CC0 [verified]** ("public domain licensed (CC0)"; attribution optional) | Best default for UI blips/clicks; keep each pack's `License.txt` in repo. Kenney logo not to be used. |
| **OpenGameArt** | per-asset: CC0 / CC-BY 3-4 / CC-BY-SA / GPL / OGA-BY | Filter to CC0 and CC-BY only; avoid GPL/SA (copyleft complicates a public repo); record author + URL for CC-BY in `CREDITS.md`. |
| **Freesound** | per-sound: **CC0**, CC BY, CC BY-NC, Sampling+ **[verified]** | Use **CC0 only** (or CC BY with credits). **Never CC BY-NC / Sampling+.** Freesound requires login to download - do it manually once, commit file + licence note. |
| **Pixabay / Mixkit audio** | own content licences (not CC) | Free commercial use, but redistribution of the raw file inside a public repo is "standalone redistribution" and is generally restricted - **avoid in the public repo**. |
| **Own synthesis** | yours | Generate blips with **jsfxr / sfxr-style** tool or WebAudio code (tiny, zero licence issue). Recommended for core cues: correct/incorrect/streak/end. |
| **Own foley** | yours | Record cup clink, paper, pen on a phone; trim with Audacity (GPL tool, output is yours). |

Sound rules: all sfx < 1.5 s, mono, **Opus/OGG ~32 kbps + MP3/AAC fallback for iOS Safari older versions** (Safari supports Opus in recent versions; test; fall back to AAC `.m4a`), total sfx budget per world <= 150 KB. Master volume + "sfx off" default = **off until first user gesture**; separate toggle from TTS; respect OS silent mode; **no sound on wrong answers beyond a gentle neutral tone** (no buzzers). Haptics (Vibration API / Capacitor Haptics later) optional and subtle.

---------------------------------------------------------------------------

## 2. Mascots / companions (ORIGINAL, words only)

Each mascot is an SVG rig with **layers**: body, face (3-5 swap-in expression sets: neutral, happy, wow, thinking, sleepy, "oops-kind"), 2-3 props, a speech anchor. Idle animation = 2-4 s blink/breath loop (CSS transform only).

### 2.1 JAPANESE MASCOTS

**JP-M1 "Kitsu-tan" – the study-fox spirit (original design brief).**
- Concept: a small round fox-sprite, but built to be unmistakably ours: *teardrop-shaped* body in cream, a *single big leaf-shaped tail* (not nine) in gradient pink-to-violet, *crescent-notch ears with kana-shaped inner marks* (ひ on one ear, ら on the other), tiny satchel with a pencil. Face: two big glossy ovals + dot mouth (generic kawaii). Name is a pun (kitsune + tan); easily rename.
- Personality: earnest, slightly clumsy senpai/kōhai energy, loves stationery, uses light humour; never scolds.
- Reactions:
  - Correct: sparkle eyes, tail twirl, tiny "ピコッ" tag; on hard words: little fist-pump + "さすが！" (nice one).
  - Incorrect: tilts head, sweat-drop (generic manga mark), offers the *reason* in a bubble: "おしい！ Close - look at the particle." Never red; shows the correct answer with a gentle "next time ✦".
  - Streak: tail grows a sparkle per day-of-practice (a *"practice trail"* - counts days practised, never resets visibly; gaps just pause - see 3.7); milestone (7/30/100) = a new hat/ribbon unlock.
  - Session end: bows, hands you a stamp; summary line "Today: 12 cards, 3 new words. おつかれさま！" and an optional "one tiny extra?" (never pushy).
  - Idle / long session: yawns after 25 min, suggests a break once (dismissible, remembered).
- Art sourcing: draw in SVG yourself (circles + bezier paths; ~6-10 KB with expressions) in Inkscape (GPL tool; output is yours) or Figma free tier / Penpot (open source). Alternatively start from a CC0 base shape pack (Kenney "Shape" / "Platformer characters" are CC0 but do NOT look anime - use only for pose reference). Add `DESIGN_PROVENANCE.md` entry.

**JP-M2 "Mochi" – a round rice-cake blob with a tiny umbrella-leaf.**
- Concept: a soft squishy white-pink dumpling creature with two dot eyes, blush ovals and a small sprout on top that changes with progress (bud -> leaf -> sakura blossom). No ears, no limbs beyond tiny nubs: very easy to draw and animate (squash & stretch).
- Personality: calm, snacky, cheerful; speaks in short interjections (ふむふむ, なるほど).
- Reactions: correct = bounces + sprout glints; incorrect = squishes flat then re-inflates ("ぷにっ") with a hint; streak = sprout grows a bud per practised day, milestone = blossom; session end = curls up into a sleeping ball with "zzz" and shows the stamp.
- Art: pure SVG (an ellipse + 6 paths), 3-4 KB. Lowest-risk originality.

### 2.2 FRENCH MASCOTS

**FR-M1 "Pigeon Philippe" – the flâneur pigeon (name variable).** *(avoid: the name "Pierre/Le Petit" etc.; pick something neutral)*
- Concept: a plump grey-lilac pigeon in a tiny beret-less flat cap and a *knitted scarf in bordeaux with gold thread stripes* (pick distinct from Little Prince scarf: colour, pattern, no asteroid), carrying a baguette-shaped satchel or a tiny notebook; stands on a lamp-post or café table.
- Personality: dry, wry, affectionate; a bit pompous about grammar, but self-aware ("Ah, le subjonctif… I, too, suffer."). Uses small French interjections (Voilà, Tiens, Oh là là, Bravo).
- Reactions: correct = tips cap, coo-ing "Voilà !" (with the thin non-breaking space); incorrect = shrugs ("Bof… presque.") and slides the correct form on a postcard; streak = collects one "tiny crumb of gold" per practised day in a jar (never emptied); session end = sits with café crème and writes a postcard line summarising the session; milestone = a new scarf pattern.
- Art: own SVG (body ellipse + head circle + wing path + scarf polyline), 6-9 KB.

**FR-M2 "Mademoiselle Chat" – a café cat (a generic cat, distinctive styling).**
- Concept: a slim cat with a *cream muzzle and one lavender-tipped ear*, a vintage velvet ribbon choker with a tiny brass key (library-card-like), sitting on a café window sill with a notebook. Not black-with-white-gloves or any known cat character.
- Personality: aloof-then-warm, theatrical, loves love-letters, uses short elegant phrases ("Charmant.", "Pas mal du tout.").
- Reactions: correct = slow blink + purr line, paw stamp; incorrect = soft ear flick, pushes the right answer card across the table with a paw; streak = lines of the "love-letter" fill (each practised day adds one line to a letter in the dashboard); session end = curls up on the notebook and the letter is sealed with wax.
- Art: own SVG; cat silhouettes are easy: head circle + two rounded triangles + body ellipse + tail path.

### 2.3 Optional shared "Art slot" rules
- Mascot appears: home (greeting), feedback toast (small, 56 px), session end (large), empty states. Not in the study card itself (distraction), unless the user enables "companion in cards".
- User can **turn the mascot off**, swap it, or switch to "text-only feedback".
- Expression packs < 10 KB total per mascot; animate via CSS classes (`.is-happy`), not Lottie (saves libraries).

### 2.4 Art sourcing at €0 – licence table
| Source | Licence | Verdict for a PUBLIC GitHub repo |
|---|---|---|
| **Own SVG drawing** (Inkscape / Penpot / Figma) | yours; publish as CC0 or CC-BY-4.0 if you like | **Preferred.** Zero risk. |
| **Kenney** (art + UI + audio) | **CC0 [verified]** | Safe. Style is game-y/flat; good for UI chrome, particles, badges. |
| **Open Peeps** (Pablo Stanley) | **CC0 [verified]** (site: "Free for commercial and personal use under CC0") | Safe, but hand-drawn *people* with a western-doodle look; fits FR "carnet" (travellers) better than JP; use only for avatars/empty states. |
| **DiceBear** (code MIT) | **per style [verified]**: Open Peeps, Lorelei, Notionists, Thumbs, Pixel Art, Shapes etc. = **CC0**; Adventurer, Fun Emoji, Micah, Big Smile, Personas etc. = **CC BY 4.0 (credit required)**; Avataaars/Bottts = artist's own terms | Use **CC0 styles only** to avoid credit tracking; generating avatars locally with the MIT library keeps it offline. Add `CREDITS.md` regardless. |
| **unDraw** | Free for commercial/non-commercial, no credit **[verified]**, **BUT**: no redistribution "in packs or otherwise", no use as AI training data, no compiling into a competing service | **Avoid committing unDraw SVGs into a public repo** (a public repo redistributes them; grey area). It is also generic/corporate-looking. |
| **OpenMoji** | **CC BY-SA 4.0 [verified]**; attribution + share-alike on adaptations | Usable only with credit; **adapted emoji must be CC BY-SA**, which would taint your own derivative art. Use as-is for UI emoji, not as mascot base. Prefer Noto Emoji (OFL/Apache **[known]**) or Twemoji graphics (CC BY 4.0 **[known]**). |
| **Lottie / LottieFiles free animations** | "Lottie Simple License" **[verified]**: commercial use ok, but derivatives and displays must carry **the same licence terms**; no compiling a competing service; per-creator terms can differ | **Skip** for a public repo: licence-compat uncertainty, plus 20-100 KB JSON each and a player lib (~60 KB lottie-light). Use CSS/SVG animation instead. |
| **Google Fonts (OFL)**, **Noto**, **Phosphor (MIT)**, **Lucide (ISC)**, **Tabler Icons (MIT)** | open licences **[known]** | Safe; ship licence files. |
| **game-icons.net** | CC BY 3.0 **[known]** | Fine with credits; style is dark silhouette, mixes badly with kawaii. |
| **Wikimedia Commons / Rijksmuseum / Gallica / Met Open Access** | public domain / CC0 (check each file) | Great for French vintage ornament (Mucha-era *Belle Époque* posters are PD as the artists died > 70 years ago): use as **inspiration**, or trace/redraw your own simplified vector motifs. Do not embed full scans (heavy, and some reproductions claim rights). Avoid Mucha's *recognisable compositions* as brand-like imitation; take generic floral whiplash only. |

### 2.5 AI image generation: OK or not?
**Short answer: allowed, but treat output as "low-protection, uncertain-provenance" and avoid it for core brand assets (mascots).**
- **Copyrightability:** the US Copyright Office's Jan 2025 report **[verified]** concludes purely AI-generated material is not copyright-protected, prompts alone are not enough authorship, human selection/arrangement/modification can be protected. Practical consequence: you can't enforce copyright on raw AI mascots; others could copy them. Fine for a personal app, undesirable for something you want a consistent identity for.
- **Infringement risk:** models can reproduce training-data-like styles/characters; outputs resembling a franchise character could infringe. Do not use artist/studio/franchise names in prompts; don't use "in the style of" for any living artist/studio; run reverse-image search on outputs; avoid generating anything that looks like a known character even by accident (fox + scarf, round white spirit, etc.).
- **Tool terms:** each generator's terms govern commercial use and redistribution (some free tiers restrict). Check the plan you use, keep a record (tool, date, prompt, terms version) in `DESIGN_PROVENANCE.md`.
- **Public repo hygiene:** label AI-assisted assets as such; prefer using AI only for **mood boards / inspiration / colour exploration** and then *redraw by hand as SVG* (a hand-redrawn vector is human-authored and tiny, and fixes the raster-weight problem).
- **EU context:** the EU AI Act's transparency duties mainly bind providers/deployers of generators; for a personal app the main practical rule is: disclose AI-generated imagery where you publish, and respect the generator's terms.
- **Raster output** (PNG/JPG) is heavy for PWA budget; if any must ship, convert to AVIF/WebP, <= 40 KB each.
- Not legal advice; if the repo goes public with a monetisation plan, consult a lawyer.

---------------------------------------------------------------------------

## 3. Shared design system

### 3.1 Tokens (semantic; per-world override only the marked ones)

**Spacing** (4 px base): `--s-0:0; --s-1:4px; --s-2:8px; --s-3:12px; --s-4:16px; --s-5:24px; --s-6:32px; --s-7:48px; --s-8:64px`.
**Radius** (world-overridable): `--r-sm`, `--r-md`, `--r-lg`, `--r-pill:999px`. Defaults: Sakura 12/20/28; Tokyo 6/10/14; Manga 2/4/6; Café 4/8/12; Nouveau 6/12/arch; Provence 10/14/22.
**Border width:** `--bw:1px` (FR), `2px` (Sakura), `3px` (Manga), `1.5px` (Tokyo).
**Elevation** (world-overridable, 3 levels): `--e-1`, `--e-2`, `--e-3`. Sakura/Manga = hard offset (`3px 3px 0 var(--c-line)`); Tokyo = glow; FR = soft warm shadows (`0 1px 2px rgba(43,29,20,.12), 0 6px 16px rgba(43,29,20,.10)`).
**Type scale** (rem, fluid via clamp): `--t-xs .8125 / --t-sm .9375 / --t-md 1.0625 / --t-lg 1.25 / --t-xl 1.625 / --t-2xl 2.25 / --t-hero 3`. User-adjustable text size multiplier `--text-scale: 1 | 1.15 | 1.3`.
**Motion durations:** `--d-instant:80ms; --d-fast:140ms; --d-base:240ms; --d-slow:420ms; --d-reward:900ms`. **Easings:** `--ease-pop: cubic-bezier(.34,1.56,.64,1)` (JP), `--ease-glide: cubic-bezier(.22,1,.36,1)` (FR), `--ease-step: steps(3,end)` (Manga).
**Touch targets:** >= 44 x 44 px (>= 56 px on study buttons; drive mode 96+ px).
**Z-layers:** base 0 / sticky 10 / sheet 20 / toast 30 / modal 40.

### 3.2 Token architecture
```
tokens/
  base.css          /* spacing, type scale, durations, z-index (world-neutral) */
  worlds/
    jp-sakura.css   /* [data-theme="jp-sakura"][data-mode="light"] ... */
    jp-tokyo.css
    jp-manga.css
    fr-cafe.css
    fr-nouveau.css
    fr-provence.css
  modes.css         /* [data-motion="reduced"], [data-focus="on"], [data-contrast="high"] */
```
Components only reference semantic variables (`var(--c-surface)`, `var(--r-md)`, `var(--e-1)`, `var(--font-display)`, `var(--font-text)`, `var(--font-jp)`), never hex.

### 3.3 Theme switching
- Root attributes on `<html>`: `data-world="jp|fr"`, `data-theme="jp-sakura|jp-tokyo|jp-manga|fr-cafe|fr-nouveau|fr-provence"`, `data-mode="light|dark"`, `data-motion="full|reduced"`, `data-focus="off|on"`.
- **Auto-world rule:** the active *study language* sets the world (JP session -> JP world, FR session -> FR world) with a **cross-fade of 240 ms** (View Transitions API where supported, otherwise opacity swap). Settings page and home are neutral-ish: they use the world of the last-used language. User can pin one world for all screens.
- `data-mode` default = `prefers-color-scheme`; manual override stored locally. Set attributes in an inline `<script>` in `index.html` **before first paint** (reads localStorage) to avoid flash; also update `<meta name="theme-color">` per world/mode (and the manifest `theme_color` = default theme).
- Lazy-load only the active theme's CSS + font + ornament sprite (dynamic `import()` / `<link rel=preload>`); other themes load on selection and are cached by the service worker.
- Shared French content inside JP world (and vice versa): text language is set with `lang` attributes per element (`lang="ja"` / `lang="fr"`), so the right font stack, hyphenation (`hyphens:auto` for fr) and quotation marks apply independent of the world.

### 3.4 Dark mode per world
Every theme has a dark counterpart (hex given in section 1). Rules: don't invert images; swap ornament colour tokens (`--c-ornament`), lower pattern opacity, use `color-scheme: dark`; neon glows only in Tokyo; avoid pure `#000`/`#fff` except Manga where ink/paper are the concept (use `#121212`/`#F2F2EE` in dark). Check each pair >= AA (done above).

### 3.5 Reduced-motion variant
`@media (prefers-reduced-motion: reduce)` and the in-app toggle `data-motion="reduced"` both: set all durations to <= 80 ms or 0, replace slides/bounces with cross-fades, stop idle loops (mascot breathing, steam, petals, rain, neon flicker, parallax), replace shake-on-retry with a static icon + text, reward bursts become a single static "badge appears" with no confetti, no auto-playing Lottie-like anything. Never convey meaning only through motion.

### 3.6 Focus mode ("calm, minimal" for long sessions)
`data-focus="on"` (toggle on the study screen, remembered per session type):
- Removes: pattern backgrounds, ornament corners, mascot (replaced by a tiny static icon), confetti/sparkles, progress-bar shimmer, sfx (unless user opted-in separately), toasts for streaks.
- Keeps: card, answer buttons, minimal progress ("12 / 20" text + thin bar), a single "pause/finish" control.
- Typography: body font only (no display font), 1.1x text size, `--bw` reduced to 1 px, elevation flattened.
- Palette: slightly lowered saturation versions (`--c-primary-calm`), maximum contrast for text, keep world hue so it still feels like "the same place".
- Optional: dim chrome after 8 s of inactivity (CSS opacity), "20-minute soft break" prompt that is dismissible and never blocks.

### 3.7 Gamification without guilt
**Do:**
- *Collect, don't lose.* Progress is **cumulative** (stamps, postcards, trail length, minutes practised, words met). Nothing is ever taken away.
- **"Practice trail" instead of a fragile streak:** counts *days practised in total* and *current run*, but a missed day shows "welcome back" and the run silently becomes "a new trail begins" while the all-time counter stays. Offer optional "rest days" built in (e.g. 2 free per week, automatic) - no purchase, no countdown.
- Celebrate *effort and variety* (a stamp for a first listening session, for reading 3 articles, for re-learning a lapsed word) not only volume.
- Time-boxed goals are **user-set and soft** ("today's wish: 10 minutes"); hitting it triggers a reward; missing it shows nothing.
- Surprise-and-delight: random "bonus postcard"/"fortune slip (おみくじ)" with a useful tip or a proverb - harmless variable reward, capped, no spend mechanics.
- Level names with flavour (JP: 見習い -> 常連 -> 達人; FR: Touriste -> Habitué -> Parisien) as optional titles; hide-able.
**Don't:** hearts/lives, energy timers, loss-framing copy ("don't lose your streak!"), red flashing, shame mascot expressions (no sad/crying mascot), leaderboards, forced daily notifications, countdowns, "you're behind" metrics, XP that decays. Notifications (if ever via PWA/native wrap) are off by default and opt-in, max 1/day, neutral wording.
**Wrong-answer language:** "Almost / Presque / おしい" + the explanation; use the token `--c-retry` (amber/brown), never red; wrong answers are scheduled again (SRS) without a "fail" counter in the UI.

### 3.8 Component inventory (shared)
Button (primary/secondary/ghost/danger-free), Card (study / info / reward), Chip/Tag (JLPT level, CEFR level, POS), Bubble (system / user / mascot), Sheet (bottom, modal), Toast, ProgressRing/Bar, Stamp (reward), Tabs/Segmented control (time picker), RubyText, Audio controls (play, speed, loop, record), ReaderPopover (lookup), MascotSlot, Divider/Ornament, EmptyState. Each has a documented `data-theme` look and a Storybook-like static test page (later; Histoire/Ladle free).

---------------------------------------------------------------------------

## 4. Readability rules

### 4.1 Japanese text
- **Sizes:** study-card target words 28-40 px (rem scale x `--text-scale`); reading body **18-20 px min** (kanji legibility at N2 stroke density; never under 16 px); UI labels >= 14 px; JP in small captions never below 13 px.
- **Line-height:** JP body **1.8-2.0**; with furigana shown, **>= 2.1** (ruby needs headroom); headings 1.4; JP + FR mixed in one paragraph: set `line-height` by the JP value.
- **Line length:** 25-35 full-width characters per line on mobile (<= 40 on tablets); `word-break: normal; line-break: strict` for natural breaks; `overflow-wrap: anywhere` only in chat bubbles; use `text-wrap: pretty` where supported.
- **Punctuation & spacing:** use full-width punctuation `、。「」！？`; `font-feature-settings: "palt"` only for headings (proportional kana), never for body; no letter-spacing > 0.04em; vertical text (tategaki) is a *fun optional* mode for manga-style readers only (`writing-mode: vertical-rl`) - off by default.
- **Weights:** body 400/500; avoid thin weights (< 300) on kanji at small sizes.
- **Fonts:** JP stack: `"Zen Maru Gothic", "Noto Sans JP", "Hiragino Sans", "Yu Gothic", system-ui, sans-serif`. **Decorative JP fonts (Dela Gothic One, Yusei Magic) = headings/short labels only.** Provide a "plain reading font" setting (Noto Sans JP / Noto Serif JP) and a "mincho" option for literature-style reading.
- **Ruby (furigana) rendering:**
  - Use native `<ruby>漢字<rp>(</rp><rt>かんじ</rt><rp>)</rp></ruby>`; supported in all evergreen browsers.
  - `rt` font size 0.5-0.55em, colour `--c-text-muted` (still AA), `ruby-position: over`; `ruby-align: center`; for N2 learners default furigana mode = **"tap to reveal" or "only words below my level"**, with three toggles: always / on-tap / never (+ "hide for known words" using SRS knowledge). Provide `rt { user-select: none }` so copy/paste doesn't pollute, and `<rt>` hidden state via class not display none to avoid layout jump (use `visibility:hidden` while reserving height in reveal mode, or accept reflow if "never").
  - Avoid ruby inside speech-bubble tails and tight chips; ensure `line-height` is set on the container that owns the ruby.
  - Pitch accent markers: optional overline via `text-decoration` or tiny SVG; off by default.
- **Romaji** is hidden by default (N2).
- **Glyph variants:** set `lang="ja"` on all JP text so Han unification picks Japanese glyph forms (not Chinese). Also ensure the CSS `font-family` fallback includes a JP-specific font before generic.

### 4.2 French typography
- Use `lang="fr"`; enable `hyphens: auto` for long paragraphs in reading view only.
- **Narrow no-break spaces:** insert U+202F (narrow NBSP) before `; ! ?` and U+00A0 (NBSP) before `:` (and inside « »: `« texte »` using U+00A0 or U+202F per taste). Implement a `frTypo()` utility run on *display strings* (not stored data) and on user input echo; unit-test it. Example: `Voilà !` / `Comment allez-vous ?` / `Attention : fragile`.
- **Quotation marks:** « guillemets » for quotes, " ” " inside nested; apostrophe typographic ’ (U+2019); **ellipsis …**; **œ, Œ, æ** supported; accented capitals kept (É, À) - check fonts have them (Playfair/Cormorant/Lora do **[known]**; verify ornamental fonts like Federo/Limelight).
- Numbers: NBSP as thousands separator (1 000), decimal comma (3,5), currency "12 €" with NBSP; dates "2 décembre 2026" (no capital on months/days); abbreviations: M., Mme, 1er, 2e.
- Keyboard helpers for the writing exercises: an accent bar (é è ê ë à â ô û ù ç œ ï î) above the keyboard, plus tolerant matching setting (accent-insensitive "close enough" -> gentle hint, not fail).
- **Decorative fonts (Parisienne, Great Vibes, Playfair Display SC, Federo, Limelight) = headings, greetings, wax-seal captions only**; never for French exercise text, answers, or accent-heavy copy (script fonts hurt readability of accents and lowercase l/I).
- Body French: serif 17-19 px, line-height 1.55-1.65, line length 45-75 characters, `font-variant-numeric: lining-nums` in UI, `oldstyle-nums` for flavour in letters only. Use `text-wrap: balance` for headings.

### 4.3 General
- Contrast >= AA everywhere; **high-contrast option** (AAA 7:1 for text) in settings; never colour alone (add icon/text/shape).
- Honour `prefers-contrast`, `prefers-reduced-motion`, `prefers-reduced-transparency`, `forced-colors` (ornament hidden, borders via `CanvasText`).
- Focus ring: 3 px, offset 2 px, colour from `--c-focus` (>= 3:1 vs adjacent), visible in all themes.
- Screen reader: ruby read order correct (`rt` after base); mascot SVGs `aria-hidden`; reward animations announced via polite `aria-live` text.
- Font-size setting (S/M/L/XL), dyslexia-friendly toggle (use **Atkinson Hyperlegible** (OFL **[known]**) for FR UI text), 'bold JP' toggle.

---------------------------------------------------------------------------

## 5. Key screen sketches

Notation: `[ ]` buttons, `( )` chips, `~` ornament. Each screen is the same layout in both worlds; deltas are noted.

### 5.1 Home - "How much time do you have?"
```
+--------------------------------------------+
| (mascot 72px)   Hello, Lidong!   [⚙]       |   greeting uses display font (short)
|  bubble/postcard: "Good evening! 5 min?"   |
|                                            |
|  How much time do you have?                |
|  +----------+ +----------+ +----------+    |
|  |  2 min   | |  5 min   | |  10 min  |    |   big pill/ticket cards
|  | micro    | | review + | | review + |    |
|  | review   | | 1 reading| | listening|    |
|  +----------+ +----------+ +----------+    |
|  +----------+ +----------+ +----------+    |
|  |  20 min  | | 🚗 Drive | | Free pick|    |
|  | deep dive| | audio    | | (menu)   |    |
|  +----------+ +----------+ +----------+    |
|  Language:  (日本語 N2) (Français B1→B2)    |   world switch (cross-fade)
|  Today's wish: 10 min  ▓▓▓▓░░░░░ 6 / 10     |   soft goal, hides when met
+--------------------------------------------+
```
- JP: tiles are sticker cards with offset shadow; the picker answers as a manga "panel row"; selected tile gets a sparkle burst.
- FR: tiles are café menu cards ("Le menu du jour": *Express (2 min)*, *Déjeuner (10 min)*, *Dîner (20 min)*) with leader dots and a wax-seal button; mascot sits on a café table at the top.
- The picker builds a **session plan** (mix of SRS reviews, reading, listening, speaking) sized to the time; shows a one-line preview ("14 reviews · 1 short text") and a [Start] button. A "Surprise me" option picks the mix.

### 5.2 Micro-review card (SRS)
```
+------------------------------+
| 7 / 20          [focus ◐] [✕]|  thin progress, nothing else
|                              |
|        突然                   |  JP: 40 px, ruby optional
|      (tap for reading)       |
|                              |
|   [ ▶ audio ]                |
|                              |
|     [ Show answer ]          |  (one big target, 56 px)
+------------------------------+
After reveal:
|  とつぜん · suddenly · soudain|
|  例: 突然雨が降ってきた。       |
|  [Again] [Hard] [Good] [Easy] |  4 buttons, labels not colours-only
```
- Buttons labelled with the *next interval* ("10 min", "2 d"); no red; "Again" uses `--c-retry` + icon "↺".
- JP skin: card has a notebook-paper look, tiny sparkle on Good/Easy, speed-lines on Easy. FR skin: index-card (fiche) with handwriting-style "margin note" for mnemonics (Caveat only in the margin).
- Swipe gestures optional; keyboard 1-4 / space on desktop.

### 5.3 Reading view with tap-to-lookup
```
+------------------------------------------+
| ← Back   "Short story"   [Aa][ふ][♪][◐]    |  tools: text size, furigana mode, audio, focus
|------------------------------------------|
| 彼は[突然]立ち止まった。                    |  tap word -> popover
|   ▲                                       |
|  +-----------------------------+          |
|  | 突然 とつぜん  (N2)           |          |  popover/sheet
|  | adv. suddenly               |          |
|  | [▶] [+ add to deck] [✓ known]|          |
|  +-----------------------------+          |
| ...                                       |
|  progress: ▓▓▓▓░░ 62 %    [Done ✔]       |
+------------------------------------------+
```
- Reading text uses the plain text font (no decoration). Tap highlights with a soft world-coloured underline (Sakura: pink highlighter; Manga: ink hatch; Café: gold underline; Provence: lavender wash).
- Popover = bottom sheet on mobile; offline dictionary (JMdict subset / FR dictionary - owned by other workers). Words previously unknown are softly tinted until marked known. Long-press = sentence translation sheet. "Furigana: auto-hide for known words" toggle.
- FR reading: serif, 18 px, justified off (ragged right), optional paper texture only when focus is off.

### 5.4 Speaking / shadowing screen
```
+------------------------------------------+
|  Shadowing  ·  line 3 / 8                 |
|                                          |
|   "ちょっと待ってください。"               |  big text, ruby optional
|   chotto matte kudasai (hidden by default)|
|                                          |
|   [🐢 0.75x] [▶ Model] [🔁 loop]          |
|                                          |
|   ~~~~~ waveform (yours vs model) ~~~~~   |  SVG/canvas bars, simple
|                                          |
|         ( ● Hold to record )              |  huge round button
|   "Nice rhythm!"  (mascot bubble)         |  qualitative, not a harsh score
+------------------------------------------+
```
- Feedback is qualitative: rhythm, length, pitch contour hint for JP, liaison hints for FR; a **3-level badge (✓ ✓✓ ✓✓✓)** not a percentage; "try again" is friendly.
- JP skin: record button is a mic-shaped sticker, waveform as speed-lines; FR skin: record button is a brass "cloche"/wax-seal, waveform as ink handwriting stroke.
- Mic permission explained in plain words; all audio stays local (as per project).

### 5.5 AI conversation chat
**JP – manga speech bubbles**
```
 (mascot)  ╭───────────────╮
           │ こんにちは！    │   AI bubble: white, 2px ink outline,
           │ 今日は何を…？   │   tail to mascot, rounded
           ╰──╲────────────╯
                      ╭─────────────────╮
   user bubble:       │ 映画を見ました。   │   tinted bubble, tail right
                      ╰────────────╱────╯
 [ suggest a reply ▾ ]  [ 🎤 ]  [ type… ___________ ] [➤]
```
- Variants: Sakura = pastel bubbles with sparkles on mascot lines; Tokyo = neon outlined "chat window at night"; Manga = shout-bubbles for emphasis, narration boxes for corrections ("narration caption" rectangle).
- **Corrections** appear as a small "editor's margin note" attached under the user bubble (not inside the bubble): strike-through old + new form + 1-line reason; tap -> detail sheet. Gentle, collapsible.
- Tap any word -> lookup popover (same as reading view). Furigana toggle per message.
**FR – love-letter / café-menu cards**
```
 +---------------------------------+
 |  ~ Chère Lidong,         ✉      |   AI message = letter card (paper texture
 |  Que faites-vous ce soir ?      |   in non-focus mode), serif text, wax-seal dot
 |                         — Chat  |   signature line = mascot name
 +---------------------------------+
        +--------------------------------+
        | Je vais au cinéma.      (you)  |   user = small café ticket / ardoise card
        +--------------------------------+
  "Le menu des réponses" (3 suggested replies as menu items with leader dots)
  [ ✎ écrire ]  [ 🎤 ]  [ Envoyer ➤ ]
```
- Corrections: a "red-pencil-but-not-red" margin note in ink-blue/bordeaux handwriting font (Caveat) restricted to the small note; fallback to the body italic when focus mode is on.
- Role-play scenarios appear as **"Cartes du jour"** (café order, hotel, doctor, flirting at a vernissage - fun, adult).
- Ensure chat text is the text font; no script fonts in messages. Typing indicator: JP = three sparkle dots; FR = a pen nib drawing a line.

### 5.6 Audio-only "Drive mode"
```
+------------------------------------------+
|  Drive mode      (screen stays dark-ish)  |
|                                          |
|    ┌────────────────────────────────┐    |
|    │          ▶ / ❚❚                │    |   96-120 px, full-width
|    └────────────────────────────────┘    |
|    ┌───────────────┐ ┌───────────────┐   |
|    │   ⟲ Repeat     │ │   Next ⟶      │   |
|    └───────────────┘ └───────────────┘   |
|    ┌───────────────┐ ┌───────────────┐   |
|    │  🐢 Slower      │ │  ✓ I knew it │   |
|    └───────────────┘ └───────────────┘   |
|    Now playing: "突然 - とつぜん"  (large)   |
+------------------------------------------+
```
- Pure high-contrast: **AAA** (text >= 7:1), no ornament, no animation, no sfx other than TTS; system-lock-screen controls via **Media Session API** (play/pause/next/prev); big targets (>= 96 px); one-hand layout; haptic ticks.
- Voice commands are out of scope for MVP (maybe Web Speech later). Safety copy: "Only use when it is safe and legal - hands-free." Offer *auto-advance* (listen -> pause 3 s -> answer -> next).
- Theme: world hue only as a thin top line; background `#000`/`#0B0B0B` + text `#FFFFFF`, accent in world's brightest AA colour (e.g. JP `#FF8FB8`, FR `#D9B45B`).

### 5.7 Progress dashboard
**JP – "Goshuin-chō" stamp book (御朱印帳 style)**
```
+--------------------------------------------+
| 御朱印帳  My Stamp Book                     |  accordion-fold book look (flat SVG)
|  Page: Vocabulary                          |
|  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       |
|  │ ⛩ 100 │ │ ⛩ 500 │ │  ?   │ │  ?   │      |   stamp slots; empty = faint outline
|  │ words │ │ words │ │      │ │      │      |
|  └──────┘ └──────┘ └──────┘ └──────┘       |
|  Page: Reading · Listening · Kanji · Speaking|
|  Practice trail: 23 days total · run: 4      |
|  This week: ▇ ▇ ▂ ▇ ▅ · ·   (minutes)        |
|  N2 coverage: grammar 68 % · kanji 54 % ...  |
+--------------------------------------------+
```
- Stamps are **original generic icons** (torii-like gate silhouette is a generic cultural symbol - keep simple, no actual shrine's seal; alternatives: lantern, maple leaf, bamboo, fan, carp) drawn in red-ink style (`#C8102E`-like with a slight rotation/imperfect edge via SVG filter-free path jitter). Each stamp has a date written in the stamp. Avoid replicating real temples' seals.
- Tabs for Tokyo/Manga skins: Tokyo = "ticket stubs / train-pass" collection; Manga = "volume covers" (Vol. 1-n for every 100 words).
**FR – "Carnet de voyage"**
```
+--------------------------------------------+
|  Carnet de voyage  ✎                        |  kraft-paper notebook, elastic band
|  ┌───────────┐ ┌───────────┐                |
|  │ [postmark] │ │  stamp     │              |  postcards/stamps = milestones
|  │ « Paris »  │ │ « Lyon »   │              |  (map-free: use generic landmarks:
|  │ 100 words  │ │ 10 h read  │              |   café, bridge, lavender field, market)
|  └───────────┘ └───────────┘                |
|  Letter in progress (streak as lines):       |
|  "Chère moi, aujourd'hui j'ai appris…" ✉     |
|  Timeline of sessions: ○─○─○──○─○            |
|  B1 → B2 compass: grammar ▓▓▓░ vocab ▓▓░░     |
+--------------------------------------------+
```
- Each milestone unlocks a **postcard** (own-drawn SVG with generic scene + 1 useful sentence/proverb on the back) and a **timbre** (stamp with postmark and date). "Places" are generic scenes (marché, pont, champ de lavande, café, bouquiniste), not real famous-landmark imagery that could be a branded look (Eiffel tower silhouette is a generic public landmark but avoid stylised "Paris je t'aime" trademark-ish compositions; keep it light).
- All stats are cumulative; the "letter" gains a line per practised day and never loses lines.

### 5.8 Session end screen (both)
```
+-----------------------------+
|  (mascot, large, happy)     |
|  "Today: 14 cards, 2 new"   |
|  New stamp / postcard!      |
|  [ One more mini-round? ]   |   optional
|  [ Done ]                   |
+-----------------------------+
```
No streak-loss warnings, no "come back tomorrow or else"; at most "See you whenever you like."

---------------------------------------------------------------------------

## 6. Performance and PWA constraints

### 6.1 Budgets (target, gzip/brotli transferred; first load on 4G mid phone)
| Item | Budget |
|---|---|
| HTML + critical CSS (inline) | <= 14 KB |
| JS (app shell + framework + router) | <= 120 KB gz initial (Preact/Svelte make this easy); route-level code-split |
| CSS per world (tokens + components flavour) | <= 12 KB gz each (load only active) |
| Fonts on first load | <= 150 KB total WOFF2 (Latin + JP subset), see 6.3 |
| Mascot SVG pack | <= 10 KB per mascot; ornament sprite <= 15 KB per theme |
| Pattern tiles | SVG/CSS only, <= 2 KB each |
| SFX per world | <= 150 KB total (Opus/AAC mono) |
| Largest Contentful Paint | < 2.0 s on throttled 4G, TTI < 3 s |
| Total install (precached) | <= 1.5 MB without dictionaries; dictionaries/audio are separate offline packs (other workers) |
| Images | none raster in UI; if unavoidable AVIF/WebP <= 40 KB |

### 6.2 SVG over PNG
- All mascots, ornaments, stamps, postcards, stickers = **SVG**, optimised with SVGO (strip metadata, precision 2), drawn with <= 30 paths each, shared `<symbol>` sprite with `<use>`; colours via `currentColor` and CSS variables so they re-theme for free and respect dark mode.
- Avoid heavy SVG filters (blur/displacement) on scrolling lists; use for static headers only (and not in reduced-motion/focus).
- Animate only `transform` and `opacity`; avoid animating `filter`/`box-shadow` blur at scale; set `will-change` sparingly; cap simultaneous animations to 3.

### 6.3 Japanese webfont subsetting (JP fonts are huge: full CJK font 2-8 MB per weight)
1. **Prefer the Google Fonts CSS2 delivery pattern** for the build step: it splits CJK fonts into ~100+ **unicode-range slices** (WOFF2) so the browser fetches only slices needed. **But** you must **self-host** (offline PWA, privacy, no runtime Google call): download the slices once (e.g. via `google-webfonts-helper`, `fontsource`/`@fontsource/zen-maru-gothic` npm packages, which ship subset WOFF2 files with unicode-range already) and commit them or fetch at build time.
2. **Fontsource** (MIT-packaged, fonts keep OFL) provides CJK fonts pre-sliced; import only needed weights (e.g. 400 + 700) - each weight multiplies size.
3. **Own subsetting** with `pyftsubset`/`fonttools` (or `glyphhanger`): build **tiers**:
   - Tier 0 (always, preloaded): hiragana + katakana + JIS X 0208 Level-1 core + JLPT N5-N3 kanji + punctuation (approx 1,200 glyphs) ~ 60-120 KB WOFF2 per weight for a rounded gothic.
   - Tier 1 (lazy): remaining N2 kanji (+ common Jōyō 2,136) ~ +150-250 KB, loaded via `unicode-range` slices on demand.
   - Tier 2 (fallback to system): rare kanji fall back to `Noto Sans JP`/system fonts; the CSS stack ensures nothing breaks.
   - Decorative fonts (Dela Gothic One, Yusei Magic, Monoton): subset to **exactly the characters used in headings** (a static list generated at build from i18n strings, 20-60 glyphs, ~5-15 KB). Use `font-display: swap` (headings can use `optional`).
4. **Variable fonts:** if available (Zen Kaku Gothic New is static; M PLUS Rounded 1c is static; Noto Sans JP has a variable version), a single variable file can replace several weights, but check the size of the subset.
5. **System-font-first option:** an option "Use my device font for Japanese" (zero download; Hiragino/Yu Gothic/Noto CJK exist on iOS/Android/Windows/macOS). Recommended **default for body JP text** on iOS (Hiragino Maru Gothic ProN exists on iOS/macOS and matches the rounded look), with web fonts only for headings/flavour - this cuts the weight to near zero and avoids FOUT on reading screens. Provide a font-loading "stable" strategy: `size-adjust` + `ascent-override` fallbacks to avoid layout shift.
6. **French fonts:** Latin subsets `latin` + `latin-ext` only (WOFF2 20-40 KB per style); 2-3 families max (display, text, UI); script fonts only for headings, subset to used characters.
7. Preload only the single critical font file for the active world; others `rel=prefetch` after idle.
8. **Licence hygiene:** keep each `OFL.txt` with the font files; OFL allows subsetting and redistribution but not selling the font by itself, and requires renaming if a modified version is distributed under a Reserved Font Name (check each; Google Fonts subset builds are ok to host unmodified-by-glyph-subset, as is common practice - for your own `pyftsubset` output, check the font's RFN clause; many Google fonts have no RFN). **[known, re-check per font]**.

### 6.4 Offline caching (service worker)
- **Workbox** (MIT) or `vite-plugin-pwa` (MIT) with `generateSW`/`injectManifest`; **precache** app shell (HTML, JS, base CSS, active world CSS, Tier-0 fonts, mascot sprite, default sfx).
- **Runtime caching:** theme packs (CSS/fonts/sprites/sfx) = `CacheFirst` once downloaded; Tier-1 font slices = `StaleWhileRevalidate`; audio/dictionary packs = user-triggered "Download for offline" with progress UI (Cache Storage / OPFS / IndexedDB, other workers' domain).
- **Versioned cache names** (`app-v{hash}`), clean old caches on activate; `skipWaiting` only after a "Update ready - reload" toast (prevents mid-session reload).
- **iOS notes:** Safari evicts storage for sites not used for ~7 days unless installed to Home Screen; call `navigator.storage.persist()`, and plan a "backup/export" to a file (privacy-friendly, all local). Total storage quotas on iOS are tighter - keep packs modular.
- **GitHub Pages:** base path `/<repo>/` - set Vite `base`, manifest `start_url` and `scope` accordingly; GitHub Pages sets `Cache-Control: max-age=600` and cannot set custom headers, so rely on hashed filenames + the SW for caching; add `404.html` SPA fallback or use hash routing.
- **Manifest:** icons 192/512 PNG (+ maskable) generated at build from the mascot SVG (the only raster allowed), `display: standalone`, `theme_color` per default theme, `background_color` matches bg; shortcuts ("2-min review", "Drive mode").
- **Native wrap later (Capacitor):** same bundle; keep Web Audio/Media Session abstracted; avoid `position: sticky` bugs with notch (`env(safe-area-inset-*)`); use system fonts option for iOS.
- **Prefers-data-saver:** if `navigator.connection.saveData`, skip optional theme packs and animations.

### 6.5 Perf practices
- `content-visibility: auto` on long lists; virtualise reading lists; avoid layout shift with explicit sizes on mascot/sprite; CSS containment on cards; images/animations paused when tab hidden; use `requestIdleCallback` to warm the next card's audio.
- Lighthouse PWA/Performance >= 90 in CI (free `lighthouse-ci` action).

### 6.6 Licence ledger (repo hygiene for public repo)
- `/assets/LICENSES/` with each asset's licence text; `CREDITS.md` (name, author, URL, licence, date retrieved, modifications); `DESIGN_PROVENANCE.md` (who drew what; any AI use).
- CI check (simple script) fails build if an asset lacks a ledger row.
- The app's own code licence: choose separately (e.g. MIT); art you drew: CC0 or CC BY 4.0; state clearly that mascots are original.

---------------------------------------------------------------------------

## 7. Reference inspiration (inspiration only; never copy)

**Dribbble / Behance search tags (browse, don't trace):**
- JP: `kawaii ui`, `anime ui`, `manga app`, `city pop`, `vaporwave ui`, `sakura`, `japanese stationery`, `goshuin`, `gamified learning`, `chibi mascot`, `screentone`, `retro anime`, `neon tokyo`, `washi pattern`.
- FR: `art nouveau ui`, `belle epoque`, `parisian cafe branding`, `french bistro menu`, `toile de jouy`, `lavender provence`, `watercolor ui`, `postcard ui`, `travel journal`, `vintage stamp`, `wax seal`, `handwritten letter`.
- Learning-app UX: `language learning app`, `flashcard ui`, `spaced repetition`, `reading app`, `audio player large buttons`, `drive mode ui`.

**Free UI kits / resources (check licence before ANY use; for inspiration only here):**
| Resource | Licence (as known) | Use |
|---|---|---|
| Kenney UI Pack / Game Icons | CC0 **[verified]** for Kenney | Base shapes, panels; usable. |
| Phosphor Icons, Lucide, Tabler | MIT / ISC / MIT **[known]** | Icon base; customise stroke per world. |
| Open Peeps, DiceBear CC0 styles | CC0 **[verified]** | Avatars, empty states. |
| Heroicons | MIT **[known]** | Optional. |
| Google Fonts / Fontsource | OFL / Apache **[known]** | Typography. |
| Wikimedia Commons Art Nouveau / vintage posters, Gallica, Rijksmuseum, Met Open Access | PD/CC0 (per file) | Motif study; redraw. |
| Subtle Patterns / Hero Patterns | varying (Hero Patterns CC BY 4.0 **[known]**) | Pattern ideas; credit if used. |
| unDraw | custom licence **[verified]**, redistribution restricted | Inspiration only; do not commit. |
| Figma Community kits | each kit has its own licence (often CC BY or personal-only) | Inspiration only unless clearly CC0/CC BY. |
| Pinterest / Dribbble shots | all rights reserved | Mood board only (keep out of repo). |
| Coolors / Realtime Colors / Contrast-Ratio sites | tools | Palette & contrast checks. |
| Japanese stationery / washi pattern books | copyrighted | Inspiration; draw own motifs. |

Useful free tools (€0): Penpot (open source design), Inkscape, SVGOMG (SVGO web UI), fonttools/pyftsubset, glyphhanger, Audacity, jsfxr, Realtime Colors, Polypane/axe DevTools for a11y checks, Lighthouse.

---------------------------------------------------------------------------

## 8. Recommended build order (for the later Claude Code phase)
1. Token files + `data-theme` switching + 2 default themes (jp-sakura, fr-cafe) in light/dark; reduced-motion and focus mode.
2. Core components + RubyText + `frTypo()` utility with tests.
3. Mascot SVG rigs (Mochi for JP, Pigeon for FR as the cheapest-to-draw originals; Kitsu-tan and Mademoiselle Chat as unlockable alternates).
4. Screens: Home picker, micro-review, reading, drive mode (most value), then shadowing, chat, dashboard.
5. Extra theme packs (Tokyo, Manga, Nouveau, Provence) as token + sprite packs.
6. SFX pack (own synthesis + Kenney CC0), font subsetting pipeline, SW, Lighthouse CI, licence ledger CI.

## 9. Open questions for the owner
- Which sub-variants first (recommend Sakura + Café)? Mascot picks? Name preferences?
- Default for JP body font: web font (consistent) vs system font (lighter)?
- Is a "text-only" mode (no mascot at all) required as the default for work-hours sessions?
- Public repo licence for code and for art (MIT + CC0/CC BY 4.0 suggested).

## 10. Caveats
- Licences marked **[known, re-check at build]** were not opened on vendor pages in this research pass (Google Fonts pages for Kosugi Maru did not return licence text through the fetch tool). Re-verify each font/asset at download and store the licence file.
- Not legal advice. AI-copyright and EU rules are evolving.
