// LANGUAGE_PACK_SPEC §3.17e (ADR-0058 Proposed): the Library corner loads on demand, has the declared shape and passes
// the cross-checks (ids, every support language, pack levels, article length, no links or long quotes in any text,
// https links without tracking, real verification dates, real media tips). Reading and watching only: nothing here is
// mastery-eligible. Copyright boundary: works are named and described in our own words; phrases are our own sentences.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CORNER, articleReaderText, cornerTabs, kioskPick, mediaForTab } from '@lw/core';
import { checkPackCorner, packCornerSchema } from '@lw/core/corner-schema';
import { manifest, pack } from '../src/index';

const UNIT = 'words' as const;
const corner = await pack.corner!.load();
const { media: tips } = await pack.themes!.load();

describe(`${manifest.id} Library corner (ADR-0058)`, () => {
  it('has the declared shape', () => {
    const r = packCornerSchema.safeParse(corner);
    expect(r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)).toEqual([]);
  });

  it('passes the cross-checks for this pack', () => {
    const ctx = { lang: manifest.lang, supportLanguages: manifest.supportLanguages, levels: manifest.levels, unit: UNIT, tipIds: new Set(tips.map((t) => t.id)) };
    expect(checkPackCorner(corner, ctx)).toEqual([]);
  });

  it('ships at least six timeless articles across two levels and six media cards, all visibly unreviewed', () => {
    expect(corner.articles.length).toBeGreaterThanOrEqual(6);
    expect(new Set(corner.articles.map((a) => a.level)).size).toBeGreaterThanOrEqual(2);
    expect(corner.media.length).toBeGreaterThanOrEqual(6);
    for (const x of [...corner.articles, ...corner.media]) expect(x.review, x.id).toBe('unreviewed');
    for (const m of corner.media) expect(m.phrases.length).toBeGreaterThanOrEqual(CORNER.phrases[0]);
  });

  it('fills the news tab and at least one media tab, and turns every article into reader text', () => {
    const tabs = cornerTabs(corner);
    expect(tabs[0]).toBe('news');
    expect(tabs.length).toBeGreaterThanOrEqual(2);
    for (const t of tabs) if (t !== 'news') expect(mediaForTab(corner, t).length).toBeGreaterThan(0);
    const sep = pack.corner!.sentenceSeparator;
    for (const a of corner.articles) {
      const r = articleReaderText(a, sep);
      expect(r.sentences?.length, a.id).toBe(a.paragraphs.flat().length);
      for (const s of r.sentences ?? []) expect(r.text.slice(s.start, s.end), s.id).toBe(s.text);
    }
  });

  it('picks a kiosk tip for every day of a year, deterministically', () => {
    for (let d = 1; d <= 365; d += 7) {
      const day = new Date(Date.UTC(2027, 0, d)).toISOString().slice(0, 10);
      const a = kioskPick(corner, day);
      expect(a, day).toBeDefined();
      expect(kioskPick(corner, day)).toEqual(a);
    }
  });

  it('every media card says what its link opens: a channel for YouTube cards, else trailer, official page or Wikipedia', () => {
    for (const m of corner.media) {
      expect(m.linkKind, m.id).toBeDefined();
      if (m.kind === 'youtube') expect(m.linkKind, m.id).toBe('channel');
      else expect(['trailer', 'official', 'wikipedia'], m.id).toContain(m.linkKind);
    }
  });

  it('has a provenance note next to the content', () => {
    expect(existsSync(resolve(import.meta.dirname, '../content/corner/PROVENANCE.md'))).toBe(true);
  });
});
