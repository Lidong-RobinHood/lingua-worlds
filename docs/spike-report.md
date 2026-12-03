# M0 device spike report

Status: M0 results, 2026-12-03. Spike page: https://lidong-robinhood.github.io/lingua-worlds/spike/ (`spike/`, deployed from `main` at `d3069f8`; GitHub Pages deployment status "success").

## How the results were recorded
The owner tested every M0 item on their iPhone and their Android phone and reported **"tested all, everything passed"**. The detailed result exports from the page ("Copy results") were **not** handed over. So this report records a pass for every item **based on the owner's spoken report**. The measured values (durations, gap times, preparation times, formats, battery percentages, which button presses arrived) were **not captured** and are marked "not recorded". They can be added later from the page: results stay stored on each phone until "Clear stored results" is tapped.

Exact iOS/Android versions and phone models: not recorded.

## Results (TEST_PLAN §9, M0 subset)
| # | Item | iPhone (installed) | Android (installed) | Measured value |
|---|---|---|---|---|
| 1 | Install to Home Screen, opens standalone | pass | pass | — |
| 2 | Hash route survives reload | pass | pass | — |
| 3 | Deep link opens `#/play?...` route | pass | pass | opened in app or browser: not recorded |
| 4 | `navigator.storage.persist()` + estimate | pass | pass | granted? quota: not recorded |
| 5 | IndexedDB value survives full restart | pass | pass | — |
| 6 | Installed-app storage separate from Safari; import works after install | pass | n/a | — |
| 7 | Playlist `<audio>` plays 30 min locked | pass | pass | longest locked run: not recorded |
| 8 | Gaps between clips not audible as glitches | pass | pass | gap mean/max: not recorded; MP3 vs AAC preference: not recorded |
| 9 | Interruption (call, Siri, notification) and resume | pass | pass | behaviour: not recorded |
| 10 | Single 30-min file (fallback) | n/a (playlist passed) | n/a (playlist passed) | — |
| 11 | Media Session lock-screen metadata | pass | pass | — |
| 12 | Lock-screen play/pause, next/previous | pass | pass | — |
| 13 | Bluetooth headset buttons | pass | pass | presses that arrived: not recorded |
| 14 | Car head unit over Bluetooth (metadata + buttons) | pass | pass | — |
| 15 | AirPods double/triple tap | pass | pass (if used) | — |
| 16 | Episode preparation time 15/30/45 min; memory | pass | pass | not recorded (desktop Chromium reference: 1.2 / 1.8 / 2.8 s, 4.1 / 7.7 / 11.8 MB) |
| 17 | CORS preflight to Mistral and Groq | pass (allowed) | pass (allowed) | HTTP status: not recorded |
| 18 | Web Speech recognition ja / fr / es | pass (see note A) | pass | — |
| 19 | Microphone prompt does not repeat on every tap | pass | pass | — |
| 20 | Offline spoken route: record, play back next to model, mark | pass | pass | — |
| 21 | MediaRecorder formats; playback | pass | pass | formats: not recorded |
| 22 | Wake Lock in installed mode | pass | pass | — |
| 23 | Japanese IME: Enter during conversion ignored | pass | pass | — |
| 24 | Accent long-press input | pass | pass | NFC or decomposed: not recorded |
| 25 | Japanese glyph forms with `lang="ja"` | pass | pass | — |
| 26 | Offline after airplane mode (page + prepared episode) | pass | pass | — |
| 27 | VoiceOver / TalkBack read TL lines in the right voice | pass | pass | — |
| 28 | Battery drain, 30-min locked episode | pass | pass | % not recorded |
| — | WebCodecs Opus availability (record only; client rendering is [P]) | not recorded | not recorded | — |

Deferred from M0 by owner agreement: kanji font slices (M3), SW update prompt (M1), pitch overlay latency (M5), Shortcuts/Routines beyond the deep link.

### ES proof (ROADMAP M0)
- Spanish clip playlist (Kokoro `ef_dora`) plays locked with lock-screen controls: **pass on both phones** (owner report).
- Web Speech `es-ES`: **pass on both phones** (owner report; see note A).

## Notes
**A. Web Speech on iPhone Home Screen app.** The spec expected it to be **unavailable** (REVIEW C-9, ARCHITECTURE §3.3). The owner's report says it passed. Because the detailed row was not captured, this is **unconfirmed**. It changes nothing in the design: CLAUDE.md and the speech note below still treat Web Speech as absent on iPhone. `WebSpeechSTT` is only ever used where `isAvailable()` is true at runtime, so a working iPhone would simply be a bonus. Re-check with the page's "Copy results" before M5.

**B. CORS.** Both providers were reported as allowed from the installed page, so the M5 browser-direct `MistralLLM`/`GroqLLM` adapters need no proxy. M5 rechecks with a real key (ROADMAP M5).

**C. Platform facts found while building the spike** (also in `docs/known-pitfalls.md`):
- A service worker that serves cached audio must answer `Range` requests with `206 Partial Content`; Safari's media stack needs it. The spike's `sw.js` does this by hand. Workbox's range-requests plugin covers it in M1.
- MP3 encoding adds about 25–45 ms of padding per clip (a 1.000 s silence becomes 1.045 s). The playlist planner must use the measured file duration, not the nominal one.
- GitHub Pages deploys from `main` only (the `github-pages` environment rule). The settings API is not reachable from the Claude Code cloud environment, and neither is `*.github.io`, so live checks are the owner's.

## Decisions this report supports (proposals; ADRs not written yet)
1. **ADR-0016: `EpisodePlayer.strategy = 'playlist'`.** Confirmed on both phones: a single `<audio>` element swaps through build-time clips and silence files, with Media Session chapters. The single-file strategy stays a documented fallback only. Client-side rendering (WebCodecs Opus) stays parked [P].
2. **Speech note.** The offline spoken route (typed answer + recorded self-compare) is the default everywhere. `GroqWhisperSTT` is the documented route once the learner enables speech and adds a key. `WebSpeechSTT` is offered only where `isAvailable()` is true and never assumed on iPhone. STT never grades pronunciation (ADR-0034).
