// `node tools/content-pipeline/src/seed/mergeLevelFill.ts <pack>` (level fill, owner 9 Dec 2026): folds the batch side
// files into their pack inputs before assemble / content:accept run:
//   generated/<pack>/cues-batch-NN.json        → packages/packs/<pack>/content/seed/cues.json `items` (ADR-0059)
//   generated/<pack>/accept-same-batch-NN.json → generated/<pack>/accept-rules.json `same` (ADR-0063)
// Existing entries win (they were checked by the learner rounds); everything added stays "AI-drafted, unreviewed".
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';

const pack = process.argv[2] ?? '';
const dir = generatedDir(pack);
const read = <T,>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const files = (re: RegExp) => readdirSync(dir).filter((f) => re.test(f)).sort();

const cuesFile = resolve(packDir(pack), 'content/seed/cues.json');
const cues = read<{ items: Record<string, unknown> }>(cuesFile);
let addedCues = 0;
for (const f of files(/^cues-batch-\d+\.json$/))
  for (const [id, c] of Object.entries(read<Record<string, unknown>>(resolve(dir, f))))
    if (!(id in cues.items)) {
      cues.items[id] = c;
      addedCues++;
    }
writeFileSync(cuesFile, JSON.stringify(cues, null, 1) + '\n');

let addedSame = 0;
const rulesFile = resolve(dir, 'accept-rules.json');
const sameFiles = files(/^accept-same-batch-\d+\.json$/);
if (sameFiles.length && existsSync(rulesFile)) {
  const rules = read<{ same?: Record<string, string[][]> }>(rulesFile);
  rules.same ??= {};
  for (const f of sameFiles)
    for (const [id, groups] of Object.entries(read<Record<string, string[][]>>(resolve(dir, f))))
      if (!(id in rules.same) && groups.length) {
        rules.same[id] = groups;
        addedSame++;
      }
  writeFileSync(rulesFile, JSON.stringify(rules, null, 1) + '\n');
}
console.log(`${pack}: +${addedCues} cues, +${addedSame} accept groups`);
