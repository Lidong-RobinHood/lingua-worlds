// `pnpm safety:eval <lang> [--write]` (ADR-0105): trains the safety classifier on tools/safety/data/<lang>*.txt, prints the held-out
// measurement (rules only / classifier only / both) and, with --write, writes packages/packs/<lang>/content/chat/safety.json.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [lang, ...rest] = process.argv.slice(2);
if (!lang) {
  console.error('usage: pnpm safety:eval <lang> [--write]');
  process.exit(2);
}
const root = resolve(import.meta.dirname, '../..');
const req = createRequire(resolve(root, 'apps/web/package.json'));
const { createServer } = await import(pathToFileURL(req.resolve('vite')).href);
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
let code = 1;
try {
  const mod = await server.ssrLoadModule('/tools/safety/safetyTools.ts');
  code = rest.includes('--notslips') ? await mod.listNotSlips(lang, rest.includes('--write')) : await mod.evaluate(lang, rest.includes('--write'));
} finally {
  await server.close();
}
process.exit(code);
