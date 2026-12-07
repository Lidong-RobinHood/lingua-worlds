# ADR-0055: Speaking — one microphone control, an automatic route per device, on-device recognition

- Status: **Accepted** (owner approved on 4 Dec 2026: include the on-device model, un-parked from the ROADMAP park list in this smaller form, with the `onnxruntime-web` dependency).
- Concerns: ARCHITECTURE §3.3 (STT row), ALGORITHMS §3.1 (spoken route, accuracy check), ADR-0034 (STT never judges pronunciation), ADR-0046 (same-origin pack downloads), PRIVACY_AND_LICENSES §3.4, §5, UI_SPEC §1, §3.8, §10, §11.
- Field report (owner, iPhone): "voice recognition does not work, find a way".

## Why it did not work
1. **No microphone button at all on the iPhone Home Screen app.** The only button (conversation) was hidden unless a speech provider was saved; the only providers were Groq Whisper (needs a key) and the browser's Web Speech, which does not work in iPhone Home Screen apps. The story's speaking scene had no recording at all.
2. **Web Speech adapter:** availability was "the constructor exists" (it does in an iPhone Home Screen app, and then fails); a session that ended without a result left the screen on "Transcribing…" for ever; `start()` ran after awaited work, outside the tap.
3. **Errors were swallowed** into one generic line; a refused microphone was not explained.
4. **Recorder:** when the time limit stopped a recording, the audio was lost; the iPhone's recording (fragmented MP4) was uploaded as it was, named `.m4a`.
5. **CSP:** microphone, media and workers were fine, but `script-src 'self'` blocks WebAssembly, so no on-device model could run.
The Groq request itself (URL, fields, key header) was correct.

## Decision
1. **One control, `SpeakBox`** (`apps/web/src/features/speech`), states idle → listening (live level meter) → working → result; a refused microphone gets plain help with the iPhone Settings path; "Use typing instead" where typing exists. Differences between what was heard and the model line are marked in amber (never red) with the sentence "this is not a pronunciation score". Nothing from this control is graded or counts for mastery (ADR-0034 unchanged; the accuracy check and transcript-sensitive items are untouched).
2. **The route is chosen automatically** (`core/ai/SpeechRoute.ts`, pure, unit-tested) and said in one line:
   - a recogniser the learner switched on and that works here, in this order: their cloud key (Groq Whisper) → the browser's (Web Speech; never in an iPhone Home Screen app) → the on-device model;
   - otherwise, with any microphone: **record → play back next to the model → "Sounded like it / Try again"** (always available, no recognition, nothing leaves the device, never graded);
   - no microphone: say so, offer typing.
   Nothing is switched on silently: Web Speech and Groq still need the learner's switch and the audio consent sheet.
3. **On-device recognition (`whisper-local`)** behind the `STT` port: OpenAI Whisper **base**, 8-bit ONNX export, run by ONNX Runtime Web (WebAssembly, one thread — GitHub Pages cannot send the headers threads need) in a module worker. Our own small log-mel and greedy decoder (`packages/providers/src/ai/whisper`); no transformers.js (it pulls a 700 MB native runtime into the install).
   - **Download only on an explicit tap** in Settings → AI & speech: "Download speech model, about 92 MB, works offline". Progress shown; resumable per file; every file checked against its SHA-256; removable.
   - **Served from our own site** (`/packs/speech/whisper-base-q8/`, same origin, like pack content in ADR-0046): no third-party call at run time, no request-log row because nothing leaves the origin. Stored in Cache Storage `lingua-worlds-speech`. The app does not rely on the service worker for it.
   - **The weights are not committed** (77 MB). `pnpm speech:fetch` downloads a pinned revision from Hugging Face at build time (SHA-256 pinned in the script) into `packs-dist/speech/` (git-ignored); the deploy job runs it (cached) and publishes it with the site. `pnpm dev`/`preview` serve the same folder.
   - CSP gains `'wasm-unsafe-eval'` in `script-src` (WebAssembly only; no `unsafe-eval`).
4. **Groq Whisper:** every recording is re-packed in the browser to a 16 kHz mono WAV before upload (fixes iPhone MP4; also less data: no stereo, no high rate). **Web Speech:** unavailable in iPhone Home Screen apps; ends cleanly when nothing was heard; starts inside the tap.
5. **Start-up size:** all speech adapters, the route facade, the control's strings and the level meter are lazy chunks (`@lw/providers/speech`). Initial JS after the change: 148.4 KB (budget 150).

## Evaluation (4 Dec 2026)
Reference transcripts on 30 pack TTS clips per language (synthetic voices, **not learner speech**), character error rate, 8-bit models, one CPU thread:

| Model | Download | ja | fr | es | Time per clip (native, 1 thread) |
|---|---|---|---|---|---|
| Whisper tiny | 41 MB | 1.34 (unusable) | 0.133 | 0.051 | 1.4–2.3 s |
| **Whisper base** | 77 MB | 0.165 (mostly kanji/kana spelling choices) | 0.072 | 0.039 | 2.4–3.1 s |

Our own decoder gives the same text as the reference on 88 of 90 clips; silence and noise give an empty result. In Chromium (real WebAssembly, this build machine, one thread): 9–11 s for the first 4.5 s sentence (includes loading the model) and 6–8 s for the next. **Phone speed is not measured yet**; expect several seconds per sentence. Whisper small (~250 MB) would be more exact for Japanese but is too large and slow for a phone.

Dependency: `onnxruntime-web` 1.31.1 (MIT): worker chunk 81 KB (28 KB gz, loaded on first use), WebAssembly file 14.8 MB (3.8 MB compressed; downloaded and cached with the model, not precached). Model: Whisper base by OpenAI (MIT; the Hugging Face cards say Apache-2.0), ONNX export by Xenova. Ledger rows `whisper-base-onnx`, `onnxruntime-web`.

## Consequences and limits
- On-device recognition is slower and less exact than Groq, most of all for Japanese; like every recogniser it tidies up what it hears, so it is shown as "You said …", never as a grade.
- The deploy now downloads ~77 MB from Hugging Face once per script change (build time only, cached).
- Shadowing keeps its own record/compare screen (unchanged here).
- Spec text still calls `WhisperWasmSTT` parked (ARCHITECTURE §3.3, PRIVACY §2 table, ROADMAP park list): to be updated when the owner approves.

## Open for the owner
- Approve un-parking on-device recognition and the `onnxruntime-web` dependency (or keep only items 1, 2, 4: remove the Settings card and the deploy step).
- Check on the iPhone (Home Screen app): microphone prompt, self-check playback, the 92 MB download and its speed, time per sentence, whether iOS keeps the model (it may clear Cache Storage of rarely used apps).
- The ONNX Runtime licence file could not be fetched from GitHub in the build environment; the stored text is the standard MIT text — compare before release.

## Addendum (learner check, 4 Dec 2026): speaking where every pack has content
**Found:** the microphone was only in the story's speaking scene and in conversation, and only the Spanish pack has a story season and scenarios — a learner of Japanese or French could not reach a microphone at all.

**Decision (generic, no per-language code):**
1. **"Say it" in a lesson** (`core/session/SayIt.ts`, ALGORITHMS §9.5a). At most once per screen lesson, under a line the learner has just heard (the natural-speed line when it is short enough, else the opening scene line), a small card offers the speaking control: listen, speak, compare. Only at home or at the desk, only with sound on, only when the device has a way to speak. Skipping it is the screen's own Continue (one tap); it adds no screen and no planned time.
2. **"Speak" in the reader.** Every sentence of a sentence-by-sentence text gets a microphone button next to ▶; other texts get "Speak" in the toolbar. It opens a sheet with the line, the model and the speaking control.
3. **Shadowing uses the same control.** Its own recorder and its own Matched / Not yet buttons are gone (this replaces "Shadowing keeps its own record/compare screen" above).
4. **Evidence: none.** Nothing from these three places writes a review event, moves FSRS, or counts for mastery or the speaking track. The speaking track stays what ALGORITHMS §3.1/§8.4 define: S-facet recalls through `typedConfirm`, `selfCompare` or (after the accuracy check) `stt`. A free "say this line" has no card and no checked answer, so there is nothing honest to record.
5. **Immersion floor unchanged.** The screen session's learner-output slot must be `verified` (a graded production, ALGORITHMS §9.1). An ungraded spoken line cannot be that, so the typed production (or the copy-typed echo) stays; "Say it" is extra.
6. **Start-up size.** The control, its strings and the card load on first use (`features/speech/lazy.tsx`); the lesson and reader chunks only carry a small "is there a microphone" hook.
7. The self-check group uses the shared `choice-group` style (no browser-default frame).

**Limits.** In a lesson the offer is usually on the opening scene line, because the packs' natural-speed lines are 9 s and longer (too long to repeat after one hearing; `SAY_IT` = 8 s, 24 tokens). The new-item example is not offered yet (the new-item card is being reworked in parallel). Not tried on a real phone.
