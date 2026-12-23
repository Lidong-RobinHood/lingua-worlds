// ADR-0102: the conversation threads of each pack are hosted as small static files of the app's own site, fetched when a topic comes
// near (never precached, never installed): `chat/<lang>/index.json` (openers and the thread list) and `chat/<lang>/<name>.<hash>.json`
// (a topic file, at most 60 KB). The hash is part of the name, so a file never changes under its address. Source: packs/<lang>/content/threads/*.json
// (pretty, for writers); the build emits them compact. Dev: served from the packs.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { buildThreadIndex, type RawThreadFile, type ThreadIndex } from '../../../packages/core/src/tutor/threads';

interface Built {
  index: ThreadIndex;
  files: Map<string, string>;
}

function supportOf(packDir: string): string[] {
  try {
    const m = /supportLanguages:\s*(\[[^\]]*\])/.exec(readFileSync(join(packDir, 'src/manifest.ts'), 'utf8'))?.[1];
    if (m) return JSON.parse(m.replace(/'/g, '"')) as string[];
  } catch {
    /* default below */
  }
  return ['en', 'de', 'zh'];
}

export function buildPackThreads(packsDir: string): Map<string, Built> {
  const out = new Map<string, Built>();
  for (const lang of readdirSync(packsDir)) {
    const dir = join(packsDir, lang, 'content/threads');
    if (lang.startsWith('_') || !existsSync(dir)) continue;
    const names = readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort();
    if (!names.length) continue;
    const files = new Map<string, string>();
    const list = names.map((n) => {
      const body = JSON.stringify(JSON.parse(readFileSync(join(dir, n), 'utf8')) as RawThreadFile);
      const file = `${n.slice(0, -5)}.${createHash('sha256').update(body).digest('hex').slice(0, 10)}.json`;
      files.set(file, body);
      return { file, raw: JSON.parse(body) as RawThreadFile, bytes: Buffer.byteLength(body) };
    });
    out.set(lang, { index: buildThreadIndex(lang, supportOf(join(packsDir, lang)), list), files });
  }
  return out;
}

export function packThreadsPlugin(packsDir: string): Plugin {
  return {
    name: 'lw-pack-threads',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = /\/chat\/([^/]+)\/([^/?]+)/.exec(req.url ?? '');
        if (!m) return next();
        const [, lang, file] = m as unknown as [string, string, string];
        const b = buildPackThreads(packsDir).get(lang);
        const body = file === 'index.json' ? (b ? JSON.stringify(b.index) : undefined) : b?.files.get(file);
        if (!body) return next();
        res.setHeader('Content-Type', 'application/json');
        res.end(body);
      });
    },
    generateBundle() {
      for (const [lang, b] of buildPackThreads(packsDir)) {
        this.emitFile({ type: 'asset', fileName: `chat/${lang}/index.json`, source: JSON.stringify(b.index) });
        for (const [file, body] of b.files) this.emitFile({ type: 'asset', fileName: `chat/${lang}/${file}`, source: body });
      }
    },
  };
}
