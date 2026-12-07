// `node tools/content-pipeline/src/lookup/build.ts <pack> [--todo]` (pnpm content:glossary <pack>; ADR-0051 Proposed):
// builds packages/packs/<pack>/content/lookup/glossary.json, the pack's own-data glossary for reader tap-lookup.
// Sources (all project-authored, no third-party data): docs/curriculum/<pack>/lexicon_slice.json entries whose lemma
// occurs in a reader text, and generated/<pack>/glossary-drafts.json (AI-drafted glosses for the reader texts' words,
// "AI-drafted, unreviewed"). Japanese-script packs read their words from content/lookup/tokens.json (fugashi + UniDic,
// `uv run py/tokenise_ja.py <pack>`); other packs use their own segmenter when it is self-contained
// (src/capabilities/segment.ts), else whitespace words. Prints the hit rate per text group; `--todo` lists the words
// without an entry (with their count and first text), for the next draft batch.
// ADR-0052 (word details): every entry also carries, when known, its part of speech `p` (curriculum lexicon; else
// generated/<pack>/token-pos.json from the UniDic tokens, or the AI-drafted generated/<pack>/glossary-pos.json), its
// curriculum difficulty `d` or the lowest level label `l` of a retelling it occurs in, and up to two example
// sentences `e` (indexes into `ex`, the ids of the shortest shown sentences that use the word).
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { loadJson } from '../lib/curriculum.ts';
import { curriculumFile, generatedDir, packDir } from '../lib/paths.ts';
import { EDRDG_CREDIT, EDRDG_RELEASE, indexJmdict, isCommon, kanjiInfo, loadJmdict, loadKanjidic, matchJmdict, sensesOf, type JmIndex } from './edrdg.ts';

/** Packs whose glossary and character notes take JMdict / KANJIDIC2 data (owner decision 7 Dec 2026, ADR-0052 addendum 2). */
const EDRDG_PACKS = new Set(['ja']);
const HAN = /\p{Script=Han}/u;

/**
 * ADR-0052 addendum 2: JMdict senses for one glossary entry (kanji form + reading, then the form with a voiced reading). Drafted entries
 * keep their AI-drafted gloss only for the languages JMdict does not cover (and keep its label there); curriculum
 * entries keep the course gloss as data. Returns how the entry matched.
 */
export function withJmdict(e: Entry, ix: JmIndex, strict = false): 'form+reading' | 'form' | undefined {
  const m = matchJmdict(ix, e.h, e.r, e.p?.split(' ')[0], strict, e.g.en);
  if (!m) return undefined;
  const s = sensesOf(m.word, e.h, m.reading ?? e.r);
  if (!Object.keys(s).length) return undefined;
  e.s = s;
  if (isCommon(m.word, e.h, m.reading ?? e.r)) e.c = 1;
  if (!e.p) {
    const p = Object.values(s)[0]?.[0]?.[1]?.split(' ')[0];
    if (p) e.p = p;
  }
  if (e.src === 'drafted') for (const l of Object.keys(s)) delete e.g[l];
  return m.how;
}

type Seg = { text: string; lemma?: string; reading?: string };
type Sense = [string] | [string, string];
type Entry = { h: string; r?: string; g: Record<string, string>; src: 'curriculum' | 'drafted' | 'dictionary'; p?: string; d?: number; l?: string; e?: number[]; s?: Record<string, Sense[]>; c?: 1 };

export const posSchema = z.object({ promptVersion: z.literal('reader-pos@1'), note: z.string(), pos: z.record(z.string().regex(/^[a-z-]+$/), z.string()) }).strict();

export const draftSchema = z
  .object({
    promptVersion: z.literal('reader-glossary@1'),
    note: z.string(),
    /** [headword, en, de, zh, forms? (space-separated inflected forms seen in the texts), reading? (pins one of several)] */
    entries: z.array(z.union([z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]), z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1), z.string()]), z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1), z.string(), z.string().min(1)])])),
  })
  .strict();

/** ADR-0052 addendum: inflected forms checked by hand against the pack's lemma-candidate guesses (`--audit --all`): headword → forms. */
export const formsSchema = z.object({ promptVersion: z.literal('reader-forms@1'), note: z.string(), forms: z.record(z.string().min(1), z.string()) }).strict();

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
  group: 'retelling' | 'floor' | 'context' | 'lesson' | 'corner';
  text: string;
  gloss?: Record<string, string>;
  /** Level label of the retelling the sentence belongs to. */
  level?: string;
  /** Not shown in the reader list (held-out contexts): tokenised for lessons, never used as an example. */
  hidden?: boolean;
}

export function readerSources(pack: string): ReaderSrc[] {
  const d = resolve(packDir(pack), 'content');
  const read = <T>(p: string): T | undefined => (existsSync(resolve(d, p)) ? (JSON.parse(readFileSync(resolve(d, p), 'utf8')) as T) : undefined);
  const out: ReaderSrc[] = [];
  type Pd = { id: string; level?: string; title: { text: string }; sentences: { id: string; text: string; gloss: Record<string, string> }[] };
  for (const t of read<Pd[]>('pd/retellings.json') ?? []) {
    out.push({ id: `${t.id}#title`, group: 'retelling', text: t.title.text });
    for (const s of t.sentences) out.push({ id: s.id, group: 'retelling', text: s.text, gloss: s.gloss, ...(t.level ? { level: t.level } : {}) });
  }
  for (const f of ['natural', 'culture', 'scenes']) for (const x of read<{ id: string; text: string }[]>(`floor/${f}.json`) ?? []) out.push({ id: x.id, group: 'floor', text: x.text });
  for (const c of read<{ id: string; text: string; heldOut?: boolean; gloss?: Record<string, string> }[]>('seed/contexts.json') ?? [])
    out.push({ id: c.id, group: 'context', text: c.text, ...(c.gloss ? { gloss: c.gloss } : {}), ...(c.heldOut ? { hidden: true } : {}) });
  // ADR-0052 addendum: the other target-language lines a lesson shows (same ids as py/tokenise_ja.py)
  for (const u of read<{ id: string; json?: { record?: { examplePattern?: unknown } } }[]>('seed/units.json') ?? []) {
    const ex = u.json?.record?.examplePattern;
    if (typeof ex === 'string' && ex.trim()) out.push({ id: `${u.id}#example`, group: 'lesson', text: ex.trim() });
  }
  for (const h of read<{ id: string; tl?: string }[]>('hooks/hooks.json') ?? []) if (h.tl) out.push({ id: `${h.id}#tl`, group: 'lesson', text: h.tl });
  for (const t of read<{ themes?: { id: string; title: { text: string } }[] }>('hooks/themes.json')?.themes ?? []) out.push({ id: `${t.id}#title`, group: 'lesson', text: t.title.text });
  // ADR-0058 Library corner (same ids as py/tokenise_ja.py); no glosses here, so corner lines are never word-sheet examples
  type Txt = { text: string };
  type Corner = { articles?: { id: string; title: Txt; paragraphs: (Txt & { id: string })[][]; questions?: { id: string; prompt: Txt; answer: Txt }[] }[]; media?: { id: string; phrases?: Txt[] }[] };
  const corner = read<Corner>('corner/corner.json');
  for (const a of corner?.articles ?? []) {
    out.push({ id: `${a.id}#title`, group: 'corner', text: a.title.text });
    for (const s of a.paragraphs.flat()) out.push({ id: s.id, group: 'corner', text: s.text });
    for (const q of a.questions ?? []) out.push({ id: `${q.id}#prompt`, group: 'corner', text: q.prompt.text }, { id: `${q.id}#answer`, group: 'corner', text: q.answer.text });
  }
  for (const m of corner?.media ?? []) (m.phrases ?? []).forEach((p, i) => out.push({ id: `${m.id}#phrase${i + 1}`, group: 'corner', text: p.text }));
  return out;
}

/**
 * ADR-0052: per-character notes for the word sheet, derived from the build-time tokens only (no third-party
 * character dictionary, no invented readings): for every Han character the words of our texts that contain it
 * (`word reading`, most frequent first, at most 3) and the readings it has where the alignment is certain — a word
 * with exactly one Han character whose kana before and after it match the word's reading.
 */
export function scriptNotes(texts: readonly (readonly [string, string?, string?, ...unknown[]])[][]): string {
  const HAN = /\p{Script=Han}/u;
  const count = new Map<string, { word: string; reading: string; n: number }>();
  for (const toks of texts)
    for (const [surface, lemma, reading] of toks) {
      const word = lemma || surface;
      if (!reading || !HAN.test(word)) continue;
      const k = `${word} ${reading}`;
      const c = count.get(k) ?? { word, reading, n: 0 };
      c.n++;
      count.set(k, c);
    }
  const notes = new Map<string, { w: Map<string, number>; r: Map<string, number> }>();
  const at = (c: string) => notes.get(c) ?? notes.set(c, { w: new Map(), r: new Map() }).get(c)!;
  for (const { word, reading, n } of count.values()) {
    const chars = [...word];
    const han = chars.filter((c) => HAN.test(c));
    for (const c of new Set(han)) at(c).w.set(`${word} ${reading}`, n);
    if (han.length !== 1) continue;
    const i = chars.findIndex((c) => HAN.test(c));
    const pre = chars.slice(0, i).join('');
    const post = chars.slice(i + 1).join('');
    if (!reading.startsWith(pre) || !reading.endsWith(post) || reading.length <= pre.length + post.length) continue;
    const r = reading.slice(pre.length, reading.length - post.length);
    at(han[0]!).r.set(r, (at(han[0]!).r.get(r) ?? 0) + n);
  }
  const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([k]) => k);
  const rows = [...notes].sort((a, b) => a[0].localeCompare(b[0])).map(([c, x]) => `${JSON.stringify(c)}:${JSON.stringify({ ...(x.r.size ? { r: top(x.r) } : {}), w: top(x.w) })}`);
  return `{\n${rows.join(',\n')}\n}\n`;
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
  type Lex = { lemma: string; reading?: string | null; glosses: Record<string, string>; pos?: string | null; difficulty?: number | null };
  // part of speech of drafted entries: UniDic tokens (ja-script packs) or the AI-drafted tag file
  const posOf = new Map<string, string>();
  const tokPos = resolve(generatedDir(pack), 'token-pos.json');
  if (existsSync(tokPos)) for (const [h, c] of Object.entries(JSON.parse(readFileSync(tokPos, 'utf8')) as Record<string, string>)) posOf.set(key(h), c);
  const posFile = resolve(generatedDir(pack), 'glossary-pos.json');
  if (existsSync(posFile)) for (const [c, hs] of Object.entries(posSchema.parse(JSON.parse(readFileSync(posFile, 'utf8'))).pos)) for (const h of hs.split(/\s+/).filter(Boolean)) posOf.set(key(h), c);
  const lexFile = curriculumFile(pack, 'lexicon_slice.json');
  const lexicon = existsSync(lexFile) ? loadJson<{ entries: Lex[] }>(lexFile).entries : [];
  for (const x of lexicon) {
    if (!used.has(key(x.lemma)) || byHead.has(key(x.lemma))) continue;
    const g = Object.fromEntries(Object.entries(x.glosses ?? {}).filter(([, v]) => typeof v === 'string' && v));
    if (!Object.keys(g).length) continue;
    add({ h: x.lemma, ...(x.reading && x.reading !== x.lemma ? { r: x.reading } : {}), g, src: 'curriculum', ...(x.pos ? { p: x.pos } : {}), ...(typeof x.difficulty === 'number' ? { d: x.difficulty } : {}) });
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
      const i = cur ?? add({ h, ...(r ? { r } : {}), g: { en, de, zh }, src: 'drafted', ...(posOf.get(key(h)) ? { p: posOf.get(key(h))! } : {}) });
      for (const f of (fs ?? '').split(/\s+/).filter(Boolean)) {
        const k = key(f);
        if (k === key(h)) continue;
        forms[k] = [...new Set([...(forms[k] ?? []), i])];
      }
    }
  }
  // 2a. reviewed inflected forms of existing headwords (curriculum or drafted): a firm hit instead of a guess
  const formsFile = resolve(generatedDir(pack), 'glossary-forms.json');
  if (existsSync(formsFile))
    for (const [h, fs] of Object.entries(formsSchema.parse(JSON.parse(readFileSync(formsFile, 'utf8'))).forms)) {
      const ix = byHead.get(key(h));
      if (!ix) throw new Error(`glossary-forms.json: no entry for ${h}`);
      for (const f of fs.split(/\s+/).filter(Boolean)) if (key(f) !== key(h)) forms[key(f)] = [...new Set([...(forms[key(f)] ?? []), ...ix])];
    }
  // a listed form that is also a headword keeps that entry too (été: être + summer)
  for (const k of Object.keys(forms)) forms[k] = [...new Set([...forms[k]!, ...(byHead.get(k) ?? [])])].sort((a, b) => a - b);
  const units = existsSync(resolve(packDir(pack), 'content/seed/units.json'))
    ? (JSON.parse(readFileSync(resolve(packDir(pack), 'content/seed/units.json'), 'utf8')) as { kind: string; json?: { record?: { lemma?: string; form?: string } } }[])
    : [];
  const unitHeads = new Set(units.filter((u) => u.kind !== 'grammar').map((u) => u.json?.record?.lemma ?? u.json?.record?.form).filter((x): x is string => !!x).map(key));
  // 2b. ADR-0052: per entry, the lowest retelling level it occurs in (drafted entries) and up to two example sentences
  // (shortest shown sentences with a translation; retellings first). Same key order as the app's lookup.
  const entriesOf = (w: Seg): number[] => {
    for (const k of [w.text, ...(w.lemma ? [w.lemma] : [])].map(key)) {
      const hit = forms[k] ?? byHead.get(k);
      if (hit) return hit.length > 1 && w.reading ? (hit.filter((i) => entries[i]!.r === w.reading).length ? hit.filter((i) => entries[i]!.r === w.reading) : hit) : hit;
    }
    for (const k of candidates(w.text).map(key)) if (byHead.has(k)) return byHead.get(k)!;
    return [];
  };
  // 2c. ADR-0052 addendum 2: JMdict senses for every headword it can match; JMdict-only entries for the words of our
  // texts that have none yet (form + reading from the UniDic tokens, strictly)
  const dictStats = { formReading: 0, form: 0, added: 0 };
  let credit: string | undefined;
  if (EDRDG_PACKS.has(pack)) {
    const jm = loadJmdict();
    const ix = indexJmdict(jm.words);
    credit = EDRDG_CREDIT;
    for (const e of entries) {
      const how = withJmdict(e, ix);
      if (how === 'form+reading') dictStats.formReading++;
      else if (how === 'form') dictStats.form++;
    }
    const seenNew = new Set<string>();
    for (const s of sources)
      for (const w of words.get(s.id)!) {
        const h = w.lemma ?? w.text;
        if (/^\p{N}+$/u.test(h) || seenNew.has(h) || entriesOf(w).length || keysOf(w).some((k) => unitHeads.has(k))) continue;
        seenNew.add(h);
        const kanaOnly = !HAN.test(h);
        if (kanaOnly && [...h].length < 2) continue; // one kana: too ambiguous without a reviewed list
        if (!kanaOnly && !w.reading) continue;
        const e: Entry = { h, ...(w.reading && w.reading !== h ? { r: w.reading } : {}), g: {}, src: 'dictionary', ...(posOf.get(key(h)) ? { p: posOf.get(key(h))! } : {}) };
        // a kana word without a gloss of our own: only when JMdict has exactly one entry for it, written in kana
        if (kanaOnly) {
          const m = matchJmdict(ix, h, undefined, e.p);
          if (!m || (ix.byKana.get(h)?.length ?? 0) > 1 || (m.word.kanji.length && !m.word.sense[0]?.misc.includes('uk'))) continue;
        }
        if (!withJmdict(e, ix, true)) continue;
        add(e);
        dictStats.added++;
      }
  }
  const levelRank = new Map<string, number>();
  const exOf = new Map<number, { id: string; len: number; rank: number }[]>();
  for (const s of sources) {
    if (s.level && !levelRank.has(s.level)) levelRank.set(s.level, levelRank.size);
    for (const i of new Set(words.get(s.id)!.flatMap(entriesOf))) {
      const e = entries[i]!;
      if (s.level && e.src !== 'curriculum' && e.d === undefined && e.l === undefined) e.l = s.level; // sources are listed easiest retelling first
      if (s.gloss && !s.hidden && s.group !== 'floor') exOf.set(i, [...(exOf.get(i) ?? []), { id: s.id, len: s.text.length, rank: s.group === 'retelling' ? 0 : 1 }]);
    }
  }
  const ex: string[] = [];
  const exIndex = new Map<string, number>();
  for (const [i, list] of exOf) {
    const best = list.filter((x) => x.len >= 8).sort((a, b) => a.rank - b.rank || a.len - b.len).slice(0, 2);
    if (!best.length) continue;
    entries[i]!.e = best.map((x) => {
      if (!exIndex.has(x.id)) exIndex.set(x.id, ex.push(x.id) - 1);
      return exIndex.get(x.id)!;
    });
  }
  // 3. hit rates (same order as the app: listed form, headword, token lemma, lemma candidates)
  const hit = (w: Seg) => keysOf(w).some((k) => unitHeads.has(k) || !!forms[k] || byHead.has(k));
  const stats = new Map<string, { n: number; hit: number; content: number; contentHit: number }>();
  const missing = new Map<string, { n: number; at: string }>();
  for (const s of sources) {
    if (s.hidden) continue;
    const st = stats.get(s.group) ?? { n: 0, hit: 0, content: 0, contentHit: 0 };
    for (const w of words.get(s.id)!) {
      if (/^\p{N}+$/u.test(w.text)) continue;
      const ok = hit(w);
      const content = !closed(w.text);
      st.n++;
      st.hit += ok ? 1 : 0;
      st.content += content ? 1 : 0;
      st.contentHit += content && ok ? 1 : 0;
      if (!ok && (todo ? s.group === 'retelling' || s.group === 'corner' || process.argv.includes('--all') : false)) {
        const k = w.lemma ?? key(w.text);
        const m = missing.get(k) ?? { n: 0, at: s.id };
        m.n++;
        missing.set(k, m);
      }
    }
    stats.set(s.group, st);
  }
  const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)} %` : '—');
  const out = resolve(packDir(pack), 'content/lookup');
  mkdirSync(out, { recursive: true });
  const body = `{${credit ? `"credit":${JSON.stringify(credit)},\n` : ''}"entries":[\n${entries.map((e) => JSON.stringify(e)).join(',\n')}\n],\n"forms":${JSON.stringify(forms)},\n"ex":${JSON.stringify(ex)}}\n`;
  writeFileSync(resolve(out, 'glossary.json'), body);
  if (tokens) {
    // ADR-0052 / addendum 2: character notes from our tokens, plus KANJIDIC2 meanings, readings, strokes and levels
    const notes = JSON.parse(scriptNotes(Object.values(tokens))) as Record<string, Record<string, unknown>>;
    let kd = 0;
    let scredit: string | undefined;
    if (EDRDG_PACKS.has(pack)) {
      const by = new Map(loadKanjidic().characters.map((c) => [c.literal, c]));
      for (const [c, n] of Object.entries(notes)) {
        const x = by.get(c);
        if (!x) continue;
        Object.assign(n, kanjiInfo(x));
        if (n.m) kd++;
      }
      scredit = EDRDG_CREDIT;
    }
    const rows = Object.entries(notes).map(([c, n]) => `${JSON.stringify(c)}:${JSON.stringify(n)}`);
    const sbody = `{${scredit ? `"credit":${JSON.stringify(scredit)},\n` : ''}"chars":{\n${rows.join(',\n')}\n}}\n`;
    writeFileSync(resolve(out, 'script.json'), sbody);
    console.log(`${pack}: script.json ${rows.length} characters (${kd} with a KANJIDIC2 meaning, ${pct(kd, rows.length)}), ${Math.round(Buffer.byteLength(sbody) / 1024)} KB`);
  }
  if (credit) {
    const withS = entries.filter((e) => e.s).length;
    console.log(`${pack}: JMdict ${EDRDG_RELEASE.tag}: ${withS} of ${entries.length} entries have JMdict senses (${pct(withS, entries.length)}): ${dictStats.formReading} by form + reading, ${dictStats.form} by form only, ${dictStats.added} added for unglossed words; German senses on ${entries.filter((e) => e.s?.de).length}; still AI-drafted only: ${entries.filter((e) => e.src === 'drafted' && !e.s).length}`);
  }
  console.log(`${pack}: ${entries.length} entries (${entries.filter((e) => e.src === 'curriculum').length} curriculum), ${Object.keys(forms).length} forms, ${Math.round(Buffer.byteLength(body) / 1024)} KB; with part of speech ${pct(entries.filter((e) => e.p).length, entries.length)}, level ${pct(entries.filter((e) => e.d !== undefined || e.l).length, entries.length)}, example ${pct(entries.filter((e) => e.e).length, entries.length)}`);
  for (const [g, st] of stats) console.log(`  ${g}: words ${pct(st.hit, st.n)} of ${st.n}, content words ${pct(st.contentHit, st.content)} of ${st.content}`);
  if (todo) for (const [k, m] of [...missing].sort((a, b) => b[1].n - a[1].n)) console.log(`TODO\t${k}\t${m.n}\t${m.at}`);
  // `--audit`: retelling words found only through a lemma-candidate guess (check that the guess is right)
  if (process.argv.includes('--audit')) {
    const seen = new Set<string>();
    for (const s of sources.filter((x) => x.group === 'retelling' || process.argv.includes('--all')))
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
