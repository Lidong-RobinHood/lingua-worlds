# M0 device spike (throwaway)

A single test page that checks what a PWA can do on the owner's iPhone and Android phone
(ROADMAP M0, TEST_PLAN §9). It is **not** part of the app monorepo and nothing here is reused in M1.

- Live: https://lidong-robinhood.github.io/lingua-worlds/spike/ (built by `.github/workflows/deploy.yml`).
- Local: `cd spike && pnpm install && pnpm dev` (or `pnpm build && pnpm preview`).
- Cards: install & routing, storage/IndexedDB/export-import, background audio (playlist vs single file)
  with Media Session, Wake Lock, recording + self-compare, Web Speech ja/fr/es, IME/accent input and
  glyphs, CORS to Mistral/Groq (button only, no key), extras. "Copy results" collects everything.
- Shared origin (ADR-0035): localStorage keys, the IndexedDB name and cache names start with
  `lingua-worlds:spike:` / `lingua-worlds:spike`; the service worker scope is the spike folder.
- Audio: `tools/render_audio.py` renders `public/audio/` with Kokoro-82M (Apache-2.0; see
  `licence-ledger.csv`). The 12 Spanish lines are own text.
