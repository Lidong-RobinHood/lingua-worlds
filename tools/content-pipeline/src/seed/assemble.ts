// `node src/seed/assemble.ts <pack>`: QC (Q1, Q3, Q13, Q14, Q20, Q21, Q22) over generated/<pack>/*, then writes
// packages/packs/<pack>/content/seed/{units,contexts}.json, content/floor/*.json and content/story/*.json (S4 seasons,
// when generated/<pack>/story-*.json exist), plus reports/<pack>-<slice>.json (e.g. es-pilot.json, ja-seed.json).
// Exit code 1 when any blocker remains (nothing is written then).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { grammarOf, lexiconOf, loadJson } from '../lib/curriculum.ts';
import { PIPELINE, generatedDir, packDir } from '../lib/paths.ts';
import { coverageAt, q13, q14, q20, q21, q22, q3, type Finding } from '../qc/checks.ts';
import { floorOutputSchema, s1OutputSchema, storyOutputSchema, type S1Context, type StoryOutput } from '../qc/schemas.ts';
import { SEED_SLICES } from './slices.ts';
import { applyGlossFixes, type GlossFix } from '../fixes/glossFixes.ts';
import { clipHash, lineVarieties, voiceFor, type AudioManifestRow } from '../audio/voices.ts';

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
// Ids are positional: batch contexts are <unit>#1…#n; refill contexts (s1-refill-NN.json, drafted after the
// content check) continue the numbering. Lines in deleted.json (content check: deleted, never fixed) are dropped.
type NumberedCtx = S1Context & { id: string };
const byUnit = new Map<string, { ctx: NumberedCtx[]; file: string }>();
const dir = generatedDir(pack);
const deletedFile = resolve(dir, 'deleted.json');
const deleted = new Set(existsSync(deletedFile) ? (JSON.parse(readFileSync(deletedFile, 'utf8')) as { id: string }[]).map((d) => d.id) : []);
const s1Files = readdirSync(dir).filter((x) => /^s1-batch-\d+\.json$/.test(x)).sort();
const refillFiles = readdirSync(dir).filter((x) => /^s1-refill-\d+\.json$/.test(x)).sort();
for (const f of [...s1Files, ...refillFiles]) {
  const raw = readFileSync(resolve(dir, f), 'utf8');
  const parsed = s1OutputSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    findings.push({ check: 'Q1', severity: 'blocker', itemId: f, message: parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
    continue;
  }
  for (const u of parsed.data.units) {
    const prev = byUnit.get(u.unitId)?.ctx ?? [];
    const start = f.startsWith('s1-refill-') ? prev.length : 0;
    const base = f.startsWith('s1-refill-') ? prev : [];
    byUnit.set(u.unitId, { ctx: [...base, ...u.contexts.map((c, k) => ({ ...c, id: `${u.unitId}#${start + k + 1}` }))], file: f });
  }
}
// numbering is fixed above (deleted ids stay unused); drop deleted lines before QC
for (const [k, v] of byUnit) byUnit.set(k, { ...v, ctx: v.ctx.filter((c) => !deleted.has(c.id)) });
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
// a word dropped from the lexicon after its batch was written (lexicon review, ADR-0079) is skipped, not built
for (const extra of byUnit.keys()) if (!ids.includes(extra)) findings.push({ check: 'Q1', severity: 'warning', unitId: extra, message: 'unit not in the slice: skipped' });
findings.push(...q14(ids.flatMap((id) => (byUnit.get(id)?.ctx ?? []).map((c) => ({ unitId: id, text: c.text })))));

// ---- floor starter set
const floorFile = resolve(dir, 'floor.json');
let floor: ReturnType<typeof floorOutputSchema.parse> | undefined;
if (existsSync(floorFile)) {
  const p = floorOutputSchema.safeParse(JSON.parse(readFileSync(floorFile, 'utf8')));
  if (p.success) floor = p.data;
  else findings.push({ check: 'Q1', severity: 'blocker', itemId: 'floor.json', message: p.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
} else findings.push({ check: 'Q1', severity: 'blocker', itemId: 'floor.json', message: 'missing' });
const floorRefillFile = resolve(dir, 'floor-refill.json');
if (floor && existsSync(floorRefillFile)) {
  // floor-refill.json: same schema, any section may be empty; new ids continue each section's numbering
  const r = floorOutputSchema.partial({ scenes: true, natural: true, culture: true }).safeParse(JSON.parse(readFileSync(floorRefillFile, 'utf8')));
  if (r.success) floor = { ...floor, scenes: [...floor.scenes, ...(r.data.scenes ?? [])], natural: [...floor.natural, ...(r.data.natural ?? [])], culture: [...floor.culture, ...(r.data.culture ?? [])] };
  else findings.push({ check: 'Q1', severity: 'blocker', itemId: 'floor-refill.json', message: r.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
}
if (floor) {
  const want = def.floorStarter;
  floor = { ...floor, scenes: floor.scenes.filter((x) => !deleted.has(x.id)), natural: floor.natural.filter((x) => !deleted.has(x.id)), culture: floor.culture.filter((x) => !deleted.has(x.id)) };
  if (floor.scenes.length !== want.scenes || floor.natural.length !== want.natural || floor.culture.length !== want.culture)
    findings.push({ check: 'Q1', severity: 'warn', itemId: 'floor.json', message: `sizes ${floor.scenes.length}/${floor.natural.length}/${floor.culture.length}, want ${want.scenes}/${want.natural}/${want.culture}` });
  findings.push(...q14([...floor.scenes, ...floor.natural, ...floor.culture].map((x) => ({ unitId: x.id, text: x.text }))));
}

// ---- S4 story seasons (CONTENT_PIPELINE §5.3, ADR-0045 Proposed): schema, target units in the slice, speakers in the cast
const stories: { file: string; season: StoryOutput }[] = [];
for (const f of readdirSync(dir).filter((x) => /^story-[\w-]+\.json$/.test(x)).sort()) {
  const p = storyOutputSchema.safeParse(JSON.parse(readFileSync(resolve(dir, f), 'utf8')));
  if (!p.success) {
    findings.push({ check: 'Q1', severity: 'blocker', itemId: f, message: p.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
    continue;
  }
  const cast = new Set(p.data.cast.map((c) => c.id));
  for (const ch of p.data.chapters) {
    for (const u of ch.targetUnitIds) if (!ids.includes(u)) findings.push({ check: 'Q1', severity: 'blocker', itemId: ch.id, message: `target unit ${u} not in the slice` });
    for (const e of ch.episode) if (!e.speaker || !cast.has(e.speaker)) findings.push({ check: 'Q1', severity: 'blocker', itemId: e.id, message: `speaker ${e.speaker ?? '(none)'} not in the cast` });
  }
  findings.push(...q14(p.data.chapters.flatMap((ch) => [...ch.episode, ...ch.reading].map((x) => ({ unitId: x.id, text: x.text })))));
  stories.push({ file: f.replace(/^story-/, ''), season: p.data });
}

const blockers = findings.filter((f) => f.severity === 'blocker');
const report = { pack, sliceId: slice.sliceId, generatedOn: today, units: ids.length, contexts: ids.reduce((n, id) => n + (byUnit.get(id)?.ctx.length ?? 0), 0), blockers: blockers.length, warnings: findings.length - blockers.length, findings };
mkdirSync(resolve(PIPELINE, 'reports'), { recursive: true });
const reportTag = slice.sliceId.startsWith(`${pack}-`) ? slice.sliceId.slice(pack.length + 1) : 'seed';
writeFileSync(resolve(PIPELINE, 'reports', `${pack}-${reportTag}.json`), JSON.stringify(report, null, 1) + '\n');
console.log(`${pack}: ${report.units} units, ${report.contexts} contexts, ${report.blockers} blockers, ${report.warnings} warnings`);
if (blockers.length) {
  for (const b of blockers.slice(0, 20)) console.log(`  BLOCKER ${b.check} ${b.unitId ?? b.itemId ?? ''}: ${b.message}`);
  process.exit(1);
}

// ---- audio (rendered by `pnpm audio:render <pack>`; content-addressed, so reruns keep matching clips)
const audioManifestFile = resolve(packDir(pack), 'content/audio/manifest.json');
const audioManifest: Record<string, AudioManifestRow> = existsSync(audioManifestFile) ? JSON.parse(readFileSync(audioManifestFile, 'utf8')) : {};
const lineVariety = lineVarieties(pack);
const audioOf = (text: string, variety?: string) => {
  const voice = voiceFor(pack, variety);
  if (!voice) return {};
  const h = clipHash(voice, text);
  const row = audioManifest[h];
  return row ? { audio: { clipHash: h, durMs: row.durMs } } : {};
};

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
    json: { record: rec, tier: le && !le.active ? 'receptive' : 'tracked', sliceId: slice.sliceId, order },
  };
});
const stripId = ({ id: _id, ...c }: NumberedCtx): S1Context => c;
const contexts = ids.flatMap((id) =>
  byUnit.get(id)!.ctx.map((c) => ({
    id: c.id,
    unitIds: [id],
    text: c.text,
    register: c.register,
    situation: c.situation,
    medium: c.medium,
    heldOut: c.heldOut,
    ...audioOf(c.text, lineVariety.get(c.id)),
    gloss: c.gloss,
    review: 'unreviewed',
    json: { targetSpan: c.targetSpan, provenance: prov('contexts@1', { id, c: stripId(c) }) },
  })),
);
const seedOut = resolve(packDir(pack), 'content/seed');
// reviewed translation fixes (generated/<pack>/gloss-fixes.json) survive every rebuild; pnpm content:gloss-fix covers the other content files
const glossFixFile = resolve(dir, 'gloss-fixes.json');
const glossFixes = existsSync(glossFixFile) ? (JSON.parse(readFileSync(glossFixFile, 'utf8')) as GlossFix[]) : [];
const fixed = <T>(x: T): T => (applyGlossFixes(x, glossFixes), x);
fixed(contexts);
writeFileSync(resolve(seedOut, 'units.json'), JSON.stringify(units) + '\n');
writeFileSync(resolve(seedOut, 'contexts.json'), JSON.stringify(contexts, null, 0).replace(/\},\{"id"/g, '},\n{"id"') + '\n');

const lemmaD = new Map<string, number>();
for (const e of lexicon.entries) lemmaD.set(e.lemma, e.difficulty);
const floorOut = resolve(packDir(pack), 'content/floor');
mkdirSync(floorOut, { recursive: true });
const label = <T extends { text: string }>(x: T) => ({ ...x, ...audioOf(x.text), review: 'unreviewed', provenance: prov('floor@1', x) });
writeFileSync(resolve(floorOut, 'scenes.json'), JSON.stringify(fixed(floor!.scenes.map((s) => label({ ...s, illustration: 'placeholder' }))), null, 1) + '\n');
writeFileSync(resolve(floorOut, 'natural.json'), JSON.stringify(fixed(floor!.natural.map((n) => label({ ...n, speed: 1.0, coverageAt: coverageAt(n.lemmas, (x) => lemmaD.get(x)) }))), null, 1) + '\n');
// learner check S2-3: the culture notes in every app language (AI-drafted de/zh beside the English note)
const noteFile = resolve(dir, 'culture-notes.json');
const noteGl = existsSync(noteFile) ? (JSON.parse(readFileSync(noteFile, 'utf8')) as Record<string, Record<string, string>>) : {};
const withNotes = <T extends { id: string; note?: string }>(c: T) => (c.note && noteGl[c.id] ? { ...c, noteGloss: { en: c.note, ...noteGl[c.id] } } : c);
writeFileSync(resolve(floorOut, 'culture.json'), JSON.stringify(fixed(floor!.culture.map((c) => label(withNotes(c)))), null, 1) + '\n');

// story seasons: every TL line that is heard (episode, reading, cultural beat, hook) carries its clip once rendered
if (stories.length) {
  const storyOut = resolve(packDir(pack), 'content/story');
  mkdirSync(storyOut, { recursive: true });
  const t = <T extends { text: string }>(x: T) => ({ ...x, ...audioOf(x.text) });
  for (const { file, season } of stories) {
    const { promptVersion: _pv, ...rest } = season;
    const out = { ...rest, chapters: season.chapters.map((ch) => ({ ...ch, culturalBeat: t(ch.culturalBeat), episode: ch.episode.map(t), reading: ch.reading.map(t), hook: t(ch.hook) })), review: 'unreviewed', provenance: prov('story@1', season) };
    writeFileSync(resolve(storyOut, file), JSON.stringify(fixed(out), null, 1) + '\n');
  }
}
console.log(`${pack}: wrote content/seed, content/floor${stories.length ? ' and content/story' : ''}`);
