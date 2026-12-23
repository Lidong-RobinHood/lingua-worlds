// `node tools/content-pipeline/src/seed/accept.ts <pack>` (ADR-0063, learner check 9 Dec 2026): writes
// packages/packs/<pack>/content/seed/accept.json — the answers a context accepts beyond its gap text and the unit gloss.
//   gap      the gap's reading from the pack's build-time tokens (content/lookup/tokens.json), when it reads differently
//            from how it is written; plus interchangeable forms from generated/<pack>/accept-rules.json `same`
//            (polite/plain endings, optional particles; AI-drafted, unreviewed)
//   meaning  per context and support language: the word the context's own translation uses when it shares the stem
//            of a gloss alternative ("ordered" for "placing an order"), plus the drafted `meaning` entries of the rules
//            file for translations that use another word (AI-drafted, unreviewed)
//   unitMeaning  the rules file's per-unit extra meanings ("hi" beside "hello")
// Nothing is invented here: readings only from tokens, words only from the pack's own translations or the rules file.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { glossRulesOf, type GlossRules } from '../../../../packages/language-data/src/glossRules.ts';
import { generatedDir, packDir } from '../lib/paths.ts';

type Token = [string, string?, string?, string?, string?];

/** Reading of one token as written: surface reading, else the reading of an uninflected word, else the surface. */
function tokenReading(t: Token): string | undefined {
  const [surface, lemma, reading, surfaceReading] = t;
  if (surfaceReading) return surfaceReading;
  const inflected = !!lemma && lemma !== surface;
  if (inflected) return reading ? undefined : surface; // an inflected word with only its lemma reading: not guessed
  return reading || surface;
}

/**
 * The gap [a, b) read through the build-time tokens of its sentence. A token cut by a gap edge counts only when the
 * cut part is also the matching end of its reading (kana tails). Characters the tokens leave out (punctuation) stay.
 * Undefined when the tokens do not line up, a reading is unknown, or the reading equals the written gap.
 */
export function gapReading(text: string, span: readonly [number, number], tokens: readonly Token[] | undefined): string | undefined {
  if (!tokens?.length) return undefined;
  const [a, b] = span;
  let pos = 0;
  let out = '';
  let covered = a;
  for (const t of tokens) {
    const s = t[0];
    const start = text.indexOf(s, pos);
    if (start < 0) return undefined;
    const end = start + s.length;
    pos = end;
    if (end <= a) continue;
    if (start >= b) break;
    if (start > covered) out += text.slice(covered, start);
    const r = tokenReading(t);
    if (r === undefined) return undefined;
    if (start >= a && end <= b) out += r;
    else {
      const part = text.slice(Math.max(start, a), Math.min(end, b));
      const ok = start < a ? r.endsWith(part) && s.endsWith(part) : r.startsWith(part) && s.startsWith(part);
      if (!ok) return undefined;
      out += part;
    }
    covered = Math.min(end, b);
  }
  if (covered < b) out += text.slice(covered, b);
  const gap = text.slice(a, b);
  return out && out !== gap ? out : undefined;
}

/** For the longest group member found in the gap, the gap with each other member of that group in its place. */
export function sameVariants(gap: string, groups: readonly (readonly string[])[]): string[] {
  let best: { group: readonly string[]; key: string } | undefined;
  for (const group of groups) for (const key of group) if (key && gap.includes(key) && (!best || key.length > best.key.length)) best = { group, key };
  if (!best) return [];
  const { group, key } = best;
  return group.filter((m) => m !== key).map((m) => gap.split(key).join(m));
}

const words = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

/** Same stem: a common prefix of ≥ 4 letters reaching to within 3 letters of the longer word ("ordered" ~ "order"). */
const sameStem = (x: string, y: string) => {
  let k = 0;
  while (k < x.length && k < y.length && x[k] === y[k]) k++;
  return k >= 4 && k >= Math.max(x.length, y.length) - 3;
};

/**
 * Words of a context translation that share the stem of a gloss alternative's last word, or are compounds built on
 * it, but would not already be accepted (the checker tolerates the language's endings itself). As written in the
 * translation, in its order, no repeats.
 */
export function translationWords(translation: string, alternatives: readonly string[], rules: GlossRules | undefined): string[] {
  const lasts = alternatives.map((a) => words(a).at(-1) ?? '').filter(Boolean);
  const tolerated = (w: string, l: string) => {
    if (w === l) return true;
    if (!rules) return false;
    const [short, long] = w.length < l.length ? [w, l] : [l, w];
    return short.length >= rules.minStem && long.startsWith(short) && rules.suffixes.includes(long.slice(short.length));
  };
  const out: string[] = [];
  const ws = words(translation);
  if (ws.some((w) => lasts.some((l) => tolerated(w, l)))) return out; // the translation already uses an accepted word
  // the word as the translation writes it (a capitalised noun stays capitalised on the answer line)
  const shown = translation.normalize('NFKC').split(/[\s\p{P}\p{S}]+/u).filter(Boolean);
  for (const w of ws) {
    const asWritten = shown.find((x) => x.toLowerCase() === w) ?? w;
    // the same stem, or a compound built on the gloss word ("Leitungswasser" for "Wasser")
    const compound = (l: string) => l.length >= 4 && w.length > l.length && (w.startsWith(l) || w.endsWith(l));
    if (!out.includes(asWritten) && lasts.some((l) => sameStem(w, l) || compound(l))) out.push(asWritten);
  }
  return out;
}

interface Ctx { id: string; unitIds: string[]; text: string; gloss: Record<string, string>; json?: { targetSpan?: [number, number] } }
interface Unit { id: string; kind: string; json: { record: { glosses?: Record<string, string> } } }
interface Rules {
  same?: Record<string, string[][]>;
  meaning?: Record<string, Record<string, string[]>>;
  unitMeaning?: Record<string, Record<string, string[]>>;
}

const glossAlternatives = (g: string) =>
  g
    .split(/[;,/、，；]/)
    .map((x) => x.replace(/\(.*?\)|（.*?）/g, '').trim().replace(/^(to|the|a|an)\s+/i, '').trim())
    .filter(Boolean);

export function buildAccept(i: { contexts: Ctx[]; units: Unit[]; tokens?: Record<string, Token[]>; rules: Rules; supportLangs: string[] }) {
  const units = new Map(i.units.map((u) => [u.id, u]));
  const gap: Record<string, string[]> = {};
  const meaning: Record<string, Record<string, string[]>> = {};
  for (const c of i.contexts) {
    const u = units.get(c.unitIds[0] ?? '');
    const span = c.json?.targetSpan;
    if (!u || !span) continue;
    // the gap: its reading and interchangeable forms — grammar alternatives, and for words the other variety's word
    // or spelling (ADR-0063, ADR-0078)
    const written = c.text.slice(span[0], span[1]);
    const reading = u.kind === 'grammar' ? gapReading(c.text, span, i.tokens?.[c.id]) : undefined;
    const forms = [written, ...sameVariants(written, i.rules.same?.[u.id] ?? [])];
    const extra = [...(reading ? [reading] : []), ...forms.slice(1)];
    const uniq = extra.filter((x, k) => x !== written && extra.indexOf(x) === k);
    if (uniq.length) gap[c.id] = uniq;
    if (u.kind === 'grammar') continue;
    for (const l of i.supportLangs) {
      const gl = u.json.record.glosses?.[l];
      const tr = c.gloss[l];
      if (!gl || !tr) continue;
      const found = translationWords(tr, glossAlternatives(gl), glossRulesOf(l));
      const drafted = i.rules.meaning?.[c.id]?.[l] ?? [];
      const all = [...found, ...drafted].filter((x, k, xs) => xs.indexOf(x) === k);
      if (all.length) (meaning[c.id] ??= {})[l] = all;
    }
  }
  return { gap, meaning, ...(i.rules.unitMeaning ? { unitMeaning: i.rules.unitMeaning } : {}) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pack = process.argv[2] ?? '';
  const dir = packDir(pack);
  if (!existsSync(dir)) throw new Error(`unknown pack ${pack}`);
  const load = <T>(p: string): T => JSON.parse(readFileSync(p, 'utf8')) as T;
  const tokFile = resolve(dir, 'content/lookup/tokens.json');
  const rulesFile = resolve(generatedDir(pack), 'accept-rules.json');
  const manifest = readFileSync(resolve(dir, 'src/manifest.ts'), 'utf8');
  const supportLangs = [...(manifest.match(/supportLanguages:\s*\[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]!);
  const out = buildAccept({
    contexts: load<Ctx[]>(resolve(dir, 'content/seed/contexts.json')),
    units: load<Unit[]>(resolve(dir, 'content/seed/units.json')),
    ...(existsSync(tokFile) ? { tokens: load<Record<string, Token[]>>(tokFile) } : {}),
    rules: existsSync(rulesFile) ? load<Rules>(rulesFile) : {},
    supportLangs,
  });
  writeFileSync(resolve(dir, 'content/seed/accept.json'), JSON.stringify(out) + '\n');
  console.log(`${pack}: ${Object.keys(out.gap).length} gaps with more forms, ${Object.keys(out.meaning).length} contexts with more meanings, ${Object.keys(out.unitMeaning ?? {}).length} units with extra meanings`);
}
