// `node tools/content-pipeline/src/lookup/build.ts <pack> [--todo]` (pnpm content:glossary <pack>; ADR-0051 Proposed):
// builds packages/packs/<pack>/content/lookup/glossary.json, the pack's own-data glossary for reader tap-lookup.
// Sources (all project-authored, no third-party data): docs/curriculum/<pack>/lexicon_slice.json entries whose lemma
// occurs in a reader text, and generated/<pack>/glossary-drafts.json (AI-drafted glosses for the reader texts' words,
// "AI-drafted, unreviewed"). Japanese-script packs read their words from content/lookup/tokens.json (fugashi + UniDic,
// `uv run py/tokenise_ja.py <pack>`); other packs use their own segmenter when it is self-contained
// (src/capabilities/segment.ts), else whitespace words. Prints the hit rate per text group; `--todo` lists the words
// without an entry (with their count and first text), for the next draft batch.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { loadJson } from '../lib/curriculum.ts';
import { curriculumFile, generatedDir, packDir } from '../lib/paths.ts';

type Seg = { text: string; lemma?: string; reading?: string };
type Entry = { h: string; r?: string; g: Record<string, string>; src: 'curriculum' | 'drafted' };

export const draftSchema = z
  .object({
    promptVersion: z.literal('reader-glossary@1'),
    note: z.string(),
    /** [headword, en, de, zh, forms? (space-separated inflected forms seen in the texts), reading? (pins one of several)] */
    entries: z.array(z.union([z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]), z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1), z.string()]), z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1), z.string(), z.string().min(1)])])),
  })
  .strict();

const KANJI = /[㐀-鿿々]/u;
const EDGE = /[\p{P}\p{S}]/u;
export const glossKey = (lang: string, s: string) => s.normalize('NFC').toLocaleLowerCase(lang).replace(/['’ʼ]/g, '’').replace(/\s+/g, ' ').trim();

function whitespaceWords(text: string): { text: string }[] {
  const out: { text: string }[] = [];
  for (const m of text.matchAll(/\S+/g)) {
    let a = 0;
    let b = m[0].length;
    while (a < b && EDGE.test(m[0][a]!)) a++;
    while (b > a && EDGE.test(m[0][b - 1]!)) b--;
    if (b > a) out.push({ text: m[0].slice(a, b) });
  }
  return out;
}

export interface ReaderSrc {
  id: string;
  group: 'retelling' | 'floor' | 'context';
  text: string;
  gloss?: Record<string, string>;
}

export function readerSources(pack: string): ReaderSrc[] {
  const d = resolve(packDir(pack), 'content');
  const read = <T>(p: string): T | undefined => (existsSync(resolve(d, p)) ? (JSON.parse(readFileSync(resolve(d, p), 'utf8')) as T) : undefined);
  const out: ReaderSrc[] = [];
  type Pd = { id: string; title: { text: string }; sentences: { id: string; text: string; gloss: Record<string, string> }[] };
  for (const t of read<Pd[]>('pd/retellings.json') ?? []) {
    out.push({ id: `${t.id}#title`, group: 'retelling', text: t.title.text });
    for (const s of t.sentences) out.push({ id: s.id, group: 'retelling', text: s.text, gloss: s.gloss });
  }
  for (const f of ['natural', 'culture', 'scenes']) for (const x of read<{ id: string; text: string }[]>(`floor/${f}.json`) ?? []) out.push({ id: x.id, group: 'floor', text: x.text });
  for (const c of read<{ id: string; text: string; heldOut?: boolean }[]>('seed/contexts.json') ?? []) if (!c.heldOut) out.push({ id: c.id, group: 'context', text: c.text });
  return out;
}

async function main() {
  const pack = process.argv[2] ?? '';
  if (!/^[a-z]{2,3}$/.test(pack) || !existsSync(packDir(pack))) throw new Error('usage: build.ts <pack> [--todo]');
  const todo = process.argv.includes('--todo');
  const key = (s: string) => glossKey(pack, s);
  const capability = async <T>(file: string, name: string): Promise<T | undefined> => {
    const p = resolve(packDir(pack), 'src/capabilities', file);
    if (!existsSync(p)) return undefined;
    try {
      return ((await import(pathToFileURL(p).href)) as Record<string, T>)[name];
    } catch {
      return undefined; // not self-contained (imports): fall back
    }
  };
  const segment = await capability<(t: string) => { text: string }[]>('segment.ts', 'segmentWords');
  const candidates = (await capability<(s: string) => string[]>('lookup.ts', 'lemmaCandidates')) ?? (() => []);
  const closed = (await capability<(s: string) => boolean>('lookup.ts', 'alwaysKnown')) ?? (() => false);
  const tokFile = resolve(packDir(pack), 'content/lookup/tokens.json');
  const tokens: Record<string, [string, string?, string?][]> | undefined = existsSync(tokFile) ? JSON.parse(readFileSync(tokFile, 'utf8')) : undefined;

  const sources = readerSources(pack);
  const words = new Map<string, Seg[]>();
  for (const s of sources) {
    const t = tokens?.[s.id];
    words.set(s.id, t ? t.map(([text, lemma, reading]) => ({ text, ...(lemma ? { lemma } : {}), ...(reading ? { reading } : {}) })) : (segment ?? whitespaceWords)(s.text));
  }
  // most frequent token reading per lemma (Japanese-script packs: readings come from UniDic only)
  const readings = new Map<string, Map<string, number>>();
  for (const ws of words.values())
    for (const w of ws)
      if (w.reading) {
        const m = readings.get(w.lemma ?? w.text) ?? new Map<string, number>();
        m.set(w.reading, (m.get(w.reading) ?? 0) + 1);
        readings.set(w.lemma ?? w.text, m);
      }
  const readingOf = (h: string) => [...(readings.get(h) ?? new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const keysOf = (w: Seg) => [w.text, ...(w.lemma ? [w.lemma] : []), ...candidates(w.text)].map(key);

  const entries: Entry[] = [];
  const byHead = new Map<string, number[]>();
  const add = (e: Entry) => {
    entries.push(e);
    byHead.set(key(e.h), [...(byHead.get(key(e.h)) ?? []), entries.length - 1]);
    return entries.length - 1;
  };
  // 1. curriculum lexicon entries a reader text uses (exact surface, token lemma or a lemma candidate)
  const used = new Set<string>();
  for (const ws of words.values()) for (const w of ws) for (const k of keysOf(w)) used.add(k);
  type Lex = { lemma: string; reading?: string | null; glosses: Record<string, string> };
  const lexFile = curriculumFile(pack, 'lexicon_slice.json');
  const lexicon = existsSync(lexFile) ? loadJson<{ entries: Lex[] }>(lexFile).entries : [];
  for (const x of lexicon) {
    if (!used.has(key(x.lemma)) || byHead.has(key(x.lemma))) continue;
    const g = Object.fromEntries(Object.entries(x.glosses ?? {}).filter(([, v]) => typeof v === 'string' && v));
    if (!Object.keys(g).length) continue;
    add({ h: x.lemma, ...(x.reading && x.reading !== x.lemma ? { r: x.reading } : {}), g, src: 'curriculum' });
  }
  // 2. AI-drafted glosses for the reader texts' words (a curriculum entry with the same headword wins)
  const draftFile = resolve(generatedDir(pack), 'glossary-drafts.json');
  const forms: Record<string, number[]> = {};
  if (existsSync(draftFile)) {
    const parsed = draftSchema.safeParse(JSON.parse(readFileSync(draftFile, 'utf8')));
    if (!parsed.success) throw new Error(`glossary-drafts.json: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
    const seen = new Set<string>();
    for (const [h, en, de, zh, fs, pin] of parsed.data.entries) {
      const r = pin ?? (KANJI.test(h) ? readingOf(h) : undefined);
      const dup = `${key(h)}\u0000${r ?? ''}`;
      if (seen.has(dup)) throw new Error(`glossary-drafts.json: duplicate headword ${h} ${r ?? ''}`);
      seen.add(dup);
      const cur = (byHead.get(key(h)) ?? []).find((i) => entries[i]!.src === 'curriculum');
      const i = cur ?? add({ h, ...(r ? { r } : {}), g: { en, de, zh }, src: 'drafted' });
      for (const f of (fs ?? '').split(/\s+/).filter(Boolean)) {
        const k = key(f);
        if (k === key(h)) continue;
        forms[k] = [...new Set([...(forms[k] ?? []), i])];
      }
    }
  }
  // a listed form that is also a headword keeps that entry too (été: être + summer)
  for (const k of Object.keys(forms)) forms[k] = [...new Set([...forms[k]!, ...(byHead.get(k) ?? [])])].sort((a, b) => a - b);
  // 3. hit rates (same order as the app: listed form, headword, token lemma, lemma candidates)
  const units = existsSync(resolve(packDir(pack), 'content/seed/units.json'))
    ? (JSON.parse(readFileSync(resolve(packDir(pack), 'content/seed/units.json'), 'utf8')) as { kind: string; json?: { record?: { lemma?: string; form?: string } } }[])
    : [];
  const unitHeads = new Set(units.filter((u) => u.kind !== 'grammar').map((u) => u.json?.record?.lemma ?? u.json?.record?.form).filter((x): x is string => !!x).map(key));
  const hit = (w: Seg) => keysOf(w).some((k) => unitHeads.has(k) || !!forms[k] || byHead.has(k));
  const stats = new Map<string, { n: number; hit: number; content: number; contentHit: number }>();
  const missing = new Map<string, { n: number; at: string }>();
  for (const s of sources) {
    const st = stats.get(s.group) ?? { n: 0, hit: 0, content: 0, contentHit: 0 };
    for (const w of words.get(s.id)!) {
      if (/^\p{N}+$/u.test(w.text)) continue;
      const ok = hit(w);
      const content = !closed(w.text);
      st.n++;
      st.hit += ok ? 1 : 0;
      st.content += content ? 1 : 0;
      st.contentHit += content && ok ? 1 : 0;
      if (!ok && (todo ? s.group === 'retelling' || process.argv.includes('--all') : false)) {
        const k = w.lemma ?? key(w.text);
        const m = missing.get(k) ?? { n: 0, at: s.id };
        m.n++;
        missing.set(k, m);
      }
    }
    stats.set(s.group, st);
  }
  const out = resolve(packDir(pack), 'content/lookup');
  mkdirSync(out, { recursive: true });
  const body = `{"entries":[\n${entries.map((e) => JSON.stringify(e)).join(',\n')}\n],\n"forms":${JSON.stringify(forms)}}\n`;
  writeFileSync(resolve(out, 'glossary.json'), body);
  const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)} %` : '—');
  console.log(`${pack}: ${entries.length} entries (${entries.filter((e) => e.src === 'curriculum').length} curriculum), ${Object.keys(forms).length} forms, ${Math.round(Buffer.byteLength(body) / 1024)} KB`);
  for (const [g, st] of stats) console.log(`  ${g}: words ${pct(st.hit, st.n)} of ${st.n}, content words ${pct(st.contentHit, st.content)} of ${st.content}`);
  if (todo) for (const [k, m] of [...missing].sort((a, b) => b[1].n - a[1].n)) console.log(`TODO\t${k}\t${m.n}\t${m.at}`);
  // `--audit`: retelling words found only through a lemma-candidate guess (check that the guess is right)
  if (process.argv.includes('--audit')) {
    const seen = new Set<string>();
    for (const s of sources.filter((x) => x.group === 'retelling'))
      for (const w of words.get(s.id)!) {
        const direct = [w.text, ...(w.lemma ? [w.lemma] : [])].map(key);
        if (direct.some((k) => unitHeads.has(k) || !!forms[k] || byHead.has(k))) continue;
        const k = candidates(w.text).map(key).find((c) => unitHeads.has(c) || byHead.has(c));
        if (k && !seen.has(w.text)) {
          seen.add(w.text);
          console.log(`GUESS\t${w.text}\t→ ${k}`);
        }
      }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
