// `pnpm chat:check <lang> [--fast]` (validator of the conversation threads) and `pnpm chat:try <lang> <file>` (runs a list of learner lines
// through the real engine and prints the talk). ADR-0102. The engine is TypeScript: it is loaded through Vite's SSR loader.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [cmd, lang, ...rest] = process.argv.slice(2);
if (!['check', 'try'].includes(cmd ?? '') || !lang || (cmd === 'try' && !rest[0])) {
  console.error('usage: pnpm chat:check <lang> [--fast]\n       pnpm chat:try <lang> <file>');
  process.exit(2);
}
const root = resolve(import.meta.dirname, '../..');
const req = createRequire(resolve(root, 'apps/web/package.json'));
const { createServer } = await import(pathToFileURL(req.resolve('vite')).href);
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
let code = 1;
try {
  const mod = await server.ssrLoadModule('/tools/chat/chatTools.ts');
  code = cmd === 'check' ? await mod.check(lang, rest.includes('--fast')) : await mod.trySession(lang, rest[0]);
} finally {
  await server.close();
}
process.exit(code);
