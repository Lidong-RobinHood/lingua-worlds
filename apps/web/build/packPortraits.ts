// ADR-0104/0106: serves every pack's guide portrait files (packages/packs/<lang>/portrait/*.webp, names carry a content hash) at
// `portraits/<lang>/<file>` and the place posters (packages/packs/<lang>/picture/) at `pictures/<lang>/<file>`, outside the start-up code and the install precache (the call screen fetches them when a call opens; the service
// worker keeps them in a small runtime cache). Build: emitted unchanged. Dev: served from the packs.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

const FILE = /^[a-z0-9]+-[0-9a-f]{10}\.webp$/;

/** folder in the pack → folder on the site */
const KINDS = { portrait: 'portraits', picture: 'pictures' } as const;

/** site path → file on disk */
function hostedPictures(packsDir: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const lang of readdirSync(packsDir)) {
    if (lang.startsWith('_')) continue;
    for (const [folder, site] of Object.entries(KINDS)) {
      const dir = join(packsDir, lang, folder);
      if (existsSync(dir)) for (const f of readdirSync(dir).filter((x) => FILE.test(x)).sort()) out.set(`${site}/${lang}/${f}`, join(dir, f));
    }
  }
  return out;
}

export function packPortraitsPlugin(packsDir: string): Plugin {
  return {
    name: 'lw-pack-portraits',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = /\/((?:portraits|pictures)\/[^/]+\/[^/?]+)/.exec(req.url ?? '')?.[1];
        const file = path ? hostedPictures(packsDir).get(path) : undefined;
        if (!file) return next();
        res.setHeader('Content-Type', 'image/webp');
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      for (const [fileName, file] of hostedPictures(packsDir)) this.emitFile({ type: 'asset', fileName, source: readFileSync(file) });
    },
  };
}
