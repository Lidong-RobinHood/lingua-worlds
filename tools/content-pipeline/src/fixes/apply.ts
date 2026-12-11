// `node tools/content-pipeline/src/fixes/apply.ts <pack>` (pnpm content:gloss-fix <pack>): applies
// generated/<pack>/gloss-fixes.json to every JSON file under packages/packs/<pack>/content. Exit 1 when a fix is
// stale (the field holds neither the old nor the new text) or its id is found nowhere.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { applyGlossFixes, type FixReport, type GlossFix } from './glossFixes.ts';

const pack = process.argv[2] ?? '';
if (!pack) throw new Error('usage: apply.ts <pack>');
const file = resolve(generatedDir(pack), 'gloss-fixes.json');
if (!existsSync(file)) {
  console.log(`${pack}: no gloss fixes`);
  process.exit(0);
}
const fixes = JSON.parse(readFileSync(file, 'utf8')) as GlossFix[];
const files: string[] = [];
const scan = (d: string) => {
  for (const n of readdirSync(d)) {
    const p = resolve(d, n);
    if (statSync(p).isDirectory()) scan(p);
    else if (n.endsWith('.json')) files.push(p);
  }
};
scan(resolve(packDir(pack), 'content'));
const report: FixReport = { applied: 0, already: 0, stale: [], seen: new Set() };
const unsafe: string[] = [];
for (const p of files) {
  let text = readFileSync(p, 'utf8');
  const data = JSON.parse(text) as unknown;
  const before = report.applied;
  applyGlossFixes(data, fixes, report);
  if (report.applied === before) continue;
  // edit the text in place so the file keeps its own layout: each due fix must match exactly one `"lang": "old"`
  const due = fixes.filter((f) => text.includes(JSON.stringify(f.old)));
  for (const f of due) {
    const re = new RegExp(`("${f.lang}"\\s*:\\s*)${JSON.stringify(f.old).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g');
    const n = text.match(re)?.length ?? 0;
    if (n === 1) text = text.replace(re, (_m, k: string) => k + JSON.stringify(f.new));
    else if (n > 1) unsafe.push(`${f.id} ${f.lang} (${n} matches in ${p})`);
  }
  if (JSON.stringify(JSON.parse(text)) !== JSON.stringify(data)) unsafe.push(`text edit differs from the parsed fix in ${p}`);
  else writeFileSync(p, text);
}
for (const u of unsafe) console.log(`UNSAFE ${u}`);
const missing = [...new Set(fixes.map((f) => f.id))].filter((id) => !report.seen.has(id));
console.log(`${pack}: ${report.applied} applied, ${report.already} already in place, ${report.stale.length} stale, ${missing.length} not found`);
for (const s of report.stale) console.log(`STALE ${s.id} ${s.field}.${s.lang}: ${s.found ?? '(none)'}`);
for (const id of missing) console.log(`NOT FOUND ${id}`);
process.exit(report.stale.length || missing.length || unsafe.length ? 1 : 0);
