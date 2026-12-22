// ADR-0101 Library shelf: the books (one per word topic, one per grammar level) and the one search over words AND grammar,
// on the real es library (every word in exactly one book, every topic named in de and zh, search by form, reading and
// meaning in any language, fast enough for thousands of words).
import { describe, expect, it } from 'vitest';
import { buildShelfIndex, grammarBooks, grammarChip, isLearned, searchShelf, topicName, wordBooks } from '@lw/core';
import type { UnitMasteryState } from '@lw/core';
import { pack } from '../src';

const lib = await pack.library!.load();
const rom = (await pack.romanisation?.load())?.romanise;
const display = (x: string) => pack.text.typography.display(x);

describe('es shelf books', () => {
  const none = new Map<string, UnitMasteryState>();
  it('puts every word in exactly one topic book and every grammar point in one level book', () => {
    const wb = wordBooks(lib, none);
    expect(wb.reduce((n, b) => n + b.total, 0)).toBe(lib.words.length);
    expect(new Set(wb.flatMap((b) => b.ids)).size).toBe(lib.words.length);
    const gb = grammarBooks(lib, none);
    expect(gb.reduce((n, b) => n + b.total, 0)).toBe(lib.grammar.length);
    expect(gb.map((b) => b.label)).toEqual(lib.levels.map((l) => l.label).filter((l) => gb.some((b) => b.label === l)));
  });
  it('fills a book by what is learned and lists the learned first', () => {
    const b0 = wordBooks(lib, none)[0]!;
    const hard = b0.ids[b0.ids.length - 1]!;
    const easy = b0.ids[0]!;
    const st = new Map<string, UnitMasteryState>([[hard, 'learning'], [easy, 'new']]);
    const b = wordBooks(lib, st).find((x) => x.id === b0.id)!;
    expect(b.learned).toBe(1);
    expect(b.ids[0]).toBe(hard);
    expect(b.ids[1]).toBe(easy);
    expect([isLearned('new'), isLearned('mastered'), isLearned('needs-refresh'), isLearned(undefined)]).toEqual([false, true, true, false]);
  });
  it('orders the topics: met words first, then everyday topics, grammar-like word groups last; the first book is never a word-class group', () => {
    const wb = wordBooks(lib, none);
    const rank = (b: { label: string }) => lib.domainRank?.[b.label] ?? 50;
    const rs = wb.map(rank);
    expect(rs).toEqual([...rs].sort((a, b) => a - b));
    expect(rs[0]).toBeLessThan(10);
    expect(rs[rs.length - 1]).toBeGreaterThanOrEqual(90);
    // a topic with a learned word comes before every everyday topic without one
    const last = wb[wb.length - 1]!;
    const st = new Map<string, UnitMasteryState>([[last.ids[0]!, 'learning']]);
    expect(wordBooks(lib, st)[0]!.id).toBe(last.id);
  });
  it('names every topic in en, de and zh, short enough for a book spine (en and de at most 12 characters, zh at most 6)', () => {
    const labels = new Set(lib.words.map((w) => w.domain));
    for (const d of labels) {
      for (const l of ['en', 'de', 'zh']) expect(lib.domainGloss?.[d]?.[l], `${d} in ${l}`).toBeTruthy();
      expect(lib.domainGloss![d]!.en!.length, d).toBeLessThanOrEqual(12);
      expect(lib.domainGloss![d]!.de!.length, d).toBeLessThanOrEqual(12);
      expect([...lib.domainGloss![d]!.zh!].length, d).toBeLessThanOrEqual(6);
      expect(topicName(d, lib, ['de', 'en']).lang).toBe('de');
      expect(topicName(d, lib, ['zh', 'en']).lang).toBe('zh');
      expect(topicName(d, lib, ['en']).lang).toBe('en');
    }
    for (const l of ['en', 'de', 'zh']) {
      const names = [...labels].map((d) => lib.domainGloss![d]![l]!);
      // a book is told apart by its name: the few repeats are the pack's own pairs (e.g. "Society" and "Society 2" differ)
      expect(new Set(names).size, l).toBeGreaterThan(names.length - 3);
    }
  });
  it('shows no syllabus notation on a grammar chip (N1, V-te, Adj, X: replaced by 〜 or …)', () => {
    const bad = /(?<![A-Za-z])(?:N\d?|V|A|Adj|Adv)(?![A-Za-z])|(?<![A-Za-z])V-|~/;
    for (const g of lib.grammar) {
      const c = grammarChip(g.form, g.example);
      expect(c.length, g.id).toBeGreaterThan(0);
      expect(c.length, `${g.id} ${c}`).toBeLessThanOrEqual(36);
      expect(bad.test(c), `${g.id}: ${c}`).toBe(false);
    }
  });
});

describe('es shelf search', () => {
  const t0 = performance.now();
  const index = buildShelfIndex(lib, display, rom);
  const built = performance.now() - t0;
  it('builds fast and searches fast (thousands of words, no node per word)', () => {
    expect(index.length).toBe(lib.words.length + lib.grammar.length);
    expect(built).toBeLessThan(1500);
    const t1 = performance.now();
    for (let i = 0; i < 50; i++) searchShelf(index, 'a');
    expect(performance.now() - t1).toBeLessThan(1500);
  });
  it('finds a word by its form, its English and its German meaning, and by a typo-free fold', () => {
    const hit = (q: string, id: string) => expect(searchShelf(index, q).map((h) => h.id)).toContain(id);
    const w = lib.words.find((x) => x.lemma === 'hola')!;
    hit('hola', w.id);
    hit('hello', w.id);
    hit('hallo', w.id);
    hit('  hola  ', w.id);
    expect(searchShelf(index, '')).toEqual([]);
    expect(searchShelf(index, 'qqqzzzxxx')).toEqual([]);
  });
  it('searches words and grammar together, forms first', () => {
    const g = lib.grammar[0]!;
    const word = (g.gloss[lib.notesLang] ?? '').split(/\s+/)[0]!;
    const hits = searchShelf(index, word);
    expect(hits.some((h) => h.kind === 'grammar' && h.id === g.id)).toBe(true);
  });
  it('matches a reading and, where the pack romanises, its romaji (long vowels as typed)', () => {
    const withReading = lib.words.find((x) => x.reading);
    if (!withReading) return expect(rom).toBeUndefined();
    expect(searchShelf(index, withReading.reading!).map((h) => h.id)).toContain(withReading.id);
    const r = rom!(withReading.reading!);
    if (r) expect(searchShelf(index, r).map((h) => h.id)).toContain(withReading.id);
  });
});

describe('grammarChip examples', () => {
  it('cleans placeholders and long descriptions', () => {
    expect(grammarChip('ir a + inf, acabar de + inf, volver a + inf')).toBe('ir a + …');
    expect(grammarChip('~ことなく')).toBe('〜ことなく');
    expect(grammarChip('Nが好きだ / ~がわかる')).toBe('〜が好きだ');
    expect(grammarChip('A-い + です / A-い+N')).toBe('〜い + です');
    expect(grammarChip("c'est X que")).toBe("c'est … que");
    expect(grammarChip('verbs of change (ponerse, volverse, hacerse)')).toBe('ponerse, volverse');
    expect(grammarChip('irregular first person (tengo, hago, pongo)', 'Hago la cena y salgo a las ocho.')).toBe('hago');
    expect(grammarChip('ser vs estar core: identity, origin → ser', 'Soy de Madrid, pero estoy en Berlín.')).toBe('ser vs estar core');
    expect(grammarChip('futuro simple: infinitive + -é; irregular stems (tendr-)')).toBe('futuro simple');
  });
});
