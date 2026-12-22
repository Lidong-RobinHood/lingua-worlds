// `node src/chat/assemble.ts <pack>`: attaches `audio: {clipHash, durMs}` to every slot-free partner line of content/chat/chat.json
// once `pnpm audio:render <pack>` has rendered them (ADR-0098). Idempotent; lines without a rendered clip stay without `audio`
// and the app shows them as text and speaks them with the browser voice. Prints how many clips are missing.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { packDir } from '../lib/paths.ts';
import { VOICES, clipHash, type AudioManifestRow } from '../audio/voices.ts';

const pack = process.argv[2] ?? '';
const file = resolve(packDir(pack), 'content/chat/chat.json');
if (!existsSync(file)) {
  console.log(`${pack}: no chat`);
  process.exit(0);
}
const doc = JSON.parse(readFileSync(file, 'utf8')) as unknown;
const manifestFile = resolve(packDir(pack), 'content/audio/manifest.json');
const manifest: Record<string, AudioManifestRow> = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {};
const voice = VOICES[pack];
let total = 0;
let missing = 0;
const walk = (o: unknown): void => {
  if (Array.isArray(o)) return o.forEach(walk);
  if (!o || typeof o !== 'object') return;
  const r = o as { id?: unknown; text?: unknown; audio?: unknown };
  if (typeof r.id === 'string' && typeof r.text === 'string' && r.id.includes('.chat.')) {
    if (/\{\w+\}/.test(r.text)) delete r.audio;
    else {
      total += 1;
      const h = voice ? clipHash(voice, r.text) : '';
      const row = manifest[h];
      if (row) r.audio = { clipHash: h, durMs: row.durMs };
      else {
        delete r.audio;
        missing += 1;
      }
    }
    return;
  }
  Object.values(o).forEach(walk);
};
walk(doc);
writeFileSync(file, JSON.stringify(doc, null, 1) + '\n');
console.log(`${pack}: ${total - missing}/${total} chat lines have a clip${missing ? `; ${missing} missing` : ''}`);
