# PRIVACY_AND_LICENSES.md — data handling, key storage, licence ledger, bundle rules

Status: binding, v1.1 (reconciled with `REVIEW_FABLE.md`, 2026-12-02). Not legal advice; licence statements marked "verify" must be re-checked on the source page when the asset is downloaded, and the licence text stored with it.

---

## 1. Privacy invariants (testable)

| # | Invariant | Test |
|---|---|---|
| P1 | No analytics, telemetry, crash reporting, feedback collection or tracking pixels of any kind. | Dependency allow-list; E2E asserts no request to any non-allowed origin. |
| P2 | Nothing is sent automatically. Every third-party request is caused by an explicit learner action on a provider the learner enabled. On-device AI (ADR-0066) is on by default because it sends nothing; the browser's model download for it starts only on a learner tap and is listed in the network log. | E2E: default install, full session, reader, commute → zero third-party requests (request log empty). |
| P3 | No accounts, no server, no cookies. | Static hosting; CSP; no `document.cookie` use (lint). |
| P4 | All learning data stays on the device (IndexedDB, Cache Storage). Export is a file the learner saves; sync (opt-in, to the learner's own private Gist) is [P]. | Unit tests of export contents; E2E of export/import. |
| P5 | Data minimisation for AI calls (PROMPTS §0.2). | Prompt builder unit tests assert forbidden fields are absent. |
| P6 | No feedback is collected or stored. "Hide this item" (sentences, capsules, hooks, audio, glosses) only suspends the item for the learner and stores no reason; no record is exported or transmitted. Content reviewers talk to the owner, who edits the content; there are no reviewer files or forms (ADR-0032). Voluntary CC0 recordings by colleagues or friends are content, not feedback. | Code review + E2E (no request, no feedback table, `hiddenItems` has no reason field). |
| P7 | Every outbound request is visible in Settings → Privacy → Network log (time, provider, purpose, size). | Unit test of the `Http` adapter. |

## 2. Data inventory

| Store | Contents | Leaves the device? |
|---|---|---|
| IndexedDB `core` | profiles (repertoire, goals), settings, provider configs, encrypted keys, sessions, minutes, collectibles, quests, story progress, request log, error log | Only inside a backup file or Gist sync initiated/enabled by the learner (keys excluded by default). |
| IndexedDB `lang-<id>` | cards, review log (incl. typed answers), learner model, mastery, error bank, contexts seen, hooks, user units, captures, watch items, input log, conversations, writings, recordings metadata, transfer beliefs, hidden-item states, pack content tables | Same as above. |
| Cache Storage | app shell, pack shards and audio (own origin), user recordings (`user-rec/*`), rendered episodes (deleted after play or after 7 days), optional runtime datasets | Never. |
| `localStorage` | only `theme-bootstrap` (`world`, `mode`, `motion`, `textScale`) to avoid a flash on first paint | Never. |

"Delete all data" (Settings → Privacy) deletes all IndexedDB databases, Cache Storage entries and the service worker registration, then reloads; it shows the export option first.

## 3. Network and origins

### 3.1 Allowed destinations
1. Own origin: app and packs site (same GitHub Pages origin).
2. Provider endpoints from `providers.config.ts` (`ProviderMeta.endpoints`), only when that provider is enabled and the learner triggers an action.
3. Runtime dataset hosts declared in pack manifests (`runtimeDatasets`), only when the learner taps "Add dataset" (§5.2).
4. External links (YouTube, Aozora card pages, sources) open outside the app via the platform adapter; the app does not fetch them.

### 3.2 Content Security Policy (meta tag; GitHub Pages cannot set headers)
`default-src 'self'; script-src 'self' 'sha256-<theme-bootstrap>'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self' <provider endpoints generated at build> <runtime dataset hosts>; worker-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'`.
The `connect-src` list is generated from `providers.config.ts` and pack manifests at build; adding a provider requires a rebuild (deliberate).

### 3.3 Third parties that may receive data (only when enabled and triggered)
| Provider kind | Example adapters | What is sent | Notes shown to the learner |
|---|---|---|---|
| STT | Groq Whisper (suggested once speech is enabled); Web Speech (browser vendor's service) only where available — not in iPhone Home Screen apps | audio of that utterance | "Your voice is sent to <vendor> for transcription." Default is no STT: the offline route keeps recordings on the device. On-device Whisper (`whisper-local`, ADR-0055) downloads the model from our own site on the learner's tap and sends no audio anywhere. |
| LLM | Mistral, Groq (suggested default chain, bring-your-own-key); OpenRouter (optional); Gemini (optional, never default, with the EEA/CH/UK warning); later Claude, OpenAI | exercise + learner text (minimised) | per-provider "free tier may use your text to improve their models: <yes/no/unknown>" badge and "terms checked on <date>" link (§3.5). |
| LLM, on-device (ADR-0066) | the browser's built-in model (Chrome's Prompt API) where it exists; on by default; "On-device AI" switch | nothing: prompts run on the device. The model is downloaded by the browser from its vendor (Google for Chrome), only after the learner taps "Get on-device AI"; no learner data goes with it; one request-log row records the download | "Runs inside your browser on this device. No key, and nothing you write leaves the device." Where absent: "Not available on this device." |
| LLM, downloaded open model (ADR-0095) | Settings → AI → "Download a language model (optional)"; one model at most; Qwen (Apache-2.0) | nothing: prompts run on the device in a worker with the network blocked. The model files are downloaded from Hugging Face (huggingface.co and its CDN host) only after the learner confirms a sheet; pinned revision, no learner data, no cookies, one request-log row per file; "Remove" deletes everything | "Runs on this device. Nothing you write leaves it. The download comes from Hugging Face; you can remove it any time." Output is labelled "may be wrong"; never used to grade or correct. |
| TTS (optional) | cloud TTS later | text to speak | pack audio is pre-generated, so this is rare. |
| Sync **[P]** | GitHub Gist API | backup bundle (no keys) | private Gist; fine-grained token. |
LanguageTool is not used at runtime in v1 (ADR-0011).

### 3.4 Shared-origin warning (important)
All GitHub Pages project sites of one GitHub account share the origin `https://<owner>.github.io`, so they share IndexedDB, Cache Storage and `localStorage`. Any other project page published from the same owner could read the learner's data and keys. Owner decision (3 Dec 2026, ADR-0035): the app is deployed from the owner's **personal account** (`https://lidong-robinhood.github.io/lingua-worlds/`), where the owner's own tracker app lives at another path, so the origin is shared. Therefore: (1) every database, cache and localStorage key is prefixed `lingua-worlds:` (Dexie DB names `lingua-worlds:core`, `lingua-worlds:lang-<code>`; Workbox cacheId `lingua-worlds`); the service worker scope is `/lingua-worlds/`; (2) provider keys are always stored encrypted with a passphrase (the plain device-key option is disabled on a shared origin); (3) never publish third-party or untrusted code to the same account's Pages; (4) a custom domain removes the shared origin and can be added at any time without data loss via export/import. Testers/colleagues installing the app share nothing with each other (each device is separate).

### 3.5 Provider terms check (ADR-0031)
Every provider adapter carries `termsUrl` and `termsCheckedOn` (ARCHITECTURE §7 `ProviderMeta`). The owner re-reads the current API terms of every provider offered in the default chain in M5 and before each release, and removes a provider from the default chain if its terms do not fit a bring-your-own-key app used in Austria/the EEA. Known issue (REVIEW C-19, 2 Dec 2026): the Gemini API terms say only paid services may be used when making API clients available to users in the EEA, Switzerland or the UK, so Gemini is optional, never default, and shows that warning. This is a terms check, not legal advice.

## 4. API keys and tokens (`KeyVault`)

- Entered by the learner in Settings; never in the repo, CI secrets, build env or bundle (a public static site cannot hide a key).
- Storage: `secrets` table, AES-GCM-256 ciphertext; key = a **non-extractable** WebCrypto key created on first run and stored in IndexedDB (`deviceKeys`). Passphrase mode (**required on the shared origin, §3.4; built in M5 before the first key can be saved**): key derived with PBKDF2-SHA-256 (600,000 iterations, 16-byte salt); the vault is locked after 15 min idle or on app close.
- Limits stated in Settings: encryption protects keys in exported files and casual inspection, not against malicious code running on this origin. Mitigations: strict CSP, small dependency set (allow-list reviewed per PR; `pnpm audit` in CI), no third-party scripts, no `eval`, Trusted Types where supported.
- Export never includes keys by default; only if the learner ticks "include keys" and sets a passphrase (separate PBKDF2 envelope).
- **Guided free key (ADR-0066):** an optional, skippable step (onboarding and Settings → AI) explains one free-tier provider (Groq), links to its key page, sets the passphrase if needed and saves the pasted key into this vault (`lingua-worlds:` databases, encrypted). Saving sends nothing; "Test" sends one minimal request through the `Http` port (request log). There is never a shared or built-in key.
- Guidance shown when adding a key: use a key restricted to the minimum scope/quota (e.g. fine-grained GitHub token with Gist scope only; provider spending limits), and how to revoke it.
- CI runs a secret scanner (e.g. gitleaks) on every PR.

## 5. Licence ledger and bundle rules

### 5.1 Ledger format (`licence-ledger.csv`, one row per committed third-party file set or dataset)
`id,name,kind(data|font|audio|voice|art|code|text),version_or_date,source_url,licence,licence_file,class(commit|runtime|link),attribution_text,share_alike(y/n),nc(y/n),modified(y/n),notes,verified_on`
CI (`pnpm check:licences`): every file under `assets/`, `packages/packs/*/content/`, font folders and every `licences[]` id in pack manifests must map to a ledger row; any row with `nc=y` and `class=commit` fails; any `licence_file` missing fails. NOTICE and CREDITS are generated from the ledger plus hand-written sections.

### 5.2 Classes
- **commit**: may be in the public repo (with attribution and licence text). Share-alike data lives in its own folder with its own licence notice; app code stays MIT.
- **runtime**: the learner's device downloads it from the original host on request ("Add dataset"), verifies a checksum from the manifest, stores it locally with source URL and licence; nothing redistributed. If the host blocks CORS, the learner downloads the file manually and imports it.
- **link**: only URLs/titles in the app.

### 5.3 Current classification (from W3 R2.2, W5, W7, W7b, W8, W14, W17, W18, W19; verify each at download)
| Resource | Licence (as researched) | Class | Notes |
|---|---|---|---|
| JMdict, KANJIDIC2 (EDRDG) | CC BY-SA 4.0 (verified W3; jmdict-simplified 3.6.2+20261201004531 checked 2026-12-07) | commit (subset) — **approved by the owner 7 Dec 2026** (ADR-0052 addendum 2); ledger rows `jmdict`, `kanjidic2` | About-screen credit (CREDITS.md) and a source line under each word sheet; licence text `assets/LICENSES/CC-BY-SA-4.0.txt`; derived files `packages/packs/ja/content/lookup/glossary.json`, `script.json` are CC BY-SA 4.0 (folder `LICENSE`, `PROVENANCE.md`); refresh by bumping the pinned release (no automatic job yet) |
| KRADFILE (EDRDG) | EDRDG licence (CC BY-SA 4.0) | not used | |
| KanjiVG | CC BY-SA 3.0 (verify) | commit (needed kanji only) | attribution |
| Lexique 4.15 | CC BY-SA 4.0 (verified W3) | commit (trimmed) | French frequency cross-check for S0 |
| wordfreq data (ja, fr, es word frequencies) | CC BY-SA 4.0 for the data, Apache-2.0 for the code (verified on the project README 11 Dec 2026; ledger row `wordfreq-3.1.1`; ES ranks first, ADR-0078) | build-time only; derived ranks committed in the pack's share-alike data folder | S0 open frequency source (LANGUAGE_PACK_SPEC §9.1); data frozen in 2024, so ranks reflect older web/subtitle text |
| Wiktionary/Wiktextract subsets | CC BY-SA (Wikimedia) | commit (subset, build-time) | credit Wiktionary and kaikki.org |
| Tatoeba sentences | CC BY 2.0 FR; CC0 file | commit (prefer CC0 file) | no Tatoeba audio (per-file licences) |
| UniDic (build-time tokeniser) | BSD-3 (UniDic 2.1.2 via unidic-lite 1.0.8: GPL/LGPL/BSD triple licence, BSD option; verified 2026-12-03, ledger row `unidic-2.1.2`) | not shipped; derived readings/accents committed | credit in CREDITS/NOTICE |
| Own generated content (contexts, dialogues, capsules, retellings, hooks) | own; released CC BY 4.0 | commit | provenance; AI-assisted label |
| Public-domain texts (Aozora PD-A, Wikisource, Gutenberg) | PD (triple test) | commit | keep Aozora credit block; Gutenberg boilerplate rules |
| PD-B works (e.g. Dazai, Ranpo) | PD in JP/EU, US risk | link | ADR needed to bundle |
| LibriVox recordings | PD **in the USA only**; LibriVox tells listeners elsewhere to check their own country | link/runtime: short passages streamed or cached on the learner's device only when the learner asks; never bundled | show reader credit; first-use note about the US-only status; may satisfy the natural-speed moment |
| Voluntary human recordings (colleagues, friends) | CC0 release signed by the speaker (kept privately) | commit (audio) | natural layer and shadowing; credit by role, or by name if the speaker wishes; one ledger row per speaker set; not feedback |
| VOICEVOX output | per character terms (verify each) | commit (chosen characters only) | "VOICEVOX:<character>" credit; terms in `assets/LICENSES/` |
| Piper voices | per voice card (fr siwis CC BY 4.0 per third-party card — verify; es voices verify) | commit (output) | credit |
| Kokoro-82M output | Apache-2.0 + CC BY credits of training data | commit (output) | credit |
| Edge/Azure/Google TTS output | terms unclear/not verified | never committed | |
| Fonts (Google Fonts/Fontsource OFL, Noto, Atkinson Hyperlegible…) | OFL 1.1 / Apache (verify per font) | commit | OFL.txt next to files; check Reserved Font Name before subsetting |
| Icons (Lucide ISC, Phosphor MIT, Tabler MIT) | permissive | commit | |
| Kenney audio/UI | CC0 (verified W7) | commit | keep License.txt |
| Freesound/OpenGameArt | CC0 only (CC BY with credit) | commit | never NC / Sampling+ |
| Own SVG mascots/ornaments | own; CC BY 4.0 | commit | DESIGN_PROVENANCE entry |
| unDraw, Lottie, Pixabay/Mixkit raw files | restrictive redistribution | never committed | |
| FLELex/CEFRLex | CC BY-NC-SA 4.0 | runtime (optional) or not at all | NC never committed |
| Kanjium accents, tanos JLPT tags | CC BY-SA declared, provenance unclear / second-hand | runtime (optional) | |
| BCCWJ frequency list, Yomitan frequency packs, Wadoku, Morphalou | research-only / unclear | runtime or not used | |
| CSJ, CEJC, ESLO, Val.Es.Co, CORPES, C-ORAL-ROM, OpenSubtitles | paid / NC / unclear | reference only (statistics computed privately, not shipped unless licence confirmed) | examples are self-written |
| NHK, RFI, TV5Monde, textbooks, Bunpro, YouTube content | all rights reserved / platform terms | link | YouTube: library of links; no embedding, no captions, no API metadata stored (W8) |
| JLPT/DELF/DELE sample papers | copyright | link | mock exams are original; S13 runs only after the owner's manual check of the official samples (F-34) |

### 5.4 Rules for adding anything
1. Find the licence on the source's own page; save the licence text to `assets/LICENSES/<id>.txt`; add the ledger row with `verified_on`.
2. NC, ND, "personal use only", unclear provenance → not committed (runtime or link).
3. Share-alike data → separate folder; never merged into files under another licence.
4. Fonts: keep `OFL.txt`; subsetting allowed; check RFN.
5. Art: own or CC0/CC BY; never franchise-like; provenance entry; AI-assisted art only as reference, then redrawn.
6. Text from PD sources only in the original language and original edition; no modern translations or annotations.
7. Quotes from copyrighted works ≤ 10 words, only for commentary, never in bulk lists tied to a work.

## 6. Repository files
- `LICENSE` (MIT, code), `NOTICE` (third-party notices, generated), `CREDITS.md` (human-readable credits incl. EDRDG statement, VOICEVOX characters, voices, fonts, art), `DESIGN_PROVENANCE.md` (asset, author, date, tool, AI assistance yes/no, originality check result), `licence-ledger.csv`, `assets/LICENSES/`.
- Content folders carry a `LICENSE` file stating CC BY 4.0 (own content) or CC BY-SA (derived dictionary data).
