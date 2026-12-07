// ADR-0059: task cues in the app language only — the pack cue first, then a cleaned gloss; never a meta label.
import { describe, expect, it } from 'vitest';
import { plainGloss, taskCueFor, type PackTaskCues } from '../../src';

const cues: PackTaskCues = { kind: 'means', items: { 'xx.g1': { p: '〜aa', m: { aa: 'just when', bb: 'ausgerechnet dann' } } } };

describe('plainGloss', () => {
  it('drops bracket notes, placeholders and edge ellipses; keeps the first alternative', () => {
    expect(plainGloss('ausgerechnet X (Pech/Vertrauen)')).toBe('ausgerechnet');
    expect(plainGloss('tends to (bad tendency)')).toBe('tends to');
    expect(plainGloss('偏偏……；唯独……不会')).toBe('偏偏');
    expect(plainGloss('容易……（坏倾向）')).toBe('容易');
    expect(plainGloss('um … herum (Streit)')).toBe('um … herum');
    expect(plainGloss('general truth; nostalgic')).toBe('general truth');
    expect(plainGloss('despite')).toBe('despite');
  });
});

describe('taskCueFor', () => {
  it('uses the pack cue in the app language, with the pattern', () => {
    expect(taskCueFor({ unitId: 'xx.g1', cues, glosses: { bb: 'ausgerechnet X (Pech)' }, langs: ['bb'] })).toEqual({ pattern: '〜aa', meaning: 'ausgerechnet dann', meaningLang: 'bb', kind: 'means' });
  });
  it('falls back to the cleaned gloss in the app language (no cue for the unit)', () => {
    expect(taskCueFor({ unitId: 'xx.g2', cues, glosses: { aa: 'tends to (bad)', bb: 'neigt zu (schlecht)' }, langs: ['bb'] })).toEqual({ meaning: 'neigt zu', meaningLang: 'bb', kind: 'means' });
  });
  it('a cue kind comes from the pack file', () => {
    expect(taskCueFor({ unitId: 'xx.g1', cues: { ...cues, kind: 'shows' }, langs: ['aa'] })?.kind).toBe('shows');
  });
  it('no text in the app language: the cue in another language, labelled with its language', () => {
    expect(taskCueFor({ unitId: 'xx.g1', cues, langs: ['cc'] })).toMatchObject({ meaning: 'just when', meaningLang: 'aa' });
    expect(taskCueFor({ unitId: 'xx.g3', glosses: { aa: 'despite' }, langs: ['cc'] })).toEqual({ meaning: 'despite', meaningLang: 'aa', kind: 'means' });
  });
  it('nothing usable → undefined', () => {
    expect(taskCueFor({ unitId: 'xx.g3', glosses: { aa: '(note)' }, langs: ['aa'] })).toBeUndefined();
  });
});
