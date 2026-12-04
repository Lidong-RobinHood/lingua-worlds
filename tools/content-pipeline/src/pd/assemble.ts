// `node src/pd/assemble.ts <pack>` (CONTENT_PIPELINE §6.2 "graded retelling", stage S8 without originals):
// generated/<pack>/pd-retellings.json (own-words retellings of public-domain works, compact sentence tuples) →
// QC (schema, a gloss in every support language, unique ids, ≥ 6 sentences per version) →
// packages/packs/<pack>/content/pd/retellings.json (PackPdText[], LANGUAGE_PACK_SPEC capability `pdTexts`), each
// sentence carrying its clip once `pnpm audio:render <pack>` has rendered it. No original PD text is bundled, so no
// triple-test row is needed; provenance per work: content/pd/PROVENANCE.md. Exit 1 on any blocker (nothing written).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { generatedDir, packDir } from '../lib/paths.ts';
import { SEED_SLICES } from '../seed/slices.ts';
import { VOICES, clipHash, type AudioManifestRow } from '../audio/voices.ts';

const gloss = z.object({ en: z.string().min(1), de: z.string().min(1), zh: z.string().min(1) }).strict();
export const pdRetellingSchema = z
  .object({
    promptVersion: z.literal('pd-retelling@1'),
    texts: z
      .array(
        z
          .object({
            workId: z.string().regex(/^[a-z]{2}\.pd\.[a-z0-9-]+$/),
            levelTag: z.string().regex(/^[a-z0-9]+$/),
            level: z.string().min(1),
            work: z.object({ title: z.string().min(1), author: z.string().min(1).optional() }).strict(),
            title: z.object({ text: z.string().min(1), gloss }).strict(),
            note: gloss,
            sentences: z.array(z.tuple([z.string().min(2), z.string().min(1), z.string().min(1), z.string().min(1)])).min(6),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (!def) throw new Error(`unknown pack ${pack}`);
const src = resolve(generatedDir(pack), 'pd-retellings.json');
if (!existsSync(src)) {
  console.log(`${pack}: no pd-retellings.json`);
  process.exit(0);
}
const parsed = pdRetellingSchema.safeParse(JSON.parse(readFileSync(src, 'utf8')));
if (!parsed.success) {
  console.log(`BLOCKER Q1 pd-retellings.json: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  process.exit(1);
}
const support = def.supportLanguages;
if (support.join() !== 'en,de,zh') throw new Error('pd-retellings tuples hold en, de, zh glosses; extend the format for other support languages');

const manifestFile = resolve(packDir(pack), 'content/audio/manifest.json');
const manifest: Record<string, AudioManifestRow> = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {};
const voice = VOICES[pack];
const audioOf = (text: string) => {
  if (!voice) return {};
  const h = clipHash(voice, text);
  const row = manifest[h];
  return row ? { audio: { clipHash: h, durMs: row.durMs } } : {};
};
const today = new Date().toISOString().slice(0, 10);
const ids = new Set<string>();
const out = parsed.data.texts.map((t) => {
  const id = `${t.workId}.${t.levelTag}`;
  if (ids.has(id)) throw new Error(`duplicate retelling id ${id}`);
  ids.add(id);
  return {
    id,
    workId: t.workId,
    level: t.level,
    work: t.work,
    title: t.title,
    note: t.note,
    sentences: t.sentences.map(([text, en, de, zh], k) => ({ id: `${id}.s${String(k + 1).padStart(2, '0')}`, text, gloss: { en, de, zh }, ...audioOf(text) })),
    review: 'unreviewed',
    provenance: { stage: 'pd-retelling@1', generator: 'claude-code', generatedOn: today, qc: ['Q1', 'Q20'], reviewState: 'auto-verified' },
  };
});
const dir = resolve(packDir(pack), 'content/pd');
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, 'retellings.json'), JSON.stringify(out, null, 1) + '\n');
const n = out.reduce((a, t) => a + t.sentences.length, 0);
const voiced = out.reduce((a, t) => a + t.sentences.filter((s) => 'audio' in s).length, 0);
console.log(`${pack}: ${out.length} retellings, ${n} sentences, ${voiced} with audio`);
