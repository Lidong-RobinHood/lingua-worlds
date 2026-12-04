import { describe, expect, it } from 'vitest';
import { assembleHooks, hooksSourceSchema, longQuote, qcHooks, type HooksContext, type HooksSource } from '../src/hooks/schema.ts';

const g = (s: string): [string, string, string] => [`${s} en`, `${s} de`, `${s} zh`];
const ctx: HooksContext = {
  unitIds: new Set(['xx.gram.A', 'xx.lexeme.b']),
  sceneIds: new Set(['xx.scene.001']),
  cultureIds: new Set(['xx.cul.001']),
  pdWorkIds: new Set(['xx.pd.tale']),
  storyIds: new Set(['xx.story.s1.c1']),
  levels: new Set(['A1', 'A2']),
};
const src = (over: Partial<HooksSource> = {}): HooksSource => ({
  promptVersion: 'hooks@1',
  hooks: [
    { unit: 'xx.gram.A', kind: 'mnemonic', en: 'Think of a key.', de: 'Denk an einen Schlüssel.', zh: '想到一把钥匙。' },
    { unit: 'xx.gram.A', kind: 'media', en: 'A 1999 film title uses it.', de: 'Ein Filmtitel von 1999 nutzt es.', zh: '一部1999年的电影片名用了它。', work: { title: 'Title', medium: 'film', year: 1999 } },
  ],
  themes: [{ id: 'market', title: ['El mercado', ...g('market')], scene: 'xx.scene.001', culture: 'xx.cul.001', thread: g('thread'), output: g('output'), media: 'film-1', callback: { kind: 'pd', ref: 'xx.pd.tale' } }],
  media: [{ id: 'film-1', medium: 'film', title: 'Title', level: 'A2', note: g('note') }],
  ...over,
});
const codes = (s: HooksSource) => qcHooks(s, ctx).map((f) => f.code);

describe('memory hooks pipeline (ADR-0053)', () => {
  it('accepts a clean source and assembles pack files with ids, review labels and "not re-checked" marks', () => {
    expect(hooksSourceSchema.safeParse(src()).success).toBe(true);
    expect(qcHooks(src(), ctx)).toEqual([]);
    const out = assembleHooks(src(), 'xx');
    expect(out.hooks.map((h) => h.id)).toEqual(['xx.gram.A#h1', 'xx.gram.A#h2']);
    expect(out.hooks[0]).toEqual({ id: 'xx.gram.A#h1', unitId: 'xx.gram.A', kind: 'mnemonic', text: { en: 'Think of a key.', de: 'Denk an einen Schlüssel.', zh: '想到一把钥匙。' }, review: 'unreviewed' });
    // media and culture anchors state facts from general knowledge: always marked
    expect(out.hooks[1]).toMatchObject({ kind: 'media', factCheck: 'not-rechecked', work: { title: 'Title', medium: 'film', year: 1999 } });
    expect(out.themes.themes[0]).toMatchObject({ id: 'xx.theme.market', sceneId: 'xx.scene.001', cultureId: 'xx.cul.001', mediaId: 'xx.media.film-1', callback: { kind: 'pd', ref: 'xx.pd.tale' }, review: 'unreviewed' });
    expect(out.themes.themes[0]!.title).toEqual({ text: 'El mercado', gloss: { en: 'market en', de: 'market de', zh: 'market zh' } });
    expect(out.themes.media[0]).toMatchObject({ id: 'xx.media.film-1', level: 'A2', factCheck: 'not-rechecked', review: 'unreviewed' });
  });

  it('rejects unknown fields and kinds (schema)', () => {
    expect(hooksSourceSchema.safeParse({ ...src(), extra: 1 }).success).toBe(false);
    expect(hooksSourceSchema.safeParse(src({ hooks: [{ ...src().hooks[0]!, kind: 'tile' as never }] })).success).toBe(false);
  });

  it('blocks hooks for unknown units and more than two hooks per unit', () => {
    const h = src().hooks[0]!;
    expect(codes(src({ hooks: [{ ...h, unit: 'xx.gram.Z' }] }))).toContain('unknown-unit');
    expect(codes(src({ hooks: [h, h, h] }))).toContain('too-many');
  });

  it('blocks long texts, links and a media anchor without its named work', () => {
    const h = src().hooks[0]!;
    expect(codes(src({ hooks: [{ ...h, en: 'x'.repeat(301) }] }))).toContain('too-long');
    expect(codes(src({ hooks: [{ ...h, de: 'siehe https://example.org' }] }))).toContain('link');
    expect(codes(src({ hooks: [{ ...h, kind: 'media' }] }))).toContain('media-without-work');
    expect(codes(src({ media: [{ ...src().media[0]!, note: ['see www.example.org', 'x', 'y'] }] }))).toContain('link');
  });

  it('copyright guard: a long quotation is blocked unless the hook carries a public-domain provenance note', () => {
    const h = src().hooks[0]!;
    const quoted = { ...h, en: 'The hero says "these are far more than six words of somebody else\'s script" here.' };
    expect(longQuote(quoted.en)).toBe(true);
    expect(longQuote('The title "Short Title" is fine.')).toBe(false);
    expect(longQuote('台词是「这是一句非常非常长的别人写的电影台词不能照抄」。')).toBe(true);
    expect(longQuote('口头禅「倍返し」很有名。')).toBe(false);
    expect(codes(src({ hooks: [quoted] }))).toContain('long-quote');
    expect(codes(src({ hooks: [{ ...quoted, pd: 'Author (d. 1592), Work, 1580: public domain everywhere (life + 100).' }] }))).not.toContain('long-quote');
  });

  it('blocks themes whose scene, culture item, media tip or callback do not resolve, and media levels outside the pack framework', () => {
    const t = src().themes[0]!;
    expect(codes(src({ themes: [{ ...t, scene: 'xx.scene.999' }] }))).toContain('unknown-scene');
    expect(codes(src({ themes: [{ ...t, culture: 'xx.cul.999' }] }))).toContain('unknown-culture');
    expect(codes(src({ themes: [{ ...t, media: 'nope' }] }))).toContain('unknown-media');
    expect(codes(src({ themes: [{ ...t, callback: { kind: 'story', ref: 'xx.story.s9' } }] }))).toContain('unknown-callback');
    expect(codes(src({ themes: [t, t] }))).toContain('duplicate-id');
    expect(codes(src({ media: [{ ...src().media[0]!, level: 'Z9' }] }))).toContain('unknown-level');
  });
});
