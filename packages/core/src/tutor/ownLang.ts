// ADR-0105 round 2: people in need write in the language they think in. This file holds the generic parts only (no language data here):
// the fold that the shared classifier is trained and used with, and the recognition of the learner's own language from the
// data in packages/language-data. The reply in that language comes from the data too.

import type { OwnLang, SharedSafety } from './chatTypes';

const t2sCache = new WeakMap<object, Map<string, string>>();
function t2s(sh: SharedSafety): Map<string, string> {
  let m = t2sCache.get(sh);
  if (!m) {
    m = new Map();
    const cs = Array.from(sh.t2s);
    for (let i = 0; i + 1 < cs.length; i += 2) m.set(cs[i]!, cs[i + 1]!);
    t2sCache.set(sh, m);
  }
  return m;
}

/** Lower case, accents and umlauts removed, "ae/oe/ue" written for umlauts read as the plain vowel, apostrophes dropped, everything that is no
 *  letter or digit one space, traditional Chinese characters as simplified ones. Training and use share this function. */
export function plainFold(raw: string, map?: ReadonlyMap<string, string>): string {
  let s = raw.normalize('NFKC').toLowerCase().replace(/ß/g, 'ss');
  s = s.normalize('NFD').replace(/\p{M}+/gu, '');
  s = s.replace(/['’`´]/g, '').replace(/ae|oe|ue/g, (m) => m[0]!);
  if (map?.size) s = Array.from(s, (c) => map.get(c) ?? c).join('');
  return s.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function sharedFold(sh: SharedSafety, raw: string): string {
  return plainFold(raw, t2s(sh));
}

/** Which of the data's languages the line is written in: by script (one character is enough, kana before Han is the data's business), else by the most
 *  function words; undefined when it cannot be told (the pack's own danger line is then the reply). */
export function detectOwn(sh: SharedSafety, folded: string): OwnLang | undefined {
  const tokens = new Set(folded.split(' ').filter(Boolean));
  let best: { l: OwnLang; n: number } | undefined;
  for (const l of sh.langs) {
    if (l.script && new RegExp(l.script, 'u').test(folded)) return l;
    const n = l.words.filter((w) => tokens.has(w)).length;
    if (n >= 2 && (!best || n > best.n)) best = { l, n };
  }
  return best?.l;
}
