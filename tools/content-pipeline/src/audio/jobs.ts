// `node src/audio/jobs.ts <pack>`: lists every TL line of the assembled seed + floor content that needs a clip
// (contexts, scene openers, natural-speed items, culture lines, story lines that are heard, PD retelling sentences, corner article sentences) → generated/<pack>/audio-jobs.json
// for py/render_audio.py.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { VOICES, clipHash, lineVarieties, voiceFor, type VoiceDef } from './voices.ts';

const pack = process.argv[2] ?? '';
const v = VOICES[pack];
if (!v) throw new Error(`no voice configured for ${pack}`);
const read = (p: string) => JSON.parse(readFileSync(resolve(packDir(pack), 'content', p), 'utf8')) as { text: string }[];
const texts = new Set<string>();
// ADR-0078: lines listed in generated/<pack>/voice-variety.json are said by a speaker of that variety
const lineVariety = lineVarieties(pack);
const own = new Map<string, VoiceDef>();
for (const r of read('seed/contexts.json') as { id: string; text: string }[]) {
  const rv = voiceFor(pack, lineVariety.get(r.id));
  if (rv && rv.voiceId !== v.voiceId) own.set(r.text, rv);
  else texts.add(r.text);
}
for (const f of ['floor/scenes.json', 'floor/natural.json', 'floor/culture.json']) for (const r of read(f)) texts.add(r.text);
// story seasons (written by assemble.ts): episode script, reading scene, cultural beat and hook are voiced
type T = { text: string };
const storyDir = resolve(packDir(pack), 'content/story');
if (existsSync(storyDir))
  for (const f of readdirSync(storyDir).filter((x) => x.endsWith('.json')).sort()) {
    const s = JSON.parse(readFileSync(resolve(storyDir, f), 'utf8')) as { chapters: { culturalBeat: T; episode: T[]; reading: T[]; hook: T }[] };
    for (const ch of s.chapters) for (const x of [...ch.episode, ...ch.reading, ch.culturalBeat, ch.hook]) texts.add(x.text);
  }
// graded retellings of public-domain works (written by src/pd/assemble.ts): every sentence is voiced
const pdFile = resolve(packDir(pack), 'content/pd/retellings.json');
if (existsSync(pdFile)) for (const r of JSON.parse(readFileSync(pdFile, 'utf8')) as { sentences: T[] }[]) for (const x of r.sentences) texts.add(x.text);
// ADR-0058 Library corner articles (written by src/corner/assemble.ts): every sentence is voiced
const cornerFile = resolve(packDir(pack), 'content/corner/corner.json');
if (existsSync(cornerFile)) for (const a of (JSON.parse(readFileSync(cornerFile, 'utf8')) as { articles: { paragraphs: T[][] }[] }).articles) for (const x of a.paragraphs.flat()) texts.add(x.text);
// ADR-0093 built-in partner dialogues (authored, not assembled): partner lines, "say it again" lines and model lines are voiced
const dlgFile = resolve(packDir(pack), 'content/dialogue/dialogues.json');
if (existsSync(dlgFile))
  for (const d of (JSON.parse(readFileSync(dlgFile, 'utf8')) as { dialogues: { nodes: { partner: T; again: T; intents: { model: T }[] }[] }[] }).dialogues)
    for (const n of d.nodes) for (const x of [n.partner, n.again, ...n.intents.map((i) => i.model)]) texts.add(x.text);
// ADR-0098 free chat (written by src/chat/build.ts): every slot-free partner line is voiced; a line with {name}/{place}/{word}
// is spoken by the browser voice at run time (the engine never lets a slot line carry a clip)
const chatFile = resolve(packDir(pack), 'content/chat/chat.json');
if (existsSync(chatFile)) {
  const walk = (o: unknown): void => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      const r = o as { id?: unknown; text?: unknown };
      if (typeof r.id === 'string' && typeof r.text === 'string' && r.id.includes('.chat.') && !/\{\w+\}/.test(r.text)) texts.add(r.text);
      Object.values(o).forEach(walk);
    }
  };
  walk(JSON.parse(readFileSync(chatFile, 'utf8')));
}
const jobs = [
  ...[...texts].map((text) => ({ clipHash: clipHash(v, text), text })),
  ...[...own].map(([text, voice]) => ({ clipHash: clipHash(voice, text), text, voice })),
];
writeFileSync(resolve(generatedDir(pack), 'audio-jobs.json'), JSON.stringify({ pack, voice: v, jobs }, null, 1) + '\n');
console.log(`${pack}: ${jobs.length} clips (${v.voiceId}; ${own.size} with a variety voice)`);
