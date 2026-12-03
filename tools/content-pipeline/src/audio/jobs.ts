// `node src/audio/jobs.ts <pack>`: lists every TL line of the assembled seed + floor content that needs a clip
// (contexts, scene openers, natural-speed items, culture lines) → generated/<pack>/audio-jobs.json for py/render_audio.py.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { VOICES, clipHash } from './voices.ts';

const pack = process.argv[2] ?? '';
const v = VOICES[pack];
if (!v) throw new Error(`no voice configured for ${pack}`);
const read = (p: string) => JSON.parse(readFileSync(resolve(packDir(pack), 'content', p), 'utf8')) as { text: string }[];
const texts = new Set<string>();
for (const f of ['seed/contexts.json', 'floor/scenes.json', 'floor/natural.json', 'floor/culture.json']) for (const r of read(f)) texts.add(r.text);
const jobs = [...texts].map((text) => ({ clipHash: clipHash(v, text), text }));
writeFileSync(resolve(generatedDir(pack), 'audio-jobs.json'), JSON.stringify({ pack, voice: v, jobs }, null, 1) + '\n');
console.log(`${pack}: ${jobs.length} clips (${v.voiceId})`);
