// `node src/seed/prepareFloor.ts <pack>` → generated/<pack>/floor.prompt.md (rendered floor@1).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { lexiconOf, loadJson } from '../lib/curriculum.ts';
import { PIPELINE, generatedDir, packDir } from '../lib/paths.ts';
import { PACK_INFO } from './packInfo.ts';
import { SEED_SLICES } from './slices.ts';

const LEVEL: Record<string, { level: string; lineChars: string; passageChars: string }> = {
  ja: { level: 'JLPT N2 (upper intermediate)', lineChars: '60–140 Japanese', passageChars: '330 Japanese' },
  fr: { level: 'CEFR B1 (intermediate)', lineChars: '130–300', passageChars: '700' },
  es: { level: 'CEFR A1–A2 (beginner)', lineChars: '110–260', passageChars: '600' },
};

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
const info = PACK_INFO[pack];
const lv = LEVEL[pack];
if (!def || !info || !lv) throw new Error(`unknown pack ${pack}`);
const slice = loadJson<{ lexemes: string[] }>(resolve(packDir(pack), 'content/seed/slice.json'));
const lex = new Map(lexiconOf(def.lang).entries.map((e) => [e.id, e.lemma]));
const fs = def.floorStarter;
const passages = Math.round(fs.natural / 3);
const text = readFileSync(resolve(PIPELINE, 'prompts/floor.md'), 'utf8')
  .replaceAll('{{pack.name}}', info.name)
  .replaceAll('{{pack.bcp47}}', info.bcp47)
  .replaceAll('{{pack.variety}}', info.variety)
  .replaceAll('{{pack.varietyRule}}', info.varietyRule)
  .replaceAll('<pack>', pack)
  .replaceAll('{{level}}', lv.level)
  .replaceAll('{{lineChars}}', lv.lineChars)
  .replaceAll('{{passageChars}}', lv.passageChars)
  .replaceAll('{{vocab}}', slice.lexemes.map((id) => lex.get(id)).join(', '))
  .replaceAll('{{scenes}}', String(fs.scenes))
  .replaceAll('{{natural}}', String(fs.natural))
  .replaceAll('{{naturalLines}}', String(fs.natural - passages))
  .replaceAll('{{naturalPassages}}', String(passages))
  .replaceAll('{{culture}}', String(fs.culture));
mkdirSync(generatedDir(pack), { recursive: true });
writeFileSync(resolve(generatedDir(pack), 'floor.prompt.md'), text);
console.log(`${pack}: floor prompt (${fs.scenes}/${fs.natural}/${fs.culture})`);
