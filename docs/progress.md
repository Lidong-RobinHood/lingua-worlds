# Progress

## 2026-12-03 — M0 device spike built (work/m0)
**What changed.** A throwaway test page in `spike/` checks what a web app can do on your phones: installing to the Home Screen, keeping data, background audio with the screen locked (clip-by-clip playlist versus one long file), lock-screen and headset buttons, keeping the screen on, recording yourself, speech recognition, Japanese and accent typing, and whether the browser may call Mistral and Groq. The Spanish test clips were made with the free Kokoro voice (Apache-2.0, recorded in `licence-ledger.csv`). `.github/workflows/deploy.yml` publishes the page to `https://lidong-robinhood.github.io/lingua-worlds/spike/` once `work/m0` is merged into `main`.
**How to try it.** After the deploy, open the link on your iPhone (Safari) and Android phone (Chrome), add it to the Home Screen, work through the cards and tap "Copy results".

- Done: spike page, Spanish audio, deploy workflow, licence row.
- Device tests: the owner reported every M0 item passed on both phones (measured values not captured). `docs/spike-report.md` and `docs/known-pitfalls.md` were written from that report.
- ADRs approved by the owner and written: `docs/decisions/ADR-0016-episode-player-playlist.md` (playlist player) and `ADR-0034-speech-grading.md` (incl. the speech note). The other ADR files follow in M1.
- Next 3 tasks: merge `work/m0` into `main` (owner approval) to close M0; start M1 with the pnpm workspace + CI; keep the spike online at `/spike/` in the M1 deploy.
- Open questions: Web Speech on the iPhone Home Screen app reported as passed although the spec expects it to be unavailable (unconfirmed, re-check before M5); training-data credits for Kokoro (model card unreachable from the build environment; check before packs use Kokoro audio).

## 2026-12-03 — M1 started (work/m1)
**What changed.** M0 is closed and deployed. M1 began with the project skeleton: a pnpm workspace with all packages, strict TypeScript, lint rules that block language literals, browser APIs in the engine and non-deterministic time/randomness, architecture rules (dependency-cruiser), CI (all gates + WebKit/Chromium end-to-end tests + secret scan) and the Pages deploy (app at `/lingua-worlds/`, spike still at `/spike/`). The curriculum schema is copied verbatim and a generated Zod validator checks the JA/FR/ES curriculum files. The engine now has its data types, ports, the FSRS scheduler wrapper (ALGORITHMS §1), the evidence/rating rules (§3: derived ratings, response-time classes, misconception and over-confidence checks) and the replay service that rebuilds card state from the review log; property tests check replay equality and the scheduler limits.
**How to try it.** Nothing visible yet; `pnpm test` and `pnpm test:prop` run the engine tests.

- Next 3 tasks: storage (Dexie repositories, request log, key vault, backup), seed content (JA/FR/ES) with your check of 10 items per language and the floor starter set, then the first screens (onboarding, Home, recall card, Settings).
- Open questions: (1) JA grammar `priority: "V"` is outside the schema (fix data or widen schema?). (2) ALGORITHMS §3 test list says a 20 s short typed answer is "normal", but the §3.2 formula gives "slow" with the cold-start numbers; I followed the formula. (3) Over-confidence alert: I check it only once 100 answers exist (not earlier).
