// ADR-0058 (Proposed) Library corner: pure helpers over the pack's `corner` data and the learner's own AI-written
// articles. No language knowledge, no clock reads (the day key comes in), no browser APIs. Reading and watching only:
// nothing here produces evidence (ALGORITHMS §8).
import { CORNER } from '../config/defaults';
import type { ReaderSentence, ReaderText } from '../reader/ReaderText';
import { levelSpan, nearLevel } from '../reader/levels';
import type { CornerArticle, CornerArticleRow, CornerMediaCard, CornerMediaKind, CornerTab, PackCorner } from './types';
import { CORNER_TABS } from './types';

const TAB_KINDS: Record<Exclude<CornerTab, 'news'>, readonly CornerMediaKind[]> = { youtube: ['youtube'], film: ['film', 'series'], anime: ['anime'] };

/** The media cards of one tab, in pack order. */
export function mediaForTab(corner: PackCorner | undefined, tab: Exclude<CornerTab, 'news'>): CornerMediaCard[] {
  return (corner?.media ?? []).filter((m) => TAB_KINDS[tab].includes(m.kind));
}

/** Tabs to show: News when there is a shipped or an own article, a media tab when the pack fills it. */
export function cornerTabs(corner: PackCorner | undefined, ownArticles = 0): CornerTab[] {
  return CORNER_TABS.filter((t) => (t === 'news' ? (corner?.articles.length ?? 0) + ownArticles > 0 : mediaForTab(corner, t).length > 0));
}

/** Articles sorted by the start of their level range (pack order inside a level); unreadable levels last. */
export function sortByLevel<T extends { level: string }>(items: readonly T[], levels: readonly { label: string }[]): T[] {
  const key = (x: T) => levelSpan(x.level, levels)?.[0] ?? levels.length;
  return items.map((x, i) => [x, i] as const).sort((a, b) => key(a[0]) - key(b[0]) || a[1] - b[1]).map(([x]) => x);
}

type Sentence = { id?: string; text: string; gloss: Record<string, string>; audio?: { clipHash: string; durMs: number } };

/** Sentences joined with the pack's separator inside a paragraph and a blank line between paragraphs (shown with
 * `white-space: pre-line`); the whole-text gloss is built for the languages every sentence has. */
function paragraphsText(id: string, paragraphs: readonly (readonly Sentence[])[], separator: string): { text: string; sentences: ReaderSentence[]; gloss: Record<string, string> } {
  let text = '';
  const sentences: ReaderSentence[] = [];
  paragraphs.forEach((p, pi) => {
    p.forEach((s, si) => {
      if (si) text += separator;
      else if (pi) text += '\n\n';
      const start = text.length;
      text += s.text;
      sentences.push({ id: s.id ?? `${id}.p${pi + 1}.s${String(si + 1).padStart(2, '0')}`, text: s.text, gloss: s.gloss, ...(s.audio ? { audio: { clipHash: s.audio.clipHash, durMs: s.audio.durMs } } : {}), start, end: text.length });
    });
  });
  const all = paragraphs.flat();
  const langs = Object.keys(all[0]?.gloss ?? {}).filter((l) => all.every((s) => s.gloss[l]));
  const gloss = Object.fromEntries(langs.map((l) => [l, paragraphs.map((p) => p.map((s) => s.gloss[l]).join(' ')).join('\n\n')]));
  return { text, sentences, gloss };
}

/** A shipped article as a reader text (tap-lookup, reading aids, sentence clips work unchanged). */
export function articleReaderText(a: CornerArticle, separator: string): ReaderText {
  const { text, sentences, gloss } = paragraphsText(a.id, a.paragraphs, separator);
  return { id: a.id, source: 'corner', text, gloss, unitIds: [], review: a.review, title: a.title, level: a.level, sentences };
}

/** An article the learner's AI wrote, as a reader text: always "unreviewed" (no pack tokens, no clips). */
export function generatedReaderText(r: CornerArticleRow, separator: string): ReaderText {
  const { text, sentences, gloss } = paragraphsText(r.id, r.paragraphs, separator);
  return { id: r.id, source: 'corner', text, gloss, unitIds: [], review: 'unreviewed', title: r.title, level: r.level, sentences };
}

/** Day number of a `YYYY-MM-DD` key (any other key: a stable character sum). */
function dayNumber(dayKey: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey);
  return m ? Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000) : [...dayKey].reduce((a, c) => a + c.codePointAt(0)!, 0);
}

export type KioskPick = { kind: 'article'; article: CornerArticle } | { kind: 'media'; card: CornerMediaCard };

/**
 * Tip of the day for the kiosk: articles and media cards alternate, one per local day, cycling through the pack's
 * lists. With the learner's level index, items more than one level away are skipped (unless that leaves nothing).
 * Same day key → same pick (deterministic; no clock or random source).
 */
export function kioskPick(corner: PackCorner | undefined, dayKey: string, opts: { levels?: readonly { label: string }[]; learnerLevel?: number } = {}): KioskPick | undefined {
  if (!corner) return undefined;
  const near = <T extends { level: string }>(xs: readonly T[]) => {
    if (opts.learnerLevel === undefined || !opts.levels) return [...xs];
    const n = xs.filter((x) => nearLevel(x.level, opts.learnerLevel!, opts.levels!));
    return n.length ? n : [...xs];
  };
  const a = near(corner.articles);
  const m = near(corner.media);
  const list: KioskPick[] = [];
  for (let i = 0; i < Math.max(a.length, m.length); i++) {
    if (a[i]) list.push({ kind: 'article', article: a[i]! });
    if (m[i]) list.push({ kind: 'media', card: m[i]! });
  }
  if (!list.length) return undefined;
  const n = dayNumber(dayKey);
  return list[((n % list.length) + list.length) % list.length];
}

const TRACKING = /^(utm_|fbclid$|gclid$|ref$|ref_src$|tag$|aff|affiliate|partner|campaign$|si$)/i;

/** A link the corner may open: https, a real host name, no user info, no port, no fragment tricks, no tracking or
 * affiliate parameters. Parsed by hand (core has no URL type). */
export function externalUrlOk(url: string): boolean {
  const m = /^https:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})(\/[^\s?#]*)?(?:\?([^\s#]*))?(?:#[^\s]*)?$/i.exec(url);
  if (!m) return false;
  const query = m[3];
  if (!query) return true;
  try {
    decodeURIComponent(query); // a malformed escape anywhere throws
    return query.split('&').every((kv) => !TRACKING.test(decodeURIComponent(kv.split('=')[0] ?? '')));
  } catch {
    return false; // malformed escape
  }
}

/** Ids of the learner's generated articles beyond the newest `keep` (the oldest go first). */
export function overflowIds(rows: readonly Pick<CornerArticleRow, 'id' | 'ts'>[], keep: number = CORNER.keepMax): string[] {
  return [...rows].sort((a, b) => b.ts - a.ts || a.id.localeCompare(b.id)).slice(keep).map((r) => r.id);
}

/** The first text in the learner's language order (UI language, support languages, then any). */
export function pickText(map: Record<string, string> | undefined, order: readonly string[]): { lang: string; text: string } | undefined {
  if (!map) return undefined;
  const l = order.find((x) => map[x]) ?? Object.keys(map).find((x) => map[x]);
  return l ? { lang: l, text: map[l]! } : undefined;
}
