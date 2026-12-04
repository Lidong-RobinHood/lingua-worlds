// Memory hooks, session themes and media-corner tips (ADR-0053 Proposed; LANGUAGE_PACK_SPEC §3.17c): the compact
// authoring format of tools/content-pipeline/generated/<pack>/hooks.json, its QC and the assembly into pack files.
// Pure (no file access) so the rules are unit-tested. Copyright boundary (PRIVACY_AND_LICENSES §5, golden rule 10):
// works are named and described in our own words; a quotation longer than a short title is a blocker unless the hook
// records the public-domain basis of the quoted text.
import { z } from 'zod';

const text = z.string().min(1);
const hookSchema = z
  .object({
    unit: z.string().min(1),
    kind: z.enum(['mnemonic', 'media', 'culture', 'contrast', 'scene']),
    en: text,
    de: text,
    zh: text,
    /** target-language anchor word or phrase */
    tl: text.optional(),
    work: z.object({ title: text, medium: text, year: z.number().int().optional() }).strict().optional(),
    /** states a fact from general knowledge (media and culture hooks are always marked) */
    fact: z.boolean().optional(),
    /** public-domain basis when the hook quotes a PD text */
    pd: text.optional(),
  })
  .strict();
const triple = z.tuple([text, text, text]);
export const hooksSourceSchema = z
  .object({
    promptVersion: z.literal('hooks@1'),
    hooks: z.array(hookSchema),
    themes: z.array(
      z
        .object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          title: z.tuple([text, text, text, text]),
          scene: text,
          culture: text,
          thread: triple,
          output: triple,
          media: text.optional(),
          callback: z.object({ kind: z.enum(['pd', 'story']), ref: text }).strict().optional(),
        })
        .strict(),
    ),
    media: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), medium: text, title: text, level: text, note: triple }).strict()),
  })
  .strict();
export type HooksSource = z.infer<typeof hooksSourceSchema>;

export interface HooksContext {
  unitIds: ReadonlySet<string>;
  sceneIds: ReadonlySet<string>;
  cultureIds: ReadonlySet<string>;
  pdWorkIds: ReadonlySet<string>;
  storyIds: ReadonlySet<string>;
  /** level labels of the pack's framework */
  levels: ReadonlySet<string>;
}
export interface Finding {
  code: string;
  at: string;
  detail: string;
}

export const MAX_HOOKS_PER_UNIT = 2;
export const MAX_TEXT = 300;
const QUOTE_WORDS = 6;
const QUOTE_CJK = 14;
const QUOTED = [/"([^"]+)"/g, /“([^”]+)”/g, /«([^»]+)»/g, /„([^“”]+)[“”]/g, /「([^」]+)」/g, /『([^』]+)』/g];
const CJK = /[぀-ヿ㐀-鿿]/g;

/** True when the text holds a quoted span longer than a short title (6 words, or 14 CJK characters). */
export function longQuote(s: string): boolean {
  for (const re of QUOTED)
    for (const m of s.matchAll(re)) {
      const q = m[1]!.trim();
      const cjk = (q.match(CJK) ?? []).length;
      if (cjk > QUOTE_CJK) return true;
      if (cjk === 0 && q.split(/\s+/).length > QUOTE_WORDS) return true;
    }
  return false;
}
const LINK = /https?:|www\./i;

export function qcHooks(src: HooksSource, ctx: HooksContext): Finding[] {
  const out: Finding[] = [];
  const add = (code: string, at: string, detail = '') => out.push({ code, at, detail });
  const perUnit = new Map<string, number>();
  src.hooks.forEach((h, k) => {
    const at = `hooks[${k}] ${h.unit}`;
    if (!ctx.unitIds.has(h.unit)) add('unknown-unit', at);
    perUnit.set(h.unit, (perUnit.get(h.unit) ?? 0) + 1);
    for (const t of [h.en, h.de, h.zh]) {
      if ([...t].length > MAX_TEXT) add('too-long', at, `${[...t].length} > ${MAX_TEXT}`);
      if (LINK.test(t)) add('link', at);
      if (!h.pd && longQuote(t)) add('long-quote', at, t.slice(0, 60));
    }
    if (h.kind === 'media' && !h.work) add('media-without-work', at);
  });
  for (const [u, n] of perUnit) if (n > MAX_HOOKS_PER_UNIT) add('too-many', u, `${n} hooks`);
  const mediaIds = new Set<string>();
  for (const m of src.media) {
    if (mediaIds.has(m.id)) add('duplicate-id', `media ${m.id}`);
    mediaIds.add(m.id);
    if (!ctx.levels.has(m.level)) add('unknown-level', `media ${m.id}`, m.level);
    for (const t of m.note) {
      if ([...t].length > MAX_TEXT) add('too-long', `media ${m.id}`);
      if (LINK.test(t)) add('link', `media ${m.id}`);
      if (longQuote(t)) add('long-quote', `media ${m.id}`);
    }
  }
  const themeIds = new Set<string>();
  for (const t of src.themes) {
    const at = `theme ${t.id}`;
    if (themeIds.has(t.id)) add('duplicate-id', at);
    themeIds.add(t.id);
    if (!ctx.sceneIds.has(t.scene)) add('unknown-scene', at, t.scene);
    if (!ctx.cultureIds.has(t.culture)) add('unknown-culture', at, t.culture);
    if (t.media && !mediaIds.has(t.media)) add('unknown-media', at, t.media);
    if (t.callback && !(t.callback.kind === 'pd' ? ctx.pdWorkIds : ctx.storyIds).has(t.callback.ref)) add('unknown-callback', at, t.callback.ref);
    for (const x of [...t.thread, ...t.output]) {
      if ([...x].length > MAX_TEXT) add('too-long', at);
      if (LINK.test(x)) add('link', at);
      if (longQuote(x)) add('long-quote', at);
    }
  }
  return out;
}

const gloss = ([en, de, zh]: readonly [string, string, string]) => ({ en, de, zh });

/** Pack files: content/hooks/hooks.json (PackHook[]) and content/hooks/themes.json (PackThemes). */
export function assembleHooks(src: HooksSource, pack: string) {
  const n = new Map<string, number>();
  const hooks = src.hooks.map((h) => {
    const k = (n.get(h.unit) ?? 0) + 1;
    n.set(h.unit, k);
    return {
      id: `${h.unit}#h${k}`,
      unitId: h.unit,
      kind: h.kind,
      text: { en: h.en, de: h.de, zh: h.zh },
      ...(h.tl ? { tl: h.tl } : {}),
      ...(h.work ? { work: h.work } : {}),
      ...(h.fact || h.kind === 'media' || h.kind === 'culture' ? { factCheck: 'not-rechecked' as const } : {}),
      ...(h.pd ? { pd: h.pd } : {}),
      review: 'unreviewed' as const,
    };
  });
  const themes = src.themes.map((t) => ({
    id: `${pack}.theme.${t.id}`,
    title: { text: t.title[0], gloss: gloss([t.title[1], t.title[2], t.title[3]]) },
    sceneId: t.scene,
    cultureId: t.culture,
    thread: gloss(t.thread),
    output: gloss(t.output),
    ...(t.media ? { mediaId: `${pack}.media.${t.media}` } : {}),
    ...(t.callback ? { callback: t.callback } : {}),
    review: 'unreviewed' as const,
  }));
  const media = src.media.map((m) => ({ id: `${pack}.media.${m.id}`, medium: m.medium, title: m.title, level: m.level, note: gloss(m.note), factCheck: 'not-rechecked' as const, review: 'unreviewed' as const }));
  return { hooks, themes: { themes, media } };
}
