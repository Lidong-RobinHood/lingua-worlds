#!/usr/bin/env node
// Performance budgets (UI_SPEC §10) measured on apps/web/dist after `pnpm build`.
// Uses Vite's build manifest (dist/.vite/manifest.json) to tell the entry, its static imports, route chunks
// and pack-content chunks apart. LCP/TTI and Lighthouse scores are measured by Lighthouse CI, not here.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = process.env.DIST ?? join(new URL('../..', import.meta.url).pathname, 'apps/web/dist');
const KB = 1024;
const BUDGET = {
  html: 14 * KB, // HTML + critical CSS (gz)
  initialJs: 150 * KB, // gz
  fonts: 150 * KB, // WOFF2 on first load
  // install without packs. ADR-0097 (owner decision 22 Dec 2026, content stays on the web): the clip lists and the pack code
  // chunks leave the precache (they are fetched with the language a learner opens and kept), so the whole install is the app
  // alone: 1650 KB + the 400 KB/list allowance below was 2850 KB; the app itself is ~1760 KB, budget 1800 KB.
  precache: 1800 * KB,
  // + this per bundled language for its clip list clips/<lang>/index.json (owner decisions 10 Dec 2026: 160 KB;
  // 16 Dec 2026: 400 KB, lists stay precached). The allowance is SUMMED across the bundled languages and checked as one
  // total, not per list: the es list (25k clips ≈ 870 KB) is larger than 400 KB on its own and fits because the ja and
  // fr lists are small.
  perLanguage: 400 * KB,
};

const mfPath = join(DIST, '.vite/manifest.json');
if (!existsSync(mfPath)) {
  console.error('check:bundle — run `pnpm build` first (dist/.vite/manifest.json missing).');
  process.exit(1);
}
const mf = JSON.parse(readFileSync(mfPath, 'utf8'));
const size = (f) => statSync(join(DIST, f)).size;
const gz = (f) => gzipSync(readFileSync(join(DIST, f)), { level: 9 }).length;
const fmt = (n) => `${(n / KB).toFixed(1)} KB`;

// initial = entry + its static imports (transitively) + their CSS
const entryKey = Object.keys(mf).find((k) => mf[k].isEntry);
const seen = new Set();
const js = [];
const css = new Set();
(function visit(k) {
  if (seen.has(k)) return;
  seen.add(k);
  const c = mf[k];
  js.push(c.file);
  for (const s of c.css ?? []) css.add(s);
  for (const i of c.imports ?? []) visit(i);
})(entryKey);

const initialJs = js.reduce((t, f) => t + gz(f), 0);
const critical = gzipSync(readFileSync(join(DIST, 'index.html'))).length + [...css].reduce((t, f) => t + gz(f), 0);

// fonts referenced by the initial CSS
const fontFiles = new Set();
for (const f of css) for (const m of readFileSync(join(DIST, f), 'utf8').matchAll(/url\(([^)]+\.woff2)\)/g)) fontFiles.add(m[1].replace(/^['"]?(\.\/|\/[^)]*?assets\/)?/, 'assets/').replace(/['"]$/, ''));
const fonts = [...fontFiles].filter((f) => existsSync(join(DIST, f))).reduce((t, f) => t + size(f), 0);

// precache list from the generated service worker, minus pack content
const packFiles = new Set(Object.entries(mf).filter(([k]) => /packages\/packs\//.test(k)).map(([, c]) => c.file));
const sw = readFileSync(join(DIST, 'sw.js'), 'utf8');
const pre = [...sw.matchAll(/url:"([^"]+)"/g)].map((m) => m[1]);
const precache = pre.filter((f) => !packFiles.has(f)).reduce((t, f) => t + size(f), 0);
const languages = pre.filter((f) => /^clips\/[^/]+\/index\.json$/.test(f)).length;
const precacheBudget = BUDGET.precache + languages * BUDGET.perLanguage;
const packPre = pre.filter((f) => packFiles.has(f)).reduce((t, f) => t + size(f), 0);

const rows = [
  ['HTML + critical CSS (gz)', critical, BUDGET.html],
  ['Initial JS (gz)', initialJs, BUDGET.initialJs],
  ['Fonts on first load', fonts, BUDGET.fonts],
  [`Precached install (no packs, ${languages} clip lists)`, precache, precacheBudget],
];
let fail = 0;
for (const [name, v, b] of rows) {
  const ok = v <= b;
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'OVER'} ${name.padEnd(40)} ${fmt(v).padStart(10)} / ${fmt(b)}`);
}
console.log(`info pack content in precache: ${fmt(packPre)} (not budgeted: packs are user-chosen downloads)`);
if (fail) {
  console.error(`check:bundle — ${fail} budget(s) exceeded (UI_SPEC §10).`);
  process.exit(1);
}
console.log('check:bundle — all budgets met.');
