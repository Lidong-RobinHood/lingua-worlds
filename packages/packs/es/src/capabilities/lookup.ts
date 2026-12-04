// LANGUAGE_PACK_SPEC §3.1 / §3.2 (es, basic): closed-class words for coverage (ALGORITHMS §7) and lemma candidates
// for tap-lookup. Candidates are only guesses: the reader uses one only if the pack has a unit with that lemma.
// Self-written lists (own content, CC BY 4.0).

const CLOSED = new Set(
  (
    'el la lo los las un una unos unas al del de a en con por para sin sobre entre hasta desde hacia según tras ' +
    'y e o u ni pero sino que porque como cuando donde si ' +
    'yo tú vos usted él ella nosotros nosotras vosotros vosotras ustedes ellos ellas ' +
    'me te se nos os le les mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra vuestros vuestras ' +
    'este esta estos estas ese esa esos esas aquel aquella esto eso no sí muy más menos ya también'
  ).split(' '),
);

export function alwaysKnown(surface: string): boolean {
  return CLOSED.has(surface.toLocaleLowerCase('es'));
}

const UNSTRESS: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
const unstress = (s: string) => s.replace(/[áéíóú]/g, (c) => UNSTRESS[c]!);
const CLITIC = /(me|te|se|lo|la|le|nos|os|los|las|les)$/;
// Regular verb endings → infinitive guesses (ADR-0052 addendum): present, imperfect, preterite, future, conditional,
// participles, and the present subjunctive (the vowel swaps: hable ← hablar, coma ← comer, viva ← vivir).
// [endings, infinitive endings, shortest stem]: one letter is a real stem for the plain endings (da → dar, ve → ver);
// the swapped-vowel readings need two (vas ↛ ver).
const VERB: [RegExp, string[], number][] = [
  [/(amos|áis|aba|aban|abas|ábamos|abais|ado|ada|ados|adas|ando|aste|asteis|aron|é|ó|an|as|a|o)$/, ['ar'], 1],
  [/(aré|arás|ará|aremos|aréis|arán|aría|arías|aríamos|aríais|arían)$/, ['ar'], 2],
  [/(emos|éis|es|en|e|o)$/, ['er', 'ir'], 1],
  [/(imos|ís|ía|ían|ías|íamos|íais|ido|ida|idos|idas|iendo|ió|í|iste|isteis|ieron)$/, ['er', 'ir'], 1],
  [/(eré|erás|erá|eremos|eréis|erán|ería|erías|eríamos|eríais|erían)$/, ['er'], 2],
  [/(iré|irás|irá|iremos|iréis|irán|iría|irías|iríamos|iríais|irían)$/, ['ir'], 2],
  [/(emos|éis|es|en|e)$/, ['ar'], 2],
  [/(amos|áis|as|an|a)$/, ['er', 'ir'], 2],
];
/** Stems a spelled stem may stand for: quier- → quer-, pued- → pod-, pid- → ped- (-ir), busqu- → busc-, llegu- → lleg-, empec- → empez-. */
function stems(stem: string, inf: string): string[] {
  const out = [stem];
  const last = (from: string, to: string) => {
    const i = stem.lastIndexOf(from);
    if (i >= 0) out.push(stem.slice(0, i) + to + stem.slice(i + from.length));
  };
  last('ie', 'e');
  last('ue', 'o');
  if (inf === 'ir') last('i', 'e');
  if (inf === 'ar') {
    if (stem.endsWith('qu')) out.push(`${stem.slice(0, -2)}c`);
    if (stem.endsWith('gu')) out.push(stem.slice(0, -1));
    if (stem.endsWith('c')) out.push(`${stem.slice(0, -1)}z`);
  }
  return out;
}
const NOMINAL: [RegExp, string][] = [
  [/itas$/, 'a'],
  [/itos$/, 'o'],
  [/ita$/, 'a'],
  [/ito$/, 'o'],
  [/as$/, 'o'],
  [/os$/, 'o'],
  [/a$/, 'o'],
];

export function lemmaCandidates(surface: string): string[] {
  const s = surface.toLocaleLowerCase('es');
  const out = new Set<string>([s]);
  const add = (x: string) => {
    if (x.length > 1) out.add(x);
  };
  // number, gender, diminutive
  if (s.endsWith('es')) add(s.slice(0, -2));
  if (s.endsWith('s')) add(s.slice(0, -1));
  for (const [re, rep] of NOMINAL) if (re.test(s)) add(s.replace(re, rep));
  if (s.endsWith('ces')) add(`${s.slice(0, -3)}z`);
  if (s.endsWith('iones')) add(`${s.slice(0, -5)}ión`);
  // verb forms → infinitive guesses
  const verbs = (w: string) => {
    // a verb ending never leaves an empty stem (es ↛ ir); one letter is a real stem (da → dar)
    // the longest ending first (viendo → ver before vender)
    const hits: [number, string][] = [];
    for (const [re, infs, min] of VERB) {
      const stem = w.replace(re, '');
      if (re.test(w) && stem.length >= min) for (const inf of infs) for (const st of stems(stem, inf)) hits.push([w.length - stem.length, st + inf]);
    }
    for (const [, c] of hits.sort((a, b) => b[0] - a[0])) add(c);
  };
  verbs(s);
  // enclitic pronouns (dámelo → da + me + lo)
  let w = s;
  for (let k = 0; k < 2 && CLITIC.test(w) && w.length > 3; k++) {
    w = w.replace(CLITIC, '');
    add(unstress(w));
    verbs(unstress(w));
  }
  return [...out];
}
