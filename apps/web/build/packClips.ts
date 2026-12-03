// Serves every pack's pre-rendered clips at `clips/<lang>/<clipHash>.m4a` plus a `clips/<lang>/index.json` list
// (UI_SPEC §10: no clip table in the start-up bundle; WebClipPlayer loads one pack's list with its content).
// Build: the files are emitted unchanged (their names are already content hashes). Dev: served from the packs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

const CLIP = /^[0-9a-f]+\.m4a$/;

function packClips(packsDir: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const lang of readdirSync(packsDir)) {
    const dir = join(packsDir, lang, 'audio');
    if (lang.startsWith('_') || !existsSync(dir)) continue;
    const files = readdirSync(dir).filter((f) => CLIP.test(f)).sort();
    if (files.length) out.set(lang, files);
  }
  return out;
}

export function packClipsPlugin(packsDir: string): Plugin {
  return {
    name: 'lw-pack-clips',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = /\/clips\/([^/]+)\/([^/?]+)/.exec(req.url ?? '');
        if (!m) return next();
        const [, lang, file] = m as unknown as [string, string, string];
        const clips = packClips(packsDir).get(lang) ?? [];
        if (file === 'index.json') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(clips.map((f) => f.slice(0, -4))));
        } else if (clips.includes(file)) {
          res.setHeader('Content-Type', 'audio/mp4');
          res.end(readFileSync(join(packsDir, lang, 'audio', file)));
        } else next();
      });
    },
    generateBundle() {
      for (const [lang, files] of packClips(packsDir)) {
        this.emitFile({ type: 'asset', fileName: `clips/${lang}/index.json`, source: JSON.stringify(files.map((f) => f.slice(0, -4))) });
        for (const f of files) this.emitFile({ type: 'asset', fileName: `clips/${lang}/${f}`, source: readFileSync(join(packsDir, lang, 'audio', f)) });
      }
    },
  };
}
