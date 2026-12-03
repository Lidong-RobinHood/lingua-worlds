// `node src/seed/deleteDoubtful.ts <pack> <ids.json>`: removes the lines marked doubtful in the content check
// (KICKOFF task 9: doubtful lines are deleted, never fixed by guesswork). ids.json = [{ id, reason }].
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { packDir } from '../lib/paths.ts';

const [pack, idsFile] = process.argv.slice(2);
if (!pack || !idsFile) throw new Error('usage: deleteDoubtful.ts <pack> <ids.json>');
const ids = new Set((JSON.parse(readFileSync(idsFile, 'utf8')) as { id: string }[]).map((x) => x.id));
const dir = packDir(pack);
const files = ['seed/contexts.json', 'floor/scenes.json', 'floor/natural.json', 'floor/culture.json'];
const removed: string[] = [];
for (const f of files) {
  const p = resolve(dir, 'content', f);
  const raw = readFileSync(p, 'utf8');
  const rows = JSON.parse(raw) as { id: string }[];
  const keep = rows.filter((r) => !ids.has(r.id));
  removed.push(...rows.filter((r) => ids.has(r.id)).map((r) => r.id));
  const oneRowPerLine = raw.startsWith('[{');
  writeFileSync(p, oneRowPerLine ? '[' + keep.map((r) => JSON.stringify(r)).join(',\n') + ']\n' : JSON.stringify(keep, null, 1) + '\n');
}
const missing = [...ids].filter((i) => !removed.includes(i));
console.log(`${pack}: removed ${removed.length}${missing.length ? `; not found: ${missing.join(', ')}` : ''}`);
