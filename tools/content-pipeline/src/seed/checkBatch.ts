// `node tools/content-pipeline/src/seed/checkBatch.ts <pack> <NN>`: the assemble QC (Q1 schema, Q3, Q13, Q20, Q21,
// Q22, Q14 inside the batch) for one generated/<pack>/s1-batch-NN.json, plus the batch's cues file
// (cues-batch-NN.json: a pattern and an en/de/zh meaning per grammar unit, ADR-0059). Used while filling the level
// batches (owner, 9 Dec 2026) so each batch is clean before assemble runs over everything. Exit 1 on a blocker.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { grammarOf, lexiconOf } from '../lib/curriculum.ts';
import { generatedDir } from '../lib/paths.ts';
import { q13, q14, q20, q21, q22, q3, type Finding } from '../qc/checks.ts';
import { s1OutputSchema } from '../qc/schemas.ts';
import { SEED_SLICES } from './slices.ts';

const [pack = '', nn = ''] = process.argv.slice(2);
const def = SEED_SLICES[pack];
if (!def) throw new Error(`unknown pack ${pack}`);
const n = nn.padStart(2, '0');
const file = resolve(generatedDir(pack), `s1-batch-${n}.json`);
const prompt = readFileSync(resolve(generatedDir(pack), `s1-batch-${n}.prompt.md`), 'utf8');
const want = [...prompt.matchAll(/"unitId": "([^"]+)"/g)].map((m) => m[1]!);
const g = new Map(grammarOf(def.lang).map((i) => [i.id, i]));
const l = new Map(lexiconOf(def.lang).entries.map((e) => [e.id, e]));
const findings: Finding[] = [];
const parsed = s1OutputSchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
if (!parsed.success) {
  console.log(parsed.error.issues.slice(0, 10).map((i) => `Q1 ${i.path.join('.')}: ${i.message}`).join('\n'));
  process.exit(1);
}
const got = new Map(parsed.data.units.map((u) => [u.unitId, u.contexts]));
for (const id of want) {
  const ctx = got.get(id);
  const gi = g.get(id);
  if (gi) findings.push(...q21(gi));
  if (!ctx) {
    findings.push({ check: 'Q22', severity: 'blocker', unitId: id, message: 'missing from the batch' });
    continue;
  }
  findings.push(...q22(id, ctx), ...q20(id, ctx, def.supportLanguages), ...q13(id, ctx), ...q3({ id, ...(gi ? { grammar: gi } : { lexeme: l.get(id)! }) }, ctx));
}
for (const id of got.keys()) if (!want.includes(id)) findings.push({ check: 'Q1', severity: 'blocker', unitId: id, message: 'not in this batch prompt' });
findings.push(...q14(want.flatMap((id) => (got.get(id) ?? []).map((c) => ({ unitId: id, text: c.text })))));
const cuesFile = resolve(generatedDir(pack), `cues-batch-${n}.json`);
const grammarIds = want.filter((id) => g.has(id));
if (grammarIds.length) {
  if (!existsSync(cuesFile)) findings.push({ check: 'cues', severity: 'blocker', itemId: `cues-batch-${n}.json`, message: 'missing' });
  else {
    const cues = JSON.parse(readFileSync(cuesFile, 'utf8')) as Record<string, { p?: string; m?: Record<string, string> }>;
    for (const id of grammarIds) {
      const c = cues[id];
      if (!c?.p || !def.supportLanguages.every((x) => c.m?.[x]?.trim())) findings.push({ check: 'cues', severity: 'blocker', unitId: id, message: 'needs p and m.en/de/zh' });
    }
  }
}
for (const f of findings) console.log(`${f.severity.padEnd(7)} ${f.check} ${f.unitId ?? f.itemId ?? ''} ${f.message}`);
const blockers = findings.filter((f) => f.severity === 'blocker').length;
console.log(`${pack} batch ${n}: ${want.length} units, ${blockers} blockers, ${findings.length - blockers} warnings`);
process.exit(blockers ? 1 : 0);
