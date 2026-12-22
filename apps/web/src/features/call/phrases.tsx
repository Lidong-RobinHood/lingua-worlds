// ADR-0104: line breaks of the subtitle that follow the words. Scripts written without spaces are cut into word-like groups (short
// tails such as particles and endings stay with the word before them) that never break inside; a hyphen between letters ("viens-tu")
// does not break. Display only: the stored text is never changed. Falls back to the plain text where `Intl.Segmenter` is missing.
import type { ReactNode } from 'react';

type Seg = { segment: string };
type Segmenter = { segment(text: string): Iterable<Seg> };

/** Word-like groups of a text without spaces; null when the text has spaces or no segmenter exists. */
export function phraseGroups(text: string, lang: string): string[] | null {
  if (/\s/.test(text.trim())) return null;
  const S = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: 'word' }) => Segmenter }).Segmenter;
  if (!S) return null;
  let parts: string[];
  try {
    parts = [...new S(lang, { granularity: 'word' }).segment(text)].map((x) => x.segment);
  } catch {
    return null;
  }
  const out: string[] = [];
  for (const p of parts) {
    const punct = /^[\s、。！？!?,.，．…「」『』（）()]+$/.test(p);
    if (out.length && (punct || [...p].length <= 2)) out[out.length - 1] += p;
    else out.push(p);
  }
  return out.length > 1 ? out : null;
}

export function Phrased({ text, lang }: { text: string; lang: string }): ReactNode {
  const noBreakHyphen = text.replace(/(\p{L})-(\p{L})/gu, '$1\u2011$2');
  const g = phraseGroups(noBreakHyphen, lang);
  if (!g) return noBreakHyphen;
  return g.map((x, i) => (
    <span key={i}>
      <span style={{ whiteSpace: 'nowrap' }}>{x}</span>
      <wbr />
    </span>
  ));
}
