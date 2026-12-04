// LANGUAGE_PACK_SPEC §3.1 (fr rule segmenter): whitespace + punctuation, elision split (l', qu', j', jusqu' …),
// hyphenated inversion (a-t-il → a + il, euphonic t dropped) and clitic pronouns after a hyphen (dis-le-moi).
// Hyphenated compounds (grand-mère, peut-être, c'est-à-dire) stay one word. Self-contained (no imports) so the
// content pipeline can run it with Node's type stripping (tools/content-pipeline/src/lookup/build.ts).

export interface Seg {
  text: string;
  start: number;
  end: number;
}

const EDGE = /[\p{P}\p{S}]/u;
const ELISION = /^(jusqu|lorsqu|puisqu|presqu|quoiqu|qu|l|d|j|m|t|s|n|c)['’]/i;
const CLITIC = new Set(['je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'moi', 'toi', 'le', 'la', 'les', 'lui', 'leur', 'y', 'en', 'ce', 't']);

function splitWord(w: string, at: number, out: Seg[]): void {
  let s = w;
  let a = at;
  for (let m = ELISION.exec(s); m && m[0].length < s.length; m = ELISION.exec(s)) {
    out.push({ text: m[0], start: a, end: a + m[0].length });
    a += m[0].length;
    s = s.slice(m[0].length);
  }
  const parts = s.split('-');
  if (parts.length > 1 && parts[0] && parts.slice(1).every((p) => CLITIC.has(p.toLocaleLowerCase('fr')))) {
    for (const p of parts) {
      if (p && p.toLocaleLowerCase('fr') !== 't') out.push({ text: p, start: a, end: a + p.length });
      a += p.length + 1;
    }
    return;
  }
  out.push({ text: s, start: a, end: a + s.length });
}

export function segmentWords(text: string): Seg[] {
  const out: Seg[] = [];
  for (const m of text.matchAll(/\S+/g)) {
    let a = m.index;
    let b = a + m[0].length;
    while (a < b && EDGE.test(text[a]!)) a++;
    while (b > a && EDGE.test(text[b - 1]!)) b--;
    if (b > a) splitWord(text.slice(a, b), a, out);
  }
  return out;
}
