// ADR-0104: serves every pack's guide portrait files (packages/packs/<lang>/portrait/*.webp, names carry a content hash) at
// `portraits/<lang>/<file>`, outside the start-up code and the install precache (the call screen fetches them when a call opens; the service
// worker keeps them in a small runtime cache). Build: emitted unchanged. Dev: served from the packs.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

const FILE = /^[a-z0-9]+-[0-9a-f]{10}\.webp$/;

function portraits(packsDir: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const lang of readdirSync(packsDir)) {
    const dir = join(packsDir, lang, 'portrait');
    if (lang.startsWith('_') || !existsSync(dir)) continue;
    const files = readdirSync(dir).filter((f) => FILE.test(f)).sort();
    if (files.length) out.set(lang, files);
  }
  return out;
}

export function packPortraitsPlugin(packsDir: string): Plugin {
  return {
    name: 'lw-pack-portraits',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = /\/portraits\/([^/]+)\/([^/?]+)/.exec(req.url ?? '');
        if (!m) return next();
        const [, lang, file] = m as unknown as [string, string, string];
        if (!portraits(packsDir).get(lang)?.includes(file)) return next();
        res.setHeader('Content-Type', 'image/webp');
        res.end(readFileSync(join(packsDir, lang, 'portrait', file)));
      });
    },
    generateBundle() {
      for (const [lang, files] of portraits(packsDir)) for (const f of files) this.emitFile({ type: 'asset', fileName: `portraits/${lang}/${f}`, source: readFileSync(join(packsDir, lang, 'portrait', f)) });
    },
  };
}
