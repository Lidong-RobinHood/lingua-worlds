#!/usr/bin/env bash
# Builds the whole static site into _site/ (ADR-0060): the app at SITE_BASE, the M0 spike at SITE_BASE/spike/,
# built packs and the on-device speech model at SITE_BASE/packs/. Used by the Vercel build (SITE_BASE=/);
# GitHub Pages still builds in .github/workflows/deploy.yml (SITE_BASE=/lingua-worlds/).
set -euo pipefail
BASE="${SITE_BASE:-/}"
cd "$(dirname "$0")/../.."
pnpm install --frozen-lockfile
VITE_BASE="$BASE" pnpm build
(cd spike && pnpm install --frozen-lockfile --ignore-workspace && VITE_BASE="${BASE}spike/" pnpm build)
pnpm speech:fetch
rm -rf _site && mkdir -p _site/spike
cp -r apps/web/dist/. _site/
cp -r spike/dist/. _site/spike/
if [ -d packs-dist ]; then mkdir -p _site/packs && cp -r packs-dist/. _site/packs/; fi
