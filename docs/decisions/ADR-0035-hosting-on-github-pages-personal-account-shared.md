# ADR-0035: Hosting on GitHub Pages, personal account, shared origin

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0035. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Hosting on GitHub Pages, personal account, shared origin.** The app and its packs are published by `deploy.yml` (GitHub Actions) from the repository `Lidong-RobinHood/lingua-worlds` to `https://lidong-robinhood.github.io/lingua-worlds/` (Vite `base` = `VITE_BASE` = `/lingua-worlds/`, hash routing, packs under `/packs/`). The owner's tracker app lives at another path of the same account, so the origin is shared and the shared-origin rules apply (PRIVACY §3.4: storage prefix `lingua-worlds:` on every IndexedDB database, cache and `localStorage` key — the logical DB names of ADR-0001 stay `core` / `lang-<id>`; encrypted keys; service-worker scope `/lingua-worlds/`; no third-party code on the account's Pages). Alternatives considered: a separate GitHub organisation (own origin), Cloudflare Pages (own origin) and a custom domain. A custom domain can be added later; data moves over by export/import.

## Context / reason
Owner decision (3 Dec 2026): the simplest option, €0, no extra account; the shared-origin risk is contained by the §3.4 rules.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
