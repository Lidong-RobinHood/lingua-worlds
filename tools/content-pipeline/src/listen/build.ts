// `node tools/content-pipeline/src/listen/build.ts <pack>` (pnpm content:listen <pack>; ADR-0072): the AI-drafted
// listening data in generated/<pack>/listen-mean-NN.json and listen-scenes.json → QC (contexts, units and scenes
// resolve; two different near misses per item in every support language; questions well formed) →
// packages/packs/<pack>/content/listen/listen.json. Own content, AI-drafted, unreviewed. Exit 1 on any blocker.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { SEED_SLICES } from '../seed/slices.ts';
import { assembleListen, qcListen, type MeanSrc, type SceneSrc } from './qc.ts';

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (!def) throw new Error('usage: build.ts <pack>');
const langs = def.supportLanguages;
const gen = generatedDir(pack);
const files = existsSync(gen) ? readdirSync(gen).filter((f) => /^listen-mean-\d+\.json$/.test(f)).sort() : [];
const meaning = files.flatMap((f) => JSON.parse(readFileSync(resolve(gen, f), 'utf8')) as MeanSrc[]);
const scenesFile = resolve(gen, 'listen-scenes.json');
const scenes = existsSync(scenesFile) ? (JSON.parse(readFileSync(scenesFile, 'utf8')) as SceneSrc[]) : [];
if (!meaning.length && !scenes.length) {
  console.log(`${pack}: no listening data`);
  process.exit(0);
}
const content = resolve(packDir(pack), 'content');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(content, p), 'utf8')) as T;
const contexts = new Map(read<{ id: string; unitIds: string[]; gloss: Record<string, string> }[]>('seed/contexts.json').map((c) => [c.id, c]));
const sceneIds = new Set(read<{ id: string }[]>('floor/scenes.json').map((s) => s.id));
const findings = qcListen({ meaning, scenes, langs, contexts, sceneIds });
if (findings.length) {
  for (const f of findings.slice(0, 40)) console.log(`BLOCKER ${f.code} ${f.at}${f.detail ? ` — ${f.detail}` : ''}`);
  console.log(`${findings.length} blocker(s); nothing written`);
  process.exit(1);
}
const dir = resolve(content, 'listen');
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, 'listen.json'), JSON.stringify(assembleListen(meaning, scenes, langs)) + '\n');
writeFileSync(
  resolve(dir, 'PROVENANCE.md'),
  [
    `# Listening exercises — provenance (${pack})`,
    '',
    `Source: \`tools/content-pipeline/generated/${pack}/listen-mean-NN.json\` and \`listen-scenes.json\`, built with \`pnpm content:listen ${pack}\` (ADR-0072).`,
    '',
    '- **Own content, AI-drafted, unreviewed** (PRIVACY_AND_LICENSES §5.3: own generated content; CC BY 4.0). No third-party file is committed, so no licence-ledger row is needed.',
    '- Near-miss meanings change one audible detail of the pack\'s own example sentences; scene questions ask about the pack\'s own floor scenes.',
    '',
  ].join('\n'),
);
console.log(`${pack}: ${meaning.length} meaning items, ${scenes.length} scenes → content/listen/listen.json`);
