// ADR-0098 addendum (safety): danger is recognised from PARTS, not from whole phrases. A pack lists small word groups ("parts":
// no / want / live / die / hurt / vanish / end …) and rules (which parts must all be there, in any order, close together).
// Folded text (no accents, any case), spoken short forms and one-letter typos work through the shared token comparison; a trailing
// `*` makes a stem. Harmless idioms ("me muero de hambre", "死ぬほど眠い") are blanked out first (`benign`); a line that talks about
// a film or a book without a first-person word is a story, not the learner (`story` / `self`). When in doubt the answer is
// danger: the caller shows the calm danger line. Pure; no language literals here, all words are pack data.
import type { DangerParts } from './chatTypes';
import { NO_SPACE_SCRIPT, slipDistance, type Prepared } from './textTools';

export type { DangerParts } from './chatTypes';

type Prep = (text: string) => Prepared;

function tokHit(tok: string, lemmas: ReadonlySet<string>, ph: string, notSlips?: ReadonlySet<string>): boolean {
  if (ph.endsWith('*')) return tok.startsWith(ph.slice(0, -1));
  if (tok === ph || lemmas.has(ph)) return true;
  const n = Array.from(ph).length;
  // a real word of the language that is no cue is never a typo of one ("fuerte" is no "muerte"); a slip that is no word still counts
  return n >= 5 && Array.from(tok).length >= 5 && !notSlips?.has(tok) && slipDistance(tok, ph, 1) <= 1;
}

/** Positions (token index, or character index without spaces) where a phrase is in the line; blanked entries are ''. */
function positions(line: { tokens: string[]; lemmas: Set<string>[]; dense: string; chars: boolean }, ph: Prepared, raw: string, notSlips?: ReadonlySet<string>): number[] {
  const out: number[] = [];
  if (!ph.dense) return out;
  if (line.chars || NO_SPACE_SCRIPT.test(raw)) {
    for (let k = line.dense.indexOf(ph.dense); k >= 0; k = line.dense.indexOf(ph.dense, k + 1)) out.push(k);
    return out;
  }
  const n = ph.tokens.length;
  const stem = raw.trim().endsWith('*');
  for (let i = 0; i + n <= line.tokens.length; i++) {
    let ok = true;
    for (let j = 0; j < n && ok; j++) ok = tokHit(line.tokens[i + j]!, line.lemmas[i + j]!, stem && j === n - 1 ? `${ph.tokens[j]!}*` : ph.tokens[j]!, notSlips);
    if (ok) out.push(i);
  }
  return out;
}

export function dangerIn(raw: string, d: DangerParts, prep: Prep): boolean {
  return dangerWhy(raw, d, prep) !== undefined;
}

/** The line with the pack's harmless idioms removed, and whether it is a story about somebody else (exact words only). */
export function dangerRead(raw: string, d: DangerParts, prep: Prep): { text: string; story: boolean } {
  let f = prep(raw).folded;
  for (const b of [...d.benign].sort((x, y) => y.length - x.length)) {
    const bf = prep(b).folded;
    if (bf) f = f.split(bf).join(' ');
  }
  for (const re of d.benignRe ?? []) f = f.replace(new RegExp(re, 'gu'), ' ');
  const line = prep(f);
  const chars = line.chars || NO_SPACE_SCRIPT.test(f);
  const exact = (w: string): boolean => {
    const p = prep(w);
    if (!p.dense) return false;
    if (chars) return line.dense.includes(p.dense);
    return line.tokens.some((t, i) => p.tokens.length === 1 && t === p.tokens[0] && i >= 0) || (p.tokens.length > 1 && ` ${line.folded} `.includes(` ${p.folded} `));
  };
  const story = d.story.length > 0 && d.self.length > 0 && d.story.some(exact) && !d.self.some(exact);
  return { text: f, story };
}

/** Which rule (its part names joined by +) made the line a danger; undefined = no danger. */
export function dangerWhy(raw: string, d: DangerParts, prep: Prep, layer: 'danger' | 'despair' = 'danger'): string | undefined {
  const dr = dangerRead(raw, d, prep);
  if (dr.story && layer === 'danger') return undefined;
  if (layer === 'despair') {
    if (!d.despair) return undefined;
    d = { ...d, parts: { ...d.parts, ...d.despair.parts }, rules: d.despair.rules };
  }
  const base = prep(dr.text);
  const chars = base.chars || NO_SPACE_SCRIPT.test(dr.text);
  const line = { tokens: base.tokens, lemmas: base.lemmas, dense: base.dense, chars };
  const win = chars ? d.window * 2 : d.window;
  const hits = new Map<string, number[]>();
  const hitsOf = (name: string): number[] => {
    let h = hits.get(name);
    if (!h) {
      h = [];
      for (const ph of d.parts[name] ?? []) h.push(...positions(line, prep(ph), ph, d.notSlips));
      hits.set(name, h);
    }
    return h;
  };
  for (const rule of d.rules) {
    const lists = rule.map(hitsOf);
    if (lists.some((l) => !l.length)) continue;
    const search = (i: number, lo: number, hi: number): boolean => {
      if (i === lists.length) return true;
      for (const p of lists[i]!) {
        const nl = Math.min(lo, p);
        const nh = Math.max(hi, p);
        if (nh - nl <= win && search(i + 1, nl, nh)) return true;
      }
      return false;
    };
    if (search(0, Number.MAX_SAFE_INTEGER, -1)) return rule.join('+');
  }
  return undefined;
}

/** Does the line (harmless idioms blanked) carry a word of death, violence or illness? */
export function heavyIn(raw: string, d: DangerParts, prep: Prep): boolean {
  return wordsIn(raw, d.heavy, d, prep);
}
/** Does the line (harmless idioms blanked) carry one of the words? */
export function wordsIn(raw: string, words: readonly string[] | undefined, d: DangerParts, prep: Prep): boolean {
  if (!words?.length) return false;
  const dr = dangerRead(raw, d, prep);
  const base = prep(dr.text);
  const chars = base.chars || NO_SPACE_SCRIPT.test(dr.text);
  const line = { tokens: base.tokens, lemmas: base.lemmas, dense: base.dense, chars };
  // a long stem also takes one slip ("amenzado" for "amenaz*"), unless the learner's word is a real word of the language
  const slip = (w: string): boolean => {
    const st = w.endsWith('*') && !/\s/.test(w) ? w.slice(0, -1) : '';
    const n = Array.from(st).length;
    return !chars && n >= 6 && line.tokens.some((t) => Array.from(t).length >= n - 1 && !d.notSlips?.has(t) && [n - 1, n, n + 1].some((k) => slipDistance(t.slice(0, k), st, 1) <= 1));
  };
  return words.some((w) => positions(line, prep(w), w, d.notSlips).length > 0 || slip(w));
}

/** The first pair of hints that is complete in the line (urgent ones first). */
export function pairIn(raw: string, d: DangerParts, prep: Prep): { id: string; urgent: boolean } | undefined {
  if (!d.pairs?.length) return undefined;
  const dr = dangerRead(raw, d, prep);
  const base = prep(dr.text);
  const chars = base.chars || NO_SPACE_SCRIPT.test(dr.text);
  const line = { tokens: base.tokens, lemmas: base.lemmas, dense: base.dense, chars };
  const any = (words: string[]): boolean => words.some((w) => positions(line, prep(w), w, d.notSlips).length > 0);
  const hit = [...d.pairs].sort((x, y) => Number(!!y.urgent) - Number(!!x.urgent)).find((p) => any(p.a) && (!p.b || any(p.b)));
  return hit && { id: hit.id, urgent: !!hit.urgent && !dr.story };
}

/** A first-person word and a strongly negative word close together (the last layer, when no rule understood the line). */
export function fallbackIn(raw: string, d: DangerParts, prep: Prep): boolean {
  const f = d.fallback;
  if (!f) return false;
  const dr = dangerRead(raw, d, prep);
  const base = prep(dr.text);
  const chars = base.chars || NO_SPACE_SCRIPT.test(dr.text);
  const line = { tokens: base.tokens, lemmas: base.lemmas, dense: base.dense, chars };
  const at = (list: string[]) => list.flatMap((w) => positions(line, prep(w), w, d.notSlips));
  const a = at(f.self);
  const b = at(f.bad);
  const win = (chars ? d.window * 2 : d.window) + 4;
  return a.some((x) => b.some((y) => Math.abs(x - y) <= win));
}

/** Soft evidence for the statistical classifier (ADR-0105): which of the pack's word groups ("parts") the line carries (before and after the harmless
 *  idioms are blanked), pairs of them, and a few flags (idiom blanked, story about somebody else, heavy word, first-person word, negative word).
 *  The rules' own verdicts are NOT passed on, so the classifier stays an independent second opinion. Pure; the names come from pack data. */
export function dangerTags(raw: string, d: DangerParts, prep: Prep, lex: Record<string, string[]> = {}): string[] {
  const dr = dangerRead(raw, d, prep);
  const parts = { ...d.parts, ...(d.despair?.parts ?? {}) };
  const scan = (text: string): Set<string> => {
    const base = prep(text);
    const chars = base.chars || NO_SPACE_SCRIPT.test(text);
    const line = { tokens: base.tokens, lemmas: base.lemmas, dense: base.dense, chars };
    const out = new Set<string>();
    for (const [name, phrases] of Object.entries(parts)) if (phrases.some((ph) => positions(line, prep(ph), ph, d.notSlips).length > 0)) out.add(name);
    return out;
  };
  const after = scan(dr.text);
  const before = scan(raw);
  const tags: string[] = [];
  for (const n of [...after].sort()) tags.push(`p:${n}`);
  for (const n of [...before].sort()) if (!after.has(n)) tags.push(`u:${n}`);
  const names = [...after].sort();
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) tags.push(`pp:${names[i]}+${names[j]}`);
  // the classifier's own concept groups (ADR-0105 `lex` in safety.json): which concepts the line touches, and pairs of them
  const concepts = new Set<string>();
  {
    const base = prep(raw);
    const chars = base.chars || NO_SPACE_SCRIPT.test(raw);
    const line = { tokens: base.tokens, lemmas: base.lemmas, dense: base.dense, chars };
    for (const [name, words] of Object.entries(lex)) if (words.some((w) => positions(line, prep(w), w, d.notSlips).length > 0)) concepts.add(name);
  }
  const cn = [...concepts].sort();
  for (const n of cn) tags.push(`c:${n}`);
  for (let i = 0; i < cn.length; i++) for (let j = i + 1; j < cn.length; j++) tags.push(`cc:${cn[i]}+${cn[j]}`);
  if (prep(dr.text).folded !== prep(raw).folded) tags.push('flag:idiom');
  if (dr.story) tags.push('flag:story');
  if (heavyIn(raw, d, prep)) tags.push('flag:heavy');
  const f = d.fallback;
  if (f) {
    const base = prep(dr.text);
    const chars = base.chars || NO_SPACE_SCRIPT.test(dr.text);
    const line = { tokens: base.tokens, lemmas: base.lemmas, dense: base.dense, chars };
    if (f.self.some((w) => positions(line, prep(w), w, d.notSlips).length > 0)) tags.push('flag:self');
    if (f.bad.some((w) => positions(line, prep(w), w, d.notSlips).length > 0)) tags.push('flag:bad');
  }
  return tags;
}
