// ADR-0052 addenda 2 and 4 / LANGUAGE_PACK_SPEC §3.7: a target-language line in Latin letters from the pack's
// romaniser ("Show romaji"-type setting). Generic: the words, readings and romaniser come from the pack.
import type { Romaniser, WordSegment } from '../ports/pack';

/**
 * The line's tap words romanised and joined by spaces — only when every word can be romanised (no guess), and never
 * when a word overlaps `blocked` (the target of an open recall: the answer is not shown before the attempt).
 * Each word uses its reading as written, else its lemma reading when the word is its own lemma, else its text.
 */
export function romaniseLine(segs: readonly WordSegment[], r: Romaniser, posOf?: (seg: WordSegment) => string | undefined, blocked?: readonly [number, number]): string | undefined {
  if (segs.length === 0) return undefined;
  if (blocked && segs.some((x) => x.start < blocked[1] && x.end > blocked[0])) return undefined;
  const out: string[] = [];
  for (const seg of segs) {
    const pos = posOf?.(seg);
    const hint = pos ? { pos } : undefined;
    const tries = [seg.surfaceReading, !seg.lemma || seg.lemma === seg.text ? seg.reading : undefined, seg.text];
    const got = tries.map((c) => (c ? r.romanise(c, hint) : undefined)).find(Boolean);
    if (!got) return undefined;
    out.push(got);
  }
  return out.join(' ');
}
