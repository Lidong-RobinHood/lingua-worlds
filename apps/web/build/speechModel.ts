// ADR-0055: on the deployed site the on-device speech model lives at `packs/speech/<model>/` next to the app
// (copied from `packs-dist/` by the deploy job). This plugin serves the same path from `packs-dist/speech/` in
// `pnpm dev` and `pnpm preview`, so the download can be tried locally after `pnpm speech:fetch`. Nothing is
// added to the build: the model is never part of the app bundle or the precache.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';
import type { Connect, Plugin } from 'vite';

const TYPES: Record<string, string> = { json: 'application/json', onnx: 'application/octet-stream' };

export function speechModelPlugin(speechDir: string): Plugin {
  const serve: Connect.NextHandleFunction = (req, res, next) => {
    const m = /\/packs\/speech\/([^?#]+)/.exec(req.url ?? '');
    if (!m) return next();
    const file = normalize(join(speechDir, decodeURIComponent(m[1]!)));
    const ext = file.split('.').pop() ?? '';
    // only model files inside the folder; anything else is a plain 404 (never the app's index.html)
    if (!file.startsWith(speechDir + sep) || !TYPES[ext] || !existsSync(file) || !statSync(file).isFile()) {
      res.statusCode = 404;
      res.end('not found');
      return;
    }
    res.setHeader('Content-Type', TYPES[ext]);
    res.setHeader('Content-Length', statSync(file).size);
    createReadStream(file).pipe(res);
  };
  return {
    name: 'lw-speech-model',
    configureServer(server) {
      server.middlewares.use(serve);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serve);
    },
  };
}
