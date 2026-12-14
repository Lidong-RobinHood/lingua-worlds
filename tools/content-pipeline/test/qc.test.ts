import { describe, expect, it } from 'vitest';
import { coverageAt, formFragments, gapShape, q13, q14, q20, q21, q22, q3, similarity } from '../src/qc/checks.ts';
import fc from 'fast-check';
import { pickAllLexemes, pickGrammar, pickSeedLexemes } from '../src/seed/selectSlice.ts';
import type { GrammarItem, LexemeItem } from '../src/lib/curriculum.ts';
import type { S1Context } from '../src/qc/schemas.ts';

const ctx = (text: string, heldOut = false, span: [number, number] = [0, 1]): S1Context => ({ text, register: 'neutral', situation: 's', medium: 'speech', heldOut, targetSpan: span, gloss: { en: 'e', de: 'd', zh: 'z' } });
const gram = (over: Partial<GrammarItem>): GrammarItem => ({ id: 'xx.g1', kind: 'grammar', clusterId: 'c1', form: '~ものの', meaning: 'although', examplePattern: 'x y z', commonError: 'a b c', difficulty: 60, prereqs: [], ...over });

describe('QC checks', () => {
  it('Q21 flags empty, slug or copied teaching fields', () => {
    expect(q21(gram({}))).toEqual([]);
    expect(q21(gram({ meaning: 'mono_no' })).map((f) => f.message)).toEqual(['teaching field meaning missing or unusable']);
    expect(q21(gram({ examplePattern: null, commonError: '~ものの' }))).toHaveLength(2);
    // a hyphenated English word is a real meaning, not a slug; slugs with digits or underscores still fail
    expect(q21(gram({ meaning: 'half-done' }))).toEqual([]);
    expect(q21(gram({ meaning: 'gram-g157' })).map((f) => f.message)).toEqual(['teaching field meaning missing or unusable']);
  });
  it('Q22 needs 6 contexts and a held-out', () => {
    expect(q22('u', [1, 2, 3, 4, 5].map(() => ctx('a')).concat(ctx('b', true)))).toEqual([]);
    expect(q22('u', [ctx('a')]).map((f) => f.check)).toEqual(['Q22', 'Q22']);
  });
  it('Q20 needs every support language', () => {
    expect(q20('u', [{ ...ctx('a'), gloss: { en: 'e', de: '', zh: 'z' } }], ['en', 'de', 'zh'])).toHaveLength(1);
  });
  it('Q3: invalid span is a blocker; missing lemma a warning', () => {
    const lex: LexemeItem = { id: 'xx.l', lemma: 'livraison', reading: null, pos: 'nf', glosses: {}, domain: 'd', active: true, seed: true, difficulty: 50 };
    expect(q3({ id: 'xx.l', lexeme: lex }, [ctx('La livraison arrive.', false, [3, 12])])).toEqual([]);
    expect(q3({ id: 'xx.l', lexeme: lex }, [ctx('Les livraisons arrivent.', false, [4, 14])])).toEqual([]);
    expect(q3({ id: 'xx.l', lexeme: lex }, [ctx('Rien ici.', false, [0, 4])])[0]!.severity).toBe('warn');
    expect(q3({ id: 'xx.l', lexeme: lex }, [ctx('abc', false, [2, 9])])[0]!.severity).toBe('blocker');
    expect(q3({ id: 'g', grammar: gram({}) }, [ctx('高いものの、買った。', false, [2, 5])])).toEqual([]);
    expect(q3({ id: 'g', grammar: gram({}) }, [ctx('高いけど、買った。', false, [2, 4])])[0]!.severity).toBe('warn');
  });
  it('Q3: a gap that is a clause or a sentence is a blocker (≤ 30 chars, ≤ 5 words, ≤ 60 % of the sentence)', () => {
    const g = gram({ form: 'passé récent' });
    const t = "La banque centrale vient d'annoncer une baisse des taux, et les marchés vont sans doute réagir.";
    expect(q3({ id: 'g', grammar: g }, [ctx(t, false, [19, 35])])).toEqual([]);
    const long = q3({ id: 'g', grammar: g }, [ctx(t, false, [19, t.length - 1])]);
    expect(long.filter((f) => f.severity === 'blocker').map((f) => [f.check, f.severity])).toEqual([['Q3', 'blocker']]);
    expect(q3({ id: 'g', grammar: g }, [ctx('Si vienes el domingo, trae el postre.', false, [0, 26])])[0]!.severity).toBe('blocker');
    expect(q3({ id: 'g', grammar: g }, [ctx('Hoy llueve y hace viento mucho en la costa.', false, [0, 29])])[0]!.message).toMatch(/words/);
    expect(q3({ id: 'g', grammar: g }, [ctx('Buenos días.', false, [0, 11])])[0]!.message).toMatch(/sentence/);
  });
  it('formFragments splits alternatives and drops descriptions', () => {
    expect(formFragments('~に限って / ~に限り')).toEqual(['に限って', 'に限り']);
    expect(formFragments('~(さ)せられる')).toEqual(['せられる']);
    expect(formFragments('COD vs COI (le/la/les vs lui/leur)')).toEqual([]);
  });
  it('Q13 blocks a held-out that copies a practice sentence', () => {
    expect(q13('u', [ctx('Je pense que tu as raison.'), ctx('Je pense que tu as raison !', true)])).toHaveLength(1);
    expect(q13('u', [ctx('Je pense que tu as raison.'), ctx('Le train part à huit heures.', true)])).toEqual([]);
  });
  it('Q14 finds exact and near duplicates', () => {
    const f = q14([{ unitId: 'a', text: 'Bonjour à tous.' }, { unitId: 'b', text: 'bonjour  à tous.' }, { unitId: 'c', text: 'Nous avons reçu la commande hier soir.' }, { unitId: 'd', text: 'Nous avons reçu la commande hier soir !' }]);
    expect(f.filter((x) => x.severity === 'blocker')).toHaveLength(1);
    expect(f.some((x) => x.severity === 'warn' && x.unitId === 'd')).toBe(true);
    expect(similarity('abc', 'xyz')).toBe(0);
  });
  it('coverageAt is the 95th percentile of lemma difficulty', () => {
    const d = new Map(Object.entries({ a: 10, b: 20, c: 70 }));
    expect(coverageAt(['a', 'b', 'x'], (l) => d.get(l))).toBe(20);
    expect(coverageAt(['a', 'c'], (l) => d.get(l))).toBe(70);
    expect(coverageAt([], () => 0)).toBe(0);
  });
});

describe('slice selection', () => {
  it('seed lexemes: list order with domain round-robin', () => {
    const e = (id: string, domain: string): LexemeItem => ({ id, lemma: id, reading: null, pos: 'n', glosses: {}, domain, active: true, seed: true, difficulty: 50 });
    const m = new Map([e('a1', 'A'), e('a2', 'A'), e('a3', 'A'), e('b1', 'B'), e('c1', 'C')].map((x) => [x.id, x]));
    expect(pickSeedLexemes(['a1', 'a2', 'a3', 'b1', 'c1'], m, 4)).toEqual(['a1', 'b1', 'c1', 'a2']);
    expect(() => pickSeedLexemes(['zz'], m, 1)).toThrow();
  });
  it('all lexemes (ADR-0078 words 1–4,000): earlier slice ids keep their order, then every entry of the kept domains by difficulty, tracked and receptive alike', () => {
    const e = (id: string, domain: string, difficulty: number, active: boolean): LexemeItem => ({ id, lemma: id, reading: null, pos: 'n', glosses: {}, domain, active, seed: false, difficulty });
    const all = [e('x', 'D', 30, true), e('y', 'D', 10, false), e('old2', 'D', 5, true), e('old1', 'D', 40, true), e('fw', 'function words', 1, false), e('z', 'E', 10, true)];
    expect(pickAllLexemes(all, ['old1', 'old2', 'gone'], ['function words'])).toEqual(['old1', 'old2', 'y', 'z', 'x']);
    // vulgar words stay in the lexicon (recognition in the dictionary) but get no practice sentences
    const v = { ...e('v', 'D', 1, false), register: { value: 'vulgar', flags: [] } };
    expect(pickAllLexemes([...all, v], [], ['function words'])).not.toContain('v');
  });
  it('grammar: range, threaded first, prereqs inside the slice come first', () => {
    const items = [
      gram({ id: 'g1', difficulty: 66, clusterId: 'c1' }),
      gram({ id: 'g2', difficulty: 64, clusterId: 'c2', prereqs: ['g3'] }),
      gram({ id: 'g3', difficulty: 65, clusterId: 'c2' }),
      gram({ id: 'g4', difficulty: 90 }),
      gram({ id: 'g5', difficulty: 63, kind: 'module' }),
    ];
    expect(pickGrammar(items, { dFrom: 63, dTo: 80, count: 3 })).toEqual(['g3', 'g2', 'g1']);
  });
});

describe('gapShape (ADR-0063 gap QC)', () => {
  const at = (text: string, gap: string) => { const s = text.indexOf(gap); return gapShape(text, [s, s + gap.length]); };
  it('passes a gap that is the taught word', () => {
    expect(at('Mañana voy a Sevilla en tren.', 'a')).toEqual({ blockers: [], warnings: [] });
    expect(at("Il s'agit d'un problème.", "s'agit d'")).toEqual({ blockers: [], warnings: [] });
  });
  it('blocks edge punctuation and a gap across a sentence end', () => {
    expect(at('¡Hola! ¿Qué tal?', '¡Hola!').blockers).toContain('edge punctuation');
    expect(at('¿Qué pides tú? Yo siempre pido el menú.', 'pides tú? Yo siempre pido').blockers).toContain('crosses a sentence end');
  });
  it('warns about digits, names inside and long gaps', () => {
    expect(at('El camión sale el 3 de junio.', 'el 3 de junio').warnings).toEqual(expect.arrayContaining(['digit', '≥ 3 words']));
    expect(at('Nuestra empresa es de Bilbao.', 'es de Bilbao').warnings).toContain('proper name');
    expect(at('Hola, buenos días.', 'Hola').warnings).toEqual([]);
  });
});

describe('q14 near-duplicates at scale', () => {
  // the reference: every pair compared (the original quadratic check)
  const brute = (all: { unitId: string; text: string }[]) => {
    const out: string[] = [];
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const [a, b] = [all[i]!, all[j]!];
        if (a.unitId !== b.unitId && a.text.length > 12 && similarity(a.text, b.text) >= 0.9) out.push(`${b.unitId}|${a.unitId}`);
      }
    return out.sort();
  };
  const near = (all: { unitId: string; text: string }[]) =>
    q14(all)
      .filter((f) => f.severity === 'warn')
      .map((f) => `${f.unitId}|${f.message.replace('near-duplicate of a sentence in ', '')}`)
      .sort();
  it('finds exactly the pairs the all-pairs comparison finds', () => {
    const word = fc.constantFrom('el', 'pedido', 'llega', 'mañana', 'hoy', 'la', 'tienda', 'abre', 'a', 'las', 'nueve', 'y', 'cierra', 'tarde', 'café');
    const sentence = fc.array(word, { minLength: 2, maxLength: 9 }).map((w) => w.join(' ') + '.');
    fc.assert(
      fc.property(fc.array(fc.record({ unitId: fc.constantFrom('u1', 'u2', 'u3', 'u4'), text: sentence }), { maxLength: 40 }), (all) => {
        expect(near(all)).toEqual(brute(all));
      }),
      { numRuns: 200 },
    );
  });
});
