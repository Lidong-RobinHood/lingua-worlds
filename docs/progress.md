# Progress

## 2026-12-03 — M0 device spike built (work/m0)
**What changed.** A throwaway test page in `spike/` checks what a web app can do on your phones: installing to the Home Screen, keeping data, background audio with the screen locked (clip-by-clip playlist versus one long file), lock-screen and headset buttons, keeping the screen on, recording yourself, speech recognition, Japanese and accent typing, and whether the browser may call Mistral and Groq. The Spanish test clips were made with the free Kokoro voice (Apache-2.0, recorded in `licence-ledger.csv`). `.github/workflows/deploy.yml` publishes the page to `https://lidong-robinhood.github.io/lingua-worlds/spike/` once `work/m0` is merged into `main`.
**How to try it.** After the deploy, open the link on your iPhone (Safari) and Android phone (Chrome), add it to the Home Screen, work through the cards and tap "Copy results".

- Done: spike page, Spanish audio, deploy workflow, licence row.
- Device tests: the owner reported every M0 item passed on both phones (measured values not captured). `docs/spike-report.md` and `docs/known-pitfalls.md` were written from that report.
- ADRs approved by the owner and written: `docs/decisions/ADR-0016-episode-player-playlist.md` (playlist player) and `ADR-0034-speech-grading.md` (incl. the speech note). The other ADR files follow in M1.
- Next 3 tasks: merge `work/m0` into `main` (owner approval) to close M0; start M1 with the pnpm workspace + CI; keep the spike online at `/spike/` in the M1 deploy.
- Open questions: Web Speech on the iPhone Home Screen app reported as passed although the spec expects it to be unavailable (unconfirmed, re-check before M5); training-data credits for Kokoro (model card unreachable from the build environment; check before packs use Kokoro audio).
