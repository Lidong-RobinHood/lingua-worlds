# Progress

## 2026-12-03 — M0 device spike built (work/m0)
**What changed.** A throwaway test page in `spike/` checks what a web app can do on your phones: installing to the Home Screen, keeping data, background audio with the screen locked (clip-by-clip playlist versus one long file), lock-screen and headset buttons, keeping the screen on, recording yourself, speech recognition, Japanese and accent typing, and whether the browser may call Mistral and Groq. The Spanish test clips were made with the free Kokoro voice (Apache-2.0, recorded in `licence-ledger.csv`). `.github/workflows/deploy.yml` publishes the page to `https://lidong-robinhood.github.io/lingua-worlds/spike/` once `work/m0` is merged into `main`.
**How to try it.** After the deploy, open the link on your iPhone (Safari) and Android phone (Chrome), add it to the Home Screen, work through the cards and tap "Copy results".

- Done: spike page, Spanish audio, deploy workflow, licence row.
- In progress: device tests on both phones (owner).
- Next 3 tasks: write `docs/spike-report.md` from the results; propose ADR-0016 (episode player) and the speech note; start M1.
- Open questions: training-data credits for Kokoro (model card unreachable from the build environment; check before packs use Kokoro audio).
