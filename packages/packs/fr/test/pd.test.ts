// LANGUAGE_PACK_SPEC §7 "PD readers" (ADR-0050 Proposed): graded own-words retellings of public-domain works load,
// every sentence is glossed in every support language, ids are unique, and every sentence's clip exists in the
// audio manifest and on disk, at −16 ± 1 LUFS.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { manifest, pack } from '../src/index';

const audio = JSON.parse(readFileSync(new URL('../content/audio/manifest.json', import.meta.url), 'utf8')) as Record<string, { durMs: number; loudness: number }>;
const texts = await pack.pdTexts!.load();

describe(`${manifest.id} PD retellings`, () => {
  it('ships at least 3 works, visibly unreviewed', () => {
    expect(new Set(texts.map((t) => t.workId)).size).toBeGreaterThanOrEqual(3);
    for (const t of texts) expect(t.review).toBe('unreviewed');
    expect(texts.length).toBeGreaterThanOrEqual(3);
  });

  it('has unique text and sentence ids under the work id', () => {
    const ids = texts.flatMap((t) => [t.id, ...t.sentences.map((s) => s.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of texts) {
      expect(t.id.startsWith(`${t.workId}.`)).toBe(true);
      for (const s of t.sentences) expect(s.id.startsWith(`${t.id}.s`)).toBe(true);
    }
  });

  it('glosses every sentence, the title and the culture note in every support language', () => {
    for (const t of texts) {
      expect(t.work.title).toBeTruthy();
      for (const l of manifest.supportLanguages) {
        expect(t.title.gloss[l], `${t.id} title ${l}`).toBeTruthy();
        expect(t.note[l], `${t.id} note ${l}`).toBeTruthy();
        for (const s of t.sentences) expect(s.gloss[l], `${s.id} ${l}`).toBeTruthy();
      }
    }
  });

  it('has a rendered clip for every sentence (manifest row, file on disk, −16 ± 1 LUFS)', () => {
    for (const t of texts)
      for (const s of t.sentences) {
        expect(s.audio?.clipHash, s.id).toMatch(/^[0-9a-f]{32}$/);
        const row = audio[s.audio!.clipHash];
        expect(row, s.id).toBeDefined();
        expect(row!.durMs).toBe(s.audio!.durMs);
        expect(Math.abs(row!.loudness + 16)).toBeLessThanOrEqual(1);
        expect(existsSync(new URL(`../audio/${s.audio!.clipHash}.m4a`, import.meta.url)), s.id).toBe(true);
      }
  });

  // Owner request 3 Dec 2026: versions at the learner's level, B1–B2 (owner about B1).
  it('offers the expected level versions per work, in ascending order', () => {
    const expected: Record<string, string[]> = { 'fr.pd.corbeau-renard': ['A1–A2', 'B1', 'B2'], 'fr.pd.cigale-fourmi': ['A1–A2', 'B1', 'B2'], 'fr.pd.chaperon-rouge': ['A1–A2', 'B1', 'B2'], 'fr.pd.barbe-bleue': ['B1'], 'fr.pd.chevre-seguin': ['B2'] };
    const byWork = new Map<string, string[]>();
    for (const t of texts) byWork.set(t.workId, [...(byWork.get(t.workId) ?? []), t.level]);
    expect(Object.fromEntries(byWork)).toEqual(expected);
  });

  it('gives every upper-level version a full story arc (at least 12 sentences, longer sentences than the A-level version)', () => {
    const upperLevels = ['B1', 'B2'];
    const upper = texts.filter((t) => upperLevels.includes(t.level));
    expect(upper.length).toBeGreaterThan(0);
    const mean = (t: (typeof texts)[number]) => t.sentences.reduce((n, s) => n + s.text.length, 0) / t.sentences.length;
    for (const t of upper) {
      expect(t.sentences.length, t.id).toBeGreaterThanOrEqual(12);
      const easy = texts.find((e) => e.workId === t.workId && !upperLevels.includes(e.level));
      if (easy) expect(mean(t), t.id).toBeGreaterThan(mean(easy));
    }
  });
});
