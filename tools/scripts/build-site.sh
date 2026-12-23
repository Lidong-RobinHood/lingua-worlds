#!/usr/bin/env bash
# Builds the whole static site into _site/ (ADR-0060): the app at SITE_BASE, the M0 spike at SITE_BASE/spike/,
# built packs and the on-device speech model at SITE_BASE/packs/. SITE_OUT (default _site) is the folder that holds
# SITE_BASE; the Vercel build uses SITE_BASE=/lingua-worlds/ and SITE_OUT=_vercel/lingua-worlds so the files sit at
# the same sub-path the main site rewrites to. GitHub Pages still builds in .github/workflows/deploy.yml.
set -euo pipefail
BASE="${SITE_BASE:-/}"
OUT="${SITE_OUT:-_site}"
cd "$(dirname "$0")/../.."
pnpm install --frozen-lockfile
VITE_BASE="$BASE" pnpm build
(cd spike && pnpm install --frozen-lockfile --ignore-workspace && VITE_BASE="${BASE}spike/" pnpm build)
pnpm speech:fetch
rm -rf "$OUT" && mkdir -p "$OUT/spike"
cp -r apps/web/dist/. "$OUT/"
cp -r spike/dist/. "$OUT/spike/"
if [ -d packs-dist ]; then mkdir -p "$OUT/packs" && cp -r packs-dist/. "$OUT/packs/"; fi
