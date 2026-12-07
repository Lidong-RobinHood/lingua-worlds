// `node tools/content-pipeline/src/lookup/mergeDrafts.ts <pack> <batch.tsv>` (ADR-0052 addendum): merges one batch of
// AI-drafted glossary rows into generated/<pack>/glossary-drafts.json (and, for packs whose part of speech is drafted
// too, generated/<pack>/glossary-pos.json). A row whose headword already has a draft only adds its inflected forms.
// Batch rows are tab-separated: `headword, en, de, zh` (packs with build-time tokens: part of speech and reading come
// from the tokeniser) or `headword, pos, en, de, zh, forms` (forms space-separated). The batch file itself is not kept.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { draftSchema, glossKey, posSchema } from './build.ts';

const [pack = '', batch = ''] = process.argv.slice(2);
if (!/^[a-z]{2,3}$/.test(pack) || !existsSync(packDir(pack)) || !existsSync(batch)) throw new Error('usage: mergeDrafts.ts <pack> <batch.tsv>');
const key = (s: string) => glossKey(pack, s);
const draftFile = resolve(generatedDir(pack), 'glossary-drafts.json');
const drafts = draftSchema.parse(JSON.parse(readFileSync(draftFile, 'utf8')));
const posFile = resolve(generatedDir(pack), 'glossary-pos.json');
const pos = existsSync(posFile) ? posSchema.parse(JSON.parse(readFileSync(posFile, 'utf8'))) : undefined;
const tagged = new Set(Object.values(pos?.pos ?? {}).flatMap((hs) => hs.split(/\s+/).filter(Boolean).map(key)));

const rows = drafts.entries.map((e) => [...e] as string[]);
const byHead = new Map(rows.map((r) => [key(r[0]!), r]));
let added = 0;
let formsOnly = 0;
for (const line of readFileSync(batch, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  const f = line.split('\t').map((x) => x.trim());
  const withPos = f.length >= 5;
  const [h = '', p = '', en = '', de = '', zh = '', forms = ''] = withPos ? f : [f[0], '', f[1], f[2], f[3], ''];
  if (!h || !en || !de || !zh) throw new Error(`bad row: ${line}`);
  const seen = byHead.get(key(h));
  if (seen) {
    // the headword is drafted already: keep its glosses, add the new forms
    const all = [...new Set([...(seen[4] ?? '').split(/\s+/), ...forms.split(/\s+/)].filter(Boolean))].join(' ');
    if (all !== (seen[4] ?? '')) {
      seen[4] = all;
      formsOnly++;
    }
    continue;
  }
  const row = forms ? [h, en, de, zh, forms] : [h, en, de, zh];
  rows.push(row);
  byHead.set(key(h), row);
  added++;
  if (pos && p && !tagged.has(key(h))) {
    pos.pos[p] = `${pos.pos[p] ?? ''} ${h}`.trim();
    tagged.add(key(h));
  }
}
const note = drafts.note.includes('lesson texts') ? drafts.note : `${drafts.note} Second batch (4 Dec 2026, ADR-0052 addendum): the words of the lesson texts (floor passages, example sentences, unit examples, memory-hook anchors, theme titles) seen at least twice, and the inflected forms seen there.`;
writeFileSync(draftFile, `{"promptVersion":"reader-glossary@1","note":${JSON.stringify(note)},"entries":[\n${rows.map((r) => `[${r.map((x) => JSON.stringify(x)).join(', ')}]`).join(',\n')}\n]}\n`);
if (pos) writeFileSync(posFile, `${JSON.stringify(pos, null, 1)}\n`);
console.log(`${pack}: ${added} new headwords, ${formsOnly} headwords with new forms → ${rows.length} drafts`);
