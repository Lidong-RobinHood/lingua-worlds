// Translation re-check (owner, 10 Dec 2026): reviewed gloss fixes apply by id at any depth, survive re-runs, and
// report a translation that changed since the review instead of overwriting it.
import { describe, expect, it } from 'vitest';
import { applyGlossFixes } from '../src/fixes/glossFixes.ts';

const fix = { id: 'a#1', field: 'gloss' as const, lang: 'en', old: 'Bad.', new: 'Good.' };
describe('applyGlossFixes', () => {
  it('applies by id inside nested arrays and objects, and only to the named language', () => {
    const data = { paragraphs: [[{ id: 'a#1', gloss: { en: 'Bad.', de: 'Schlecht.' } }]] };
    const r = applyGlossFixes(data, [fix]);
    expect(r.applied).toBe(1);
    expect(data.paragraphs[0]![0]!.gloss).toEqual({ en: 'Good.', de: 'Schlecht.' });
  });
  it('is idempotent and reports a changed translation as stale', () => {
    const done = [{ id: 'a#1', gloss: { en: 'Good.' } }];
    expect(applyGlossFixes(done, [fix])).toMatchObject({ applied: 0, already: 1, stale: [] });
    const changed = [{ id: 'a#1', gloss: { en: 'Other.' } }];
    expect(applyGlossFixes(changed, [fix]).stale).toEqual([{ id: 'a#1', lang: 'en', field: 'gloss', found: 'Other.' }]);
    expect(changed[0]!.gloss.en).toBe('Other.');
  });
  it('fixes a culture note in noteGloss', () => {
    const data = [{ id: 'c', noteGloss: { zh: '旧' } }];
    applyGlossFixes(data, [{ id: 'c', field: 'noteGloss', lang: 'zh', old: '旧', new: '新' }]);
    expect(data[0]!.noteGloss.zh).toBe('新');
  });
});
