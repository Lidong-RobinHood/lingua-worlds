// UI message formatting: {name} placeholders and, for counts, a small ICU-style plural
// "{n, plural, one {# day} other {# days}}" chosen with Intl.PluralRules for the UI language (learner check S3: no more
// "1 audio episode(s)", "in 1 days"). "#" is the number; "=0"/"=1" exact matches win over the language's categories.
// Only the UI catalogs use it — no language data, no per-language branches.

const PLURAL = /\{(\w+),\s*plural,((?:\s*(?:=\d+|zero|one|two|few|many|other)\s*\{[^{}]*\})+)\s*\}/g;
const CASE = /(=\d+|zero|one|two|few|many|other)\s*\{([^{}]*)\}/g;
const rules = new Map<string, Intl.PluralRules>();

function category(n: number, lang: string): string {
  let r = rules.get(lang);
  if (!r) {
    try {
      r = new Intl.PluralRules(lang);
    } catch {
      r = new Intl.PluralRules('en');
    }
    rules.set(lang, r);
  }
  return r.select(n);
}

export function fillMessage(s: string, vars?: Record<string, string | number>, lang = 'en'): string {
  if (!vars) return s;
  const out = s.replace(PLURAL, (m, name: string, body: string) => {
    if (!(name in vars)) return m;
    const n = Number(vars[name]);
    const cases = new Map([...body.matchAll(CASE)].map((c) => [c[1]!, c[2]!]));
    const text = cases.get(`=${n}`) ?? cases.get(category(n, lang)) ?? cases.get('other') ?? '';
    return text.replace(/#/g, String(vars[name]));
  });
  return out.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
