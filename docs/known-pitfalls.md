# Known pitfalls (platform quirks and on-device results)

## On-device results
| Date | Milestone | Phones | Result | Details |
|---|---|---|---|---|
| 2026-12-03 | M0 spike | owner's iPhone + Android phone | all M0 items passed (owner's report; measured values not captured) | `docs/spike-report.md` |

## Quirks
### Service worker + audio: answer Range requests with 206 (found M0)
Safari's media stack requests audio with `Range: bytes=…`. A service worker that returns a cached full `200` response can make playback fail on iOS. Return `206 Partial Content` with `Content-Range` (spike: `spike/public/sw.js`; app: Workbox range-requests plugin).

### MP3 clips are longer than their nominal length (found M0)
The LAME encoder adds about 25–45 ms of padding (a 1.000 s silence becomes 1.045 s; a 1.749 s clip becomes 1.776 s). Episode timing and chapter positions must use the measured duration of the encoded file. AAC (.m4a) carries gapless metadata, and its durations are closer to the source.

### GitHub Pages and the cloud build environment (found M0)
- Pages deploys only from `main` (the `github-pages` environment allows the default branch). Every deploy therefore follows an owner-approved merge.
- From the Claude Code cloud environment, the Pages settings API and `*.github.io` are not reachable. Claude checks deploys through the Actions run and the deployment status; the owner checks the live site.

### Web Speech on iPhone Home Screen apps (open)
The spec expects it to be unavailable. The M0 owner report says it passed, but the detailed result was not captured. Keep treating it as absent on iPhone. Re-check with the spike's "Copy results" before M5.

### Curriculum data: JA grammar `priority: "V"` is outside the schema (found M1)
206 items in `docs/curriculum/ja/grammar.json` carry `priority: "V"`, but `schema.ts` allows only `"A" | "B" | "C" | null`. The schema is not edited from app work (golden rule 12). `fromCurriculum` treats priority as opaque metadata. The curriculum-schema test pins the count (206) so a rebuild that changes it is noticed. Open question for the owner/curriculum builder: fix the data or widen the schema (ADR).

### ts-fsrs 5.4.2: fuzz can exceed `maximum_interval` (found M1)
With `enable_fuzz: true`, a property test produced `scheduled_days` 367 although `maximum_interval` was 365. `SchedulerService.apply` clamps `scheduledDays` to `MAX_INTERVAL_DAYS` and moves `due` to `now + max days`. The property test (TEST_PLAN §4.1 #3) guards it; re-check when ts-fsrs is upgraded.

## Playwright WebKit: reload while offline fails (found 3 Dec 2026, CI)
`context.setOffline(true)` followed by `page.reload()` in Playwright's WebKit (iPhone profile) throws "WebKit encountered an internal error", even though the service worker is active. Chromium reloads from the service worker as expected. E11 therefore runs on Chromium only in CI; offline use on a real iPhone (installed PWA, airplane mode) stays on the M2a on-device checklist.

### ffmpeg: `areverse` + linear `loudnorm` in one filter graph can hang (found 3 Dec 2026, build machine)
While rendering the Spanish clips, the second loudnorm pass (`silenceremove,areverse,…,loudnorm=…:linear=true` plus `-ar 48000` and AAC) hung forever on some inputs (sleeping, no CPU). The same filters in two passes (trim to a WAV first, then loudnorm + `aresample`) finish at once. `render_audio.py` now trims in its own pass, passes `-nostdin`, and gives every ffmpeg call a 120 s timeout so a hang fails loudly.

### ffmpeg: linear `loudnorm` silently stays quiet on peaky clips (found 3 Dec 2026, build machine, M7 ES pilot)
Linear mode only adds gain up to the true-peak ceiling (TP −1.5). Many short Kokoro `ef_dora` clips peak high at a low integrated loudness, so 1,250 of 2,071 clips came out at −18…−25 LUFS instead of −16, with no error. `render_audio.py` now measures every output and, when it is more than 0.7 LU off, applies the missing gain with a peak limiter (`volume`, `alimiter`), corrects once more if needed, and stores the measured value. `pnpm check:packs <id>` (pilot tier) fails if any clip is outside −16 ± 1 LUFS.

### Commute player on iPhone: `play()` must run in the tap's own task (M2b, to check on device)
The commute player loads the playlist and calls `audio.play()` synchronously inside the "Start episode" tap (no `await` in between), on the one shared `<audio>` element. If a clip cannot be decoded, the player waits the clip's length and moves on (used by the Chromium tests, which cannot decode AAC). On-device check still open: locked screen, headset previous/next, car Bluetooth, 15- and 30-minute episodes.

## Capacitor shells: found while preparing M8 (3 Dec 2026, cloud environment, not yet on a device)
- **`<a download>` does nothing in the iOS and Android web views.** Backup export would fail silently inside a shell. `NativeFilePort` writes the file to the app cache and opens the share sheet instead (ADR-0043 §6). Import keeps `<input type=file>`, which both web views support.
- **No service worker in the shells.** iOS WKWebView does not run service workers on the `capacitor://` scheme, and Android's asset loader does not route the worker's requests. The bootstrap skips `registerSW` when the native bridge is present (ADR-0043 §4). Nothing in the core needs the worker (ARCHITECTURE §9 rule 3).
- **Status bar and notch.** The iOS shell runs under the status bar (`contentInset: 'never'`), and Android 15+ is edge-to-edge. `#root` now pads with `env(safe-area-inset-*)` on all four sides; before, it padded only the bottom.
- **pnpm paths in generated native files.** `cap add`/`cap sync` write pnpm store paths (with versions) into `android/capacitor.settings.gradle` and `ios/App/CapApp-SPM/Package.swift`. They are regenerated on every sync; never edit them by hand.
- **Shell size.** The bundled clips (about 44 MB of AAC) make each native project about 46 MB before compilation. They are inside the app, so they play offline from the first start.
- **Open, check on the device:** whether the iOS `capacitor://` scheme handler answers audio Range requests (seek and replay); whether WebCrypto (`crypto.subtle`, used for backup checksums) is available on `capacitor://localhost`; whether Android keeps `<audio>` playing with the screen locked without a foreground service (ADR-0043 §8).
- **Capacitor CLI telemetry** was off by default in the non-interactive cloud run. On the Mac, run `npx cap telemetry off` once (docs/mobile.md).

## Playwright: Chromium-only launch flags break WebKit (CI, 3 Dec 2026)
`--use-fake-ui-for-media-stream` / `--use-fake-device-for-media-stream` set with `test.use({ launchOptions })` in a spec file apply to every project; WebKit then refuses to start ("Unknown option") and every test of that file fails on the WebKit iPhone profile. The fake microphone now lives on the Chromium project in `playwright.config.ts`; specs that record audio skip the recording step on WebKit.

## Audio rendering in the cloud container (3 Dec 2026)
- **The Docker daemon is not running after a container restart**, although the VOICEVOX image (`voicevox/voicevox_engine:cpu-latest`, engine 0.26.2) is still cached. Start it with `dockerd &`, then `docker run -d --rm -p 50021:50021 voicevox/voicevox_engine:cpu-latest`; `curl --noproxy '*' http://127.0.0.1:50021/version` answers when ready (about 10 s).
- **`pnpm audio:render` used to list clip jobs from the assembled pack content before assembling it**, so an edited story line was skipped on the first run ("0 to render") and rendered only on a second run. The script now assembles first, then lists jobs, renders, and assembles again.

## CSS enter animations break `position: fixed` children (3 Dec 2026)
- **A transform animation with `animation-fill-mode: both` (or `forwards`) keeps the element a containing block for fixed-position descendants for as long as the fill applies — forever.** The `.screen` / `.lesson-body` enter motion ended on `transform: none`, yet Chromium (Pixel 7 and iPhone 14 emulation) still positioned the lesson feedback panel (`.fb-panel`, `position: fixed; bottom: 0`) against the lesson body, so after Check the page jumped and the verdict could sit out of view; sheet backdrops inside a `.screen` also stopped at the screen's width (uncovered side strips). It did not happen with reduced motion (no animation). Fix: enter animations use `animation-fill-mode: backwards` (they only need the start frame before they run). Guarded by `e2e/pieces.spec.ts` (`panelInView`: the panel's bottom edge equals the viewport's).

## Safari / WebKit: the world did not follow a language switch; contrast differs (CI on `main`, 4 Dec 2026 — NOT yet reproduced locally)
**Seen.** CI, WebKit only (Chromium passes): E12 in `e2e/m3-worlds.spec.ts` — after switching to French `<html data-world>` stayed `ja`; and axe colour-contrast findings in E12 (French, light) and `e2e/m4.spec.ts` (Spanish). The owner's iPhone report ("Library in Spanish while doing Japanese") is the same family. WebKit is not installed in the build environment, so the cause below is reasoned from the code, not observed; CI must confirm.
**Likely causes, all removed.**
1. *Several sources of truth for "the language".* Today's own preference, a world flag set by whichever screen mounted last (effect order differs between engines), and the address. Now there is one `currentLang` (ADR-0048 addendum 2); the world is a pure function of it (or of the route's language).
2. *The world change could jam.* World changes ran in a promise chain: one rejected step skipped every later change for the rest of the visit, and the change waited without limit for the theme stylesheet that a dynamic `import('…css')` adds — it relies on the `<link>`'s `load` event, which WebKit does not always fire (e.g. for a stylesheet it considers already loaded). Now `apps/web/src/state/worldQueue.ts`: a failed step never blocks the next one, and waiting for theme CSS or art is bounded (1.5 s); the world is applied anyway and the CSS takes effect when it arrives. Unit tests: `worldQueue.test.ts`.
3. *Contrast.* Text sat on colours computed in the browser (`color-mix()` tints, a translucent top bar with `backdrop-filter`); engines round and composite these differently, so a pair that passes in Chromium can fail in WebKit. Now `--c-ok-soft`, `--c-retry-soft` and `--c-primary-soft` are solid colours in every colour set (each world, light and dark, and high contrast), the top bar is solid `--c-bg`, and `aa.test.ts` checks text on these tints. Rule: **never put text on a computed or translucent colour.**
**To check.** WebKit e2e in CI after the merge; then on the owner's iPhone: switch language in the top bar on each tab — colours, mascot and every list must change together.


## Microphone and speech recognition per platform (4 Dec 2026, ADR-0055)
Reproduced with unit tests on scripted browser APIs (`packages/providers/test/speechAudio.test.ts`, `whisper.test.ts`) and in Playwright Chromium with the fake microphone (`apps/web/e2e/speech-routes.spec.ts`). **Not yet checked on a real iPhone or Android phone** — see the list at the end.

- **iPhone Home Screen app: `webkitSpeechRecognition` may exist and still not work.** Checking for the constructor is not enough. `WebSpeechSTT.isAvailable()` is false when `navigator.standalone` is true. In the Safari tab Web Speech can work (audio goes to Apple).
- **Web Speech can end without a result or an error** (silence, the page losing focus, iOS stopping it). Handle `onend`: finish with what was heard so far, or with an empty result. `no-speech` is an empty result, not a failure. Call `start()` in the same task as the tap; an `await` before it loses the user gesture on Safari.
- **MediaRecorder container differs:** Chromium WebM/Opus, Firefox Ogg/Opus, Safari/iOS MP4/AAC (fragmented). Ask `isTypeSupported` in order of preference and never assume WebM. For an upload or a model, decode once (`decodeAudioData`) and re-pack as 16 kHz mono WAV (`platform/web/pcm.ts`): transcription services reject or mis-read fragmented MP4 named `.m4a`.
- **`decodeAudioData` on Safari:** `OfflineAudioContext` at 16 kHz is not accepted on every version; fall back to a normal `AudioContext` and resample ourselves. The promise form of `decodeAudioData` is used (Safari 14.1+); older Safari only has the callback form and is not supported.
- **getUserMedia errors have many names:** `NotAllowedError`/`SecurityError` (refused), `NotFoundError`/`OverconstrainedError` (no microphone), `NotReadableError`/`AbortError` (in use by another app, typical on Android during a call). Map them (`recorderErrorCode`) and show which one it was. A refused microphone on iOS cannot be re-asked from the page: the learner must change it in Settings → Apps → Safari → Microphone (older iOS: Settings → Safari), or close and reopen the Home Screen app. iOS may ask again in each new session of a Home Screen app.
- **A recording stopped by the time limit must still be returned** by the later `stop()` (the old recorder dropped it).
- **CSP on Pages (meta tag):** `script-src 'self'` blocks `WebAssembly.instantiate`. `'wasm-unsafe-eval'` allows WebAssembly without allowing `eval`. `worker-src 'self'` and `connect-src 'self'` already covered the module worker and the same-origin model download.
- **No threads on GitHub Pages:** Pages cannot send COOP/COEP headers, so `SharedArrayBuffer` is missing and ONNX Runtime must run with `numThreads = 1`. Give it the WebAssembly bytes (`env.wasm.wasmBinary`) read from our cache, so it never fetches by itself and works offline without the service worker.
- **Vite:** the worker needs `worker: { format: 'es' }`; the `.wasm` is imported with `?url` and is not in the Workbox precache (14.8 MB). A module that is exported from the main `@lw/providers` barrel lands in the start-up chunk even when it is only used lazily: the speech adapters live behind `@lw/providers/speech`.
- **A missing model must not look like a model:** on a static host or behind the service worker's navigation fallback, a missing `model.json` can come back as an HTML page with status 200. The store accepts only JSON with the expected fields and checks every file's SHA-256; `model.json` is written to the cache last.
- **Playwright:** `--use-file-for-fake-audio-capture=<wav>` makes Chromium's fake microphone play a file (looped); WebKit has no fake microphone, so microphone e2e is Chromium-only.
- **Cloud build environment:** Hugging Face file downloads are redirected to `us.aws.cdn.hf.co` / `us.gcp.cdn.hf.co`, which must be on the environment's allowed hosts for `pnpm speech:fetch`.

To check on the owner's iPhone (Home Screen app) and Android phone: the microphone prompt and what happens after "Don't Allow"; self-check playback after recording (the audio session switches between recording and playback); the 92 MB download (time, progress, whether it survives locking the phone), seconds per sentence, memory while it runs (not measured), and whether iOS keeps Cache Storage after a week without use.

## Lesson layout: sticky action and pinned question (4 Dec 2026)
- **A sticky element cannot leave its parent.** `position: sticky; bottom` only works while the element's parent box reaches the edge. The Check buttons under word pieces sat inside the pieces block, so with a long question they stayed below the fold. The dock is now a direct child of the recall card (which starts at the top of the lesson).
- **Two sticky elements can slide over each other.** A prompt card pinned to the top and an answer dock pinned to the bottom overlap when the page is scrolled to its end and there is content below the dock. Fix: the prompt is pinned only inside its own block (label, prompt, hook), which ends where the dock starts, and nothing is left below the dock in short viewports.
- **iOS does not shrink the layout viewport for the keyboard,** so `@media (max-height)` does not see it. The keyboard is detected through the VisualViewport API and written as `--kb` (pixels) and `--kb-open` (0 or 1) on the root; CSS that must switch on with the keyboard multiplies with `--kb-open` (for example a huge negative `top` means "not pinned").
- **A sticky element with `z-index` paints its own negative-z-index pseudo-element above its background** (new stacking context), so a "halo" behind a sticky button cannot be made with `::before { z-index: -1 }`.
- `:has()` is used for "a sheet is open → toasts move to the top edge" (Safari 15.4+, Chrome 105+).

To check on the phone: with the keyboard open in a lesson (iPhone Home Screen app and Android), the question stays visible above the answer field and Check stays above the keyboard; after a miss with a memory hook, Next is visible without scrolling; the "Say it" card in a lesson and "Speak" in the reader for Japanese and French (microphone prompt, playback of the own recording next to the model).

## A focused button in a "fixed" dock can scroll the page (learner check S2-7, 7 Dec 2026)
- **`position: fixed` stops being fixed while an ancestor has a `transform`** (the ancestor becomes its containing block). Screens enter with a short transform animation (`lw-screen-in`), so during that animation the bottom dock (`.j-dock`) sits at the end of the screen, not at the bottom of the viewport. React's `autoFocus` calls a plain `focus()`, which then scrolled the page down to the button — the place screen opened scrolled (seen in Chromium at 412 × 500; it depends on whether the focus lands before or after the route's scroll reset, so it was not reproducible every time). Fix: docked buttons take focus with `focus({ preventScroll: true })` through the `focusOnMount` callback ref (`apps/web/src/ui/components/focusOnMount.ts`), never `autoFocus`.
- **A screen that replaces another inside the same route keeps the old scroll position** (learner check round 6, N2, 9 Dec 2026). The scroll reset runs on a route change only (`bootstrap.ts`). The end of a lesson (stamp moment, first-lesson finish) replaces the last card without a route change, so on a short screen (320 × 568, Chromium) it opened 48 px down, with the "Back in …" heading out of sight; the cause was not the docked button's focus (that already used `preventScroll`). Fix: `Nav.toTop()` (composition root: `window.scrollTo(0, 0)`), called by the lesson when it reaches its end. Test: `apps/web/e2e/small-screen.spec.ts`.

To check on the phone: open a place you have visited before from the Journal (and finish a lesson to its stamp) — both screens start at the top.

## Built-in on-device AI (Chrome Prompt API) per platform (9 Dec 2026, ADR-0066)
- **Feature-detect only.** The API is the `LanguageModel` global (`availability()` → `unavailable` / `downloadable` / `downloading` / `available`, `create()`, `session.prompt()`); an older origin-trial shape was `ai.languageModel.capabilities()` (`readily` / `after-download` / `no`). Safari/iOS (incl. Home Screen apps) and Firefox have neither: the switch shows "Not available on this device."
- **`create()` on a `downloadable` model starts the browser's multi-gigabyte model download** (and may need a user gesture). The adapter therefore never calls `create()` unless the model is `available`, except in `download()`, which only runs from a tap.
- **Playwright's Chromium exposes `LanguageModel` and reports `downloadable`** (found 9 Dec 2026), contrary to the assumption that test browsers have no model. A feature button then shows "Get on-device AI first?" instead of the offline path. e2e tests call `hideBuiltInAi(page)` (also inside `mockProviders`) or mock the model with an init script; no test may tap the real "Get on-device AI".
- To check on the owner's devices: Chrome desktop with the model (download time, answer time for writing feedback, quality of JSON answers), Android Chrome (availability), iPhone (absent, offline paths unchanged).

## Reward sounds and the iOS audio context (16 Dec 2026, ADR-0080)
- **iOS (Safari and Home Screen apps) only unlocks Web Audio inside a user gesture.** An `AudioContext` created or resumed in a timer (for example after waiting for the target-language voice to finish) can stay `suspended` and play nothing. `WebSfx.play()` therefore creates and resumes the context synchronously when it is called (the Check tap) and defers only the notes; `play()` from an effect without a tap (the finish "complete" chime) relies on the context already unlocked by an earlier answer in the lesson.
- **A chime that waits for the voice must not play late.** Waiting is capped at ~1.5 s, and a newer cue or `Sfx.cancel()` (called when the lesson moves to the next card) drops a waiting one (generation counter; unit test with fake timers in `packages/providers/test/sfx.test.ts`). Before, a chime could wait ~5 s and sound over the next card or a miss.
- **Open, check on the iPhone (Home Screen app) — not yet verified on a device:** the first right answer of a lesson plays its chime after a clip; the chime still plays after the screen was locked and unlocked mid-lesson (the context may go `interrupted`, not `suspended`); the finish chime plays; with the mute switch on, nothing plays (Web Audio follows the ringer switch on iOS).

## Lesson cards: animations inside a closed `<details>`; the card sting on iOS (17 Dec 2026, ADR-0082)
- **Chromium never advances a CSS animation inside a closed `<details>`** (its content is skipped from rendering), so the animation's `finished` promise never settles. The e2e `axe()` helper waits for all finite animations before it measures, and hung until the test timed out (`word-details.spec.ts`, "es lesson …"). Rule: animate a fold-out's content only under `details[open]` (see `.fb-more[open] > .stack` in `tasks.css`).
- **Open, check on the iPhone (Home Screen app) — not yet verified on a device:** the card sting is started from the card change (a React effect right after the "Next" tap, not inside the tap handler itself). It uses the same `wake()` path as the reward chime, which keeps the context alive once a gesture unlocked it. Check that the sting is heard on card 2, after the screen was locked and unlocked, and that it never sounds over the target-language voice.

## Chromium: CSS animations inside a closed `<details>` never finish (18 Dec 2026, ADR-0090)
Chromium renders a closed `<details>`' content as "content-visibility: hidden" (skipped, not `display: none`), so a CSS
entry animation on an element inside it starts but is never advanced: its `finished` promise stays pending. The e2e
axe helper waits for all finite animations, so a page with such a folded "More" hung axe until the test timed out
(romaji-jmdict, word-details on the JA opener). Fix: `.card-more:not([open])` switches animations off for its content
(`features/session/tasks.css`). Any new disclosure that hides animated content should do the same.

## Downloadable language models: runtime and test-environment quirks (22 Dec 2026, ADR-0095)
- **Headless Chromium here has WebGPU only through the software renderer (swiftshader) and no `shader-f16`**, so the
  16-bit (q4f16) builds cannot run in CI or in this sandbox; the app then shows those rows as "Not possible" (reason
  `no-f16`) unless the model has a 32-bit build. Software WebGPU is very slow: a real generation test there measures
  almost nothing about a phone or a real graphics chip.
- **The 4-bit embedding table uses `GatherBlockQuantized`, which the WebAssembly (CPU) runtime of onnxruntime-web
  1.31.1 does not implement** (for the 4-bit and the 8-bit `embed_tokens` files alike). A CPU-only route for these
  Qwen3.5 builds therefore does not exist; the catalogue has no `wasm` build.
- **transformers.js asks for `config.json` and the tokeniser files at revision `main`, ignoring the pinned revision.**
  The worker's cache `match` rewrites any revision segment to the pinned one; without it the offline guard
  (`network-blocked`) fires.
- **The WebGPU bundle of onnxruntime-web loads `ort-wasm-simd-threaded.asyncify.{mjs,wasm}`, not the `jsep` files**
  (28.7 MB). Both are copied from the app's own site into the runtime cache bucket and handed to the runtime as blob/
  bytes, so nothing of the runtime is fetched while a model runs.
- **A Playwright incognito context fails `cache.put` of large files ("Unexpected internal error")**; use a persistent
  context (and enough free disk) for download tests. The store reports such a failure as "not enough space" when free
  space is low, otherwise as an unknown error with the browser's message.
- **No browser event signals memory pressure**; unloading uses idle (3 min), background (60 s), out-of-memory errors
  and lost GPU device.
- **Open, check on devices:** download and one chat on a desktop Chrome with a real GPU, an Android phone with 8 GB, and
  that iPhone/iPad shows "Not possible"; the Hugging Face CDN host (`us.aws.cdn.hf.co`) may differ by region.

## Hosted content, the preview server and the service worker (22 Dec 2026, ADR-0097)
- `vite preview` takes `base` from the environment too: start it with `VITE_BASE=/lingua-worlds/` like the build, otherwise every `/lingua-worlds/…` file answers with the HTML fallback and the page crashes before it renders (looks like "Target crashed" in Playwright).
- Workbox `globPatterns` include `.json`: the hosted sentence pieces (`content/**`) and the recordings lists must be in `globIgnores`, or the install downloads the whole course. `cleanupOutdatedCaches` does not remove a runtime cache that was renamed: `trimLightCaches` deletes `lingua-worlds-pack-content` on start.
- A page the service worker does not control yet (the very first visit) fills no runtime cache: measure and test a returning visit (`serviceWorker.ready`, then reload).
- The leave guard of a running lesson answers in-app hash changes only; a test that must leave a lesson navigates through `about:blank`.

- **WebGL canvas under a sticky bar (22 Dec 2026, Chromium with software rendering).** When the opaque sticky top bar covers part of the 3D stage, the compositor skips the covered part
  and shows a black strip of the same height at the *bottom* of the canvas. Not a drawing fault (redrawing does not help). `.stage { opacity: 0.999 }` takes the stage out of the occlusion
  culling and the strip is gone. Seen in headless Chromium (SwiftShader) only; phones with a GPU were not checked.
