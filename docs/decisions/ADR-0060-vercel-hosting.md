# ADR-0060 — Also host on Vercel (alongside GitHub Pages)

- Status: Accepted (owner request, 9 Dec 2026: "Also host it via vercel")
- Relates to: ADR-0035 (GitHub Pages), ADR-0015 (packs under /packs/), ADR-0055 (speech model under /packs/speech/), ARCHITECTURE §9 (Capacitor-ready: relative URLs, base from env)

## Decision
1. The same static site is also built by Vercel and shown as a sub-page of the owner's main site: **https://lidongliu.vercel.app/lingua-worlds/** (owner, 9 Dec 2026). The app keeps the base path `/lingua-worlds/` (the same as on Pages), so a Vercel build of this repo serves its files under `/lingua-worlds/`; the main site's Vercel project forwards that path to this project with one rewrite: `{ "source": "/lingua-worlds/:path*", "destination": "https://<this project>.vercel.app/lingua-worlds/:path*" }`. Through the rewrite the app, its service worker and its storage live on the main site's origin. GitHub Pages stays as it is (ADR-0035) until the owner decides otherwise.
2. One build script, `tools/scripts/build-site.sh`, assembles the site (`SITE_BASE`, `SITE_OUT`) exactly like the Pages workflow does: the app, the M0 spike under `/spike/`, built packs and the speech model under `/packs/`. `vercel.json` runs it with `SITE_BASE=/lingua-worlds/` into `_vercel/lingua-worlds/` and redirects `/` of this project to `/lingua-worlds/`.
3. Vercel builds from the repository through its own Git integration. No Vercel token or other secret is stored in the repo or in CI (golden rule 9). The owner connects the repository once in the Vercel dashboard; production = `main`. Vercel also makes preview builds of other branches; those addresses are not secret, so they hold nothing personal (all learner data stays on the device anyway).
4. Cache headers: `sw.js` and `index.html` are never cached long (the service worker update prompt keeps working, `registerType: 'prompt'`); hashed `/assets/` files are cached for a year.

## Consequences
- **The main site shares the origin** `lidongliu.vercel.app` with whatever else it shows, like `lidong-robinhood.github.io` on Pages: all storage keeps the `lingua-worlds:` prefix and keys stay encrypted (PRIVACY_AND_LICENSES §3.4).
- **Data does not move between the two addresses.** Each address is its own browser origin, so progress on the Pages app is not visible on the Vercel app. To move, use Me → Backup → export on one and import on the other. The `lingua-worlds:` storage prefix stays (needed: the main site's origin is shared).
- Vercel's Hobby plan is free and meant for personal, non-commercial use — this fits the app as it is today (€0 to run). If the app is ever offered commercially, the plan must be revisited.
- Privacy: like GitHub, Vercel as the host sees the usual request data (IP address, user agent) when the files are downloaded. The app itself still makes no analytics or telemetry calls.
- Vercel builds do not depend on GitHub Actions, so the site can still be deployed when Actions is unavailable. The CI gates (TEST_PLAN §10) still run in GitHub Actions and remain the rule before a merge to `main`.
