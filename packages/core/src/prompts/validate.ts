// PROMPTS §0.4 (client-side span validation), §0.6 (tag mapping), §5/§5.1 (copy similarity).
import { COPY_SIMILARITY_NGRAM } from '../config/defaults';
import type { CoreErrorGroup, ErrorItem } from './shared';
import { CORE_ERROR_GROUPS } from './shared';

/**
 * A span is valid when `text.slice(start, end) === original`. Models often miscount indices, so an item whose
 * `original` occurs exactly once in the text is re-anchored there (the invariant "original equals the substring"
 * still holds). Anything else is dropped, never shown (PROMPTS §0.4).
 */
export function validateSpan(text: string, item: ErrorItem): ErrorItem | null {
  const [s, e] = item.span as [number, number];
  if (!item.original) return null;
  if (Number.isInteger(s) && Number.isInteger(e) && s >= 0 && e <= text.length && s < e && text.slice(s, e) === item.original) return item;
  const first = text.indexOf(item.original);
  if (first < 0 || text.indexOf(item.original, first + 1) >= 0) return null;
  return { ...item, span: [first, first + item.original.length] };
}

export function validateSpans(text: string, items: readonly ErrorItem[]): ErrorItem[] {
  const out: ErrorItem[] = [];
  for (const it of items) {
    const v = validateSpan(text, it);
    if (!v) continue;
    const [s, e] = v.span as [number, number];
    if (out.some((o) => (o.span[0] as number) < e && s < (o.span[1] as number))) continue; // overlapping spans: keep the first
    out.push(v);
  }
  return out;
}

/** Pack tag → core group (pack `errors.tags`). */
export type PackTagMap = Readonly<Record<string, CoreErrorGroup>>;

/**
 * PROMPTS §0.6: a known pack tag keeps its tag; an unknown tag whose prefix (before the first '-') is a core
 * group is mapped to that group; anything else is dropped (null).
 */
export function mapTag(tag: string, packTags: PackTagMap): { tag: string; group: CoreErrorGroup } | null {
  const known = packTags[tag];
  if (known) return { tag, group: known };
  const prefix = tag.split('-')[0] ?? '';
  if ((CORE_ERROR_GROUPS as readonly string[]).includes(prefix)) return { tag: prefix, group: prefix as CoreErrorGroup };
  return null;
}

/** Validates spans and maps tags; the result is safe to show. */
export function cleanErrors(text: string, items: readonly ErrorItem[], packTags: PackTagMap): (ErrorItem & { group: CoreErrorGroup })[] {
  return validateSpans(text, items).flatMap((it) => {
    const m = mapTag(it.tag, packTags);
    return m ? [{ ...it, tag: m.tag, group: m.group }] : [];
  });
}

function grams(s: string, n: number): Map<string, number> {
  const t = s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  const chars = Array.from(t);
  const m = new Map<string, number>();
  if (chars.length < n) {
    if (t) m.set(t, 1);
    return m;
  }
  for (let i = 0; i + n <= chars.length; i++) {
    const g = chars.slice(i, i + n).join('');
    m.set(g, (m.get(g) ?? 0) + 1);
  }
  return m;
}

/** Character n-gram Dice similarity in [0, 1] (PROMPTS §5: ≥ 0.8 = copied). Script-agnostic. */
export function ngramSimilarity(a: string, b: string, n = COPY_SIMILARITY_NGRAM): number {
  const ga = grams(a, n);
  const gb = grams(b, n);
  let total = 0;
  let shared = 0;
  for (const v of ga.values()) total += v;
  for (const v of gb.values()) total += v;
  if (total === 0) return 0;
  for (const [g, v] of ga) shared += Math.min(v, gb.get(g) ?? 0);
  return (2 * shared) / total;
}

export function maxSimilarity(s: string, others: readonly string[]): number {
  return others.reduce((m, o) => Math.max(m, ngramSimilarity(s, o)), 0);
}
