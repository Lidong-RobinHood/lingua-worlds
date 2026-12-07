// JMdict and KANJIDIC2 for the Japanese glossary and character notes (owner decision 7 Dec 2026, ADR-0052 addendum 2;
// PRIVACY_AND_LICENSES §5). Build time only: the jmdict-simplified JSON releases (CC BY-SA 4.0, derived from the EDRDG
// files) are downloaded from a pinned release, checked against a pinned SHA-256 and cached under
// tools/content-pipeline/.cache/edrdg/ (never committed). Only the subset our texts use is written into the pack, as
// CC BY-SA 4.0 data with the EDRDG attribution (packages/packs/ja/content/lookup/PROVENANCE.md, licence-ledger.csv
// rows `jmdict` and `kanjidic2`). Senses tagged X ("not displayed in educational software") are never shipped.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PIPELINE } from '../lib/paths.ts';

export const EDRDG_RELEASE = {
  repo: 'scriptin/jmdict-simplified',
  tag: '3.6.2+20261201004531',
  /** EDRDG dictionary date of the release files. */
  dictDate: '2026-11-30',
  files: {
    jmdict: { asset: 'jmdict-all-3.6.2+20261201004531.json.zip', sha256: '356af617ab9ee1404befffb2263e260dbc3c8b9a56f31983ae9ab123aa130649' },
    kanjidic2: { asset: 'kanjidic2-all-3.6.2+20261201004531.json.zip', sha256: 'd90987e77140692dd21c2e69cf155c8a998f94aaa12da6dffb2c9ee1f9ec15ae' },
  },
} as const;

/** The credit line the word sheet shows under dictionary data (pack data, not UI copy). */
export const EDRDG_CREDIT = 'JMdict / KANJIDIC2 (EDRDG, CC BY-SA 4.0)';

// ------------------------------------------------------------------ jmdict-simplified shapes (fields we read)
export interface JmWord {
  id: string;
  kanji: { text: string; common: boolean }[];
  kana: { text: string; common: boolean; appliesToKanji: string[] }[];
  sense: { partOfSpeech: string[]; appliesToKanji: string[]; appliesToKana: string[]; misc: string[]; gloss: { lang: string; text: string }[] }[];
}
export interface KdChar {
  literal: string;
  misc: { grade?: number | null; strokeCounts: number[]; jlptLevel?: number | null };
  readingMeaning?: { groups: { readings: { type: string; value: string }[]; meanings: { lang: string; value: string }[] }[] } | null;
}

/** JMdict language codes we ship → support-language codes (JMdict has no Chinese glosses). */
const LANGS: Record<string, string> = { eng: 'en', ger: 'de' };
const MAX_SENSES = 3;
const MAX_GLOSSES = 3;

/**
 * JMdict part-of-speech tags → the ja pack's codes (packages/packs/ja/src/capabilities/details.ts labels them in plain
 * words). Tags without a plain label (archaic classes, "unclassified") are dropped rather than shown raw.
 */
export function posCodes(tags: readonly string[]): string {
  const out: string[] = [];
  const add = (c: string) => out.includes(c) || out.push(c);
  for (const t of tags) {
    if (t === 'vs') add('vs');
    else if (t === 'vt') add('tr');
    else if (t === 'vi') add('intr');
    else if (/^v5/.test(t)) add(t === 'v5r-i' ? 'vi' : 'v5');
    else if (t === 'v1' || t === 'v1-s') add('v1');
    else if (['vk', 'vs-i', 'vs-s', 'vz', 'vr', 'vn'].includes(t)) add('vi');
    else if (['n', 'n-adv', 'n-t'].includes(t)) add('n');
    else if (t === 'n-suf' || t === 'suf') add('suf');
    else if (t === 'n-pref' || t === 'pref') add('pref');
    else if (t === 'adj-i' || t === 'adj-ix') add('adj-i');
    else if (t === 'adj-na') add('adj-na');
    else if (t === 'adj-no') add('adj-no');
    else if (t === 'adj-pn' || t === 'adj-f') add('adn');
    else if (t === 'adv' || t === 'adv-to') add('adv');
    else if (t === 'prt') add('prt');
    else if (t === 'conj') add('conj');
    else if (t === 'int') add('intj');
    else if (t === 'pn') add('pron');
    else if (t === 'num') add('num');
    else if (t === 'ctr') add('ctr');
    else if (t === 'exp') add('exp');
    else if (t === 'cop') add('cop');
    else if (/^aux/.test(t)) add('aux');
  }
  // "noun or participle which takes suru" already says noun
  return (out.includes('vs') ? out.filter((c) => c !== 'n') : out).join(' ');
}

export interface JmIndex {
  byKanji: Map<string, JmWord[]>;
  byKana: Map<string, JmWord[]>;
}
export function indexJmdict(words: readonly JmWord[]): JmIndex {
  const byKanji = new Map<string, JmWord[]>();
  const byKana = new Map<string, JmWord[]>();
  const put = (m: Map<string, JmWord[]>, k: string, w: JmWord) => {
    const l = m.get(k);
    if (!l) m.set(k, [w]);
    else if (!l.includes(w)) l.push(w);
  };
  for (const w of words) {
    for (const k of w.kanji) put(byKanji, k.text, w);
    for (const k of w.kana) put(byKana, k.text, w);
  }
  return { byKanji, byKana };
}

const applies = (list: readonly string[], x: string) => list.includes('*') || list.includes(x);
const firstPos = (w: JmWord) => posCodes(w.sense.find((s) => s.partOfSpeech.length)?.partOfSpeech ?? []).split(' ');

const STOP = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'one', 'something', 'someone', 'etc', 'esp', 'usu', 'not', 'are', 'was', 'have', 'has', 'into', 'out', 'off', 'its', 'own', 'name', 'used', 'form', 'make', 'get', 'very']);
/** Lower-case English words of 3+ letters without a trailing s/ed/ing, minus filler words (homograph tie-break only). */
export function contentWords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 3 && !STOP.has(w))
      .map((w) => w.replace(/(ing|ed|es|s)$/, ''))
      .filter((w) => w.length >= 3),
  );
}

/** The first kana without its voicing mark (rendaku: ばこ ~ はこ). */
const unvoicedHead = (s: string) => s.normalize('NFD').replace(/^(.)[\u3099\u309a]/u, '$1').normalize('NFC');

/**
 * The JMdict entry for a glossary headword: kanji form + reading first, then (unless `strict`) the kanji form with a
 * reading that differs only by sequential voicing of its first kana (箱 ばこ → はこ). A kana headword matches a kana
 * form. A form whose reading does not match otherwise (or that has no reading) gets no entry: in our data that was a
 * different word (一つ目 "first" vs JMdict ひとつめ "one-eyed", 日間 vs にっかん), so the AI draft stays.
 * Ties: the glossary's part of speech, written-in-kana usage (kana headwords), the common mark, the reading's place in
 * the entry, then the JMdict order — after the number of words shared with our own English gloss (`hint`), which
 * separates homographs. `reading` is the JMdict reading the senses are filtered by.
 */
export function matchJmdict(ix: JmIndex, h: string, r?: string, pos?: string, strict = false, hint?: string): { word: JmWord; how: 'form+reading' | 'form'; reading?: string } | undefined {
  const hintWords = contentWords(hint ?? '');
  const overlap = (w: JmWord) => {
    if (!hintWords.size) return 0;
    const ws = contentWords(w.sense.flatMap((x) => x.gloss.filter((g) => g.lang === 'eng').map((g) => g.text)).join(' '));
    return [...hintWords].filter((x) => ws.has(x)).length;
  };
  const rank = (cands: JmWord[], kanaText: (w: JmWord) => string | undefined, kanaHead: boolean) =>
    cands
      .map((w, order) => {
        const kt = kanaText(w);
        const kana = kt ? w.kana.findIndex((k) => k.text === kt) : 0;
        const kanaOnly = kanaHead && (!w.kanji.length || w.sense[0]?.misc.includes('uk')) ? 1 : 0;
        const common = (kt ? w.kana[kana]?.common : w.kanji.find((k) => k.text === h)?.common) ? 1 : 0;
        const posHit = pos && firstPos(w).includes(pos) ? 1 : 0;
        return { w, key: [overlap(w), posHit, kanaOnly, common, -kana, -order] };
      })
      .sort((a, b) => {
        for (let i = 0; i < a.key.length; i++) if (a.key[i] !== b.key[i]) return b.key[i]! - a.key[i]!;
        return 0;
      })[0]?.w;
  const isKana = !/[^\u3040-\u30ffー]/u.test(h);
  if (isKana) {
    const cands = ix.byKana.get(h) ?? [];
    const w = rank(cands, () => h, true);
    // homographs written in kana (きじ, たいじ, ところ): with a gloss of our own to compare and none of the entries
    // sharing a word with it, the entry would be a guess — no match, our gloss stays
    if (w && cands.length > 1 && hintWords.size && overlap(w) === 0) return undefined;
    return w ? { word: w, how: 'form+reading', reading: h } : undefined;
  }
  if (!r) return undefined;
  const forms = ix.byKanji.get(h) ?? [];
  const both = forms.filter((w) => w.kana.some((k) => k.text === r && applies(k.appliesToKanji, h)));
  const w = rank(both, () => r, false);
  if (w) return { word: w, how: 'form+reading', reading: r };
  if (strict) return undefined;
  const voicedOf = (x: JmWord) => x.kana.find((k) => k.text !== r && k.text.length === r.length && unvoicedHead(k.text) === unvoicedHead(r) && k.text.slice(1) === r.slice(1) && applies(k.appliesToKanji, h))?.text;
  const v = rank(forms.filter((x) => voicedOf(x)), voicedOf, false);
  const vr = v && voicedOf(v);
  return v && vr ? { word: v, how: 'form', reading: vr } : undefined;
}

/** A matched entry's senses for one headword/reading: per support language up to three `[glosses, posCodes?]`
 * (codes only where they change from the sense before). */
export function sensesOf(w: JmWord, h: string, r?: string): Record<string, ([string] | [string, string])[]> {
  const out: Record<string, ([string] | [string, string])[]> = {};
  const isKana = !/[^぀-ヿー]/u.test(h);
  let pos: string[] = [];
  for (const s of w.sense) {
    if (s.partOfSpeech.length) pos = s.partOfSpeech;
    if (s.misc.includes('X')) continue;
    if (!isKana && !applies(s.appliesToKanji, h)) continue;
    const reading = isKana ? h : r;
    if (reading && w.kana.some((k) => k.text === reading) && !applies(s.appliesToKana, reading)) continue;
    const byLang = new Map<string, string[]>();
    for (const g of s.gloss) {
      const l = LANGS[g.lang];
      if (l) byLang.set(l, [...(byLang.get(l) ?? []), g.text]);
    }
    for (const [l, gs] of byLang) {
      const list = (out[l] ??= []);
      if (list.length >= MAX_SENSES) continue;
      const p = posCodes(pos);
      // a sense without codes has the codes of the sense before it (same language), as in JMdict itself
      const prev = [...list].reverse().find((x) => x[1] !== undefined)?.[1];
      const text = [...new Set(gs)].slice(0, MAX_GLOSSES).join('; ');
      list.push(p && p !== prev ? [text, p] : [text]);
    }
  }
  return out;
}

/** Whether the matched form (kanji form, or the kana form of a kana headword / the reading) carries a JMdict priority mark. */
export function isCommon(w: JmWord, h: string, r?: string): boolean {
  const k = w.kanji.find((x) => x.text === h);
  if (k) return k.common && (!r || w.kana.some((x) => x.text === r && x.common));
  return w.kana.some((x) => x.text === h && x.common);
}

/** KANJIDIC2 → PackCharInfo fields: English meanings (KANJIDIC2 has en/fr/es/pt, no de or zh), on/kun readings,
 * stroke count, school grade and the (pre-2010, four-level) JLPT level. */
export function kanjiInfo(c: KdChar): { m?: Record<string, string>; rd?: Record<string, string[]>; n?: number; lv?: Record<string, number> } {
  const groups = c.readingMeaning?.groups ?? [];
  const en = groups.flatMap((g) => g.meanings.filter((m) => m.lang === 'en').map((m) => m.value)).slice(0, 4);
  const on = groups.flatMap((g) => g.readings.filter((x) => x.type === 'ja_on').map((x) => x.value)).slice(0, 3);
  const kun = groups.flatMap((g) => g.readings.filter((x) => x.type === 'ja_kun').map((x) => x.value.replace(/\.(.+)$/u, '($1)'))).slice(0, 4);
  const lv: Record<string, number> = {};
  if (c.misc.grade) lv.grade = c.misc.grade;
  if (c.misc.jlptLevel) lv.jlpt = c.misc.jlptLevel;
  return {
    ...(en.length ? { m: { en: en.join('; ') } } : {}),
    ...(on.length || kun.length ? { rd: { ...(on.length ? { on } : {}), ...(kun.length ? { kun } : {}) } } : {}),
    ...(c.misc.strokeCounts[0] ? { n: c.misc.strokeCounts[0] } : {}),
    ...(Object.keys(lv).length ? { lv } : {}),
  };
}

// ------------------------------------------------------------------ fetch (pinned release, checked SHA-256)
const CACHE = resolve(PIPELINE, '.cache/edrdg');
const sha256 = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');

/** Downloads (once) and verifies a release file; returns the path of the unzipped JSON. Needs curl and unzip. */
export function ensureEdrdg(name: keyof typeof EDRDG_RELEASE.files): string {
  const f = EDRDG_RELEASE.files[name];
  mkdirSync(CACHE, { recursive: true });
  const zip = resolve(CACHE, f.asset);
  if (!existsSync(zip) || sha256(zip) !== f.sha256) {
    const url = `https://github.com/${EDRDG_RELEASE.repo}/releases/download/${encodeURIComponent(EDRDG_RELEASE.tag)}/${encodeURIComponent(f.asset)}`;
    console.log(`edrdg: ${name} ← ${url}`);
    execFileSync('curl', ['-fsSL', '--retry', '3', '-o', `${zip}.part`, url], { stdio: ['ignore', 'inherit', 'inherit'] });
    renameSync(`${zip}.part`, zip);
  }
  const got = sha256(zip);
  if (got !== f.sha256) {
    rmSync(zip);
    throw new Error(`edrdg: ${f.asset} has SHA-256 ${got}, expected ${f.sha256}`);
  }
  const json = resolve(CACHE, `${name}.json`);
  if (!existsSync(json) || !existsSync(`${json}.sha`) || readFileSync(`${json}.sha`, 'utf8') !== f.sha256) {
    execFileSync('sh', ['-c', 'unzip -p "$1" > "$2"', 'unzip', zip, json]);
    writeFileSync(`${json}.sha`, f.sha256);
  }
  return json;
}

export function loadJmdict(): { dictDate: string; words: JmWord[] } {
  return JSON.parse(readFileSync(ensureEdrdg('jmdict'), 'utf8')) as { dictDate: string; words: JmWord[] };
}
export function loadKanjidic(): { dictDate: string; databaseVersion: string; characters: KdChar[] } {
  return JSON.parse(readFileSync(ensureEdrdg('kanjidic2'), 'utf8')) as { dictDate: string; databaseVersion: string; characters: KdChar[] };
}
