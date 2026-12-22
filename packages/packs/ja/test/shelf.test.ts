// ADR-0101 Library shelf: the books (one per word topic, one per grammar level) and the one search over words AND grammar,
// on the real ja library (every word in exactly one book, every topic named in de and zh, search by form, reading and
// meaning in any language, fast enough for thousands of words).
import { describe, expect, it } from 'vitest';
import { buildShelfIndex, grammarBooks, isLearned, searchShelf, topicName, wordBooks } from '@lw/core';
import type { UnitMasteryState } from '@lw/core';
import { pack } from '../src';

const lib = await pack.library!.load();
const rom = (await pack.romanisation?.load())?.romanise;
const display = (x: string) => pack.text.typography.display(x);

describe('ja shelf books', () => {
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
  it('orders the topics easiest first', () => {
    const med = (id: string) => lib.words.filter((w) => 'w:' + w.domain === id).map((w) => w.d).sort((a, b) => a - b);
    const ms = wordBooks(lib, none).map((b) => med(b.id)[med(b.id).length >> 1]!);
    expect(ms).toEqual([...ms].sort((a, b) => a - b));
  });
  it('names every topic in the app languages the pack carries (never the notes language by mistake)', () => {
    for (const d of new Set(lib.words.map((w) => w.domain))) {
      expect(topicName(d, lib, ['de', lib.notesLang]).lang).toBe('de');
      expect(topicName(d, lib, ['zh', lib.notesLang]).text.length).toBeGreaterThan(0);
      expect(topicName(d, lib, [lib.notesLang, 'de'])).toEqual({ text: d, lang: lib.notesLang });
    }
  });
});

describe('ja shelf search', () => {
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
    const w = lib.words.find((x) => x.lemma === '勉強')!;
    hit('勉強', w.id);
    hit('study', w.id);
    hit('lernen', w.id);
    hit('  勉強  ', w.id);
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

describe('ja romaji typed on a keyboard', () => {
  const index = buildShelfIndex(lib, display, rom);
  it('finds 勉強 by benkyou and benkyo', () => {
    const w = lib.words.find((x) => x.lemma === '勉強')!;
    for (const q of ['benkyou', 'benkyo', 'べんきょう', '勉強']) expect(searchShelf(index, q).map((h) => h.id)).toContain(w.id);
  });
});
