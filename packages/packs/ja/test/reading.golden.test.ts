// ADR-0052 (Proposed) / LANGUAGE_PACK_SPEC §3.7, §3.2: furigana alignment and word-sheet details, from golden
// fixtures and over every build-time token of the pack (no wrong aid: the ruby must rebuild the token's reading).
import { describe, expect, it } from 'vitest';
import { resolveAidMode } from '@lw/core';
import type { PreToken } from '@lw/core';
import furigana from '../fixtures/furigana.json';
import fixtures from '../fixtures/details.json';
import tokensJson from '../content/lookup/tokens.json';
import { pack } from '../src';
import { alignRuby } from '../src/capabilities/reading';
import { details } from '../src/capabilities/details';

const inline = (surface: string, reading: string): string | null => {
  const spans = alignRuby(surface, reading);
  if (!spans) return null;
  let out = '';
  let pos = 0;
  for (const a of spans) {
    out += `${surface.slice(pos, a.start)}${surface.slice(a.start, a.end)}[${a.ruby}]`;
    pos = a.end;
  }
  return out + surface.slice(pos);
};
// small ヶ between kanji reads が (鬼ヶ島)
const hira = (s: string) => s.replace(/ヶ/g, 'が').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

describe('ja furigana alignment (golden)', () => {
  it.each(furigana.align as [string, string, string | null][])('%s (%s)', (surface, reading, expected) => expect(inline(surface, reading)).toBe(expected));
});

describe('ja readingAids over the build-time tokens', () => {
  const tokens = Object.values(tokensJson as unknown as Record<string, PreToken[]>).flat();
  const aids = pack.readingAids!;
  it('offers show all / smart / none; ADR-0073: all words below N3, none from N3 up', () => {
    expect(aids.modes).toEqual(['always', 'auto-known', 'never']);
    expect(aids.defaultMode).toBe('never');
    const n3 = pack.manifest.levels.find((l) => l.label === 'N3')!;
    expect(aids.levelDefault).toEqual({ below: n3.d0, mode: 'always' });
    expect(resolveAidMode(aids, undefined, pack.manifest.levels.find((l) => l.label === 'N4')!.d0)).toBe('always');
    expect(resolveAidMode(aids, undefined, n3.d0)).toBe('never');
  });
  it('every kanji token with a reading gets ruby that rebuilds exactly that reading', () => {
    let n = 0;
    for (const [text, lemma, reading, surfaceReading] of tokens) {
      if (!reading || !/[㐀-鿿々]/u.test(text)) continue;
      const spans = aids.annotate({ text, ...(lemma ? { lemma } : {}), reading, ...(surfaceReading ? { surfaceReading } : {}) });
      expect(spans, text).toBeDefined();
      let rebuilt = '';
      let pos = 0;
      for (const a of spans!) {
        rebuilt += hira(text.slice(pos, a.start)) + a.ruby;
        pos = a.end;
      }
      rebuilt += hira(text.slice(pos));
      expect(rebuilt, text).toBe(surfaceReading ?? reading);
      n++;
    }
    expect(n).toBeGreaterThan(3000);
  });
  it('a word without a reading (numeral + counter) or without kanji gets none', () => {
    expect(aids.annotate({ text: '一本' })).toBeUndefined();
    expect(aids.annotate({ text: 'むかし' })).toBeUndefined();
  });
  it('pinned everyday readings (ADR-0052): 私 わたし, 日本 にほん, 明日 あした, 今日 きょう', () => {
    const of = (w: string) => new Set(tokens.filter((t) => t[0] === w).map((t) => t[2]));
    expect([...of('私')]).toEqual(['わたし']);
    expect([...of('日本')]).toEqual(['にほん']);
    expect([...of('明日')]).toEqual(['あした']);
    expect([...of('今日')]).toEqual(['きょう']);
  });
  it('learner check 7 Dec 2026: 茶畑 is one word ちゃばたけ; 宝物 in the retellings reads たからもの', () => {
    const all = tokensJson as unknown as Record<string, PreToken[]>;
    const of = (w: string) => new Set(tokens.filter((t) => t[0] === w).map((t) => t[2]));
    expect([...of('茶畑')]).toEqual(['ちゃばたけ']);
    expect(all['ja.scene.009']!.some((t) => t[0] === '畑')).toBe(false);
    expect(all['ja.theme.tea-field#title']!.map((t) => t[0])).toContain('茶畑');
    expect([...of('宝物')]).toEqual(['たからもの']);
    expect(all['ja.pd.momotaro.n5.s12']!.find((t) => t[0] === '宝物')?.[2]).toBe('たからもの');
  });
});

describe('ja word details (golden)', () => {
  const d = details;
  it.each(fixtures.parts)('breakdown of $surface', (c) => {
    const r = d.describe({ surface: c.surface, headword: c.headword, pos: c.pos, parts: c.parts });
    expect(r.parts?.map((p) => p.text)).toEqual(c.pieces);
    expect(r.parts?.map((p) => p.base ?? null)).toEqual(c.bases);
    expect(r.parts?.map((p) => p.note.en)).toEqual(c.en);
    for (const p of r.parts ?? []) expect(Object.keys(p.note).sort()).toEqual(['de', 'en', 'zh']);
  });
  it.each(fixtures.pos as [string, string][])('part of speech %s', (code, en) => expect(d.describe({ surface: 'x', headword: 'x', pos: code }).pos?.en).toBe(en));
  it.each(fixtures.chars as [string, string[]][])('characters of %s', (h, chars) => expect(d.describe({ surface: h, headword: h }).chars).toEqual(chars));
  it('an unknown code or piece is left unexplained, never guessed', () => {
    expect(d.describe({ surface: 'x', headword: 'x', pos: 'zzz' }).pos).toBeUndefined();
    expect(d.describe({ surface: 'x', headword: 'x', parts: 'x//i|y/zzz' }).parts?.[1]).toEqual({ text: 'y', base: 'zzz', note: {} });
  });
  it('per-character notes (script) load on demand and cover the characters of the retellings', async () => {
    const { chars: notes, credit } = await pack.script!.load();
    expect(notes['流']).toMatchObject({ r: ['なが'] });
    expect(notes['流']!.w![0]).toBe('流れる ながれる');
    expect(notes['村']!.g).toBeUndefined(); // no AI-drafted meanings
    // ADR-0052 addendum 2: KANJIDIC2 meaning, on/kun readings, strokes, grade and old JLPT level, with the EDRDG credit
    expect(credit).toBe('JMdict / KANJIDIC2 (EDRDG, CC BY-SA 4.0)');
    expect(notes['村']).toMatchObject({ m: { en: expect.stringContaining('village') }, rd: { on: ['ソン'], kun: ['むら'] }, n: 7, lv: { grade: 1 } });
    const han = Object.keys(notes).filter((c) => /\p{Script=Han}/u.test(c));
    expect(han.filter((c) => notes[c]!.m).length / han.length).toBeGreaterThan(0.99);
  });
  it('every token breakdown in the pack rebuilds its surface', () => {
    for (const [text, lemma, , , parts] of Object.values(tokensJson as unknown as Record<string, PreToken[]>).flat()) {
      if (!parts) continue;
      const r = d.describe({ surface: text, headword: lemma || text, parts });
      expect(r.parts?.map((p) => p.text).join(''), text).toBe(text);
    }
  });
});
