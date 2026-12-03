# W5 – Revision 2: Web-first (PWA), local-only data, EUR 0 budget, provider-adapter architecture

Date: 2026-12-02. **[V]** = verified on a page fetched today; **[K]** = background knowledge, not re-verified (test on your phones before relying on it). Revision 1 (Expo + paid providers) is preserved unchanged in the final section "Later: native wrapper + paid providers".

## R0. Recommendation in brief
- **V1 = static PWA**: Vite + TypeScript + React (or Svelte) + vite-plugin-pwa (Workbox) + ts-fsrs + Dexie (IndexedDB), built by GitHub Actions and served from GitHub Pages. No server, no accounts.
- **Everything local** (IndexedDB), with **JSON export/import** as the primary backup and an optional **private-Gist sync using a token stored only on the device**.
- **Free capability stack**: browser Web Speech STT (with Whisper-in-browser as fallback), OS speechSynthesis + **audio pre-generated at build time** (VOICEVOX locally for Japanese, Piper/Kokoro/Azure free tier for French) committed as static files, free LLM APIs called directly from the browser with the user's own key (Gemini free tier / Groq / Mistral / OpenRouter), kuromoji-style tokenisation, pitchy for F0.
- **Architecture rule**: the app only talks to six interfaces (STT, TTS, LLM, PronunciationScorer, HandwritingRecognizer, Sync). Free implementations ship now; paid ones (Claude, Azure, Deepgram, ElevenLabs, OpenAI Realtime) are drop-in adapters selected in Settings with keys saved in local storage only.
- **Honest limits of a PWA**: no CarPlay/Android Auto, weaker iOS background audio/recording, flaky iOS storage guarantees, push on iOS only for installed PWAs. Those are the reasons for the later Capacitor/Expo wrapper.

## R1. Hosting and framework
- **GitHub Pages** serves static files over HTTPS (needed for service worker, mic, Media Session). Deploy with the official `actions/deploy-pages` workflow from `main`. Project pages live under `/<repo>/`: set Vite `base: '/<repo>/'` and PWA `scope`/`start_url` accordingly (or use a custom domain / user site to get `/`). Use hash routing or a `404.html` SPA fallback because Pages has no rewrite rules [K].
- **Stack**: Vite + TS strict; **React** (largest Claude Code training coverage) or Svelte (smaller bundles); `vite-plugin-pwa` generates the manifest and Workbox service worker (precache app shell, runtime cache for audio packs with `CacheFirst` + range-request plugin; iOS Safari needs Range support for `<audio>` seeking, so serve audio from the Cache Storage with `workbox-range-requests`) [K]. ts-fsrs (FSRS-6, MIT) for scheduling [V in Rev 1]; Dexie for storage.
- **GitHub Pages limits** [K]: 1 GB site size recommended, 100 GB/month soft bandwidth, 10 builds/hour, individual file <100 MB. Pre-generated audio must be compact (Opus/AAC mono 32-48 kbps): ~10 h of audio is roughly 150-200 MB, so split into downloadable "packs" and keep the repo from bloating (consider Git LFS-free approach: release assets or a separate `audio` repo/branch; Pages serves from a built artifact so large binaries inflate the repo history, not the build).
- **Keep it Capacitor-ready**: (1) all browser/OS APIs behind the adapter interfaces (no direct `navigator.*` in feature code); (2) relative asset URLs, `base` configurable by env; (3) no dependency on service-worker-only features for core function (Capacitor serves from `capacitor://localhost`/`https://localhost` where service workers are limited); (4) storage behind a repository layer, so IndexedDB can be swapped for native SQLite (`@capacitor-community/sqlite`) without touching UI; (5) pure-TS `core` package (FSRS, scheduling, grading) shared by web/Capacitor/Expo; (6) CORS-sensitive calls routed through one `http` helper so native HTTP (CapacitorHttp) can replace `fetch` later; (7) keep Vite output a plain `dist/` so `npx cap add ios android` + `cap sync` works. Capacitor wraps the same web build in a WKWebView/WebView and adds native plugins for background audio, speech recognition, keychain, CarPlay-less audio focus, etc. [K]. Verdict: web -> Capacitor is the shorter path from this stack than web -> Expo (RN rewrite of UI).

## R2. Local data
### R2.1 IndexedDB (Dexie) vs SQLite-WASM/OPFS
| | Dexie / IndexedDB | SQLite-WASM + OPFS |
|---|---|---|
| Effort | Low; typed tables, live queries, migrations | Medium-high; official `@sqlite.org/sqlite-wasm`, needs Worker + OPFS `createSyncAccessHandle`; OPFS persistence on iOS Safari works from 16.4+ but is the newer, less-tested path [K] |
| Cross-origin isolation | none | Some VFS variants need COOP/COEP headers, which **GitHub Pages cannot set** (use the non-SharedArrayBuffer OPFS VFS, "opfs-sahpool", which does not need them) [K] |
| Queries | Indexed lookups, no joins/FTS (add FlexSearch/MiniSearch) | Full SQL, FTS5, easy to ship a prebuilt JMdict.sqlite |
| Capacitor path | Swap to native SQLite behind repository layer | Same schema moves to native SQLite directly |
Recommendation: **Dexie for user data** (cards, review_log, settings, conversations) and **a prebuilt read-only dictionary** loaded either as static JSON shards / MiniSearch index, or (optional) SQLite-WASM read-only in a worker for JMdict. This avoids the OPFS risk for user data while keeping dictionary search fast. The Rev 1 data model (note/card/review_log...) applies unchanged; store audio blobs in Cache Storage or OPFS, not IndexedDB rows.

### R2.2 Safari storage eviction and persistence [V] https://webkit.org/blog/14403/updates-to-storage-policy/
- Safari 17+/iOS 17: per-origin quota up to 60% of disk for the browser (15% for other apps); overall 80%/20%. Eviction can occur under storage pressure or when a site has not been used for some time (ITP-linked); **data is evicted per origin, least-recently-used first**; default mode is "best-effort", i.e. not guaranteed.
- `navigator.storage.persist()`: WebKit grants it "based on heuristics", one example being whether the site is opened as a **Home Screen Web App**; not guaranteed. `persisted()` tells you the result.
- The WebKit article does **not** say Home Screen apps are exempt from eviction, and gives **no explicit 7-day figure** [V]. Older WebKit ITP policy capped script-writable storage at 7 days of non-use for ordinary Safari tabs, with installed Home Screen web apps having their own counter and not being subject to that cap [K]. Practical conclusion: **install to Home Screen, call `persist()` on first run, use the app at least weekly, and never treat the browser copy as the only copy.**
- iOS gotchas [K]: an installed PWA and the Safari tab have **separate storage** (data created in Safari is not visible in the installed app, so install first, then import); deleting the app deletes the data; Android Chrome grants persistence generally after install/engagement.
- **Mitigations**: Settings -> "Back up now" (download JSON via share sheet or `<a download>`), an in-app reminder if the last backup is >7 days old, auto-backup to Gist when enabled, and a `QuotaExceededError` handler.

### R2.3 Backup/export/sync
- **File export** (primary): gzip JSON/NDJSON of cards, review_log, settings (excluding keys unless user ticks a box); File System Access API (`showSaveFilePicker`) on Chrome Android/desktop, share sheet via `navigator.share({files})` on iOS; import via `<input type=file>`. Also export **Anki-compatible CSV/TSV** [K].
- **Optional private GitHub Gist/repo sync**: user creates a **fine-grained PAT** (Gists read/write only, or Contents on one private repo) and pastes it in Settings; it is saved in IndexedDB/localStorage on that device only, never committed. The GitHub REST API supports CORS from browsers [K]. Sync strategy: append-only `review_log` chunks (e.g. one file per day/device) + last-write-wins snapshot of cards/settings; merge by union of logs and recompute FSRS state when conflicts occur. Warn: a token in browser storage is readable by any script on that origin; keep the app dependency-light (CSP, no third-party scripts), use a minimal-scope token, and prefer Gist over a repo with other content.

## R3. Provider-adapter architecture (TypeScript signatures only)
```ts
// core/providers.ts
export type Lang = 'ja' | 'fr';
export interface ProviderMeta { id: string; label: string; kind: 'free'|'paid'; needsKey: boolean;
  offline: boolean; privacy: 'local'|'third-party'; limits?: string; }
export interface Capabilities { streaming?: boolean; wordTimings?: boolean; phonemeScores?: boolean;
  pitchScores?: boolean; lowLatency?: boolean; }

export interface STT {
  meta: ProviderMeta; caps: Capabilities;
  isAvailable(lang: Lang): Promise<boolean>;
  start(opts: { lang: Lang; interim?: boolean; hints?: string[]; signal?: AbortSignal },
        on: { partial?(t: string): void; final(r: SttResult): void; error(e: ProviderError): void }): Promise<SttSession>;
  transcribe?(audio: Blob, opts: { lang: Lang; prompt?: string }): Promise<SttResult>;   // batch
}
export interface SttSession { stop(): Promise<void>; abort(): void; }
export interface SttResult { text: string; confidence?: number;
  words?: { text: string; start: number; end: number; confidence?: number }[]; raw?: unknown; autoCorrected?: boolean; }

export interface TTS {
  meta: ProviderMeta; caps: Capabilities;
  listVoices(lang: Lang): Promise<Voice[]>;
  speak(text: string, opts: { lang: Lang; voiceId?: string; rate?: number; reading?: string; signal?: AbortSignal }): Promise<SpeakHandle>;
  render?(text: string, opts: TtsOpts): Promise<Blob>;         // for caching/pre-generation
  getReferencePitch?(text: string, opts: TtsOpts): Promise<PitchContour>; // VOICEVOX/Azure
}
export interface LLM {
  meta: ProviderMeta; caps: Capabilities & { structuredOutput?: boolean; contextTokens?: number };
  chat(req: { system: string; messages: ChatMsg[]; maxTokens?: number; temperature?: number; signal?: AbortSignal;
              schema?: JsonSchema }): AsyncIterable<LlmChunk>;
  complete<T>(req: { system: string; user: string; schema: JsonSchema }): Promise<T>;   // writing correction, card generation
}
export interface PronunciationScorer {
  meta: ProviderMeta; caps: Capabilities;
  score(input: { audio: Blob; lang: Lang; referenceText: string; referencePitch?: PitchContour }): Promise<PronScore>;
}
export interface PronScore { overall?: number; words?: { text: string; score: number; issues?: string[] }[];
  phonemes?: { symbol: string; score: number }[]; pitch?: { expected: number[]; actual: number[]; moraErrors: number[] }; notes?: string[]; }
export interface HandwritingRecognizer {
  meta: ProviderMeta;
  recognize(strokes: Stroke[][], opts: { lang: 'ja'; maxCandidates?: number }): Promise<string[]>;
}
export interface Sync {
  meta: ProviderMeta;
  status(): Promise<{ connected: boolean; lastSyncAt?: number }>;
  push(snapshot: BackupBundle): Promise<void>;
  pull(): Promise<BackupBundle | null>;
  merge(local: BackupBundle, remote: BackupBundle): BackupBundle;   // pure, in core
}
export interface ProviderRegistry {
  register<K extends ProviderKind>(kind: K, factory: (cfg: ProviderConfig) => ProviderOf<K>): void;
  get<K extends ProviderKind>(kind: K): ProviderOf<K>;       // resolved from Settings
}
export interface SettingsStore { // keys saved locally only, optionally encrypted with a passphrase (WebCrypto AES-GCM)
  getKey(providerId: string): Promise<string | undefined>; setKey(providerId: string, key: string): Promise<void>; }
```
Adapters now: `WebSpeechSTT`, `WhisperWasmSTT`, `GroqWhisperSTT`; `BrowserTTS`, `PregeneratedTTS`, `KokoroTTS/PiperTTS`; `GeminiLLM`, `GroqLLM`, `MistralLLM`, `OpenRouterLLM`, `WebLLM`; `PitchyScorer` (+ whisper confidence); `KanjiCanvasRecognizer`; `FileSync`, `GistSync`. Later (drop-in): `ClaudeLLM`, `AzureSTT/TTS/PronScorer`, `DeepgramSTT`, `ElevenLabsTTS`, `OpenAIRealtime` (a combined STT+LLM+TTS adapter exposing the same interfaces via an `AudioConversation` extension), `MLKitHandwriting` (Capacitor plugin). Rules: provider ids and models in a config file; every adapter returns normalised results and typed `ProviderError` (`rate_limit`, `auth`, `offline`, `unsupported_lang`); a fallback chain per kind (e.g. LLM: Gemini -> Groq -> WebLLM) with visible indicator of which was used; all keys entered by the user in Settings, never in the repo or CI secrets (a public Pages site cannot hide a key anyway).

## R4. Free options, verified status

### R4.1 Speech-to-text
- **Web Speech API `SpeechRecognition`**: MDN marks it "Limited availability"; on some browsers it is **server-based by default** (audio is sent to a web service, so no offline); there is a `processLocally` property and `SpeechRecognition.available()/install()` for on-device language packs; `grammars` is deprecated/no effect; `phrases` allows contextual biasing. [V] https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition (the compatibility table was not in the fetched text). From knowledge [K]: Chrome Android works (Google server, ja-JP/fr-FR good); iOS Safari 14.5+ supports `webkitSpeechRecognition` (uses Apple dictation/Siri servers, requires Siri & Dictation enabled; ja/fr supported); **in installed (standalone) iOS PWAs it has historically been unreliable or blocked (permission prompts repeating, "service-not-allowed")** - must be tested on your iPhone; Firefox lacks it. Both autocorrect: they return the most likely *fluent* sentence (with punctuation/kanji conversion), so mispronunciations are often silently "fixed" - use it for conversation turns, not for error detection. `maxAlternatives` and `confidence` give a weak signal.
- **Whisper in the browser (Transformers.js / WebGPU, whisper.cpp WASM)** [K]: Transformers.js runs ONNX Whisper (`whisper-tiny` ~40 MB q8, `base` ~80 MB, `small` ~250 MB q8) with WebGPU (Chrome Android; iOS Safari WebGPU available from iOS 26) or WASM fallback. Japanese needs at least `small` for decent N2-level speech; on a mid-range phone `small` in WASM runs slower than real time (roughly 1-3x audio length) while `tiny`/`base` ja/fr quality is poor. Models download once and are cached (Cache Storage) - they cannot be committed to Pages if >100 MB; fetch from Hugging Face CDN. Whisper gives **word timestamps and avg-logprob** (confidence proxy), useful for pronunciation hints; it also hallucinates on silence (use VAD, e.g. Silero VAD ONNX).
- **Moonshine** (ONNX, tiny/base, MIT): fast but English-centric; Japanese variants exist from the vendor but maturity unverified [K]; not recommended for fr/ja V1.
- **Groq free tier Whisper**: free plan lists Whisper at 20 RPM, 2K RPD, 7.2K audio-seconds/hour, 28.8K audio-seconds/day (column labels in the doc were ambiguous - confirm in the console "Limits" page) [V] https://console.groq.com/docs/rate-limits . Roughly 8 h of audio per day = enough for personal use. Groq's API is callable from browsers with the user's key (CORS enabled) [K]; free-plan data terms: check Groq's policy (no training on API data by default per their statement) [K, unverified].
- **Recommendation**: `WebSpeechSTT` default (Android Chrome first-class; iOS test), `GroqWhisperSTT` as the accurate/free-cloud option (user key), `WhisperWasmSTT` (small, optional download) as offline path.

### R4.2 Text-to-speech
- **`speechSynthesis`**: works offline in Safari iOS and Chrome Android using OS voices; ja-JP (Kyoko, Otoya; enhanced/premium voices downloadable by the user in iOS Settings) and fr-FR (Thomas, Amélie, Audrey, Siri voices) are acceptable; Japanese **pitch accent is usually right for common words but wrong in compounds/names**; Android Google TTS voices vary by device; voices list loads asynchronously; **no way to capture audio output** for caching; iOS limits: needs a user gesture, stops in background/locked screen [K]. Use as fallback only.
- **Kokoro-js** (Kokoro-82M, Apache-2.0): official repo language codes include **French (f) and Japanese (j, via misaki[ja])** [V] https://github.com/hexgrad/kokoro ; kokoro-js runs in the browser via Transformers.js ONNX (~80-90 MB quantised model) with WebGPU/WASM [K]; quality: French is reasonable but limited voices, Japanese weaker than VOICEVOX and its accent control is poor [K]. Heavy on phones; optional.
- **Piper** (VITS, MIT-ish; `piper-wasm`/`sherpa-onnx` WASM): French (fr_FR siwis/upmc) voices ~60 MB each; **no good official Japanese voice** [K]. Fine for French offline fallback.
- **Pre-generated audio at build time (recommended)**: you (the user) run **VOICEVOX** (free, local engine; check each character's licence/credit terms) with a script that reads the content pack and writes Opus files + per-mora pitch JSON (`audio_query`) into `/public/audio/`; for French use Piper locally or Azure's free F0 tier (0.5 M chars/month [V]) or Google free tiers [V]. Commit the files (or publish as release assets). Keys for these tools stay on your laptop. Result: best Japanese quality, zero runtime cost, works offline, and gives you reference pitch contours.

### R4.3 LLM (free, called from the browser with the user's own key)
| Provider | Free tier | CORS from browser | Notes |
|---|---|---|---|
| **Gemini API** (Google AI Studio) | Free tier exists, per-project RPM/TPM/RPD, model-dependent, viewable in AI Studio; RPD reset at midnight Pacific; preview models more restricted [V] https://ai.google.dev/gemini-api/docs/rate-limits (updated 2026-10-28; no numbers published on that page) | Yes (key in query/header) [K] | **Free-tier content may be used by Google to improve products**; paid tier is not (historically) [K - check "data logging and sharing" terms]. Best free quality for ja/fr, supports JSON schema output; also Gemini Live (free-tier limits) for later |
| **Groq** | Free plan e.g. gpt-oss-120b 30 RPM, 1K RPD, 8K TPM, 200K TPD [V] same page | Yes [K] | Very low latency (good for conversation); small token/minute caps |
| **Mistral (La Plateforme "Experiment" free tier)** | Free with low rate limits; data may be used for training on the free tier [K] | Yes [K] | Good French |
| **OpenRouter free models** (`:free`) | ~20 RPM, ~50-1000 requests/day depending on credits [K] | Yes | Free model roster churns constantly; prompts may be logged by upstream providers |
| **GitHub Models** | Free for prototyping with a PAT, tight limits [K] | CORS uncertain [K] - test | Terms limit use to prototyping |
| **Cloudflare Workers AI** | 10,000 neurons/day free [K] | Needs a Worker/account REST (CORS not enabled by default); breaks "no server" purity | Optional |
- **Training caveat**: free tiers frequently allow providers to use inputs to improve products; so never send personal/sensitive data; show a "free tier: your text may be used for training" notice in Settings per provider. [K except where marked]
- **On-device**: **WebLLM** (MLC, WebGPU): Qwen2.5-1.5B/3B or Gemma-2-2B q4 are ~1-2 GB downloads, work on recent Android Chrome and iOS 26 Safari with WebGPU; quality for Japanese N2 correction is poor at <=3B; battery/thermal heavy [K]. **Chrome built-in AI (Prompt API, Gemini Nano)** is desktop-first; availability on Android Chrome is limited and device-gated; not on iOS [K, unverified]. Treat both as experiments behind the LLM interface.
- **Prompts**: reuse Rev 1 writing-correction design (JSON schema, error categories). Keep a "model hint" per adapter because free models differ in JSON reliability; validate with Zod and retry once.

### R4.4 Pitch accent / pronunciation (free)
- **F0 detection in JS**: **pitchy** (McLeod pitch method, MIT, tiny) or YIN/`pitchfinder` run on `AudioWorklet`/offline buffer; **crepe/`pesto` in ONNX-WASM** is more robust but heavier [K]. Compute at ~10 ms hops, voiced-only, convert to semitones relative to speaker median, smooth with a median filter.
- **Reference**: (a) per-mora pitch from VOICEVOX `audio_query` saved at build time (best), (b) H/L patterns derived from **Kanjium accent data** (downstep position) [K], (c) TTS reference recorded and analysed with the same detector.
- **Comparison**: time-normalise (DTW) learner vs reference contour, show overlay, score downstep position error in morae; output into `PronScore.pitch`. Treat as a visual aid.
- **Whisper word-level confidence**: Whisper (Groq or WASM) `avg_logprob`/token probabilities and word timestamps can flag words the model found unlikely - a rough proxy for mispronunciation. Web Speech `confidence` is much coarser. No free phoneme-level scorer exists in-browser; Azure remains the later upgrade (note: Azure prosody is en-US only [V], so pitch stays DIY).

### R4.5 Writing correction
- **LanguageTool public API**: POST `https://api.languagetool.org/v2/check`; free limits **20 requests/IP/minute, 75 KB/IP/minute, 20 KB/request**; "do not send automated requests"; no performance guarantees; requires a visible attribution link; privacy policy applies [V] https://dev.languagetool.org/public-http-api . CORS and Japanese support not stated on the page [V]; from knowledge, French is well supported, **Japanese support is minimal/none** [K] and CORS is allowed for browser use [K - test]. Use it for French spelling/grammar (user-initiated clicks only) and a free LLM for explanations and Japanese correction. Self-hosting LT is possible but needs a server.
- Pipeline: LLM structured correction (primary) + LT as a cheap second opinion for FR; show diffs.

### R4.6 Kanji handwriting and Japanese tokenisation
- **Handwriting**: **KanjiCanvas** (JS, stroke-order-based matching, ~2,000+ kanji patterns, small footprint, old but works) [K]; **Zinnia/Tomoe** compiled to WASM (community builds) [K]; **Google ML Kit** is native-only -> later Capacitor plugin. Also display strokes with **KanjiVG** SVGs. Accuracy: KanjiCanvas is order/stroke-count sensitive, fine for "write the kanji" drills.
- **Tokenisation**: **kuromoji.js** (IPADIC; dictionary files ~17 MB gz total, loads in a worker, 1-3 s init on phones) [K]; **lindera-wasm** (Rust, IPADIC/UniDic embedded options, similar-to-larger sizes, actively maintained) [K]; **Sudachi WASM**: community ports exist but dictionaries are 40-200 MB, impractical on Pages/mobile [K]. Recommendation: **pre-tokenise all shipped content at build time in Python (fugashi/Sudachi)**, store tokens+readings in the pack, and ship kuromoji.js/lindera-wasm only for user-pasted text (lazy-loaded, cached by service worker).
- **JMdict**: JMdict-simplified -> compact JSON shards or read-only SQLite (~40-60 MB; split by first kana; MiniSearch for search) [K]. French: Lexique 3 lookup JSON (few MB) [K].

### R4.7 Off-screen use in a PWA
- **Media Session API**: `navigator.mediaSession.metadata` + `setActionHandler('play'|'pause'|'previoustrack'|'nexttrack'|'seekto')`; shows lock-screen / Control Center / notification controls on iOS Safari 15+ and Android Chrome, and responds to Bluetooth headset and **car Bluetooth AVRCP** buttons/metadata [K]. This gives you the "car" use case without CarPlay.
- **Background audio**: Android Chrome keeps `<audio>` playing with screen off (when Media Session is set) [K]. **iOS**: audio from an `<audio>` element generally continues with the screen locked in Safari and in standalone PWAs if started by a user gesture; known regressions/inconsistencies exist across iOS versions (interruptions by calls/Siri; WebAudio-only graphs may be suspended), so **play pre-rendered files through a single `<audio>` element** rather than WebAudio/speechSynthesis [K, test on device]. `speechSynthesis` stops when locked, so the audio-only modes must use pre-generated audio.
- **Microphone while locked / background recognition**: not possible in a PWA (mic and SpeechRecognition stop in background); interactive speaking drills therefore need the screen on. **Needs native**: background recording, wake-word, CarPlay/Android Auto, reliable on-device STT while locked, exact notification scheduling.
- **Screen Wake Lock API**: available on Android Chrome and iOS Safari 16.4+ (including installed PWAs from 18.4 after a bug fix) [K]; use during active drills to stop the screen sleeping; must be re-acquired after visibility change.
- **Web Push**: iOS 16.4+ **only for PWAs added to Home Screen**; needs a push service/VAPID server (not available on pure static Pages, so no server-sent push). Use **local reminders** are not reliably possible either (Notification Triggers API never shipped) -> rely on in-app "due cards" badge (`navigator.setAppBadge`) and calendar (.ics) reminders; real scheduled local notifications need Capacitor Local Notifications later [K].

## R5. Updated cost model (target EUR 0)
| Item | V1 free setup | Optional paid later |
|---|---|---|
| Hosting (GitHub Pages) | EUR 0 | - |
| Data/backup | EUR 0 (JSON, Gist) | - |
| STT | Web Speech (free), Groq Whisper free tier [V limits], Whisper WASM | Deepgram ~EUR 2-3/mo, OpenAI/Azure ~EUR 8-20 |
| TTS | VOICEVOX local pre-gen, speechSynthesis, Piper/Kokoro | Azure/Google ~EUR 0-5, ElevenLabs ~EUR 20+ |
| LLM | Gemini/Groq/Mistral/OpenRouter free keys | Claude Haiku ~EUR 1/mo, Sonnet ~EUR 4-14/mo (Rev 1 §11) |
| Pronunciation | pitchy + Whisper confidence | Azure ~EUR 10-20/mo (fr/ja phonemes; verify) |
| Developer accounts | none (PWA) | Apple 99 USD/yr + Google Play 25 USD one-off for wrapper |
| **Total** | **EUR 0/month** | **~EUR 20-35 cheap / 65-110 premium** (Rev 1 figures, USD ~ EUR) |
Constraint: free tiers have daily caps (e.g. Groq 1K RPD on gpt-oss-120b [V]), enough for ~60 turns/day only if you stay below token-per-minute limits; add a client-side rate limiter and automatic fallback chain.

## R6. Milestones (web-first)
1. Spike week: iPhone installed-PWA tests (Web Speech ja/fr, Media Session lock-screen, background `<audio>`, persist(), Wake Lock) - **this decides how much works without native**.
2. Skeleton + Dexie + ts-fsrs + export/import + GitHub Actions Pages deploy (2-3 wks).
3. Content packs, dictionary, pre-generated audio script (VOICEVOX/Piper) + reading view (3 wks).
4. Audio-only mode with Media Session (2 wks).
5. LLM adapters (Gemini/Groq) for writing correction and conversation with Web Speech/Groq STT (3 wks).
6. Pitch overlay with pitchy + reference contours (2-3 wks).
7. Gist sync, settings/key management, adapter slots for paid providers (2 wks).
8. Capacitor wrapper (iOS/Android) to unlock: native STT, background audio, local notifications, secure key storage (Keychain/Keystore), ML Kit handwriting (3-4 wks).

## R7. Risks (updated)
1. **iOS PWA constraints**: Web Speech inside standalone mode, background audio, storage eviction - verify in week 1; keep Safari-tab fallback and backup reminders.
2. **Free-tier churn**: limits, model names and terms change (Gemini page publishes no numbers [V]; OpenRouter free roster changes) -> adapter fallback chain, config-driven model IDs, quick "test connection" button.
3. **Privacy**: free-tier inputs may train provider models; LanguageTool and Web Speech send text/audio to third parties; surface this per provider in Settings.
4. **Secrets**: keys exist only in the user's device storage (optionally passphrase-encrypted), never in git/CI; any token in a browser is exposed to XSS - minimal dependencies, strict CSP; use fine-grained PATs.
5. **CORS/ToS**: some providers block browser calls or forbid it; LanguageTool forbids automated use [V].
6. **Quality gaps**: free pitch-accent scoring is approximate; Whisper small is slow on phones; Japanese WebLLM weak.
7. **Repo bloat**: audio in git; use packs/release assets and compact codecs.
8. **Service-worker update pitfalls** (stale caches break the app): use `registerType: 'prompt'`, version the DB schema with Dexie migrations.
9. Content licences (JMdict CC-BY-SA, VOICEVOX per-voice terms) if shared publicly on a public repo.

## R8. Sources added in this revision
- Safari storage policy: https://webkit.org/blog/14403/updates-to-storage-policy/
- MDN SpeechRecognition: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- Gemini rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Groq rate limits: https://console.groq.com/docs/rate-limits
- LanguageTool public API: https://dev.languagetool.org/public-http-api
- Kokoro: https://github.com/hexgrad/kokoro
- (Rev 1 sources below)

---

# Later: native wrapper + paid providers (Revision 1, unchanged)

## (Rev 1) Technical architecture for a personal JA (JLPT N2) + FR (B1) learning app, built with Claude Code

Date of research: 2026-12-02. Legend: **[V]** = verified on a web page fetched today (URL given); **[K]** = from my background knowledge / not re-verified today (check before committing money). Prices in USD.

### 0. Executive recommendation (one paragraph)

Build a **React Native + Expo (SDK 58, TypeScript) app with development builds (EAS Build)**, distributed via **TestFlight (Apple Developer Program, 99 USD/yr)** and/or an Android APK. Store everything locally in **expo-sqlite** with **ts-fsrs (FSRS-6)** scheduling in TypeScript; sync/back up through a very small **Supabase** project (Postgres + Edge Functions) or just a periodic DB-file export. All secrets live behind a **thin proxy (Cloudflare Worker or Supabase Edge Function)**. Use a **cascaded voice pipeline** (STT -> Claude -> TTS) for AI conversation instead of a speech-to-speech model, because you need control over correction, JA/FR tutoring prompts and cost. Use **Azure Speech** for pronunciation scoring in French (phoneme-level) and a **self-built F0/pitch-contour check** for Japanese pitch accent, since Azure's prosody scoring is en-US only. Do **not** expect any commercial API to score Japanese pitch accent reliably; treat pitch accent as "listen + shadow + contour overlay", with an LLM/phoneme-score as a coarse signal.

### 1. App framework

### 1.1 Expo / React Native (recommended)
- Current SDK: **Expo SDK 58, released 2026-10-15, React Native 0.88**; it adds expo-audio lock-screen controls **with playlists** and WAV/PCM file recording (`AudioStream.startFileRecordingAsync`), Expo Modules 2.0 beta, TurboModule ArrayBuffer support. [V] https://expo.dev/changelog/sdk-58
- **expo-audio** background playback: on by default via config plugin; iOS adds `audio` UIBackgroundMode; Android adds a foreground media service; without lock-screen controls Android stops background audio after ~3 minutes (OS limitation); lock-screen API `player.setActiveForLockScreen(active, metadata, options)`; only one player at a time controls the lock screen; interruptionMode must be `doNotMix`/`doNotMixPersistent`; audio stops when headphones disconnect; background recording is possible (`enableBackgroundRecording`, Android shows a persistent notification) but drains battery. [V] https://docs.expo.dev/versions/latest/sdk/audio/
- **Consequence for "off-screen / audio-only" modes**: feasible with expo-audio + lock screen controls (play/pause/next/seek via headphones & lock screen). Pre-render all session audio to files (TTS cache) and play them as a playlist; interactive "speak after the beep" drills in background need background recording, which is allowed but battery-hungry; test on real devices early.
- **expo-speech** (OS TTS) is available but voice quality/pitch accent varies; use only as offline fallback. [K]
- **CarPlay / Android Auto**: the expo-audio docs do not mention CarPlay [V]. CarPlay audio apps require an Apple entitlement (request via Apple) and native code; community libs (e.g. react-native-carplay) exist [K]. Recommendation: **skip CarPlay/Android Auto**; Bluetooth car audio + lock-screen/now-playing controls covers 90% of the "in the car" use case (the car sees the app as a normal Bluetooth media source).
- **EAS Build**: cloud builds for iOS/Android, free tier has monthly limits and queue times; or build locally with `eas build --local` / Xcode on a Mac [K]. Native modules (whisper.rn, op-sqlite, ML Kit) need **development builds, not Expo Go**; whisper.rn explicitly requires prebuild with Expo [V] https://github.com/mybigday/whisper.rn
- **Why best for Claude Code**: one TypeScript codebase, huge training-data coverage, file-based routing (Expo Router), hot reload, Jest-friendly, JS-only logic (FSRS, parsing, prompts) is unit-testable in Node without a device. Claude Code writes RN/Expo very fluently; failures are usually native-config/dependency-version problems (see Risks).

### 1.2 Alternatives
| Option | Pros | Cons for this project |
|---|---|---|
| **Flutter** | Great audio plugins (just_audio + audio_service give excellent background/lock-screen/Android Auto), single UI, good perf | Dart: fewer ML/NLP JS libs (kuromoji, ts-fsrs, MeCab ports); Claude is a bit better at TS; two ecosystems if you want a web admin |
| **Native Swift (+ Kotlin)** | Best access to Apple Speech, AVAudioEngine, CarPlay, on-device pronunciation APIs, Core ML Whisper | Two codebases if Android needed; solo non-mobile dev maintenance heavy. **Good option if you are iPhone-only** (SwiftUI + SwiftData is actually quite Claude-friendly) |
| **PWA** | Zero store friction, instant deploy | iOS: background audio unreliable once screen locks/tab suspended, no real lock-screen playlist control beyond Media Session API, mic permission re-prompts, push only for home-screen-installed PWAs (iOS 16.4+), storage eviction risk (ITP 7-day rule for non-installed) [K]. Not suitable for off-screen mode |

Verdict: **Expo/RN** first; **SwiftUI** if you decide iPhone-only and want the best audio/speech integration; Flutter is a defensible tie but loses on JS NLP libs.

### 1.3 Distribution for personal use
- **Apple Developer Program: 99 USD per membership year** [V] https://developer.apple.com/programs/whats-included/. Needed for TestFlight; builds expire after 90 days on TestFlight and must be re-uploaded [K]; internal testers (up to 100, no review) fine for you + a few friends; external testers need a brief beta review [K]. Without paid account: free provisioning re-signs every 7 days (impractical).
- **Android**: free. Build an APK/AAB via EAS (`eas build -p android --profile preview` produces APK), sideload or share via link; Google Play developer account (25 USD one-off) only if you want Play internal testing [K].
- **Dev loop**: development build (dev client) on your phone + Metro; Expo Go only for pure-JS early prototyping (UI, SRS) before adding native modules.
- **EAS Update** (OTA JS updates) lets you push fixes without new TestFlight builds [K].

### 2. Local data and sync

### 2.1 Local DB
- **expo-sqlite** (official, ships with Expo, supports async API, FTS5, sqlite-vec optional) - the default choice [K]. **op-sqlite** is faster and is what PowerSync/others often use; only switch if you hit performance limits. Use **Drizzle ORM** (SQL-like, TS-typed, has expo-sqlite driver and migrations) so Claude can write typed queries [K].
- Ship dictionaries (JMdict, kanji, example sentences, pitch accent) as a **prebuilt read-only SQLite file** copied into the document directory at first launch; keep user data in a separate DB file (clean separation = easy backup, easy dictionary upgrades).

### 2.2 Sync / backup options
| Option | Fit | Notes |
|---|---|---|
| **No sync + export/import of DB file** (share sheet -> iCloud Drive / Google Drive) | Best v1 | Zero infra, zero cost; manual |
| **iCloud/Drive automatic backup** | Good | Documents dir is included in iOS device backups; no cross-platform |
| **Supabase** (Postgres + Auth + Storage + Edge Functions) | Best if multi-device/sharing | Free tier is enough for personal use [K]; simple "push review log + cards since last sync" endpoint is easy; you need Edge Functions anyway for the API proxy |
| **PowerSync** | Proper offline-first sync on top of Supabase/Postgres | Free: 2 GB synced/mo, 500 MB hosted, 50 clients; Pro from 49/mo [V] https://www.powersync.com/pricing. Probably overkill; note free projects are deactivated after 1 week of inactivity [V] |
| **ElectricSQL** | Read-path sync from Postgres | Writes need your own path; more moving parts [K] |
| **Turso / libSQL embedded replicas** | Nice SQLite-native sync | RN support is newer; check maturity [K] |
Recommendation: design the schema with **UUID primary keys, `updated_at`, soft deletes and an append-only `review_log`** from day 1; then sync can be added later as "merge review logs (append-only, conflict free) + last-write-wins for cards/settings". Review logs being append-only makes multi-device FSRS state **recomputable**, the cleanest conflict strategy.

### 2.3 Data model for multi-language SRS (sketch)
```
language(id, code 'ja'|'fr', ...)
note(id, language_id, type, fields_json, tags, source, created_at, updated_at)   -- the "fact" (word, grammar point, sentence, kanji, phrase)
card(id, note_id, template, -- 'recognition','production','listening','cloze','speaking','pitch','writing'
     due, stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, last_review,
     suspended, buried_until, fsrs_params_id)
review_log(id, card_id, rating 1-4, state, due, stability, difficulty, elapsed_days, last_elapsed_days,
           scheduled_days, review_at, duration_ms, mode 'screen'|'audio', device_id)
deck(id, language_id, name, ...), card_deck(card_id, deck_id)
fsrs_params(id, language_id, template_group, w_json, desired_retention, trained_at, n_reviews)
lexeme(id, language_id, lemma, reading, pos, jlpt_level/cefr_level, freq_rank, ref_id)  -- links to JMdict/Lexique
sentence(id, language_id, text, translation, audio_path, source, difficulty)
note_sentence(note_id, sentence_id)
session(id, kind, started_at, ended_at, mode, minutes) ; speaking_attempt(id, card_id/sentence_id, audio_path, stt_text, scores_json, f0_json)
writing_submission(id, language_id, prompt, text, feedback_json, created_at)
conversation(id, language_id, scenario, transcript_json, summary, corrections_json)
error_item(id, language_id, category, example, correction, count) -- feeds new cards from your own mistakes
```
Key idea: **one note -> many cards (templates)**, like Anki; per-language FSRS params; per-card-type retention targets (e.g. 0.9 for vocabulary, 0.85 for listening/speaking drills).

### 3. SRS engine
- **FSRS current version: FSRS-6** (ts-fsrs README shows "FSRS-v6"; requires Node >= 20; MIT; `scheduler.repeat()` previews the four outcomes, `scheduler.next()` applies one). [V] https://github.com/open-spaced-repetition/ts-fsrs . Optimizer package is separate: `@open-spaced-repetition/binding` (Rust-backed, "parameter training and CSV conversion") [V, same page].
- **On-device optimisation**: the Rust binding is a Node native module; it will not run directly inside React Native. Options: (a) run `ts-fsrs` for scheduling on-device and run the **optimizer on a server/laptop** (Edge Function can't easily; a tiny Node script or GitHub Action on exported review logs is enough) -> writes new `w` params back; (b) compile `fsrs-rs` to WASM/RN native module (heavy for a non-mobile dev). Recommendation: **(a)**; optimise only after about 1,000+ reviews per parameter group (default parameters are fine before that) [K].
- **Multiple card types**: keep one FSRS state per card (not per note). Siblings burying (don't show recognition and production card of same note same day). Separate parameter groups only when enough data; otherwise one group per language.
- **Non-recall skills**: pronunciation/writing/speaking tasks can use the same FSRS card with a self-rating or machine-derived rating (score thresholds -> Again/Hard/Good/Easy).
- **Fuzz & load balancing**: ts-fsrs supports fuzz; add a daily-cap/priority queue by JLPT level or exam date [K].

### 4. Speech-to-text (JA and FR)
| Option | Type | Latency | JA/FR quality | Price | Notes |
|---|---|---|---|---|---|
| Apple Speech (SFSpeechRecognizer / SpeechAnalyzer) | On-device capable | Real-time | Good JA & FR; on-device models for both [K] | Free | iOS-only, via native module (expo-speech-recognition community package) [K]; punctuation/kanji conversion good; tends to "autocorrect" learner errors (hides mistakes) |
| Android SpeechRecognizer | On-device/cloud | Real-time | Decent | Free | Same autocorrect caveat |
| **whisper.rn** (whisper.cpp) | On-device | tiny/base fast; large-v3-turbo-q8 encoder 612 ms on S25 Ultra | Whisper small+ needed for acceptable JA; learner speech OK | Free | Needs prebuild/dev build; supports realtime VAD transcriber, Core ML on iOS, `useGpu`; also supports Parakeet TDT 0.6B v3 (q4 ~356 MB) [V] https://github.com/mybigday/whisper.rn . Models of several hundred MB |
| Moonshine | On-device | Very fast | Mainly English; JA support limited [K] | Free | Not recommended for JA/FR |
| **OpenAI gpt-4o-transcribe / mini-transcribe** | Cloud | ~1 s for short clips; streaming possible | Strong JA/FR [K] | Roughly 0.006 /min (4o-transcribe) and 0.003 /min (mini) [K - NOT on OpenAI pricing page today]. Today's pricing page lists **gpt-live-transcribe 0.017 /min**, gpt-realtime-translate 0.034 /min, gpt-live-1.1 0.05 /min active [V] https://developers.openai.com/api/docs/pricing | Verify exact current names before building |
| **Deepgram Nova-3** | Cloud streaming | ~300 ms | JA & FR supported per Deepgram docs [K, not named on pricing page] | 0.0048 /min monolingual PAYG, 0.0058 multilingual; 200 USD free credit [V] https://deepgram.com/pricing | Cheapest streaming |
| ElevenLabs Scribe v3 | Cloud | batch / live | 90+ languages | 0.20 /hour batch, 0.22 /hour live (= ~0.0033-0.0037 /min) [V] https://elevenlabs.io/pricing/api | Very cheap |
| Azure Speech STT | Cloud | Real-time | ja-JP and fr-FR real-time & batch supported [V] https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support | Free F0: 5 audio hours/month [V] https://azure.microsoft.com/en-us/pricing/details/speech/ ; paid about 1 /hour [K] | Same API gives pronunciation assessment |
| Google Cloud STT (Chirp) | Cloud | Real-time | Good | ~0.016 /min standard [K] | Less compelling |

Recommendation: **Two STT roles.** (1) *Conversation turns*: Deepgram Nova-3 streaming (or gpt-live-transcribe) through the proxy; (2) *Pronunciation scoring*: Azure (scripted assessment, also returns recognized text). For free/offline fallback: whisper.rn `small`/`base` multilingual for JA/FR. Important pedagogic point: choose a recogniser that does **not** silently fix your errors when you want error detection; Whisper-family models tend to hallucinate fluent text; compare recognised text vs target text.

### 5. Pronunciation assessment

### 5.1 Azure Pronunciation Assessment
- Provides accuracy, fluency, completeness, pronunciation score; supports scripted and unscripted; **prosody assessment is en-US only**, as are syllable groups, IPA phoneme names and spoken-phoneme alternatives; for other locales you get only phoneme scores without phoneme names; `EnableMiscue` not supported in continuous mode (>30 s). [V] https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment (page last updated 2025-11-21). The overview page (updated 2026-02-25) mentions prosody generally, but the how-to table limits it to en-US. [V] https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-learning-overview
- I could **not** confirm from the fetched text whether ja-JP and fr-FR are in the pronunciation-assessment locale list (the table was truncated). Historically Microsoft listed ja-JP and fr-FR among assessed languages (word/phoneme-level accuracy) [K]. **Action: verify in the "Pronunciation assessment" tab of https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support before building.** Practical test: a 30-minute spike with 10 recorded sentences, deliberately mispronounced.
- Price: priced as an add-on per hour per feature (number masked on the fetched page) [V]; I recall ~1 /hour on top of STT [K]. Free tier covers 5 h STT/month.
- Japanese pitch accent: **not scored** by Azure (no prosody for ja-JP). Don't rely on it for pitch.

### 5.2 Others
- **SpeechSuper**: commercial API with Japanese and French pronunciation scoring; quote-based/pay-per-use, free trial [K, unverified]. Possible alternative if Azure's ja/fr coverage disappoints.
- **ELSA API**: English-focused; **not relevant** for JA/FR [K].
- **LLM-based "pronunciation feedback"** (audio-capable LLM such as gpt-realtime / Gemini): can comment on gross issues but is unreliable for pitch accent; use for qualitative tips only [K].

### 5.3 Japanese pitch-accent analysis (build-it-yourself)
1. **Reference data**: accent type per word/phrase from **OJAD**-derived or **Kanjium accent dictionary** (Kanjium `accents.txt`, CC-BY-SA; gives downstep mora position per word) [K - verify license and repo: github.com/mifunetoshiro/kanjium]. Combine with UniDic accent info via Sudachi/UniDic if needed.
2. **Predicted contour**: for each word, convert mora count + downstep position (0 = heiban, 1 = atamadaka, n = nakadaka/odaka) into an H/L pattern; for phrases apply simple rules (accent phrase concatenation, particle behaviour). Alternative reference: **TTS contour** from VOICEVOX/AivisSpeech `audio_query` which returns per-mora pitch (`accent_phrases[].moras[].pitch`) [K] - ideal for reference curves.
3. **Learner F0**: extract with **Praat/parselmouth** (Python, server-side; accurate) or on-device JS (pitchfinder YIN/autocorrelation) / `crepe` / `pyin`-style. Server-side path: send 3-5 s clip to a small Python endpoint (Cloudflare Workers cannot run parselmouth; use Fly.io/Railway/Cloud Run/Supabase-hosted small container) [K].
4. **Compare**: normalise F0 (semitones relative to speaker median, log scale), segment by mora (forced alignment with Azure word/phoneme timings or whisper timestamps / MFA), compute H/L per mora, compare to expected pattern; show an overlay of target vs your contour and flag "downstep too early/late". Even a coarse "which mora does your pitch drop at" is valuable and feasible.
5. Honest limitations: octave errors, creaky voice, short words, whispering, and noisy mobile mics; expect coarse results; keep the feature as "visual shadowing aid", not a grader.

### 6. Text-to-speech
| Engine | JA quality | FR quality | Price | Notes |
|---|---|---|---|---|
| **Azure Neural TTS** (ja-JP Nanami/Keita..., fr-FR Denise/Henri...; plus HD voices) | Very good; accent mostly right; SSML supports `<phoneme>` and custom lexicon for accent control [K] | Very good | Free F0 0.5 M chars/month [V]; paid about 16 per 1 M chars (neural) [K] | Best SSML control; offers word boundary events |
| **Google Cloud TTS** | Chirp 3 HD / Neural2 good | Good | Standard 4, WaveNet 4, Neural2 16, Chirp 3 HD 30 per 1 M chars; free tier 4 M (Standard/WaveNet), 1 M (Neural2/Chirp3 HD); Gemini-TTS token-priced (~0.015 per audio minute for 2.5 Flash TTS output) [V] https://cloud.google.com/text-to-speech/pricing | Cheap, pre-render and cache |
| **ElevenLabs** | Natural; Japanese pitch accent sometimes wrong on rare words [K] | Excellent | v4 0.08 /1K chars; v4 Turbo/Flash 0.04 /1K chars; Creator 22/mo incl. 275 K chars [V] https://elevenlabs.io/pricing/api | Most natural voices; expensive per char vs Google/Azure |
| **OpenAI gpt-4o-mini-tts** | Good, steerable style | Good | ~0.015 /min [K - not on pricing page today] | Weak control over pitch accent |
| **VOICEVOX / AivisSpeech** (local engines) | Best controllable JA accent: edit accent phrases via `audio_query` / `accent_phrase` API | JA only | Free (check each voice's licence/credit terms, esp. for sharing) [K] | Runs as a desktop/Docker engine on your laptop/home server, **not on the phone**; use in the offline **content-generation pipeline** to pre-render audio for decks and drills |
| On-device OS voices (iOS Kyoko/Otoya/Siri voices, Thomas/Amelie for FR; Android Google TTS) | Acceptable | Acceptable | Free | Fallback only |

Recommendation: **Pre-render, don't stream.** Pipeline: content -> TTS (Azure or Google; VOICEVOX for pitch-controlled JA) -> store MP3/Opus in app storage or Supabase Storage -> cache by hash of (voice, text, speed). A 1 MB/min MP3 budget: 10 h audio about 600 MB at 128 kbps; use 48-64 kbps mono Opus/AAC to get 10 h under ~250 MB. Real-time TTS only for AI conversation replies (use a streaming TTS: Azure, ElevenLabs Flash, or Google Chirp streaming).

### 7. LLM integration

### 7.1 Claude API (current as of today) [V] https://platform.claude.com/docs/en/about-claude/pricing
Prices per million tokens (input / output; cache read; batch = 50% off):
- Claude Opus 5.5: 4 / 20; cache read 0.20
- **Claude Sonnet 5.5: 2 / 10; cache write 2.50 (5 min), cache read 0.10**
- **Claude Haiku 5.5: 0.10 / 0.50 (prompts <=100K tokens); cache read 0.01** (0.50 / 2.50 above 100K)
- Also listed: Fable 5.2 and Mythos 5.2 at 8 / 40; older Haiku 4.5 at 1 / 5; Sonnet 4.6 3 / 15.
- Batch API: 50% off, combinable with caching. Page has no date; check claude.com/pricing before budgeting.
- Model suggestions: **Haiku 5.5** for live conversation turns and quick feedback (latency + price); **Sonnet 5.5** for writing correction, explanations and content generation; Opus/Fable only for rare hard jobs. Verify exact model IDs in the Models docs before hard-coding; store the IDs in one config file.
- **Prompt caching**: put the long static system prompt (tutor persona, learner profile, JLPT/CEFR rubric, correction format) first and mark it cacheable; at cache-read 0.10 /MTok the persona is essentially free. **Structured outputs / tool use**: use for correction JSON (`{corrections:[{span,type,explanation,fixed}], score, new_cards:[...]}`) and for generating cards; validate with Zod.

### 7.2 Realtime voice conversation options
| Approach | Latency (typical) | Cost | Control |
|---|---|---|---|
| **Cascaded: streaming STT -> Claude (Haiku/Sonnet, streaming) -> streaming TTS** | ~1.2-2.5 s to first audio if streaming everywhere [K estimate] | Low (see cost model) | Full: your own correction logic, language mixing, "stay in French" rules, text transcripts for SRS |
| **OpenAI Realtime** (gpt-realtime-2.1, -mini) | ~0.5-1 s | Audio tokens: gpt-realtime-2.1 32 in / 64 out per 1M audio tokens; 2.1-mini 10 / 20; cached input 0.40 / 0.30 [V] https://developers.openai.com/api/docs/pricing . Also gpt-live-1.1 at 0.05 /min active [V] | Natural turn-taking/barge-in, but less pedagogic control; per-turn re-billing of context makes long sessions expensive |
| **Gemini Live** | ~0.5-1 s [K] | Token/minute based; check ai.google.dev pricing | Similar trade-off, strong multilingual |
- Latency budget for cascaded: VAD end-of-speech detection 300-500 ms + STT finalisation 150-300 ms + LLM time-to-first-token 300-600 ms + TTS first byte 200-400 ms = ~1-1.8 s. Tricks: stream LLM tokens sentence-by-sentence into TTS; use push-to-talk for B1 learners (more thinking time, fewer false cut-offs); play a short filler ("うん", "Alors...") only if latency > 1.5 s.
- Recommendation: start **push-to-talk cascaded** (cheap, controllable, produces transcripts); add OpenAI Realtime-mini as an optional "free talk" premium mode later.

### 7.3 Writing-correction prompt design
- Input: learner text + target level (N2 / B1) + task prompt. Output via tool call schema: per-error list with category (particle, conjugation, register, collocation, unnatural, spelling), minimal fix, one-line rule explanation in English (or FR/JA at user choice), a "more natural rewrite", level-appropriate alternatives, and 1-3 candidate SRS cards. Instructions: preserve the learner's meaning, don't over-correct style, flag keigo/register mismatch, separate "wrong" from "unnatural". Few-shot examples per language in the cached prefix. Keep a rolling `error_item` table to let the model target recurring mistakes.
- Evaluate with a small gold set of ~30 texts you have hand-corrected; run it as a regression test whenever you change the prompt/model.

### 7.4 Content generation pipeline (offline, on your laptop via Claude Code or scripts)
Batch API (50% off) -> generate graded readings/dialogues/cloze sets by JLPT/CEFR level -> validate vocabulary level against word lists (JLPT lists, Lexique/frequency) -> TTS render -> package as a SQLite "content pack" -> upload to Supabase Storage -> app downloads packs. Human spot-check; LLMs make occasional factual/grammar errors in JA especially for N2 grammar nuance.

### 7.5 Secure key handling
- **Never put any API key in the app binary or in `EXPO_PUBLIC_*` variables** (they are readable). Use a proxy: **Cloudflare Worker** (free 100k requests/day [K]) or **Supabase Edge Function** holding secrets (`wrangler secret put`, Supabase secrets). The app authenticates to the proxy with a per-user token (Supabase Auth anonymous/email user or a signed device token); the proxy enforces per-user daily spend caps and rate limits, and supports streaming responses (SSE) to the app. For Azure Speech use the proxy to mint **short-lived (10 min) speech authorization tokens**; for OpenAI Realtime mint **ephemeral client secrets**. For personal use also set provider-side monthly spending limits.

### 8. Japanese text processing on device
- **Tokenisation / readings**: **kuromoji.js** (IPADIC, ~17 MB dictionaries; unmaintained but works; needs dictionary files bundled and loaded from file system in RN, can be fiddly) [K]; **Sudachi** (better, but WASM/Java; community "sudachi.rs" WASM builds exist; dictionary 50-200 MB depending on split) [K]; **lindera-wasm**/**MeCab-compiled WASM** alternatives [K]. Pragmatic option: do tokenisation + furigana **at content-build time on your laptop** (Python Sudachi/fugashi/UniDic) and store tokens, readings and lemma ids per sentence in the DB; use on-device tokenisation only for user-pasted text (kuromoji.js or call a proxy).
- **Furigana**: from token reading (katakana->hiragana) with kanji-by-kanji alignment (the `kuroshiro` approach) [K]; store ruby JSON per sentence; render with RN `<Text>` ruby via custom component (RN has no native ruby; build inline layout manually or use WebView for reading screens) [K].
- **JMdict offline**: JMdict_e is ~ 20 MB zipped XML; converted to SQLite with FTS about 40-60 MB; use **JMdict-simplified** JSON (scriptin/jmdict-simplified) as the source; plus KANJIDIC2 (~1 MB), Tatoeba JA-FR/EN sentences (CC-BY), JLPT word/kanji lists (community, **not official**) [K, sizes approximate]. Licence: JMdict/KANJIDIC are CC-BY-SA (EDRDG) - fine for personal/small sharing with attribution.
- **Kanji handwriting recognition**: **Google ML Kit Digital Ink Recognition** supports Japanese (`ja`) model downloaded on demand (~20 MB) and has an RN wrapper community lib or needs a small native module [K]; **KanjiCanvas** (JS, stroke-order dependent, old) and **Zinnia** (C++ with Tomoe models) are older options [K]; for stroke-order and "write the kanji" drills, **KanjiVG** stroke SVGs for display [K]. Handwriting is a nice-to-have: scope it as milestone 7+; recognition accuracy for N2 kanji is fine with ML Kit but needs native integration.

### 9. French
- **Lemmatisation**: spaCy `fr_core_news_*` or Stanza at content-build time; on-device, ship a **Lefff / Lexique 3** derived form->lemma table (Lexique ~ 140k entries, a few MB in SQLite) [K]. Lookup of inflected form -> lemma is enough for a reader.
- **Conjugation engines**: use data-driven (Verbiste/"conjugation" tables, `mlconjug3` data, or Wiktionary-derived JSON) rather than rules; or generate conjugation tables at build time and store them; npm `french-verbs` with `french-verbs-lefff` exists [K]. LLM generation of conjugation tables is error-prone; verify against a table source.
- **Dictionary/frequency**: Wiktionary (kaikki.org JSON extracts), Lexique 3 frequencies, Tatoeba FR sentences, **FLE** level lists (CEFR-tagged vocab lists e.g. from "Référentiel" resources; check licences) [K].
- **Accent input**: iOS/Android keyboards support long-press accents; add in-app **accent helper row** (é è ê à ù ç œ « ») above the keyboard in writing exercises, and make answer-checking accent-aware (strict vs "accent-tolerant, but flag") [K].
- **French pronunciation**: Azure phoneme-level scoring (confirm fr-FR), plus liaison/elision drills via TTS.

### 10. Building with Claude Code

### 10.1 Repo structure (monorepo, pnpm workspaces)
```
/apps/mobile          Expo app (Expo Router), src/features/{srs,reading,listening,speaking,writing,settings}
/packages/core        pure TS: FSRS wrapper, scheduling, data model, grading, prompts (unit-testable in Node)
/packages/content     content schemas (Zod), pack builders
/services/proxy       Cloudflare Worker or Supabase functions (LLM/STT/TTS/Azure token endpoints)
/tools                Python scripts: tokenisation, furigana, JMdict->SQLite, VOICEVOX/Azure TTS render, FSRS optimiser, pitch analysis
/docs                 architecture.md, data-model.md, decisions/ (ADRs), prompts/
CLAUDE.md             project rules (see below)
.claude/              agents/, commands/, settings.json
```
### 10.2 CLAUDE.md conventions
Stack and versions (Expo SDK 58, TS strict, Drizzle); commands (`pnpm test`, `pnpm lint`, `pnpm typecheck`, `eas build ...`); rules: "no secrets in app code; all provider calls through /services/proxy"; "business logic only in packages/core with tests"; "every DB change = migration + test"; "UI strings in i18n files"; "audio files referenced by hash"; "ask before adding native modules"; "keep each task small; run tests before declaring done"; link to data-model.md and prompts/ as the single source of truth; a "Definition of done" checklist; a "known pitfalls" section where you log each Expo/native build failure and its fix.
### 10.3 Testing
- **Jest** (jest-expo) for core logic (FSRS scheduling, queue building, parsers, grader), **React Native Testing Library** for components, **Maestro** for E2E flows (YAML, far easier than Detox for a non-mobile dev; runs on simulator/emulator and EAS workflows) [K], golden-file tests for prompts (mock LLM), a small **audio fixtures** set for STT/pronunciation spikes. Detox is more powerful but heavier to configure; skip.
### 10.4 Subagents / workflow
Use project subagents in `.claude/agents/`: `db-migrations` (schema + Drizzle), `content-pipeline` (Python tools), `prompt-engineer` (writing/conversation prompts + eval set), `test-writer`, `native-build-doctor` (diagnose EAS/Xcode/Gradle failures). Use plan mode for each milestone, small PRs, and have Claude run the tests and a simulator build after each task. Keep a `docs/decisions` log so future sessions don't re-litigate choices.

### 10.5 Milestone plan (solo, part-time ~8-10 h/week)
| # | Milestone | Duration | Output |
|---|---|---|---|
| 0 | Spikes: Azure PA ja/fr test, Deepgram/OpenAI STT test, expo-audio background + lock screen test on real phone, TestFlight pipeline | 1-2 wks | Go/no-go on risky items |
| 1 | App skeleton, SQLite + Drizzle, FSRS (ts-fsrs) review UI for vocab (JA/FR), imports (CSV/Anki) | 2-3 wks | Usable SRS app = "daily driver v0" |
| 2 | Content packs: JMdict/Lexique lookup, sentence decks with audio (pre-rendered TTS), furigana reading view | 3 wks | Reading + listening basics |
| 3 | Audio-only/off-screen mode: playlists, lock screen controls, shadowing sessions, micro-sessions (2-5 min) | 2 wks | Commute use |
| 4 | Proxy + Claude: writing correction, error log -> cards | 2 wks | Writing feedback |
| 5 | AI conversation (push-to-talk cascaded), transcripts, post-session corrections | 3 wks | Speaking practice |
| 6 | Pronunciation: Azure scoring (FR first), JA pitch-contour overlay v1 | 3 wks | Pronunciation feedback |
| 7 | Sync/backup (Supabase), param optimisation job, stats, polish, share with friends via TestFlight | 3 wks | Beta |
| 8 | Optional: handwriting, whisper.rn offline STT, realtime voice mode, CarPlay | open | Extras |
Realistic total: **5-7 months part-time** to a feature-complete personal v1; a useful SRS+audio app by about week 8.

### 11. Cost model (one heavy user: 30 min/day AI speaking = ~900 min/month; learner talks ~50% = 450 min; AI talks ~450 min)
Assumptions: ~60 turns/day (1,800/month); each LLM call ~3,000 input tokens (most cached persona + history) and ~150 output tokens; AI speech ~ 400 K characters/month (French ~900 chars/min; Japanese fewer); 20 min/day pronunciation drills = ~10 h/month scored; 30 writing corrections/month (~1.5K in / 1K out each). All **estimates**; verify rates before launch.

| Component | Cheap tier | Premium tier |
|---|---|---|
| Conversation LLM | **Haiku 5.5**: 1,800 x 3 K = 5.4 M in (mostly cached) + 0.27 M out ≈ **~1 /mo** | **Sonnet 5.5**: 5.4 M in at 2 (or ~0.1-2.5 with caching) + 0.27 M out at 10 ≈ **~4-14 /mo** |
| Writing correction | Haiku/Sonnet ≈ **< 0.5** | Sonnet ≈ **~0.5-1** |
| STT (conversation, 450 min) | Deepgram Nova-3 at 0.0058 /min ≈ **~2.6**; or ElevenLabs Scribe ≈ 1.6 [V rates] | gpt-live-transcribe 0.017 /min ≈ **~7.7** [V] |
| TTS (replies 400 K chars + pre-rendered content ~200 K) | Google Standard/WaveNet/Neural2 inside free tiers or Azure F0 0.5 M free ≈ **0-5** | ElevenLabs Flash 0.04 /1K ≈ **~24**; Google Chirp 3 HD 30 /M ≈ **~18** |
| Pronunciation (10 h) | Azure ≈ **~10-20** [K: ~1-2 /h incl. STT] (free 5 h STT/month helps) | Same, or SpeechSuper plan [unverified] |
| Backend (Supabase free / Cloudflare free) | 0 | 0-25 (Supabase Pro) |
| Apple Developer | 99/yr = **8.25/mo** | same |
| **Total** | **~20-35 /mo** (excluding fixed Apple fee ~8) | **~65-110 /mo** with cascaded pipeline |
| Alternative: OpenAI Realtime speech-to-speech for the same 900 min | gpt-realtime-2.1-mini: 10 in / 20 out per 1M audio tokens [V]; my rough estimate **~0.05-0.15 /min -> 45-135 /mo** | gpt-realtime-2.1 (32/64): **~0.15-0.4 /min -> 135-360 /mo** (estimates; history re-billing is the swing factor) |
A cheaper still setup: skip live AI speaking some days, use whisper.rn on-device STT (0), Azure free tiers, Haiku: **~5-10 /mo**.
Claude Code itself (building) is separate: your existing plan.

### 12. Recommended stack table
| Component | Choice | Alternative | Reason | Cost |
|---|---|---|---|---|
| App framework | Expo SDK 58 (RN 0.88), TypeScript, Expo Router, dev builds | SwiftUI (iPhone-only); Flutter | Best Claude Code fit, one codebase, JS-testable core | Free |
| Distribution | TestFlight + Android APK via EAS | Ad-hoc / sideload | Fast iteration, share with friends | 99/yr Apple [V] |
| Audio playback | expo-audio w/ lock-screen controls, pre-rendered playlists | react-native-track-player | Official, SDK 58 adds playlists [V] | Free |
| Local DB | expo-sqlite + Drizzle; read-only dictionary DB shipped separately | op-sqlite | Simple, official | Free |
| Sync/backup | Supabase (append-only review_log sync) or file export | PowerSync (free tier) [V], Turso | Needed anyway for proxy | 0-25/mo |
| SRS | ts-fsrs (FSRS-6) on device; optimiser (Rust binding) off-device [V] | fsrs-rs WASM | Mature, MIT | Free |
| STT conversation | Deepgram Nova-3 streaming [V] | gpt-live-transcribe [V], Scribe v3 live [V], whisper.rn offline [V] | Cheapest, low latency | ~2-3/mo |
| Pronunciation | Azure Pronunciation Assessment (verify ja/fr) + own F0 contour for JA pitch | SpeechSuper | Phoneme scores; prosody is en-US only [V] | ~10-20/mo |
| TTS | Azure/Google neural, pre-rendered + cached; VOICEVOX for pitch-controlled JA content | ElevenLabs Flash (premium naturalness) | Cheap + SSML control; free tiers [V] | 0-20/mo |
| LLM | Claude Haiku 5.5 (live), Sonnet 5.5 (correction, generation), Batch for content [V] | OpenAI/Gemini | Prompt caching, structured output | 1-15/mo |
| Voice conversation | Cascaded push-to-talk | OpenAI Realtime-mini / Gemini Live | Control, cost, transcripts | see §11 |
| Secrets | Cloudflare Worker / Supabase Edge Function proxy, short-lived tokens | - | No keys in binary | Free |
| JA text | Pre-tokenised at build time (Sudachi/UniDic); JMdict-simplified SQLite; kuromoji.js for ad-hoc text | Sudachi WASM | Small on-device footprint | Free |
| Handwriting | ML Kit Digital Ink (ja) | KanjiCanvas / Zinnia | Accurate; native module needed | Free |
| FR NLP | Lexique 3/Lefff lookup tables; conjugation tables pre-built | spaCy at build time | Small, offline | Free |
| Tests | Jest + RNTL + Maestro | Detox | Low setup | Free |

### 13. Risks
1. **Pronunciation API gaps**: Azure prosody is en-US only [V]; ja-JP/fr-FR assessment coverage unconfirmed from fetched text -> spike first; pitch accent will be a DIY, approximate feature.
2. **Background audio / off-screen reliability**: Android kills audio after ~3 min without lock-screen controls [V]; iOS interruptions (calls, Siri); headphone disconnect stops playback [V]. Test on real devices early.
3. **Native-module/version friction** with Expo upgrades (whisper.rn, ML Kit, op-sqlite). Mitigation: minimal native deps, pin versions, upgrade only between milestones.
4. **Cost drift** with realtime speech-to-speech and long contexts; mitigate with per-day caps in proxy and provider spend limits.
5. **Model/pricing churn**: model names and prices change quickly (the Claude page lists many generations; OpenAI renamed realtime models) - isolate in config; I could not verify gpt-4o-transcribe / mini-tts prices today.
6. **STT autocorrection** hides learner errors; Whisper hallucinations on silence.
7. **LLM correctness** for JA N2 grammar nuance and French register; keep gold-set evals; label AI explanations as fallible.
8. **Content licensing**: JMdict/KANJIDIC (CC-BY-SA), Tatoeba (CC-BY), Kanjium (check), VOICEVOX voice-specific terms, JLPT lists unofficial; fine for personal use, re-check before sharing.
9. **Apple constraints**: 99/yr; TestFlight builds expire after 90 days [K]; mic/speech permission strings; privacy disclosure when sending audio to cloud.
10. **Scope creep**: 4 skills x 2 languages x multiple modes. Mitigate via milestone plan; ship SRS+audio first.
11. **Data loss**: no sync early; schedule automatic DB export; append-only review log.
12. **Security of proxy**: if token leaks, spend is exposed; per-user caps and rotation.

### 14. Sources
- Expo SDK 58 changelog: https://expo.dev/changelog/sdk-58
- expo-audio docs: https://docs.expo.dev/versions/latest/sdk/audio/
- Claude pricing: https://platform.claude.com/docs/en/about-claude/pricing
- OpenAI pricing: https://developers.openai.com/api/docs/pricing
- Azure pronunciation assessment how-to: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment
- Azure language learning overview: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-learning-overview
- Azure language support: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support
- Azure Speech pricing: https://azure.microsoft.com/en-us/pricing/details/speech/
- ts-fsrs: https://github.com/open-spaced-repetition/ts-fsrs
- whisper.rn: https://github.com/mybigday/whisper.rn
- Deepgram pricing: https://deepgram.com/pricing
- Google TTS pricing: https://cloud.google.com/text-to-speech/pricing
- ElevenLabs API pricing: https://elevenlabs.io/pricing/api
- PowerSync pricing: https://www.powersync.com/pricing
- Apple Developer Program: https://developer.apple.com/programs/whats-included/
