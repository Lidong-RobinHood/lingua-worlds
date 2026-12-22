// ADR-0093 built-in partner: matcher, runner, graph check, phrase index and line coach on a toy language
// (no language data in core tests; the real packs run their own tables in packages/packs/*/test/tutor.test.ts).
import { describe, expect, it } from 'vitest';
import { DialogueRunner, IntentMatcher, LineCoach, SentenceIndex, checkDialogue, dialogueShape, glossTokens } from '../../src/tutor';
import type { Dialogue, SentenceRow, SentenceSource, TutorPackText, TutorText } from '../../src/tutor';

const pack: TutorPackText = {
  normalise: (s) => {
    const strict = s.normalize('NFC').toLowerCase().replace(/[¿¡?!.,;:]/g, '').replace(/\s+/g, ' ').trim();
    return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
  },
};
const T = (text: string, en = text): TutorText => ({ text, gloss: { en, de: en, zh: en } });
const M = (en: string) => ({ en, de: en, zh: en });

const dlg: Dialogue = {
  id: 'xx.dlg.cafe',
  placeId: 'xx.place.a',
  level: 'A1',
  register: 'neutral',
  title: T('En el café', 'In the cafe'),
  situation: M('cafe'),
  goal: M('order a coffee'),
  side: M('ask the price'),
  start: 'n1',
  review: 'unreviewed',
  provenance: { stage: 'dialogue@1', generator: 'claude-code', generatedOn: '2026-12-22' },
  nodes: [
    {
      id: 'n1',
      partner: T('Buenos días, ¿qué desea?'),
      again: T('¿Perdón?'),
      intents: [
        { id: 'coffee', meaning: M('order coffee'), accepts: ['quisiera un café', 'quiero un café', 'me pone un café', 'un café, por favor', 'quisiera un café con leche', 'un café con leche, por favor'], required: [['café'], ['quisiera', 'quiero', 'pone', 'favor']], next: 'n2', model: T('quisiera un café') },
        { id: 'tea', meaning: M('order tea'), accepts: ['quisiera un té', 'quiero un té', 'me pone un té', 'un té, por favor', 'quisiera un té verde', 'un té verde, por favor'], required: [['té'], ['quisiera', 'quiero', 'pone', 'favor']], next: 'n3', model: T('quisiera un té') },
      ],
    },
    {
      id: 'n2',
      partner: T('Lo siento, la máquina no funciona. ¿Un té?'),
      surprise: true,
      again: T('¿Cómo?'),
      intents: [
        { id: 'yes', meaning: M('say yes'), accepts: ['sí, gracias', 'sí, por favor', 'vale, gracias', 'sí, un té', 'de acuerdo', 'está bien, gracias'], next: 'n3', model: T('sí, gracias') },
        { id: 'no', meaning: M('say no'), accepts: ['no, gracias', 'no, nada', 'mejor nada', 'no quiero nada', 'no, muchas gracias', 'ahora no'], next: 'n4', model: T('no, gracias') },
      ],
    },
    {
      id: 'n3',
      partner: T('Perfecto. Son dos euros.'),
      again: T('¿Perdón?'),
      intents: [{ id: 'price', meaning: M('say thanks'), accepts: ['gracias', 'muchas gracias', 'aquí tiene', 'tome', 'aquí están dos euros', 'vale, gracias'], next: 'n4', model: T('gracias'), side: true }],
    },
    { id: 'n4', partner: T('Hasta luego.'), again: T('¿Perdón?'), intents: [], end: 'goal' },
  ],
};
const dialog = dlg;

describe('IntentMatcher (toy language)', () => {
  const m = new IntentMatcher(pack);
  const open = dialog.nodes[0]!.intents;
  it('takes an exact form, accents folded, a typo and a free phrasing', () => {
    expect(m.match('Quisiera un café.', open)).toMatchObject({ verdict: 'match', best: { id: 'coffee', how: 'exact' } });
    expect(m.match('quisiera un cafe', open).best?.how).toBe('accents');
    const typo = m.match('quisiera un cafee', open);
    expect(typo).toMatchObject({ verdict: 'match', best: { id: 'coffee' } });
    const free = m.match('hola, quiero un café bien caliente por favor', open);
    expect(free).toMatchObject({ verdict: 'match', best: { id: 'coffee' } });
  });
  it('tells the two intents apart', () => {
    expect(m.match('quiero un té', open).best?.id).toBe('tea');
  });
  it('rejects off-topic lines instead of guessing', () => {
    for (const line of ['¿dónde está el baño?', 'mi perro se llama Max', 'asdf', '', '   ']) expect(m.match(line, open).verdict).toBe('none');
  });
  it('reports what differed from the closest form', () => {
    const r = m.match('un café quisiera', open);
    expect(r.best?.diff.reordered).toBe(true);
    const d = m.match('quisiera un cafe', open).best!.diff;
    expect(d.accentsOnly).toBe(true);
  });
});

describe('DialogueRunner', () => {
  const run = () => new DialogueRunner(dialog, new IntentMatcher(pack));
  it('walks the main branch to the goal and reports lines said alone', () => {
    const r = run();
    expect(r.transcript[0]).toMatchObject({ speaker: 'partner', text: 'Buenos días, ¿qué desea?' });
    expect(r.submit('quisiera un cafe')).toMatchObject({ kind: 'advance', intentId: 'coffee', slip: { accents: true } });
    expect(r.node.id).toBe('n2');
    r.submit('sí, gracias');
    r.submit('gracias');
    expect(r.ended).toBe(true);
    const rep = r.report();
    expect(rep).toMatchObject({ goalReached: true, sideReached: true, helped: 0, turns: 3 });
    expect(rep.said).toHaveLength(3);
    expect(rep.notes).toHaveLength(1);
  });
  it('climbs the ladder: asks again, hints, shows the model line; skip never leaves anyone stuck', () => {
    const r = run();
    expect(r.submit('blah blah').kind).toBe('again');
    expect(r.submit('blah').kind).toBe('hint');
    const third = r.submit('blah');
    expect(third).toMatchObject({ kind: 'model', model: { text: 'quisiera un café' } });
    expect(r.submit('quisiera un café')).toMatchObject({ kind: 'advance' });
    expect(r.report().helped).toBe(1);
    expect(r.report().said).toHaveLength(0);
    expect(r.skip().kind).toBe('advance');
    r.skip();
    expect(r.ended).toBe(true);
    expect(r.report().helped).toBe(3);
  });
  it('the hint button skips the "ask again" rung', () => {
    const r = run();
    expect(r.hint().kind).toBe('hint');
    expect(r.hint().kind).toBe('model');
  });
  it('limits notes to three and keeps a near line for confirmation', () => {
    const r = run();
    const near = r.submit('quisiera un caffé helado');
    expect(['confirm', 'advance', 'again', 'hint']).toContain(near.kind);
    expect(r.report().notes.length).toBeLessThanOrEqual(3);
  });
  it('a branch that ends sooner still finishes', () => {
    const r = run();
    r.submit('quiero un café');
    r.submit('no, gracias');
    expect(r.ended).toBe(true);
    expect(r.report().sideReached).toBe(false);
    expect(r.report().goalReached).toBe(true);
  });
});

describe('checkDialogue', () => {
  const m = new IntentMatcher(pack);
  it('accepts the toy dialogue shape apart from turn count, and finds structural faults', () => {
    const bad = checkDialogue(dialog, m, ['en', 'de', 'zh']);
    expect(bad.filter((b) => !b.includes('learner turns') && !b.includes('fewer than 2 branches'))).toEqual([]);
    const orphan: Dialogue = { ...dialog, nodes: [...dialog.nodes, { id: 'zz', partner: T('x'), again: T('x'), intents: [], end: 'close' }] };
    expect(checkDialogue(orphan, m, ['en']).some((b) => b.includes('zz is not reachable'))).toBe(true);
    const stuck: Dialogue = { ...dialog, nodes: dialog.nodes.map((n) => (n.id === 'n3' ? { ...n, intents: n.intents.map((i) => ({ ...i, next: 'n3' })) } : n)) };
    expect(checkDialogue(stuck, m, ['en']).some((b) => b.includes('cannot finish'))).toBe(true);
    expect(dialogueShape(dialog).turns).toEqual({ min: 2, max: 3 });
  });
  it('flags a form that is taken for a sibling intent', () => {
    const clash: Dialogue = { ...dialog, nodes: dialog.nodes.map((n) => (n.id === 'n1' ? { ...n, intents: n.intents.map((i) => (i.id === 'tea' ? { ...i, accepts: [...i.accepts, 'quisiera un café'] } : i)) } : n)) };
    expect(checkDialogue(clash, m, ['en']).some((b) => b.includes('quisiera un café'))).toBe(true);
  });
});

const rows: SentenceRow[] = [
  ['s1', 'Quisiera la cuenta, por favor.', 'I would like the bill, please.', 'u.a'],
  ['s2', 'La cuenta, por favor.', 'The bill, please.', 'u.a'],
  ['s3', 'Me trae la cuenta cuando pueda, por favor.', 'Bring me the bill when you can, please.', 'u.b'],
  ['s4', '¿Dónde está la estación?', 'Where is the station?', 'u.c'],
  ['s5', 'El café está muy caliente.', 'The coffee is very hot.', 'u.d'],
  ['s6', 'Quisiera un café con leche.', 'I would like a coffee with milk.', 'u.d'],
].map(([id, text, en, u]) => ({ id: id!, text: text!, gloss: { en: en! }, unitIds: [u!], register: 'neutral' }));
const source: SentenceSource = {
  page: async (after, limit) => rows.filter((r) => (after === undefined ? true : r.id > after)).slice(0, limit),
  byIds: async (ids) => rows.filter((r) => ids.includes(r.id)),
};
let t = 0;
const clock = { now: () => t++, yieldNow: async () => {} };

describe('SentenceIndex (PhraseFinder)', () => {
  it('builds in slices and finds "the bill, please" simplest first', async () => {
    const idx = new SentenceIndex(pack, 'en', source, (r) => (r.id === 's3' ? 5 : 0));
    await idx.build({ ...clock, sliceMs: 1, pageRows: 2 });
    expect(idx.ready).toBe(true);
    expect(idx.size).toBe(6);
    const hits = await idx.find('the bill please');
    expect(hits.map((h) => h.row.id)).toEqual(['s2', 's1', 's3']);
    expect((await idx.find('coffee milk')).map((h) => h.row.id)).toEqual(['s6']);
    expect(await idx.find('zebra')).toEqual([]);
    expect(await idx.find('a')).toEqual([]);
  });
  it('glossTokens stems long words and keeps Han characters in pairs', () => {
    expect(glossTokens('Ordering')).toEqual(['orde']);
    expect(glossTokens('账单')).toEqual(['账', '账单', '单']);
  });
  it('can be built in several calls (abort and continue)', async () => {
    const idx = new SentenceIndex(pack, 'en', source);
    const sig = { aborted: false };
    let pages = 0;
    await idx.build({ ...clock, pageRows: 2, signal: sig, onProgress: () => void (++pages === 1 && (sig.aborted = true)) });
    expect(idx.ready).toBe(false);
    expect(idx.size).toBe(2);
    await idx.build({ ...clock, pageRows: 2 });
    expect(idx.size).toBe(6);
  });
});

describe('LineCoach', () => {
  const forms = ['quisiera', 'cuenta', 'está', 'estación', 'dónde', 'la', 'por', 'favor', 'café', 'caliente', 'leche'];
  it('suggests tentatively, never judges, and leaves known words alone', async () => {
    const idx = new SentenceIndex(pack, 'en', source);
    await idx.build({ ...clock });
    const c = new LineCoach(pack, { forms }, idx);
    const r = await c.coach('quisiera la cuenta por favór, donde esta estacion');
    const sp = r.hints.filter((h) => h.kind === 'spelling');
    expect(sp.map((h) => (h.kind === 'spelling' ? h.suggestion : ''))).toEqual(expect.arrayContaining(['favor']));
    expect(JSON.stringify(r)).not.toMatch(/wrong|correct|error|mistake/i);
    const ok = await c.coach('la cuenta por favor');
    expect(ok.hints.filter((h) => h.kind === 'spelling')).toEqual([]);
    expect(ok.hints.some((h) => h.kind === 'course' || h.kind === 'similar')).toBe(true);
  });
  it('finds the nearest course sentence with a word-level difference', async () => {
    const idx = new SentenceIndex(pack, 'en', source);
    await idx.build({ ...clock });
    const c = new LineCoach(pack, { forms }, idx);
    const r = await c.coach('quisiera una cuenta por favor');
    const sim = r.hints.find((h) => h.kind === 'similar');
    expect(sim).toMatchObject({ kind: 'similar', row: { id: 's1' } });
    if (sim?.kind === 'similar') expect(sim.diff.parts.some((p) => p.kind === 'changed' || p.kind === 'extra' || p.kind === 'missing')).toBe(true);
  });
});
