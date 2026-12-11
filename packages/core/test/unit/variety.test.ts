// ADR-0078: a pack may declare varieties (e.g. two regional standards); an item, or the place it belongs to, names its
// variety; neutral items use the pack default. Synthetic tags only — the core knows no language.
import { describe, expect, it } from 'vitest';
import { varietyOf, ttsLangsOf, voiceOf, varietyNotesFor, type PackVariety } from '../../src/model/variety';

const A: PackVariety = { id: 'xx-A', bcp47: 'xx-A', label: { en: 'Land A' } };
const B: PackVariety = { id: 'xx-B', bcp47: 'xx-B', label: { en: 'Land B' }, ttsFallback: ['xx-C', 'xx-D'] };
const m = { bcp47: 'xx-A', varieties: [A, B], defaultVariety: 'xx-A' };

describe('varietyOf', () => {
  it('uses the item, then the place, then the default', () => {
    expect(varietyOf(m, { variety: 'xx-B' }, { variety: 'xx-A' })?.id).toBe('xx-B');
    expect(varietyOf(m, {}, { variety: 'xx-B' })?.id).toBe('xx-B');
    expect(varietyOf(m, undefined, undefined)?.id).toBe('xx-A');
  });
  it('ignores unknown tags and packs without varieties', () => {
    expect(varietyOf(m, { variety: 'zz' })?.id).toBe('xx-A');
    expect(varietyOf({ bcp47: 'yy' }, { variety: 'xx-B' })).toBeUndefined();
  });
});

describe('ttsLangsOf', () => {
  it('lists the variety tag, its fallbacks, then the pack tag, without repeats', () => {
    expect(ttsLangsOf(m, B)).toEqual(['xx-B', 'xx-C', 'xx-D', 'xx-A']);
    expect(ttsLangsOf(m, A)).toEqual(['xx-A']);
    expect(ttsLangsOf({ bcp47: 'yy' }, undefined)).toEqual(['yy']);
  });
});

describe('voiceOf', () => {
  it('gives the place variety tag with fallbacks; one tag needs none', () => {
    expect(voiceOf(m, {}, { variety: 'xx-B' })).toEqual({ lang: 'xx-B', langFallbacks: ['xx-C', 'xx-D', 'xx-A'] });
    expect(voiceOf(m)).toEqual({ lang: 'xx-A' });
    expect(voiceOf({ bcp47: 'yy' })).toEqual({ lang: 'yy' });
  });
});

describe('varietyNotesFor', () => {
  it('collects the notes of the unit and its sentence once each, dropping undeclared varieties', () => {
    const all = { u1: [{ variety: 'xx-B', text: 'b-form' }], c1: [{ variety: 'xx-B', text: 'b-form' }, { variety: 'zz', text: 'x' }, { variety: 'xx-A', text: 'a-form' }] };
    expect(varietyNotesFor(m, all, ['u1', 'c1', undefined]).map((n) => `${n.variety.id}:${n.note.text}`)).toEqual(['xx-B:b-form', 'xx-A:a-form']);
    expect(varietyNotesFor({ bcp47: 'yy' }, all, ['u1'])).toEqual([]);
    expect(varietyNotesFor(m, undefined, ['u1'])).toEqual([]);
  });
});
