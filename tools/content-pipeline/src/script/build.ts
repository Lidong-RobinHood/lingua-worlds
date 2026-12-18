// `node tools/content-pipeline/src/script/build.ts ja` (pnpm content:script-course ja; ADR-0077): the AI-drafted kana
// course in generated/ja/kana.json → QC (unique groups and characters, every app language, the example word contains its
// character) → packages/packs/ja/content/script/course.json, with the script names and the accepted alternative romaji
// spellings (Kunrei/Nihon-shiki and keyboard input). Own content, AI-drafted, unreviewed. Exit 1 on any blocker.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { SEED_SLICES } from '../seed/slices.ts';
import { assembleCourse, qcCourse, type CourseSrcGroup } from './qc.ts';

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (pack !== 'ja' || !def) throw new Error('usage: build.ts ja (the only pack with a script course so far)');
const src = resolve(generatedDir(pack), 'kana.json');
if (!existsSync(src)) throw new Error(`missing ${src}`);
const { groups } = JSON.parse(readFileSync(src, 'utf8')) as { groups: CourseSrcGroup[] };
const scripts = [
  { id: 'hiragana', name: { en: 'Hiragana', de: 'Hiragana', zh: '平假名' } },
  { id: 'katakana', name: { en: 'Katakana', de: 'Katakana', zh: '片假名' } },
];
// Hepburn sound → other spellings learners type (Kunrei/Nihon-shiki, IME input). Spellings that belong to one
// character only live on that character's `accept` in kana.json (ぢ "di", づ "du", を/ヲ "wo"), so じ/ず do not take them.
const ALT: Record<string, string[]> = {
  shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi'], n: ['nn'],
  sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'], ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'],
};
const findings = qcCourse({ groups, langs: def.supportLanguages, scripts: scripts.map((x) => x.id) });
if (findings.length) {
  for (const f of findings.slice(0, 40)) console.log(`BLOCKER ${f.code} ${f.at}${f.detail ? ` — ${f.detail}` : ''}`);
  process.exit(1);
}
const out = assembleCourse(groups, scripts, ALT);
writeFileSync(resolve(packDir(pack), 'content/script/course.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`${pack}: ${out.groups.length} groups, ${out.groups.reduce((n, g) => n + g.chars.length, 0)} characters`);
