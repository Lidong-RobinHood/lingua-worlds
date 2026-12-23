// `node src/dialogue/assemble.ts <pack>`: attaches `audio: {clipHash, durMs}` to every partner, "say it again" and model line
// of content/dialogue/dialogues.json once `pnpm audio:render <pack>` has rendered them (ADR-0093). Idempotent; lines without a
// rendered clip stay without `audio` and the app reads them as text only. Prints the list of missing clips.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { packDir } from '../lib/paths.ts';
import { VOICES, clipHash, type AudioManifestRow } from '../audio/voices.ts';

const pack = process.argv[2] ?? '';
const file = resolve(packDir(pack), 'content/dialogue/dialogues.json');
if (!existsSync(file)) {
  console.log(`${pack}: no dialogues`);
  process.exit(0);
}
type T = { text: string; audio?: { clipHash: string; durMs: number } };
const doc = JSON.parse(readFileSync(file, 'utf8')) as { dialogues: { nodes: { partner: T; again: T; intents: { model: T }[] }[] }[] };
const manifestFile = resolve(packDir(pack), 'content/audio/manifest.json');
const manifest: Record<string, AudioManifestRow> = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {};
const voice = VOICES[pack];
let total = 0;
const missing: string[] = [];
for (const d of doc.dialogues)
  for (const n of d.nodes)
    for (const t of [n.partner, n.again, ...n.intents.map((i) => i.model)]) {
      total += 1;
      const h = voice ? clipHash(voice, t.text) : '';
      const row = manifest[h];
      if (row) t.audio = { clipHash: h, durMs: row.durMs };
      else {
        delete t.audio;
        missing.push(t.text);
      }
    }
writeFileSync(file, JSON.stringify(doc, null, 1) + '\n');
console.log(`${pack}: ${total - missing.length}/${total} dialogue lines have a clip${missing.length ? `; missing: ${[...new Set(missing)].length} distinct lines` : ''}`);
