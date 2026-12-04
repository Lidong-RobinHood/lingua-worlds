// `node tools/content-pipeline/src/hooks/build.ts <pack>` (pnpm content:hooks <pack>; ADR-0053 Proposed):
// generated/<pack>/hooks.json (AI-drafted memory hooks, session themes and media-corner tips in the compact format of
// ./schema.ts) → schema + QC (units, floor items, retellings and story chapters resolve; ≤ 2 hooks per unit; short
// texts; no links; no long quotations without a public-domain basis) →
// packages/packs/<pack>/content/hooks/{hooks,themes}.json (LANGUAGE_PACK_SPEC §3.17c capabilities `hooks`, `themes`).
// Everything is written in our own words and ships as "AI-drafted, unreviewed". Exit 1 on any blocker (nothing written).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { SEED_SLICES } from '../seed/slices.ts';
import { assembleHooks, hooksSourceSchema, qcHooks } from './schema.ts';

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (!def) throw new Error('usage: build.ts <pack>');
if (def.supportLanguages.join() !== 'en,de,zh') throw new Error('hooks.json holds en, de, zh texts; extend the format for other support languages');
const src = resolve(generatedDir(pack), 'hooks.json');
if (!existsSync(src)) {
  console.log(`${pack}: no hooks.json`);
  process.exit(0);
}
const parsed = hooksSourceSchema.safeParse(JSON.parse(readFileSync(src, 'utf8')));
if (!parsed.success) {
  console.log(`BLOCKER Q1 hooks.json: ${parsed.error.issues.slice(0, 5).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  process.exit(1);
}
const content = resolve(packDir(pack), 'content');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(content, p), 'utf8')) as T;
const ids = (p: string) => new Set(existsSync(resolve(content, p)) ? read<{ id: string }[]>(p).map((x) => x.id) : []);
const storyDir = resolve(content, 'story');
const storyIds = new Set<string>();
if (existsSync(storyDir))
  for (const f of readdirSync(storyDir).filter((x) => x.endsWith('.json'))) {
    const s = read<{ id: string; chapters: { id: string }[] }>(`story/${f}`);
    storyIds.add(s.id);
    for (const c of s.chapters) storyIds.add(c.id);
  }
// level labels of the pack's own framework: the Library meta (built from the curriculum milestones, ADR-0049)
const levels = new Set(existsSync(resolve(content, 'library/meta.json')) ? read<{ levels: { label: string }[] }>('library/meta.json').levels.map((l) => l.label) : []);
const findings = qcHooks(parsed.data, {
  unitIds: ids('seed/units.json'),
  sceneIds: ids('floor/scenes.json'),
  cultureIds: ids('floor/culture.json'),
  pdWorkIds: new Set(existsSync(resolve(content, 'pd/retellings.json')) ? read<{ workId: string }[]>('pd/retellings.json').map((t) => t.workId) : []),
  storyIds,
  levels,
});
if (findings.length) {
  for (const f of findings) console.log(`BLOCKER ${f.code} ${f.at}${f.detail ? ` — ${f.detail}` : ''}`);
  process.exit(1);
}
const out = assembleHooks(parsed.data, pack);
const dir = resolve(content, 'hooks');
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, 'hooks.json'), JSON.stringify(out.hooks, null, 1) + '\n');
writeFileSync(resolve(dir, 'themes.json'), JSON.stringify(out.themes, null, 1) + '\n');
const byKind = new Map<string, number>();
for (const h of out.hooks) byKind.set(h.kind, (byKind.get(h.kind) ?? 0) + 1);
console.log(`${pack}: ${out.hooks.length} hooks for ${new Set(out.hooks.map((h) => h.unitId)).size} units (${[...byKind].map(([k, v]) => `${k} ${v}`).join(', ')}); ${out.themes.themes.length} themes, ${out.themes.media.length} media tips`);
