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
const VERB: [RegExp, string[]][] = [
  [/(amos|áis|aba|aban|abas|ado|ada|ados|adas|ando|é|ó|an|as|a|o)$/, ['ar']],
  [/(emos|éis|es|en|e|o)$/, ['er', 'ir']],
  [/(imos|ís|ía|ían|ías|ido|ida|idos|idas|iendo|ió|í)$/, ['er', 'ir']],
];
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
  // verb forms → infinitive guesses
  const verbs = (w: string) => {
    // a verb ending never leaves an empty stem (es ↛ ir); one letter is a real stem (da → dar)
    for (const [re, infs] of VERB) if (re.test(w) && w.replace(re, '')) for (const inf of infs) add(w.replace(re, '') + inf);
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
