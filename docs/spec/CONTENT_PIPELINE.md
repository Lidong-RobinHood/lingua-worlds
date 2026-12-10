# CONTENT_PIPELINE.md — build-time generation, QC, audio, PD ingestion, pack building

Status: binding, v1.1 (reconciled with `REVIEW_FABLE.md`, 2026-12-02). Code: `tools/content-pipeline/` (Node TS + a Python `uv` project in `py/`). Runs on the owner's laptop and partly in CI. Nothing here ships to the browser.
Inputs: curriculum (`spec/curriculum/` → `packages/curriculum-schema`), pack typology and seeds, licence ledger. Outputs: `packages/packs/<id>/content/*.json` (committed, reviewed in PRs) and `packs-dist/<id>/<version>/` (published to the packs repo).
Generic by design (ADR-0021): every stage is parameterised by pack id; per-language behaviour comes only from the pack's capabilities (normaliser, inflection engine, tokeniser, readability function, register lexicon) and from per-pack prompt variables. ES runs through every stage exactly like JA/FR.

---

## 1. Principles

1. **Claude Code generates; scripts verify.** Generation uses Claude via Claude Code at build time (interactive or non-interactive; check the current CLI flags with `claude --help` before scripting). Every generated item is validated by deterministic QC and at least one independent model check before it can be committed.
2. **Prompts are templates in the repo** (`tools/content-pipeline/prompts/<stage>.md`, Mustache-style `{{var}}`), versioned as `<stage>@<n>`; the version is stored in each item's provenance.
3. **Schemas first.** Every stage's output is a Zod schema in `tools/content-pipeline/src/schemas/` derived from `packages/curriculum-schema` and `packages/core/src/model`. JSON Schemas for the model are generated from Zod.
4. **Idempotent and incremental.** Each item has `inputHash = sha256(stage, promptVersion, unit record, vars)`; unchanged inputs are skipped. Re-runs never duplicate.
5. **Readings, forms and frequencies never come from the LLM.** Readings/accent from the tokeniser (UniDic), forms from the pack inflection engine, frequencies from licensed lists.
6. **Provenance for everything** (§9). No copyrighted text beyond short quotes (≤ 10 words) from PD-unclear sources; examples are self-written.
7. **Review states** for every item: `draft → auto-verified → needs_review → approved → retired`. `approved` items ship normally; `auto-verified` items (all automated QC passed, no human review) ship with the visible footer **"AI-drafted, unreviewed"**; `draft` and `needs_review` never ship.
8. **Generate by release slice** (LANGUAGE_PACK_SPEC §9): the pipeline runs on the units of one slice at a time; nothing outside the current slice is generated.

---

## 2. Stages

| Stage | Command | Output | Prompt template |
|---|---|---|---|
| S0 frequency list | `pnpm content:freq <id>` | pack frequency list (lemma ranks) computed at build time from an open frequency source (candidate: wordfreq data; FR cross-check Lexique 4.15; ledger row first); writes `rank` into the pack lexicon and replaces the curriculum's estimated `frequencyBand`; rank-based slices (LANGUAGE_PACK_SPEC §9.1) are valid only after this stage. Seed slices do not need it: they use the hand-curated `seedList` | (no LLM) |
| S1 contexts | `pnpm content:gen <id> contexts [--slice <s>] [--units <glob>]` | per content tier (LANGUAGE_PACK_SPEC §9.2): tracked units 6–10 contexts incl. held-outs; receptive-only lexemes 2–3 text contexts; borrowed-context index computed after tokenisation | `contexts.md` |
| S2 glosses | `pnpm content:gen <id> glosses` | glosses/explanations in every manifest `supportLanguages` | `glosses.md` |
| S3 natural layer | `pnpm content:gen <id> natural` | reduced/natural variant per context where the register lexicon has a rule | `natural.md` (rule table applied first; LLM only proposes, rules decide) |
| S4 dialogues & story | `pnpm content:gen <id> story --season <n>` | chapter scripts (dialogue, narration, episode script, reading scene, choose-path is NOT used as MC; speaking scene prompts) from cast voice profiles | `story-chapter.md` |
| S5 culture | `pnpm content:gen <id> culture [--lite]` | capsules (`claims[]`), pragmatics scenes, proverbs, word-beauty items. `--lite` (M3): proverbs and capsules ≤ 60 s only, each through the fact-check and Q15, so `check:packs … full` has ≥ 30 culture touches before M6 | `capsule.md`, `pragmatics.md`, `proverb.md` |
| S6 calendar | `pnpm content:calendar <id>` | events with date rules; computed dates table to 2040 | (no LLM for dates; LLM only drafts descriptions → S5 QC) |
| S7 memory aids | `pnpm content:gen <id> hooks` | 3 mnemonic candidates per `hardClasses` unit; chants for closed sets | `hooks.md` |
| S7b memory hooks, themes, media corner (ADR-0053 Proposed) | `pnpm content:hooks <id>` | `generated/<id>/hooks.json` (1–2 hooks per seed unit in en/de/zh, session themes, media tips) → schema + QC (units and floor ids resolve, ≤ 2 per unit, ≤ 300 characters, no links, no quotation longer than a short title) → `content/hooks/{hooks,themes}.json` + `PROVENANCE.md` | `hooks@1` |
| S8 PD retellings | `pnpm content:pd <id> <workId>` | segmented original + graded retelling + glosses | `retelling.md` |
| S9 transfer maps | `pnpm content:transfer <target> <source>` | cognate/false-friend/grammar/phonology candidates | `transfer.md` |
| S10 episodes | `pnpm content:episodes <id>` | drill scripts (cue/answer pairs), natural-speed moments, culture chapters, openers/closers | `episode.md` |
| S11 world scenes & copy | `pnpm content:gen <id> world` | ≥ 24 scene lines, mascot voice sheet (12 lines × event) | `scenes.md`, `mascot-copy.md` |
| S12 output prompts | `pnpm content:gen <id> prompts` | situation prompts for writing/speaking per context type | `output-prompts.md` |
| S13 mock exams | `pnpm content:gen <id> mock --framework <f>` | exam-shaped sets (Mock-Exam mode only); **refuses to run** until the owner's manual check of that framework's official sample papers is recorded (LANGUAGE_PACK_SPEC §3.18, F-34) | `mock.md` |
| S14 pseudowords | `pnpm content:pseudo <id>` | ≥ 100 phonotactically legal non-words for the yes/no test, rejected if found in any pack dictionary | (no LLM; pack phonotactic rules) |

### 2.1 Template example (S1 `contexts.md`, abridged; all templates follow this shape)
```md
<!-- contexts@3 -->
SYSTEM
You write example sentences for a language-learning app. Target language: {{pack.displayName.en}} ({{pack.bcp47}}), variety {{pack.defaultVariety}}.
Rules:
- Write {{n}} different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed. Register ranks: formal, neutral, casual, slang (only if allowed), never vulgar unless asked.
- Use only vocabulary at or below difficulty {{unit.difficulty + 5}} except the target. Allowed vocabulary sample: {{levelVocabSample}}.
- Sentences 1–{{n - heldOut}} are practice; the last {{heldOut}} must use NEW situations not similar to the others (held-out transfer probes).
- No real people, brands or copyrighted quotes. No stereotypes. {{pack.ai.varietyRule}}
- Output JSON only, matching the schema.
USER
Unit: {{unit.id}} — {{unit.form}} — function: {{unit.function}} — register of unit: {{unit.register}}
Required situations: {{situations}}   Required registers: {{registers}}   Speakers: {{castIds}}
SCHEMA
{{jsonSchema contexts}}
```
Output schema (Zod, abridged): `{ unitId, contexts: { text, register, situation, speakerId?, medium, heldOut: boolean, targetSpan: [start, end], notes? }[] }`.

### 2.2 Prompt variables shared by all stages
`pack.*` (manifest), `unit.*` (curriculum record), `levelVocabSample` (≤ 300 lemmas at the unit's band, from the pack frequency list; before S0 exists, i.e. for the M1 seed script: the seed lexemes plus lexicon entries whose estimated band is at or below the unit's band, labelled provisional), `cast` (story voice profiles), `registerLexicon` (allowed slang with freshness), `supportLanguages`, `typology`, `transferSources` (for S9).

---

## 3. Japanese tokenisation and readings (generic stage, pack capability `tokeniser.build`)

- `py/tokenise.py` (fugashi + UniDic full, BSD-3; run via `uv run`) produces `Token[]` per sentence: surface, lemma, reading (katakana→hiragana), POS, `aType`/`aConType` accent; furigana alignment kanji-by-kanji (kuroshiro-style) written as ruby segments.
- As built (ADR-0051, ADR-0052): `uv run tools/content-pipeline/py/tokenise_ja.py ja` writes `content/lookup/tokens.json` as `[surface, lemma?, lemmaReading?, surfaceReading?, parts?]` per word (`parts` = `piece/base/form|…`), with a short pinned list of everyday readings; furigana alignment happens in the pack at run time. `pnpm content:glossary <pack>` then writes `glossary.json` (meaning, part of speech, level, example ids) and, for packs with tokens, `script.json` (per character: readings and example words from the tokens; no meanings) and prints coverage and sizes.
- Packs without a build-time tokeniser skip this stage; FR/ES use their TS segmenters (`packages/packs/<id>/src/capabilities/segment.ts`) in the same stage slot, so the stage itself is generic.
- If the curriculum gives an explicit reading (jukujikun, names), the tokeniser output is compared; mismatches go to `needs_review`. Any LLM-produced reading is discarded.

---

## 4. Automated QC (`pnpm content:qc <id> [--stage <s>]`)

Each check returns `blocker` (item cannot be committed), `warn` (needs_review) or `pass`. Report: `tools/content-pipeline/reports/<id>-<version>.json` (required by the pack checklist).

| # | Check | Method | Blocker when |
|---|---|---|---|
| Q1 | Schema | Zod | any violation |
| Q2 | Lexical coverage | pack tokeniser + level list: share of content tokens with difficulty ≤ unit.d + 5 (target excluded) | < 0.95 (contexts), < 0.98 (episode/comfort texts) |
| Q3 | Grammar target present | pack `check.diagnose` / pattern matcher from curriculum `form`; inflection engine generates the expected forms | target absent or wrong form |
| Q4 | Grammar ceiling | pack grammar detector rules: no un-introduced grammar unit with d > unit.d + 10 | violation |
| Q5 | Readability | pack `readability(text)` (ja: chars/sentence, kanji ratio, jōyō-only; fr/es: words/sentence, syllables/word) within band for unit.d | outside band by > 25 % |
| Q6 | Reading from tokeniser (ja-type packs) | §3 | LLM reading present or tokeniser/curriculum mismatch unresolved |
| Q7 | Inflection consistency | every answer form ∈ `morphology.inflect(lemma, features)` | form not generated by engine |
| Q8 | Cloze uniqueness (blind solver) | a separate model call receives the sentence with the blank, the support-language hint and NO answer; returns its fill | solver answer valid but ∉ accepted forms in ≥ 2 of 3 runs → either add as accepted alternative (critic confirms) or rewrite; unresolved = blocker |
| Q9 | Cross-model critic | a different model family when the owner has a key (e.g. Mistral or Groq; not a provider whose terms exclude the use), otherwise a different Claude model with an adversarial critic prompt; scores correctness, naturalness, register fit, level (1–5) | any score < 3; scores 3 → warn; models disagree by ≥ 2 → needs_review |
| Q10 | LanguageTool | local LanguageTool server (Docker, LGPL) for languages it supports; categories GRAMMAR, TYPOS, CONFUSED_WORDS | any unwhitelisted match |
| Q11 | Register consistency | pack register lexicon: markers match the declared register; no tu/vous mix for one addressee; filler budget ≤ 1 per 12 words; ≤ 1 slang item per turn | mismatch |
| Q12 | Slang frequency/freshness | W18 thresholds: production slang needs ≥ 2 independent sources + top-5,000 informal rank + attested 3 of last 5 years; recognition lane ≥ 1 source; LLM-only attestations rejected | slang item without evidence |
| Q13 | Held-out separation | embedding/character-n-gram similarity between held-out and practice contexts | similarity ≥ 0.8 |
| Q14 | Duplicates | near-duplicate detection across units | duplicate sentence |
| Q15 | Culture fact-check | §5.5 | any blocking rule |
| Q16 | PD triple test | §6.1 | work not PD-A (or PD-B without ADR) |
| Q17 | Transfer verification | both source and target forms exist in dictionaries (JMdict, CC-CEDICT, Wiktextract, Lexique); meanings of false friends confirmed in both dictionaries; ids resolve | unverifiable entry |
| Q18 | Safety and rights | no real private persons; no brand/franchise names; no quotes > 10 words from non-PD sources; sensitive topics carry the (S) tag | violation |
| Q19 | Audio | clip exists, duration 0.3–30 s, loudness −16 LUFS ± 1, no clipping, silence trimmed to ≤ 150 ms | violation |
| Q20 | Gloss coverage | every context has glosses in every support language of the manifest | missing |
| Q21 | Teaching fields | before S1: the unit has a usable `meaning` (not a slug, not a copy of the form), `examplePattern` and `commonError`, from the curriculum or the pack overlay `teaching.json` (LANGUAGE_PACK_SPEC §9.5) | any missing → S1 refuses the unit |
| Q22 | Context tier | tracked units ≥ 6 own contexts with ≥ 1 held-out; receptive-only lexemes effective pool ≥ 6 with a borrowed held-out, else flagged `contextPoolShort` | tracked unit below 6 |

### 4.1 Human review (ADR-0032)
- **Reviewers talk; the owner edits.** A reviewer (a colleague or friend who speaks the language natively or at expert level) looks at items together with the owner — in person or on a call — and says what is wrong. The owner changes the content directly. There are **no reviewer feedback files**, no forms and no review records from other people; the app stores no feedback.
- The owner's tool: `pnpm content:review <id>` opens a local review page (Vite dev server) listing `needs_review` items and the current risk-weighted sample with QC findings. Only the owner uses it; it writes the item's new state (`approved`, edited, `retired`) and a date, with `by: 'owner'` or `by: 'owner+reviewer'` (a role, never a name).
- **Risk-weighted sample** per release and language (≈ 50 items when a reviewer is available): the natural layer (all new natural-layer items of the release first), culture notes and capsules with (S) tags or etymology claims, and N1/C1-level grammar contexts; then a few random items.
- **Fallback (binding):** every item not reviewed ships as `auto-verified` with the footer "AI-drafted, unreviewed". No milestone and no release waits for a reviewer. The owner is not the native reviewer for JA/FR/ES (W18 §6.2); for JA and FR a reviewer may never exist, and that is acceptable.
- **Voluntary recordings** (ADR-0030) are not reviews: a consenting colleague or friend may record short CC0 sentences for the natural layer and shadowing (§7, "Human recordings"); this is content, credited by role or by name only if they wish.

---

## 5. Stage details

### 5.1 Glosses (S2)
Short (≤ 6 words for lexical glosses), in each support language, using the same grammar terminology across packs (e.g. "subjunctive (Konjunktiv)"). Chinese glosses use simplified by default with traditional variant on demand.

### 5.2 Natural layer (S3)
1. Apply the pack's contraction rule table to the careful sentence (deterministic).
2. LLM proposes additional natural phrasing within the register spec; Q11/Q12 check it.
3. Audio: TTS cannot produce authentic reduced speech; natural-layer audio is marked `tts` and is not used for audio-route D-facet decoding tasks unless a human recording exists (consenting speaker, recorded with a phone, licence CC0 by the speaker; ledger row). The **text route** of D (written natural form → careful form, ALGORITHMS §20) needs no audio, so every variant unit can enter the register ladder without recordings.

### 5.3 Story seasons (S4)
Season = 8–12 chapters (ADR-0013) per pack, from a generic frame: premise, cast with `voice_profile` (register mix, fillers, forbidden items), per chapter: target unit list (from the frontier band of the season's difficulty range), one cultural beat, one audio episode script, one reading scene, one speaking scene, one curiosity hook. Original characters only; originality checklist from UI_SPEC §4.4.

### 5.4 Memory hooks (S7)
3 candidates per hard-class unit (keyword/phonetic/component), constraints from W13 §2.5: sound-alike checked against the target pronunciation by script, keyword must be a common word in a support language, image description shows an interaction, ≤ 2 lines, label "memory hook, not etymology". Script-family aids (e.g. phonetic-component reading families) are produced only for packs declaring `scriptAids.families`, verified against the dictionary (KANJIDIC2 readings for ja).

### 5.5 Culture fact-check pipeline (Q15)
1. Structured output: `claims[]` with `claim_type` (hard fact / interpretation / generalisation), `scope` (region/age/setting), `source_url`, `source_tier` (A primary/authoritative, B reputable reference, C finding aid only), `quote_check` (≤ 15 words from the source), `uncertainty`.
2. Retrieval check: a script fetches each `source_url` and confirms the quote/claim is on the page; dead links and mismatches are blockers.
3. Rules: hard facts need tier A or two tier B; etymology needs an etymological dictionary or the label "origin uncertain"; every P1/P2 item links to a P3 sentence and a comparison line with a learner culture; no essentialism (wording "many/often/in some regions").
4. **Myth blocklist** (`tools/content-pipeline/qc/myths.yaml`, grows over time): e.g. "Eskimo words for snow"; ikigai Venn diagram as a Japanese concept; wabi-sabi as the slogan "beauty of imperfection" stated as timeless philosophy; "Japanese has no word for no"; "French is the language of love"; Spanish lisp from a lisping king; untranslatable-word claims; pop etymologies for flâneur and duende. Matching claims are blockers.
5. Freshness: contemporary facts stale after 12 months, historical after 36; stale items return to `needs_review`.

### 5.6 Calendar (S6)
Events: `{ id, name, kind: fixed|weekday|computed, rule, regionScope[], window: [-7, +3], strands[], vocabUnitIds[], storyHooks[], reviewState }`. Computed dates (Easter-based; lunisolar and solar-term dates) are precomputed to 2040 with `astronomy-engine` (MIT) and stored as a table; unit-tested against known dates.

### 5.7 Transfer maps (S9)
1. Candidate generation: cognates by pattern rules + dictionary alignment (e.g. `-tion → -ción`), Sino-xenic matches via character identity (shinjitai/simplified mapping table), false-friend candidates from curated lists in research (W6 §B2, W17 §2.3) and LLM proposals.
2. Verification Q17; grammar-cluster effects proposed by the LLM from both typologies and the curriculum cluster list, then reviewed (100 % in the first release).
3. Output per `LANGUAGE_PACK_SPEC.md` §8.2.

### 5.8 Episodes (S10)
Drill scripts per audio-capable unit: cue (TL-only formats and optional support-language cue), answer clip, slow variant; natural-speed moments (comfort band, ALGORITHMS §9.1 minimum lengths), culture chapters (20–60 s), openers/closers per world (TL greeting + scene). Durations come from rendered clips; the planner (ALGORITHMS §12) assembles episodes at runtime.

---

## 6. Public-domain text ingestion (`pnpm content:pd <id> <workId>`)

### 6.1 Triple test (blocker Q16)
A work is bundled only if: (EU/FR) life+70 expired incl. French extensions; Spain: life+80 for authors who died before 1987; (JP) author died 1967 or earlier; (US) published before 1931 (95-year rule). PD-A = all pass → bundle. PD-B = PD in JP/EU but US risk → link-only unless an ADR accepts the risk. Translations, modern editions, annotations and recordings carry their own rights: only original-language PD text from PD sources is used.

### 6.2 Sources and steps
| Source | Fetch | Notes |
|---|---|---|
| Aozora Bunko | download the work's text file from its card page (build time; no runtime fetch, no CORS) | keep the credit block (title, author, transcriber, proofreader, dates); record edits (ruby markup converted to data, gaiji notes) |
| Wikisource (fr/es/ja) | MediaWiki API, plain-text export of the page revision; record revision id | WS layer is CC BY-SA: keep attribution; original text PD |
| Project Gutenberg | plain-text UTF-8 file; strip the Gutenberg header/footer licence boilerplate as their terms require for redistribution without the trademark | record ebook number |
| Biblioteca Virtual Miguel de Cervantes | link-only unless the page states reuse terms | |
| LibriVox | store only the archive.org URL and chapter timestamps for short passages (no audio in the repo); the app streams or caches a passage on the learner's device only when the learner taps "Listen to a reading" | recordings are public domain **in the USA**; LibriVox asks listeners elsewhere to check their own country's rules — the app says so on first use; show the reader's name. A cached passage can satisfy the natural-speed moment (ALGORITHMS §9.1, `naturalSource: 'pd-recording'`) |

Steps: fetch → strip markup, keep credits → segment into 100–300-word scenes → tokenise (§3 or pack segmenter) → difficulty estimate → glosses (S2) → **graded retelling** (`retelling.md`: own words, same plot, at a target band; labelled "retelling inspired by <work>", never presented as the author's text) → QC (Q2–Q9) → provenance (`pd_basis` per jurisdiction, source URL, revision, date retrieved).

Clarified (ADR-0050, Proposed): a retelling may ship **without** its original — then no original text is bundled or quoted, no triple-test ledger row is needed, and the pack records the source work and its PD status in `content/pd/PROVENANCE.md`. Source file `generated/<id>/pd-retellings.json` → `node src/pd/assemble.ts <id>` → `content/pd/retellings.json` (pack capability `pdTexts`); every sentence is voiced by `pnpm audio:render <id>`.

---

## 7. Audio pre-generation (`pnpm audio:render <id> [--shard <s>]`)

| Engine | Use | Run | Licence handling |
|---|---|---|---|
| VOICEVOX engine | ja | local Docker image of the VOICEVOX engine (CPU ok); `audio_query` → adjust if needed → `synthesis`; save per-mora pitch from `accent_phrases[].moras[].pitch` | only characters whose terms allow redistribution in a public repo; credit line "VOICEVOX:<character>" in CREDITS; per-character terms copied into `assets/LICENSES/` |
| Piper | fr, es (and fallback) | `piper` CLI with the chosen ONNX voice | only voices whose model card licence is verified (e.g. fr_FR siwis: CC BY 4.0 per its card — verify); es voices: verify each card before use |
| Kokoro-82M | fr, es (alternative), ja (fallback only) | Python `kokoro` package | Apache-2.0 + CC BY credits for its training sets as listed on its model card |
| Human recordings | natural layer, shadowing | phone recording by a consenting speaker | speaker signs a simple CC0 release (kept privately; ledger row public) |

Post-processing (ffmpeg): trim silence (≤ 150 ms), loudness-normalise to −16 LUFS integrated (EBU R128 `loudnorm`, two-pass), resample 48 kHz, encode Opus mono 24–32 kbps (`.opus`), also produce AAC `.m4a` only if the week-1 spike shows an iOS need. File name = `sha256(voiceId|text|rate|engineVersion)`; manifest row `{clipHash, durMs, loudness, voiceId, pitch?}`. Support-language cue clips (en/de/zh…) are rendered with licensed voices for those languages into `support-audio/`.

Budget: core audio per pack ≤ 25 MB per shard; total per pack ≤ 300 MB; whole Pages site (app + all packs) ≤ 700 MB before the packs move to a second repository (≈ 1 GB Pages site limit; ADR-0015). Content tiers and the per-slice clip counts that fit this budget: LANGUAGE_PACK_SPEC §9.2–§9.3 (receptive-only lexemes get one clip, not one per context).

---

## 8. Pack building and sharding (`pnpm pack:build <id>` → `pnpm pack:publish <id>`)

1. Validate all content (Zod), pack checklist (`check:packs`), QC report has no blockers.
2. Canonicalise JSON (sorted keys), compute `contentHash`, bump version (MAJOR if ids removed/renamed → generate `idMap` from `content/id-renames.json`).
3. Shard: `core` (units, contexts for d ≤ learner-relevant range, world scenes, calendar, transfer maps) ≤ 5 MB; `content-<range>` by difficulty bands of 10; `dict/<prefix>` by first character/kana; `pd/<workId>`; `audio` shards by unit range ≤ 25 MB; `support-audio/<lang>`.
4. Write `manifest.json` (LANGUAGE_PACK_SPEC §2) and `audio/manifest-*.json`.
5. Copy licences and CREDITS for everything in the pack.
6. `pack:publish` uploads `packs-dist/<id>/<version>/` as an artifact that the app's `deploy.yml` publishes under `/packs/` of the same Pages site (one repository, ADR-0015; after a split it pushes to `lingua-worlds-packs`). Old versions stay for 2 releases (installed clients migrate).
7. Monthly CI job `pack-refresh.yml` re-downloads JMdict/KANJIDIC2 and rebuilds dictionary shards (EDRDG update duty), opening a PR.

---

## 9. Provenance record (every generated or ingested item)

```ts
interface Provenance {
  itemId: string; stage: string; promptVersion?: string; generator: { tool: 'claude-code' | 'script' | 'human'; model?: string; date: string };
  critics: { model: string; scores: Record<string, number>; date: string }[];
  qc: { check: string; result: 'pass' | 'warn' | 'blocker'; detail?: string }[];
  sources: { url: string; licence: string; retrieved: string; revision?: string }[];
  pdBasis?: { eu: boolean; jp: boolean; us: boolean; es80?: boolean; note: string };
  review: { state: 'draft' | 'auto-verified' | 'needs_review' | 'approved' | 'retired'; by?: string /* role, not name */; date?: string };
  aiGenerated: boolean;            // with review.state: 'approved' → "AI-assisted, reviewed"; 'auto-verified' → item footer "AI-drafted, unreviewed"
}
```
Stored in `tools/content-pipeline/provenance/<id>/*.ndjson` (committed). The About screen summarises provenance per pack.

---

## 9a. Reviewed translation fixes (`pnpm content:gloss-fix <id>`)
Corrections to support-language translations found in a review (owner request 10 Dec 2026) live in
`tools/content-pipeline/generated/<id>/gloss-fixes.json` as `{id, field: gloss|noteGloss, lang, old, new, why}`.
`content:gloss-fix` applies them by item id to every JSON file under `packages/packs/<id>/content`, editing only the
changed strings (the file keeps its layout). It fails on a stale fix (the field holds neither `old` nor `new`) or an id
found nowhere. `seed/assemble` applies them as it writes contexts, scenes, natural lines, culture and story files;
after re-running any other builder (PD retellings, corner), run `content:gloss-fix` again.

## 10. Commands summary

```
pnpm content:freq <id>
pnpm content:gen <id> <stage> [--slice <s>] [--units <glob>] [--dry-run]
pnpm content:pseudo <id>
pnpm content:qc <id> [--stage <s>] [--fix]
pnpm content:review <id>
pnpm content:calendar <id>
pnpm content:pd <id> <workId>
pnpm content:transfer <target> <source>
pnpm content:episodes <id>
pnpm audio:render <id> [--shard <s>]
pnpm pack:build <id>
pnpm pack:publish <id>
pnpm check:packs <id>
```

### Library corner (ADR-0058 Proposed)
`generated/<pack>/corner.json` (format `corner-content@1`: articles with tuples `[tl, en, de, zh]` per title, sentence, note and question; media cards with glosses per support language, 3–5 phrase tuples, url, `linkKind` and checked date) → `pnpm content:corner <pack>` writes `packages/packs/<pack>/content/corner/corner.json` (ids, sentence ids, clips from the audio manifest). The corner's TL lines are tokenised (`uv run py/tokenise_ja.py ja`), counted in the glossary build as group `corner` (`pnpm content:glossary <pack> --todo` lists missing words; drafts go to `generated/<pack>/glossary-drafts.json`), and every article sentence is in the audio job list. Links are verified by hand (web search where page fetches are blocked) and recorded in `content/corner/PROVENANCE.md`. The pack's `corner.test.ts` runs the full schema and cross-checks.
