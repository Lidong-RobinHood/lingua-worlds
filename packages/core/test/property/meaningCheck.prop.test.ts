// Honest mastery (golden rule 6, ALGORITHMS §3): a meaning answer that is not one of the listed meanings is never
// accepted — padding a right word with other words, negating it, or typing an unrelated word always fails
// (learner check 9 Dec 2026: "not green at all" was counted right).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { glossRulesOf } from '@lw/language-data/gloss';
import { checkGloss, checkMeaning } from '../../src';

const LANGS = ['en', 'de', 'fr', 'es', 'xx'];
const word = fc.stringMatching(/^[a-p]{2,9}$/);
/** padding words: letters no alternative uses, so a padded answer can never be another listed alternative */
const pad = fc.stringMatching(/^[q-z]{2,9}$/);
const alts = fc.array(fc.array(word, { minLength: 1, maxLength: 3 }).map((ws) => ws.join(' ')), { minLength: 1, maxLength: 3 });
const lang = fc.constantFrom(...LANGS);

const stripLeading = (ws: string[], l: string) => {
  const lead = glossRulesOf(l)?.leading ?? [];
  let k = 0;
  while (k < ws.length - 1 && lead.includes(ws[k]!)) k++;
  return ws.slice(k);
};

describe('meaning check never accepts unrelated answers', () => {
  it('an answer padded with other words, or negated, is rejected', () => {
    fc.assert(
      fc.property(alts, pad, pad, lang, (as, a, b, l) => {
        const isLead = (w: string) => (glossRulesOf(l)?.leading ?? []).includes(w);
        fc.pre(!isLead(a) && !isLead(b));
        for (const alt of as) for (const x of [`not ${alt} at all`, `${alt} ${a} ${b}`, `${a} ${b} ${alt}`, `${a} ${alt}`]) expect(checkMeaning(x, as, l).correct).toBe(false);
      }),
    );
  });
  it('an accepted answer equals a listed alternative up to leading words and one ending on the last word', () => {
    fc.assert(
      fc.property(alts, fc.array(fc.oneof(word, fc.constantFrom('the', 'to', 'die', 'la', 'es', 's')), { minLength: 1, maxLength: 4 }).map((ws) => ws.join(' ')), lang, (as, answer, l) => {
        if (!checkMeaning(answer, as, l).correct) return;
        const a = stripLeading(answer.split(' '), l);
        const hit = as.some((alt) => {
          const b = stripLeading(alt.split(' '), l);
          const la = a[a.length - 1]!;
          const lb = b[b.length - 1]!;
          const lastClose = (la.startsWith(lb) || lb.startsWith(la)) && Math.abs(la.length - lb.length) <= 3;
          return a.length === b.length && lastClose && a.slice(0, -1).join(' ') === b.slice(0, -1).join(' ');
        });
        expect(hit).toBe(true);
      }),
    );
  });
  it('the seed checker (checkGloss) never accepts a padded answer either', () => {
    fc.assert(fc.property(word, pad, (w, extra) => {
      expect(checkGloss(`${w} ${extra} ${extra}`, [w]).correct).toBe(false);
    }));
  });
});
