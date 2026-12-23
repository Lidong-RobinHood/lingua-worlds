// `node tools/content-pipeline/src/grammar/mergeCli.ts <pack>` (pnpm content:grammar-merge <pack>; ADR-0078): merge the
// reviewed grammar drafts in generated/<pack>/ (grammar-a1b1/-b2/-c1.json, grammar-variety-review.json, the
// reviewer's grammar-review.json) into docs/curriculum/<pack>/grammar.json, and write the variety notes to
// packages/packs/<pack>/content/variety/notes.json. Schema-checked (unmodified curriculum Zod); exit 1 on any error.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { grammarItemSchema } from '../../../../packages/curriculum-schema/src/zod.ts';
import { curriculumFile, generatedDir, packDir } from '../lib/paths.ts';
import { mergeGrammar, notesByItem, type GFix, type GItem, type GNote, type GReview } from './merge.ts';

const pack = process.argv[2] ?? '';
if (!pack) throw new Error('usage: mergeCli.ts <pack>');
const gen = (f: string) => resolve(generatedDir(pack), f);
const read = <T>(f: string, fallback: T): T => (existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as T) : fallback);

const baseFile = curriculumFile(pack, 'grammar.json');
const base = read<{ items: GItem[]; count?: number }>(baseFile, { items: [] });
const draftNames = ['grammar-a1b1.json', 'grammar-b2.json', 'grammar-c1.json'];
const drafts = draftNames.map((f) => read<{ items: GItem[] }>(gen(f), { items: [] }).items);
const vr = read<{ variety?: Record<string, string>; fixes?: GFix[] }>(gen('grammar-variety-review.json'), {});
type Rev = { fixes?: (GFix & { file?: string })[]; noteFixes?: { itemId: string; text?: string; gloss?: Record<string, string>; drop?: boolean; variety?: string }[]; overlaps?: GReview['overlaps']; varietyChanges?: { itemId: string; variety: string }[] };
const fr = read<Rev>(gen('grammar-review.json'), {});

const review: GReview = {
  variety: { ...(vr.variety ?? {}), ...Object.fromEntries((fr.varietyChanges ?? []).map((v) => [v.itemId, v.variety])) },
  // agents' fixes carry the old text; the reviewer's replace the (possibly already fixed) field as a whole
  fixes: [...(vr.fixes ?? []), ...(fr.fixes ?? []).map(({ itemId, field, new: n }) => ({ itemId, field, new: n }))],
  overlaps: fr.overlaps ?? [],
};
const r = mergeGrammar(base.items, drafts, review);
const errors = [...r.errors];

for (const x of r.items) {
  const p = grammarItemSchema.strict().safeParse(x);
  if (!p.success) errors.push(`${x.id}: ${p.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
}
const ids = new Set(r.items.map((x) => x.id));
for (const x of r.items) for (const p of [...x.prereqs, x.spiralOf, x.confusedWith]) if (p && !ids.has(p)) errors.push(`${x.id}: unknown reference ${p}`);
// no prerequisite cycles
const state = new Map<string, 1 | 2>();
const byId = new Map(r.items.map((x) => [x.id, x]));
const visit = (id: string, path: string[]): void => {
  if (state.get(id) === 2) return;
  if (state.get(id) === 1) return void errors.push(`cycle ${[...path, id].join(' → ')}`);
  state.set(id, 1);
  for (const p of byId.get(id)?.prereqs ?? []) visit(p, [...path, id]);
  state.set(id, 2);
};
for (const x of r.items) visit(x.id, []);

// notes: the agents' files, then the reviewer's corrections (replace text/gloss, or drop)
const notes: GNote[] = ['grammar-a1b1-notes.json', 'grammar-b2-notes.json', 'grammar-c1-notes.json'].flatMap((f) => read<{ notes: GNote[] }>(gen(f), { notes: [] }).notes);
for (const nf of fr.noteFixes ?? []) {
  const i = notes.findIndex((n) => n.itemId === nf.itemId && (!nf.variety || n.variety === nf.variety));
  if (i < 0) {
    if (nf.text && nf.variety && !nf.drop) notes.push({ itemId: nf.itemId, variety: nf.variety, text: nf.text, ...(nf.gloss ? { gloss: nf.gloss } : {}) });
    else if (!nf.drop) errors.push(`note fix for ${nf.itemId}: no such note`);
    continue;
  }
  if (nf.drop) notes.splice(i, 1);
  else notes[i] = { ...notes[i]!, ...(nf.text ? { text: nf.text } : {}), ...(nf.gloss ? { gloss: nf.gloss } : {}) };
}
for (const n of notes) if (!ids.has(n.itemId)) errors.push(`note for unknown item ${n.itemId}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
writeFileSync(baseFile, JSON.stringify({ ...base, count: r.items.length, items: r.items }, null, 1) + '\n');
mkdirSync(resolve(packDir(pack), 'content/variety'), { recursive: true });
writeFileSync(resolve(packDir(pack), 'content/variety/notes.json'), JSON.stringify(notesByItem(notes, r.dropped), null, 1) + '\n');
console.log(`${pack}: ${r.items.length} grammar items (${r.dropped.size} duplicates dropped), notes for ${Object.keys(notesByItem(notes, r.dropped)).length} items`);
