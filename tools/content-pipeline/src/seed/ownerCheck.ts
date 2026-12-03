// `node src/seed/ownerCheck.ts` → docs/review/M1-owner-check.md: 10 random seed units per pack (seeded, so the
// sample is reproducible) and every floor starter line, each with a stable id the owner can mark as doubtful.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, packDir } from '../lib/paths.ts';

type Ctx = { id: string; unitIds: string[]; text: string; heldOut: boolean; situation: string; register: string; gloss: Record<string, string> };
type Unit = { id: string; kind: string; json: { record: { form?: string; lemma?: string; reading?: string | null; meaning?: string | null; glosses?: Record<string, string> } } };
const load = <T>(p: string): T => JSON.parse(readFileSync(p, 'utf8')) as T;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const out: string[] = [
  '# M1 owner check — seed items and floor starter set',
  '',
  'Everything below is **AI-drafted, unreviewed**. Please read each line once. For every line you find doubtful (wrong, unnatural, or a fact you are not sure about), send me its id (for example `ja.gram.G054#3` or `fr.cul.012`). Doubtful lines are **deleted, not fixed by guesswork**. Audio is rendered only after this check. You may also swap seed lexemes (LANGUAGE_PACK_SPEC §9.1).',
  '',
  'Held-out sentences (marked *held-out*) are reserved for later transfer checks.',
  '',
];
for (const [pack, seed] of [['ja', 101], ['fr', 202], ['es', 303]] as const) {
  const dir = packDir(pack);
  const units = load<Unit[]>(resolve(dir, 'content/seed/units.json'));
  const ctx = load<Ctx[]>(resolve(dir, 'content/seed/contexts.json'));
  const r = rng(seed);
  const pool = [...units];
  const pick: Unit[] = [];
  while (pick.length < 10 && pool.length) pick.push(pool.splice(Math.floor(r() * pool.length), 1)[0]!);
  out.push(`## ${pack} — 10 random seed units (of ${units.length})`, '');
  for (const u of pick) {
    const rec = u.json.record;
    const head = rec.form ? `${rec.form} — ${rec.meaning ?? ''}` : `${rec.lemma}${rec.reading ? ` (${rec.reading})` : ''} — ${rec.glosses?.en ?? ''}`;
    out.push(`### ${u.id} · ${u.kind} · ${head}`, '');
    for (const c of ctx.filter((x) => x.unitIds[0] === u.id)) out.push(`- \`${c.id}\` ${c.text}${c.heldOut ? ' *(held-out)*' : ''}  \n  _${c.gloss.en}_ · ${c.register}, ${c.situation}`);
    out.push('');
  }
  const scenes = load<{ id: string; text: string; gloss: Record<string, string> }[]>(resolve(dir, 'content/floor/scenes.json'));
  const natural = load<{ id: string; kind: string; text: string; coverageAt: number; gloss: Record<string, string> }[]>(resolve(dir, 'content/floor/natural.json'));
  const culture = load<{ id: string; kind: string; text: string; note: string; gloss: Record<string, string> }[]>(resolve(dir, 'content/floor/culture.json'));
  out.push(`## ${pack} — floor starter set: ${scenes.length} scene openers`, '');
  for (const s of scenes) out.push(`- \`${s.id}\` ${s.text}  \n  _${s.gloss.en}_`);
  out.push('', `## ${pack} — floor starter set: ${natural.length} natural-speed items`, '');
  for (const n of natural) out.push(`- \`${n.id}\` (${n.kind}, coverageAt ${n.coverageAt}) ${n.text}  \n  _${n.gloss.en}_`, '');
  out.push(`## ${pack} — floor starter set: ${culture.length} culture lines`, '');
  for (const c of culture) out.push(`- \`${c.id}\` (${c.kind}) ${c.text}  \n  _${c.gloss.en}_ — ${c.note}`);
  out.push('');
}
writeFileSync(resolve(ROOT, 'docs/review/M1-owner-check.md'), out.join('\n') + '\n');
console.log('wrote docs/review/M1-owner-check.md');
