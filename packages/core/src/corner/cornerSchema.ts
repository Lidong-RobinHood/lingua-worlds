// LANGUAGE_PACK_SPEC §3.17e (ADR-0058 Proposed): the Zod schema of a pack's corner data, plus the cross-checks a pack
// test runs (`checkPackCorner`). Imported by pack tests and tools only (`@lw/core/corner-schema`) — the app never loads
// Zod for it. Generic: the length unit (words or characters) and every language list come from the caller.
import { z } from 'zod';
import { CORNER } from '../config/defaults';
import { isCalendarDate } from '../journey/packJourneySchema';
import { levelSpan } from '../reader/levels';
import { externalUrlOk } from './Corner';
import { CORNER_LINK_KINDS, CORNER_MEDIA_KINDS, type PackCorner } from './types';

const gloss = z.record(z.string().min(1));
const text = z.object({ text: z.string().min(1), gloss }).strict();
const audio = z.object({ clipHash: z.string().regex(/^[0-9a-f]{32}$/), durMs: z.number().int().positive() }).strict();
const line = z.object({ id: z.string().min(1), text: z.string().min(1), gloss, audio: audio.optional() }).strict();
const review = z.enum(['unreviewed', 'approved']);
const factCheck = z.enum(['not-rechecked', 'checked']);

export const packCornerSchema = z
  .object({
    articles: z.array(
      z
        .object({
          id: z.string().regex(/^[a-z-]+\.corner\.a\.[a-z0-9-]+$/),
          level: z.string().min(1),
          topic: z.string().regex(/^[a-z-]+$/),
          title: text,
          paragraphs: z.array(z.array(line).min(1)).min(2).max(6),
          notes: z.array(z.object({ tl: z.string().min(1), note: gloss }).strict()).min(3).max(8),
          questions: z.array(z.object({ id: z.string().min(1), prompt: text, answer: text }).strict()).min(1).max(3),
          provenance: z.literal('ai-drafted'),
          factCheck,
          review,
        })
        .strict(),
    ),
    media: z.array(
      z
        .object({
          id: z.string().regex(/^[a-z-]+\.corner\.m\.[a-z0-9-]+$/),
          kind: z.enum(CORNER_MEDIA_KINDS),
          title: z.object({ original: z.string().min(1), romanised: z.string().min(1).optional(), translated: gloss.optional() }).strict(),
          creator: z.string().min(1).optional(),
          creatorEtAl: z.literal(true).optional(),
          level: z.string().min(1),
          description: gloss,
          why: gloss,
          phrases: z.array(z.object({ text: z.string().min(1), gloss }).strict()).min(CORNER.phrases[0]).max(CORNER.phrases[1]),
          url: z.string().refine(externalUrlOk, 'an https link without tracking or affiliate parameters'),
          linkKind: z.enum(CORNER_LINK_KINDS).optional(),
          checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          tipId: z.string().min(1).optional(),
          factCheck,
          review,
        })
        .strict(),
    ),
  })
  .strict();

const LINK = /https?:|www\./i;
/** Quotation spans longer than a short title are not ours to ship (ADR-0053 §6 rule, reused). */
const QUOTED = /[«“"「『]([^»”"」』]+)[»”"」』]/gu;
const QUOTE_MAX_WORDS = 6;
const QUOTE_MAX_CJK = 14;

function longQuote(s: string): string | undefined {
  for (const m of s.matchAll(QUOTED)) {
    const q = m[1]!;
    const words = q.trim().split(/\s+/).length;
    const cjk = [...q].filter((c) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(c)).length;
    if (words > QUOTE_MAX_WORDS || cjk > QUOTE_MAX_CJK) return q;
  }
  return undefined;
}

export interface CornerCheckCtx {
  lang: string;
  supportLanguages: readonly string[];
  levels: readonly { label: string }[];
  /** how a shipped article's length is measured: words (scripts with spaces) or characters (scripts without). */
  unit: 'words' | 'chars';
  /** ids of the pack's ADR-0053 media tips (`themes.media`), for `tipId`. */
  tipIds: ReadonlySet<string>;
}

/** Length of an article body in the given unit (punctuation and spaces do not count as characters). */
export function articleLength(paragraphs: readonly (readonly { text: string }[])[], unit: 'words' | 'chars'): number {
  const all = paragraphs.flat().map((s) => s.text);
  return unit === 'words' ? all.join(' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : all.join('').replace(/[\p{P}\p{S}\s]/gu, '').length;
}

const hostOf = (url: string) => /^https:\/\/([^/?#]+)/i.exec(url)?.[1]?.toLowerCase() ?? '';
const onHost = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/** `linkKind` must match the link: trailers and channels on youtube.com, a Wikipedia page always says so, an official
 * page is neither; a youtube card links to its channel (ADR-0058 decision 1). */
function linkKindProblems(m: PackCorner['media'][number]): string[] {
  const out: string[] = [];
  const host = hostOf(m.url);
  const yt = onHost(host, 'youtube.com');
  const wiki = onHost(host, 'wikipedia.org');
  if (m.kind === 'youtube' && m.linkKind && m.linkKind !== 'channel') out.push(`${m.id}: a youtube card links to its channel (linkKind channel)`);
  if (wiki && m.linkKind && m.linkKind !== 'wikipedia') out.push(`${m.id}: a wikipedia.org link must say linkKind wikipedia`);
  if ((m.linkKind === 'trailer' || m.linkKind === 'channel') && !yt) out.push(`${m.id}: linkKind ${m.linkKind} needs a youtube.com link`);
  if (m.linkKind === 'wikipedia' && !wiki) out.push(`${m.id}: linkKind wikipedia needs a wikipedia.org link`);
  if (m.linkKind === 'official' && yt) out.push(`${m.id}: linkKind official is a page of the work, not youtube.com`);
  return out;
}

/**
 * Cross-checks beyond the shape: ids carry the pack's language, are unique and number the sentences; every support
 * language is present; levels are pack levels; article length in range; no links in any text (only `url`), no long
 * quotations; `checked` is a real date; `tipId` names a real media tip;
 * `linkKind` matches the link. Returns readable problems (empty = fine).
 */
export function checkPackCorner(c: PackCorner, ctx: CornerCheckCtx): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const unique = (id: string) => {
    if (ids.has(id)) out.push(`duplicate id ${id}`);
    ids.add(id);
  };
  const glossOk = (where: string, g: Record<string, string> | undefined) => {
    for (const l of ctx.supportLanguages) if (!g?.[l]) out.push(`${where}: no text for ${l}`);
    for (const v of Object.values(g ?? {})) if (LINK.test(v)) out.push(`${where}: links are not allowed`);
  };
  const tlOk = (where: string, s: string) => {
    if (LINK.test(s)) out.push(`${where}: links are not allowed`);
    const q = longQuote(s);
    if (q) out.push(`${where}: quotation longer than a short title («${q.slice(0, 30)}»)`);
  };
  const [min, max] = ctx.unit === 'words' ? CORNER.articleWords : CORNER.articleChars;
  for (const a of c.articles) {
    unique(a.id);
    if (!a.id.startsWith(`${ctx.lang}.corner.a.`)) out.push(`${a.id}: must start with ${ctx.lang}.corner.a.`);
    if (!levelSpan(a.level, ctx.levels)) out.push(`${a.id}: level ${a.level} is not a pack level`);
    tlOk(`${a.id} title`, a.title.text);
    glossOk(`${a.id} title`, a.title.gloss);
    a.paragraphs.forEach((p, pi) =>
      p.forEach((s, si) => {
        const want = `${a.id}.p${pi + 1}.s${String(si + 1).padStart(2, '0')}`;
        if (s.id !== want) out.push(`${a.id}: sentence id ${s.id} should be ${want}`);
        unique(s.id);
        tlOk(s.id, s.text);
        glossOk(s.id, s.gloss);
      }),
    );
    const len = articleLength(a.paragraphs, ctx.unit);
    if (len < min || len > max) out.push(`${a.id}: ${len} ${ctx.unit} (want ${min}–${max})`);
    a.notes.forEach((n, i) => {
      tlOk(`${a.id} note ${i + 1}`, n.tl);
      glossOk(`${a.id} note ${i + 1}`, n.note);
      if (!a.paragraphs.flat().some((s) => s.text.toLowerCase().includes(n.tl.toLowerCase()))) out.push(`${a.id} note ${i + 1}: «${n.tl}» does not occur in the text`);
    });
    a.questions.forEach((q) => {
      unique(q.id);
      if (!q.id.startsWith(`${a.id}.q`)) out.push(`${q.id}: must start with ${a.id}.q`);
      tlOk(`${q.id} prompt`, q.prompt.text);
      tlOk(`${q.id} answer`, q.answer.text);
      glossOk(`${q.id} prompt`, q.prompt.gloss);
      glossOk(`${q.id} answer`, q.answer.gloss);
    });
  }
  for (const m of c.media) {
    unique(m.id);
    if (!m.id.startsWith(`${ctx.lang}.corner.m.`)) out.push(`${m.id}: must start with ${ctx.lang}.corner.m.`);
    if (!levelSpan(m.level, ctx.levels)) out.push(`${m.id}: level ${m.level} is not a pack level`);
    glossOk(`${m.id} description`, m.description);
    glossOk(`${m.id} why`, m.why);
    if (m.title.translated) for (const v of Object.values(m.title.translated)) if (LINK.test(v)) out.push(`${m.id} title: links are not allowed`);
    m.phrases.forEach((p, i) => {
      tlOk(`${m.id} phrase ${i + 1}`, p.text);
      glossOk(`${m.id} phrase ${i + 1}`, p.gloss);
    });
    if (!externalUrlOk(m.url)) out.push(`${m.id}: url must be https without tracking or affiliate parameters`);
    out.push(...linkKindProblems(m));
    if (!isCalendarDate(m.checked)) out.push(`${m.id}: checked ${m.checked} is not a calendar date`);
    if (m.tipId && !ctx.tipIds.has(m.tipId)) out.push(`${m.id}: unknown media tip ${m.tipId}`);
  }
  return out;
}
