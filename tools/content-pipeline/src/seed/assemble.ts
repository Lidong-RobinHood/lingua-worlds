// `node src/seed/assemble.ts <pack>`: QC (Q1, Q3, Q13, Q14, Q20, Q21, Q22) over generated/<pack>/*, then writes
// packages/packs/<pack>/content/seed/{units,contexts}.json and content/floor/*.json, plus reports/<pack>-seed.json.
// Exit code 1 when any blocker remains (nothing is written then).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { grammarOf, lexiconOf, loadJson } from '../lib/curriculum.ts';
import { PIPELINE, generatedDir, packDir } from '../lib/paths.ts';
import { coverageAt, q13, q14, q20, q21, q22, q3, type Finding } from '../qc/checks.ts';
import { floorOutputSchema, s1OutputSchema, type S1Context } from '../qc/schemas.ts';
import { SEED_SLICES } from './slices.ts';

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (!def) throw new Error(`unknown pack ${pack}`);
const findings: Finding[] = [];
const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const today = new Date().toISOString().slice(0, 10);

const slice = loadJson<{ sliceId: string; grammar: string[]; lexemes: string[] }>(resolve(packDir(pack), 'content/seed/slice.json'));
const g = new Map(grammarOf(def.lang).map((i) => [i.id, i]));
const lexicon = lexiconOf(def.lang);
const l = new Map(lexicon.entries.map((e) => [e.id, e]));

// ---- S1 contexts
const byUnit = new Map<string, { ctx: S1Context[]; file: string }>();
const dir = generatedDir(pack);
for (const f of readdirSync(dir).filter((x) => /^s1-batch-\d+\.json$/.test(x)).sort()) {
  const raw = readFileSync(resolve(dir, f), 'utf8');
  const parsed = s1OutputSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    findings.push({ check: 'Q1', severity: 'blocker', itemId: f, message: parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
    continue;
  }
  for (const u of parsed.data.units) byUnit.set(u.unitId, { ctx: u.contexts, file: f });
}
const ids = [...slice.grammar, ...slice.lexemes];
for (const id of ids) {
  const gi = g.get(id);
  if (gi) findings.push(...q21(gi));
  const got = byUnit.get(id);
  if (!got) {
    findings.push({ check: 'Q22', severity: 'blocker', unitId: id, message: 'no generated contexts' });
    continue;
  }
  findings.push(...q22(id, got.ctx), ...q20(id, got.ctx, def.supportLanguages), ...q13(id, got.ctx), ...q3({ id, ...(gi ? { grammar: gi } : { lexeme: l.get(id)! }) }, got.ctx));
}
for (const extra of byUnit.keys()) if (!ids.includes(extra)) findings.push({ check: 'Q1', severity: 'blocker', unitId: extra, message: 'unit not in the slice' });
findings.push(...q14(ids.flatMap((id) => (byUnit.get(id)?.ctx ?? []).map((c) => ({ unitId: id, text: c.text })))));

// ---- floor starter set
const floorFile = resolve(dir, 'floor.json');
let floor: ReturnType<typeof floorOutputSchema.parse> | undefined;
if (existsSync(floorFile)) {
  const p = floorOutputSchema.safeParse(JSON.parse(readFileSync(floorFile, 'utf8')));
  if (p.success) floor = p.data;
  else findings.push({ check: 'Q1', severity: 'blocker', itemId: 'floor.json', message: p.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
} else findings.push({ check: 'Q1', severity: 'blocker', itemId: 'floor.json', message: 'missing' });
if (floor) {
  const want = def.floorStarter;
  if (floor.scenes.length !== want.scenes || floor.natural.length !== want.natural || floor.culture.length !== want.culture)
    findings.push({ check: 'Q1', severity: 'blocker', itemId: 'floor.json', message: `sizes ${floor.scenes.length}/${floor.natural.length}/${floor.culture.length}, want ${want.scenes}/${want.natural}/${want.culture}` });
  findings.push(...q14([...floor.scenes, ...floor.natural, ...floor.culture].map((x) => ({ unitId: x.id, text: x.text }))));
}

const blockers = findings.filter((f) => f.severity === 'blocker');
const report = { pack, sliceId: slice.sliceId, generatedOn: today, units: ids.length, contexts: ids.reduce((n, id) => n + (byUnit.get(id)?.ctx.length ?? 0), 0), blockers: blockers.length, warnings: findings.length - blockers.length, findings };
mkdirSync(resolve(PIPELINE, 'reports'), { recursive: true });
writeFileSync(resolve(PIPELINE, 'reports', `${pack}-seed.json`), JSON.stringify(report, null, 1) + '\n');
console.log(`${pack}: ${report.units} units, ${report.contexts} contexts, ${report.blockers} blockers, ${report.warnings} warnings`);
if (blockers.length) {
  for (const b of blockers.slice(0, 20)) console.log(`  BLOCKER ${b.check} ${b.unitId ?? b.itemId ?? ''}: ${b.message}`);
  process.exit(1);
}

// ---- write pack content (ContentUnitRow / ContentContextRow shapes, DATA_MODEL §3.1)
const prov = (stage: string, input: unknown) => ({ stage, generator: 'claude-code', generatedOn: today, inputHash: sha(JSON.stringify(input)), qc: ['Q1', 'Q3', 'Q13', 'Q14', 'Q20', 'Q21', 'Q22'], reviewState: 'auto-verified' });
const units = ids.map((id, order) => {
  const gi = g.get(id);
  const le = l.get(id);
  const rec = (gi ?? le)!;
  return {
    id,
    kind: gi ? gi.kind : 'lexeme',
    difficulty: rec.difficulty,
    ...(gi?.clusterId ? { clusterId: gi.clusterId } : {}),
    ...(le ? { lemmaKey: `${le.lemma}|${le.reading ?? ''}|${le.pos}` } : {}),
    ...(rec.register?.value ? { register: rec.register.value } : {}),
    json: { record: rec, tier: 'tracked', sliceId: slice.sliceId, order },
  };
});
const contexts = ids.flatMap((id) =>
  byUnit.get(id)!.ctx.map((c, k) => ({
    id: `${id}#${k + 1}`,
    unitIds: [id],
    text: c.text,
    register: c.register,
    situation: c.situation,
    medium: c.medium,
    heldOut: c.heldOut,
    gloss: c.gloss,
    review: 'unreviewed',
    json: { targetSpan: c.targetSpan, provenance: prov('contexts@1', { id, c }) },
  })),
);
const seedOut = resolve(packDir(pack), 'content/seed');
writeFileSync(resolve(seedOut, 'units.json'), JSON.stringify(units) + '\n');
writeFileSync(resolve(seedOut, 'contexts.json'), JSON.stringify(contexts, null, 0).replace(/\},\{"id"/g, '},\n{"id"') + '\n');

const lemmaD = new Map<string, number>();
for (const e of lexicon.entries) lemmaD.set(e.lemma, e.difficulty);
const floorOut = resolve(packDir(pack), 'content/floor');
mkdirSync(floorOut, { recursive: true });
const label = (x: object) => ({ ...x, review: 'unreviewed', provenance: prov('floor@1', x) });
writeFileSync(resolve(floorOut, 'scenes.json'), JSON.stringify(floor!.scenes.map((s) => label({ ...s, illustration: 'placeholder' })), null, 1) + '\n');
writeFileSync(resolve(floorOut, 'natural.json'), JSON.stringify(floor!.natural.map((n) => label({ ...n, speed: 1.0, coverageAt: coverageAt(n.lemmas, (x) => lemmaD.get(x)) })), null, 1) + '\n');
writeFileSync(resolve(floorOut, 'culture.json'), JSON.stringify(floor!.culture.map((c) => label(c)), null, 1) + '\n');
console.log(`${pack}: wrote content/seed and content/floor`);
