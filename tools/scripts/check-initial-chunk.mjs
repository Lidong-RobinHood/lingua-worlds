#!/usr/bin/env node
// Keeps the AI code out of the start-up chunk and out of the install precache (ADR-0097, UI_SPEC §10).
// Run after `pnpm build`. Like check:bundle it reads dist/.vite/manifest.json and dist/sw.js; it looks for text that only
// the AI parts contain (cloud adapters, key vault, facade, AI and Reader strings, the model catalogue) in the entry chunk
// and its static imports, and for the on-first-use chunk names in the precache list.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = process.env.DIST ?? join(new URL('../..', import.meta.url).pathname, 'apps/web/dist');
const mfPath = join(DIST, '.vite/manifest.json');
if (!existsSync(mfPath)) {
  console.error('check:initial — run `pnpm build` first (dist/.vite/manifest.json missing).');
  process.exit(1);
}
const mf = JSON.parse(readFileSync(mfPath, 'utf8'));
const entry = Object.keys(mf).find((k) => mf[k].isEntry);
const seen = new Set();
const files = [];
(function visit(k) {
  if (seen.has(k)) return;
  seen.add(k);
  files.push(mf[k].file);
  for (const i of mf[k].imports ?? []) visit(i);
})(entry);
const text = files.map((f) => readFileSync(join(DIST, f), 'utf8')).join('\n');

// text that exists only in the parts that must stay out of start-up
const MARKERS = {
  'cloud adapters (chat/completions)': 'chat/completions',
  'key vault (PBKDF2)': 'PBKDF2',
  'AI facade (download-needed)': 'download-needed',
  'AI screen strings': 'ai.consent.sendsText',
  'Reader strings': 'reader.showTranslation',
  'model catalogue': 'qwen3_5-2b',
};
const bad = [];
for (const [what, marker] of Object.entries(MARKERS)) if (text.includes(marker)) bad.push(`${what} is in the start-up chunk (${marker})`);

// chunks that are cached on first use must not be precached again (keep in step with AI_CHUNKS in apps/web/vite.config.ts)
const sw = readFileSync(join(DIST, 'sw.js'), 'utf8');
const pre = [...sw.matchAll(/url:"([^"]+)"/g)].map((m) => m[1]);
const LATE = /^assets\/(?:aiCompose|aiRuntime|speechFacade|speechAdapters|AiSettings|LocalModels|models|models\.de|models\.zh|localllm|worker)-[^/]+\.(?:js|css)$/;
for (const f of pre) if (LATE.test(f)) bad.push(`${f} is precached (it should be cached on first use)`);

if (bad.length) {
  console.error(`check:initial — ${bad.length} problem(s):\n- ${bad.join('\n- ')}`);
  process.exit(1);
}
console.log(`ok   check:initial — ${files.length} start-up chunk(s), none of the ${Object.keys(MARKERS).length} AI/Reader markers; ${pre.length} precache entries, none on-first-use.`);
