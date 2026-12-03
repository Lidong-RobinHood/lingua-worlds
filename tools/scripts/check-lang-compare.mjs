// Second half of `pnpm lint:lang-literals`: grep for `=== 'ja'`-style comparisons and
// per-language branches that a parser rule could miss (e.g. in comments-free switch cases).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['packages/core/src', 'packages/providers/src', 'apps/web/src/features', 'apps/web/src/ui/components', 'apps/web/src/state'];
const CODES = 'ja|fr|es|zh|de|en';
const PATTERNS = [
  new RegExp(`[!=]==?\\s*['"\`](${CODES})(-[A-Za-z]+)?['"\`]`),
  new RegExp(`['"\`](${CODES})(-[A-Za-z]+)?['"\`]\\s*[!=]==?`),
  new RegExp(`case\\s+['"\`](${CODES})(-[A-Za-z]+)?['"\`]\\s*:`),
];
const bad = [];
function walk(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== 'test' && e !== 'fixtures') walk(p); continue; }
    if (!/\.(ts|tsx)$/.test(e) || /\.test\.tsx?$/.test(e)) continue;
    readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
      if (PATTERNS.some((re) => re.test(line))) bad.push(`${p}:${i + 1}: ${line.trim()}`);
    });
  }
}
ROOTS.forEach(walk);
if (bad.length) {
  console.error('Language comparisons found (golden rule 1):\n' + bad.join('\n'));
  process.exit(1);
}
console.log('lang-compare: ok');
