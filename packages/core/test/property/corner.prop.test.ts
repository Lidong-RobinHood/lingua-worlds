// ADR-0058 corner invariants: the kiosk's tip of the day is a pure function of the day key (same day, same tip; every
// tip comes from the pack), a reader text built from an article always spells its sentences at their offsets, and
// the link check never lets a non-https link or a tracking parameter through.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { articleReaderText, externalUrlOk, kioskPick } from '../../src';
import type { CornerArticle, CornerMediaCard, PackCorner } from '../../src';

const LEVELS = ['A1', 'A2', 'B1', 'B2'].map((label) => ({ label }));
const levelArb = fc.constantFrom('A1', 'A2', 'B1', 'B2', 'A1–A2', 'A2–B1', 'B1–B2');
const textArb = fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s.trim().length > 0 && !s.includes('\n'));
const articleArb = (i: number): fc.Arbitrary<CornerArticle> =>
  fc.record({ level: levelArb, paras: fc.array(fc.array(textArb, { minLength: 1, maxLength: 4 }), { minLength: 1, maxLength: 4 }) }).map(({ level, paras }) => ({
    id: `xx.corner.a.a${i}`,
    level,
    topic: 'food',
    title: { text: 'T', gloss: { en: 'T' } },
    paragraphs: paras.map((p, pi) => p.map((text, si) => ({ id: `xx.corner.a.a${i}.p${pi + 1}.s${String(si + 1).padStart(2, '0')}`, text, gloss: { en: text } }))),
    notes: [],
    questions: [],
    provenance: 'ai-drafted' as const,
    factCheck: 'not-rechecked' as const,
    review: 'unreviewed' as const,
  }));
const cardArb = (i: number): fc.Arbitrary<CornerMediaCard> =>
  levelArb.map((level) => ({ id: `xx.corner.m.m${i}`, kind: 'film' as const, title: { original: 'X' }, creator: 'Y', level, description: {}, why: {}, phrases: [], url: 'https://example.org/x', checked: '2026-12-07', factCheck: 'not-rechecked' as const, review: 'unreviewed' as const }));
const cornerArb: fc.Arbitrary<PackCorner> = fc
  .record({ a: fc.integer({ min: 0, max: 5 }), m: fc.integer({ min: 0, max: 5 }) })
  .chain(({ a, m }) => fc.record({ articles: fc.tuple(...Array.from({ length: a }, (_, i) => articleArb(i))), media: fc.tuple(...Array.from({ length: m }, (_, i) => cardArb(i))) }))
  .map((x) => ({ articles: [...x.articles], media: [...x.media] }));
const dayArb = fc.date({ min: new Date(Date.UTC(2020, 0, 1)), max: new Date(Date.UTC(2035, 11, 31)), noInvalidDate: true }).map((d) => d.toISOString().slice(0, 10));

describe('corner (property)', () => {
  it('kiosk: same day key → same tip, always one of the pack items, none only for an empty pack', () => {
    fc.assert(
      fc.property(cornerArb, dayArb, fc.option(fc.integer({ min: 0, max: 3 }), { nil: undefined }), (c, day, learner) => {
        const opts = learner === undefined ? {} : { levels: LEVELS, learnerLevel: learner };
        const p = kioskPick(c, day, opts);
        expect(kioskPick(c, day, opts)).toEqual(p);
        if (!c.articles.length && !c.media.length) {
          expect(p).toBeUndefined();
          return;
        }
        expect(p).toBeDefined();
        if (p!.kind === 'article') expect(c.articles).toContain(p!.article);
        else expect(c.media).toContain(p!.card);
      }),
    );
  });

  it('article reader text: every sentence sits at its offsets, in order', () => {
    fc.assert(
      fc.property(articleArb(0), fc.constantFrom('', ' '), (a, sep) => {
        const t = articleReaderText(a, sep);
        let last = 0;
        for (const se of t.sentences!) {
          expect(t.text.slice(se.start, se.end)).toBe(se.text);
          expect(se.start).toBeGreaterThanOrEqual(last);
          last = se.end;
        }
        expect(t.sentences).toHaveLength(a.paragraphs.flat().length);
      }),
    );
  });

  it('links: anything not https, or with a tracking key, is refused', () => {
    fc.assert(
      fc.property(fc.webUrl({ withQueryParameters: true, withFragments: true }), fc.constantFrom('utm_source', 'utm_medium', 'fbclid', 'gclid', 'tag', 'affiliate'), (url, key) => {
        if (!url.startsWith('https://')) expect(externalUrlOk(url)).toBe(false);
        const base = url.split('#')[0]!;
        const sep = base.includes('?') ? '&' : '?';
        expect(externalUrlOk(`${base}${sep}${key}=x`)).toBe(false);
      }),
    );
  });
});
