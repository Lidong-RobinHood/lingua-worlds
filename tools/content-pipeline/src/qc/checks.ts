// CONTENT_PIPELINE §4: the QC checks of the M1 minimal seed script (Q3, Q13, Q14, Q20, Q21, Q22) and coverageAt.
import type { GrammarItem, LexemeItem } from '../lib/curriculum.ts';
import type { S1Context } from './schemas.ts';

export type Severity = 'blocker' | 'warn';
export interface Finding {
  check: string;
  severity: Severity;
  unitId?: string;
  itemId?: string;
  message: string;
}

/** Character trigrams of a whitespace- and punctuation-normalised string. */
export function trigrams(s: string): Set<string> {
  const t = s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu, ' ').trim();
  const out = new Set<string>();
  for (let i = 0; i + 3 <= t.length; i++) out.add(t.slice(i, i + 3));
  if (out.size === 0 && t) out.add(t);
  return out;
}
export function similarity(a: string, b: string): number {
  const [x, y] = [trigrams(a), trigrams(b)];
  let inter = 0;
  for (const g of x) if (y.has(g)) inter++;
  return inter / Math.max(1, Math.min(x.size, y.size));
}

/** An id-like slug ("mono_no", "gram-g157"); a hyphenated English word ("half-done") is a real meaning. */
const isSlug = (v: string) => /^[a-z0-9]+([_-][a-z0-9]+)+$/.test(v) && (/_/.test(v) || /\d/.test(v));

/** Q21: teaching fields usable (not empty, not a slug, not a copy of the form). */
export function q21(item: GrammarItem): Finding[] {
  const bad = (v: string | null | undefined) => !v || v.trim().length < 3 || isSlug(v.trim()) || v.trim() === item.form.trim();
  return (['meaning', 'examplePattern', 'commonError'] as const)
    .filter((f) => bad(item[f]))
    .map((f) => ({ check: 'Q21', severity: 'blocker' as const, unitId: item.id, message: `teaching field ${f} missing or unusable` }));
}

/** Q22: tracked units need ≥ 6 own contexts with ≥ 1 held-out (≥ 2 when ≥ 9). */
export function q22(unitId: string, ctx: S1Context[]): Finding[] {
  const held = ctx.filter((c) => c.heldOut).length;
  const out: Finding[] = [];
  if (ctx.length < 6) out.push({ check: 'Q22', severity: 'blocker', unitId, message: `only ${ctx.length} contexts` });
  if (held < (ctx.length >= 9 ? 2 : 1)) out.push({ check: 'Q22', severity: 'blocker', unitId, message: `${held} held-out contexts` });
  return out;
}

/** Q20: every context has a gloss in every support language. */
export function q20(unitId: string, ctx: S1Context[], langs: string[]): Finding[] {
  return ctx.flatMap((c, i) =>
    langs.filter((l) => !(c.gloss as Record<string, string>)[l]?.trim()).map((l) => ({ check: 'Q20', severity: 'blocker' as const, unitId, message: `context ${i + 1} lacks gloss ${l}` })),
  );
}

/** Literal fragments of a curriculum `form` (e.g. "~に限って / ~に限り" → ["に限って", "に限り"]). */
export function formFragments(form: string): string[] {
  return form
    .replace(/\(.*?\)|（.*?）/g, '')
    .split(/[/／]|\s+or\s+/)
    .map((p) => p.replace(/[~〜…・]/g, ' ').trim())
    .flatMap((p) => p.split(/\s+/))
    .filter((p) => p.length >= 2 && !/^[A-Za-z]/.test(p));
}

/**
 * Cloze gap caps (learner verification 2026-12-03): the target span is the form the unit teaches, never a clause or
 * the whole sentence. Same caps as the packs' clozeGap tests: ≤ 30 characters, ≤ 5 space-separated words,
 * ≤ 60 % of the sentence. Returns the broken caps, or '' when the gap is fine.
 */
export const GAP_MAX_CHARS = 30;
export const GAP_MAX_WORDS = 5;
export const GAP_MAX_SHARE = 0.6;
export function gapTooLong(text: string, [s, e]: [number, number]): string {
  const gap = text.slice(s, e);
  const issues: string[] = [];
  if ([...gap].length > GAP_MAX_CHARS) issues.push(`> ${GAP_MAX_CHARS} chars`);
  if (gap.trim().split(/\s+/).length > GAP_MAX_WORDS) issues.push(`> ${GAP_MAX_WORDS} words`);
  if ([...gap].length > GAP_MAX_SHARE * [...text].length) issues.push(`> ${GAP_MAX_SHARE * 100} % of the sentence`);
  return issues.join(', ');
}

/**
 * Gap shape (ADR-0063, learner check 2026-12-09): a gap never starts or ends with punctuation or quotes (the elision
 * apostrophe of "d'" is part of the word) and never runs across a sentence end (blockers). Digits, a capitalised word
 * that does not start the sentence (a proper name) and gaps of three or more words are warnings: they usually mean the
 * gap holds more than the taught form, but some units teach dates, names or a whole construction.
 */
export function gapShape(text: string, [s, e]: [number, number]): { blockers: string[]; warnings: string[] } {
  const gap = text.slice(s, e);
  const blockers: string[] = [];
  const warnings: string[] = [];
  if (/^[\s\p{P}]/u.test(gap.replace(/^[〜~]/, 'x')) || /[\s\p{P}]$/u.test(gap.replace(/['’]$/, 'x'))) blockers.push('edge punctuation');
  if (/[.!?…。！？]\s*\S/u.test(gap)) blockers.push('crosses a sentence end');
  if (/\p{Nd}/u.test(gap)) warnings.push('digit');
  const words = gap.trim().split(/\s+/);
  const startsSentence = /^[\s¿¡«"“—–-]*$|[.!?…:]\s*[¿¡«"“—–-]*\s*$/u.test(text.slice(0, s));
  if (words.some((w, i) => /^\p{Lu}/u.test(w.replace(/^\p{P}+/u, '')) && !(i === 0 && startsSentence))) warnings.push('proper name');
  if (words.length >= 3) warnings.push('≥ 3 words');
  return { blockers, warnings };
}

/**
 * Q3 (minimal,before the pack inflection engines of M3): the target span is valid; lexemes appear by lemma
 * or stem; grammar forms with literal fragments (kana patterns) show a fragment prefix. Pattern misses are
 * warnings, invalid spans blockers.
 */
export function q3(unit: { id: string; grammar?: GrammarItem; lexeme?: LexemeItem }, ctx: S1Context[]): Finding[] {
  const out: Finding[] = [];
  ctx.forEach((c, i) => {
    const [s, e] = c.targetSpan;
    if (!(s < e && e <= c.text.length)) {
      out.push({ check: 'Q3', severity: 'blocker', unitId: unit.id, message: `context ${i + 1}: invalid targetSpan [${s}, ${e}]` });
      return;
    }
    const gapIssue = gapTooLong(c.text, c.targetSpan);
    if (gapIssue) out.push({ check: 'Q3', severity: 'blocker', unitId: unit.id, message: `context ${i + 1}: cloze gap too long (${gapIssue}): "${c.text.slice(s, e)}"` });
    const shape = gapShape(c.text, c.targetSpan);
    if (shape.blockers.length) out.push({ check: 'Q3', severity: 'blocker', unitId: unit.id, message: `context ${i + 1}: cloze gap ${shape.blockers.join(', ')}: "${c.text.slice(s, e)}"` });
    if (shape.warnings.length) out.push({ check: 'Q3', severity: 'warn', unitId: unit.id, message: `context ${i + 1}: cloze gap may hold more than the form (${shape.warnings.join(', ')}): "${c.text.slice(s, e)}"` });
    const fold =(x: string) => x.normalize('NFKC').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, "'");
    const norm = fold(c.text);
    if (unit.lexeme) {
      const lemma = fold(unit.lexeme.lemma).replace(/^s'|^se /, '');
      const stem = lemma.length > 3 ? lemma.slice(0, Math.max(2, lemma.length - 2)) : lemma.slice(0, Math.max(1, lemma.length - 1));
      const head = lemma.split(/\s+/)[0]!;
      if (!norm.includes(lemma) && !norm.includes(stem) && !norm.includes(head.slice(0, Math.max(2, head.length - 2))) && !(unit.lexeme.reading && norm.includes(unit.lexeme.reading)))
        out.push({ check: 'Q3', severity: 'warn', unitId: unit.id, message: `context ${i + 1}: lemma "${unit.lexeme.lemma}" not found` });
    } else if (unit.grammar) {
      // Latin-script curricula describe forms in prose; their pattern check needs the M3 inflection engines.
      const frags = /[A-Za-z]{3,}/.test(unit.grammar.form) ? [] : formFragments(unit.grammar.form);
      if (frags.length && !frags.some((f) => norm.includes(fold(f).slice(0, Math.min(2, f.length)))))
        out.push({ check: 'Q3', severity: 'warn', unitId: unit.id, message: `context ${i + 1}: no fragment of "${unit.grammar.form}"` });
    }
  });
  return out;
}

/** Q13: held-out contexts must not resemble practice contexts of the same unit (similarity ≥ 0.8). */
export function q13(unitId: string, ctx: S1Context[]): Finding[] {
  const out: Finding[] = [];
  for (const h of ctx.filter((c) => c.heldOut))
    for (const p of ctx.filter((c) => !c.heldOut)) {
      const sim = similarity(h.text, p.text);
      if (sim >= 0.8) out.push({ check: 'Q13', severity: 'blocker', unitId, message: `held-out too similar (${sim.toFixed(2)}) to "${p.text}"` });
    }
  return out;
}

/** Q14: exact duplicates anywhere are blockers; near-duplicates (≥ 0.9) across units are warnings. */
export function q14(all: { unitId: string; text: string }[]): Finding[] {
  const out: Finding[] = [];
  const seen = new Map<string, string>();
  for (const c of all) {
    const key = c.text.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
    const prev = seen.get(key);
    if (prev !== undefined) out.push({ check: 'Q14', severity: 'blocker', unitId: c.unitId, message: `duplicate sentence (also in ${prev}): ${c.text}` });
    else seen.set(key, c.unitId);
  }
  // near-duplicates: overlap ≥ 0.9 of the smaller trigram set. A qualifying pair always shares a trigram from the
  // smaller set's "prefix" (its rarest trigrams, as many as can be missing + 1), so only those pairs are compared —
  // the same findings as comparing every pair, fast enough for tens of thousands of sentences
  const sets = all.map((c) => trigrams(c.text));
  const df = new Map<string, number>();
  for (const st of sets) for (const t of st) df.set(t, (df.get(t) ?? 0) + 1);
  const need = (m: number) => {
    let k = Math.floor(0.9 * m);
    while (k > 0 && (k - 1) / Math.max(1, m) >= 0.9) k--;
    while (k / Math.max(1, m) < 0.9) k++;
    return k;
  };
  const post = new Map<string, number[]>();
  sets.forEach((st, i) => {
    if (!st.size) return;
    const sorted = [...st].sort((x, y) => df.get(x)! - df.get(y)! || (x < y ? -1 : x > y ? 1 : 0));
    for (const t of sorted.slice(0, st.size - need(st.size) + 1)) (post.get(t) ?? post.set(t, []).get(t)!).push(i);
  });
  const pairs = new Set<number>();
  const n = all.length;
  sets.forEach((st, j) => {
    for (const t of st) for (const i of post.get(t) ?? []) if (i !== j && sets[i]!.size <= st.size) pairs.add(Math.min(i, j) * n + Math.max(i, j));
  });
  for (const key of [...pairs].sort((x, y) => x - y)) {
    const [i, j] = [Math.floor(key / n), key % n];
    const [a, b] = [all[i]!, all[j]!];
    if (a.unitId === b.unitId || a.text.length <= 12) continue;
    const [x, y] = [sets[i]!, sets[j]!];
    let inter = 0;
    for (const t of x) if (y.has(t)) inter++;
    if (inter / Math.max(1, Math.min(x.size, y.size)) >= 0.9) out.push({ check: 'Q14', severity: 'warn', unitId: b.unitId, message: `near-duplicate of a sentence in ${a.unitId}` });
  }
  return out;
}

/**
 * ALGORITHMS §9.1 build-time label: the lowest learner position d at which ≥ 95 % of the passage's content
 * lemmas have difficulty ≤ d. Lemmas missing from the lexicon slice count as known (difficulty 0; provisional
 * until the §7 coverage estimator replaces the label in M4).
 */
export function coverageAt(lemmas: string[], difficultyOf: (lemma: string) => number | undefined): number {
  const ds = lemmas.map((l) => difficultyOf(l) ?? 0).sort((a, b) => a - b);
  if (ds.length === 0) return 0;
  return ds[Math.max(0, Math.ceil(0.95 * ds.length) - 1)]!;
}
