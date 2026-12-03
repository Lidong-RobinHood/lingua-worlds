// ES proof (LANGUAGE_PACK_SPEC §7 matrix "Story season"): 8 chapters, chapter 1 playable incl. audio episode.
// Shape per CONTENT_PIPELINE §5.3 (ADR-0045 Proposed): every chapter has target units from the slice, a cultural beat,
// an episode script, a reading scene, a speaking scene and a hook, all glossed in every support language.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { manifest, pack } from '../src/index';

const units = JSON.parse(readFileSync(new URL('../content/seed/units.json', import.meta.url), 'utf8')) as { id: string }[];
const unitIds = new Set(units.map((u) => u.id));

const story = pack.story!;
const season = await story.load(story.seasonIds[0]!);

describe('es story season (CONTENT_PIPELINE §5.3)', () => {
  const texts = season.chapters.flatMap((ch) => [ch.title, ch.culturalBeat, ...ch.episode, ...ch.reading, ch.speaking.prompt, ch.speaking.model, ch.hook]);

  it('has 8 chapters numbered 1…8 with unique line ids', () => {
    expect(season.chapters.map((c) => c.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    const ids = season.chapters.flatMap((ch) => [ch.id, ...ch.episode.map((e) => e.id), ...ch.reading.map((r) => r.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('targets only units of the shipped slice and voices only cast members', () => {
    const cast = new Set(season.cast.map((c) => c.id));
    for (const ch of season.chapters) {
      expect(ch.targetUnitIds.length).toBeGreaterThan(0);
      for (const u of ch.targetUnitIds) expect(unitIds.has(u), `${ch.id}: ${u}`).toBe(true);
      for (const e of ch.episode) expect(cast.has(e.speaker ?? ''), e.id).toBe(true);
    }
  });

  it('glosses every line in every support language and stays visibly unreviewed', () => {
    for (const t of texts) for (const l of manifest.supportLanguages) expect(t.gloss[l], t.text).toBeTruthy();
    expect(season.review).toBe('unreviewed');
  });

  it('chapter 1 is playable with audio: every episode and reading line has a clip', () => {
    const ch1 = season.chapters[0]!;
    for (const x of [...ch1.episode, ...ch1.reading, ch1.culturalBeat, ch1.hook]) expect(x.audio?.clipHash, x.text).toMatch(/^[0-9a-f]{32}$/);
  });

  it('rejects an unknown season id', async () => {
    await expect(story.load('nope')).rejects.toThrow();
  });
});
