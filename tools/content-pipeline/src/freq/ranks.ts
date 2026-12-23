// S0 lemma ranks (CONTENT_PIPELINE S0, LANGUAGE_PACK_SPEC §9.1, ADR-0078).
// `node tools/content-pipeline/src/freq/ranks.ts <pack> [n]` reads generated/<pack>/freq-forms.json (wordfreq word
// forms, py/freq_forms.py) and the drafted lemma map generated/<pack>/freq-lemmas-*.json, sums the form frequencies
// per lemma and writes the top n (default 4,000) to packages/packs/<pack>/content/freq/ranks.json — a CC BY-SA 4.0
// file (folder LICENSE; ledger row wordfreq-3.1.1). The lemma map is AI-drafted and unreviewed.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generatedDir, packDir } from '../lib/paths.ts';

/** form → [lemma, pos] | [lemma, pos, lemma2, pos2, share2] | ['', 'proper' | 'foreign' | 'skip'] */
export type LemmaMap = Record<string, [string, string] | [string, string, string, string, number]>;
export interface FormRow {
  form: string;
  freq: number;
}
export interface LemmaRank {
  rank: number;
  lemma: string;
  pos: string;
  freq: number;
  forms: string[];
}

const deaccent = (w: string) => w.normalize('NFD').replace(/[\u0301\u0308]/g, '').normalize('NFC');

/** A form the lemma map skipped as a typo because its accent is missing ("tambien") takes the mapping of the one
 * accented form it stands for ("también"); when two accented forms compete ("está" / "ésta") it stays skipped. */
export function foldAccentless(map: LemmaMap): LemmaMap {
  const by = new Map<string, string[]>();
  for (const k of Object.keys(map)) {
    const d = deaccent(k);
    if (d !== k && map[k]![0] !== '') by.set(d, [...(by.get(d) ?? []), k]);
  }
  const out: LemmaMap = { ...map };
  for (const [form, m] of Object.entries(map)) {
    if (m[0] !== '' || m[1] !== 'skip') continue;
    const cands = by.get(form);
    if (cands?.length === 1) out[form] = map[cands[0]!]!;
  }
  return out;
}

export function lemmaRanks(forms: FormRow[], map: LemmaMap, n: number): { ranks: LemmaRank[]; dropped: Record<'proper' | 'foreign' | 'skip', number>; unmapped: string[] } {
  const sum = new Map<string, { lemma: string; pos: string; freq: number; forms: Set<string> }>();
  const dropped = { proper: 0, foreign: 0, skip: 0 };
  const unmapped: string[] = [];
  const add = (lemma: string, pos: string, f: number, form: string) => {
    const k = `${lemma}|${pos}`;
    const e = sum.get(k) ?? { lemma, pos, freq: 0, forms: new Set<string>() };
    e.freq += f;
    e.forms.add(form);
    sum.set(k, e);
  };
  for (const { form, freq } of forms) {
    const m = map[form];
    if (!m) {
      unmapped.push(form);
      continue;
    }
    if (m[0] === '') {
      const why = m[1] as keyof typeof dropped;
      if (why in dropped) dropped[why]++;
      continue;
    }
    if (m.length === 5) {
      const share = m[4];
      add(m[0], m[1], freq * (1 - share), form);
      add(m[2], m[3], freq * share, form);
    } else add(m[0], m[1], freq, form);
  }
  const ranks = [...sum.values()]
    .sort((a, b) => b.freq - a.freq || (a.lemma < b.lemma ? -1 : a.lemma > b.lemma ? 1 : a.pos < b.pos ? -1 : 1))
    .slice(0, n)
    .map((e, i) => ({ rank: i + 1, lemma: e.lemma, pos: e.pos, freq: Number(e.freq.toPrecision(4)), forms: [...e.forms].sort() }));
  return { ranks, dropped, unmapped };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const pack = process.argv[2] ?? '';
  const n = Number(process.argv[3] ?? 4000);
  const dir = generatedDir(pack);
  const src = JSON.parse(readFileSync(resolve(dir, 'freq-forms.json'), 'utf8')) as { meta: Record<string, unknown>; forms: FormRow[] };
  const map: LemmaMap = {};
  for (const f of readdirSync(dir).filter((x) => /^freq-lemmas-\d+\.json$/.test(x)).sort()) Object.assign(map, JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as LemmaMap);
  const r = lemmaRanks(src.forms, foldAccentless(map), n);
  const out = resolve(packDir(pack), 'content/freq');
  if (!existsSync(out)) mkdirSync(out, { recursive: true });
  const meta = {
    licence: 'CC BY-SA 4.0 (see LICENSE in this folder)',
    source: `wordfreq ${String(src.meta.version)} by Robyn Speer, https://github.com/rspeer/wordfreq`,
    method: `the top ${src.forms.length} word forms grouped into lemmas (AI-drafted lemma map, unreviewed), frequencies summed per lemma (ambiguous forms split by an estimated share); names, foreign words and noise dropped`,
    freq: 'summed share of all running words',
    n: r.ranks.length,
  };
  writeFileSync(resolve(out, 'ranks.json'), JSON.stringify({ meta, ranks: r.ranks.map((x) => [x.rank, x.lemma, x.pos, x.freq]) }) + '\n');
  console.log(`${pack}: ${r.ranks.length} lemma ranks; dropped ${JSON.stringify(r.dropped)}; unmapped ${r.unmapped.length}${r.unmapped.length ? ` (e.g. ${r.unmapped.slice(0, 8).join(', ')})` : ''}`);
}
