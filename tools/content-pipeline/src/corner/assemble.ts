// `node src/corner/assemble.ts <pack>` (ADR-0058 Proposed, LANGUAGE_PACK_SPEC §3.17e; pnpm content:corner <pack>):
// generated/<pack>/corner.json (own-words timeless easy-news articles and curated media cards, compact tuples
// [tl, en, de, zh]) → ids, sentence ids, clips once `pnpm audio:render <pack>` has rendered them → the pack's
// content/corner/corner.json. The full shape and cross-checks (lengths, levels, links, quotes, urls) run in the pack's
// corner.test.ts (`@lw/core/corner-schema`) and in `pnpm check:packs <pack>`.
// Nothing third-party is copied: works are named and described in our own words, phrases are our own sentences, and
// every link was verified by hand and says what it opens (`linkKind`; content/corner/PROVENANCE.md). Exit 1 on any blocker (nothing written).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { generatedDir, packDir } from '../lib/paths.ts';
import { SEED_SLICES } from '../seed/slices.ts';
import { VOICES, clipHash, type AudioManifestRow } from '../audio/voices.ts';

const tuple = z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]);
const gloss = z.object({ en: z.string().min(1), de: z.string().min(1), zh: z.string().min(1) }).strict();
export const cornerSourceSchema = z
  .object({
    promptVersion: z.literal('corner-content@1'),
    note: z.string(),
    articles: z.array(
      z
        .object({
          slug: z.string().regex(/^[a-z0-9-]+$/),
          level: z.string().min(1),
          topic: z.string().regex(/^[a-z-]+$/),
          title: tuple,
          paragraphs: z.array(z.array(tuple).min(1)).min(2),
          notes: z.array(tuple).min(3),
          questions: z.array(z.tuple([tuple, tuple])).min(1),
        })
        .strict(),
    ),
    media: z.array(
      z
        .object({
          slug: z.string().regex(/^[a-z0-9-]+$/),
          kind: z.enum(['youtube', 'film', 'series', 'anime']),
          title: z.object({ original: z.string().min(1), romanised: z.string().min(1).optional(), translated: gloss.optional() }).strict(),
          creator: z.string().min(1).optional(),
          creatorEtAl: z.literal(true).optional(),
          level: z.string().min(1),
          description: gloss,
          why: gloss,
          phrases: z.array(tuple).min(3).max(5),
          url: z.string().min(1),
          linkKind: z.enum(['trailer', 'official', 'wikipedia', 'channel']),
          checked: z.string(),
          tipId: z.string().min(1).optional(),
        })
        .strict(),
    ),
  })
  .strict();

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (!def) throw new Error(`unknown pack ${pack}`);
const src = resolve(generatedDir(pack), 'corner.json');
if (!existsSync(src)) {
  console.log(`${pack}: no corner.json`);
  process.exit(0);
}
const parsed = cornerSourceSchema.safeParse(JSON.parse(readFileSync(src, 'utf8')));
if (!parsed.success) {
  console.log(`BLOCKER Q1 corner.json: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  process.exit(1);
}
if (def.supportLanguages.join() !== 'en,de,zh') throw new Error('corner tuples hold en, de, zh glosses; extend the format for other support languages');

const manifestFile = resolve(packDir(pack), 'content/audio/manifest.json');
const manifest: Record<string, AudioManifestRow> = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {};
const voice = VOICES[pack];
const audioOf = (text: string) => {
  if (!voice) return {};
  const h = clipHash(voice, text);
  const row = manifest[h];
  return row ? { audio: { clipHash: h, durMs: row.durMs } } : {};
};
const g = ([, en, de, zh]: readonly string[]) => ({ en: en!, de: de!, zh: zh! });

const corner = {
  articles: parsed.data.articles.map((a) => {
    const id = `${pack}.corner.a.${a.slug}`;
    return {
      id,
      level: a.level,
      topic: a.topic,
      title: { text: a.title[0], gloss: g(a.title) },
      paragraphs: a.paragraphs.map((p, pi) => p.map((t, si) => ({ id: `${id}.p${pi + 1}.s${String(si + 1).padStart(2, '0')}`, text: t[0], gloss: g(t), ...audioOf(t[0]) }))),
      notes: a.notes.map((t) => ({ tl: t[0], note: g(t) })),
      questions: a.questions.map(([q, ans], k) => ({ id: `${id}.q${k + 1}`, prompt: { text: q[0], gloss: g(q) }, answer: { text: ans[0], gloss: g(ans) } })),
      provenance: 'ai-drafted' as const,
      factCheck: 'not-rechecked' as const,
      review: 'unreviewed' as const,
    };
  }),
  media: parsed.data.media.map((m) => ({
    id: `${pack}.corner.m.${m.slug}`,
    kind: m.kind,
    title: m.title,
    ...(m.creator ? { creator: m.creator } : {}),
    ...(m.creatorEtAl ? { creatorEtAl: m.creatorEtAl } : {}),
    level: m.level,
    description: m.description,
    why: m.why,
    phrases: m.phrases.map((t) => ({ text: t[0], gloss: g(t) })),
    url: m.url,
    linkKind: m.linkKind,
    checked: m.checked,
    ...(m.tipId ? { tipId: m.tipId } : {}),
    factCheck: 'not-rechecked' as const,
    review: 'unreviewed' as const,
  })),
};

const dir = resolve(packDir(pack), 'content/corner');
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, 'corner.json'), JSON.stringify(corner, null, 1) + '\n');
const n = corner.articles.reduce((a, t) => a + t.paragraphs.flat().length, 0);
const voiced = corner.articles.reduce((a, t) => a + t.paragraphs.flat().filter((s) => 'audio' in s).length, 0);
console.log(`${pack}: ${corner.articles.length} articles (${n} sentences, ${voiced} with audio), ${corner.media.length} media cards`);
