// `node src/seed/prepare.ts <pack> [batchSize]` → generated/<pack>/s1-batch-NN.prompt.md (rendered contexts@1).
// Claude Code fills each prompt into generated/<pack>/s1-batch-NN.json (CONTENT_PIPELINE §1.1).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { grammarOf, lexiconOf, loadJson } from '../lib/curriculum.ts';
import { PIPELINE, generatedDir, packDir } from '../lib/paths.ts';
import { MEDIA, PACK_INFO, REGISTERS, SITUATIONS } from './packInfo.ts';
import { SEED_SLICES } from './slices.ts';

const pack = process.argv[2] ?? '';
const batchSize = Number(process.argv[3] ?? 20);
const def = SEED_SLICES[pack];
const info = PACK_INFO[pack];
if (!def || !info) throw new Error(`unknown pack ${pack}`);
const slice = loadJson<{ grammar: string[]; lexemes: string[] }>(resolve(packDir(pack), 'content/seed/slice.json'));
const g = new Map(grammarOf(def.lang).map((i) => [i.id, i]));
const lex = lexiconOf(def.lang);
const l = new Map(lex.entries.map((e) => [e.id, e]));

const maxD = Math.max(...slice.grammar.map((id) => g.get(id)!.difficulty));
const sample = [...slice.lexemes.map((id) => l.get(id)!.lemma), ...lex.entries.filter((e) => e.difficulty <= maxD && !slice.lexemes.includes(e.id)).map((e) => e.lemma)].slice(0, 300);

const ids = [...slice.grammar, ...slice.lexemes];
const unitSpec = (id: string, i: number) => {
  const sits = [0, 1, 2, 3, 4, 5].map((k) => SITUATIONS[(i * 7 + k * 3) % SITUATIONS.length]);
  const regs = [0, 1, 2, 3, 4, 5].map((k) => REGISTERS[(i + k) % REGISTERS.length]);
  const media = [0, 1, 2, 3, 4, 5].map((k) => MEDIA[(i * 2 + k) % MEDIA.length]);
  const gi = g.get(id);
  if (gi) return { unitId: id, kind: 'grammar', form: gi.form, meaning: gi.meaning, examplePattern: gi.examplePattern, commonError: gi.commonError, contrastNote: gi.contrastNote ?? null, unitRegister: gi.register?.value ?? 'neutral', requiredSituations: sits, requiredRegisters: regs, requiredMedia: media };
  const le = l.get(id)!;
  return { unitId: id, kind: 'lexeme', lemma: le.lemma, reading: le.reading, pos: le.pos, meaning: le.glosses.en, unitRegister: le.register?.value ?? 'neutral', domain: le.domain, requiredSituations: sits, requiredRegisters: regs, requiredMedia: media };
};

const template = readFileSync(resolve(PIPELINE, 'prompts/contexts.md'), 'utf8');
mkdirSync(generatedDir(pack), { recursive: true });
let n = 0;
for (let s = 0; s < ids.length; s += batchSize) {
  n++;
  const units = ids.slice(s, s + batchSize).map((id, k) => unitSpec(id, s + k));
  const text = template
    .replaceAll('{{pack.name}}', info.name)
    .replaceAll('{{pack.bcp47}}', info.bcp47)
    .replaceAll('{{pack.variety}}', info.variety)
    .replaceAll('{{pack.varietyRule}}', info.varietyRule)
    .replaceAll('{{n}}', '6')
    .replaceAll('{{practice}}', '5')
    .replaceAll('{{heldOut}}', '1')
    .replaceAll('{{levelVocabSample}}', sample.join(', '))
    .replaceAll('{{units}}', JSON.stringify(units, null, 1));
  writeFileSync(resolve(generatedDir(pack), `s1-batch-${String(n).padStart(2, '0')}.prompt.md`), text);
}
console.log(`${pack}: ${n} batch prompts for ${ids.length} units`);
