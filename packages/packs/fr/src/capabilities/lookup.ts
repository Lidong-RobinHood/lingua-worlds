// LANGUAGE_PACK_SPEC §3.1 / §3.2 (fr, basic): closed-class words for coverage (ALGORITHMS §7) and lemma candidates
// for tap-lookup (elision, number, gender, common verb endings). Candidates are only used when a pack unit has that
// lemma. Self-written lists (own content, CC BY 4.0).

const CLOSED = new Set(
  (
    'le la les l un une des du de d à au aux en dans sur sous pour par avec sans chez vers entre ' +
    'et ou mais donc or ni car que qu qui quoi dont où si comme quand ' +
    'je j tu il elle on nous vous ils elles me m te t se s lui leur leurs y ' +
    'mon ma mes ton ta tes son sa ses notre nos votre vos ce c cet cette ces ne n pas plus très aussi'
  ).split(' '),
);

const ELISION = /^(jusqu|lorsqu|puisqu|qu|l|d|j|m|t|s|n|c)['’]/;

export function alwaysKnown(surface: string): boolean {
  return CLOSED.has(surface.toLocaleLowerCase('fr').replace(/['’]$/, ''));
}

const VERB: [RegExp, string][] = [
  [/(issons|issez|issent|issait|issaient|is|it|i|ie|ies)$/, 'ir'],
  [/(ons|ez|ent|ais|ait|aient|ées|és|ée|é|es|e)$/, 'er'],
];

export function lemmaCandidates(surface: string): string[] {
  let s = surface.toLocaleLowerCase('fr').replace(/'/g, '’');
  const out = new Set<string>([s]);
  const add = (x: string) => {
    if (x.length > 1) out.add(x);
  };
  const m = ELISION.exec(s);
  if (m) {
    s = s.slice(m[0].length);
    add(s);
  }
  if (/aux$/.test(s)) add(s.replace(/aux$/, 'al'));
  if (/[sx]$/.test(s)) add(s.slice(0, -1));
  if (/es$/.test(s)) add(s.slice(0, -2));
  if (/e$/.test(s)) add(s.slice(0, -1));
  if (/ives?$/.test(s)) add(s.replace(/ives?$/, 'if'));
  if (/euses?$/.test(s)) add(s.replace(/euses?$/, 'eur'));
  // a verb ending never leaves a one-letter stem (mais ↛ mer)
  for (const [re, inf] of VERB) if (re.test(s) && s.replace(re, '').length > 1) add(s.replace(re, '') + inf);
  return [...out];
}
