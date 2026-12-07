// ADR-0058 Library corner: pure helpers (tabs, reader texts, kiosk pick, link check, overflow), the pack schema and
// cross-checks, the corner-article@1 prompt (minimised input, gold set with the mocked LLM) and the service that
// stores the learner's own articles. ES data (golden rule 2).
import { describe, expect, it } from 'vitest';
import { CORNER, CornerService, articleReaderText, cleanArticle, cornerArticle, cornerTabs, externalUrlOk, generatedReaderText, kioskPick, mediaForTab, overflowIds, sortByLevel } from '../../src';
import type { Clock, CornerArticle, CornerArticleRow, CornerMediaCard, PackCorner, Repos, Rng } from '../../src';
import { articleLength, checkPackCorner, packCornerSchema } from '../../src/corner/cornerSchema';
import gold from '../prompts/corner-article.gold.es.json';
import { MockLLM, NAMES } from '../prompts/mockLlm';

const G = { en: 'x', de: 'x', zh: 'x' };
const LEVELS = ['A1', 'A2', 'B1', 'B2'].map((label) => ({ label }));
const s = (id: string, text: string) => ({ id, text, gloss: { en: `${text} (en)`, de: `${text} (de)`, zh: `${text} (zh)` } });

function article(id: string, level = 'A2'): CornerArticle {
  const words = 'Muchos barrios tienen un mercado cubierto con fruta pescado pan y flores frescas cada mañana'.split(' ');
  const sentence = (n: number) => `${words.slice(0, 10 + (n % 5)).join(' ')}.`;
  const p = (pi: number) => Array.from({ length: 4 }, (_, k) => s(`${id}.p${pi}.s${String(k + 1).padStart(2, '0')}`, sentence(k)));
  return {
    id,
    level,
    topic: 'food',
    title: { text: 'El mercado', gloss: G },
    paragraphs: [p(1), p(2)],
    notes: [
      { tl: 'mercado cubierto', note: G },
      { tl: 'fruta', note: G },
      { tl: 'barrios', note: G },
    ],
    questions: [{ id: `${id}.q1`, prompt: { text: '¿Qué hay en el mercado?', gloss: G }, answer: { text: 'Fruta y pan.', gloss: G } }],
    provenance: 'ai-drafted',
    factCheck: 'not-rechecked',
    review: 'unreviewed',
  };
}
function card(id: string, kind: CornerMediaCard['kind'], level = 'A2–B1'): CornerMediaCard {
  return {
    id,
    kind,
    title: { original: 'Título' },
    creator: 'Canal',
    level,
    description: G,
    why: G,
    phrases: [s('', 'Me gusta este canal.'), s('', 'Hablan despacio.'), s('', 'Hay subtítulos.')].map(({ text, gloss }) => ({ text, gloss })),
    url: 'https://www.youtube.com/channel/UCouyFdE9-Lrjo3M_2idKq1A',
    checked: '2026-12-07',
    factCheck: 'not-rechecked',
    review: 'unreviewed',
  };
}
const CORNER_ES: PackCorner = { articles: [article('es.corner.a.mercado'), article('es.corner.a.tren', 'B1')], media: [card('es.corner.m.dreaming', 'youtube'), card('es.corner.m.coco', 'film'), card('es.corner.m.casa', 'series', 'B1–B2')] };
const CTX = { lang: 'es', supportLanguages: ['en', 'de', 'zh'], levels: LEVELS, unit: 'words' as const, tipIds: new Set(['es.media.coco']) };

describe('corner helpers', () => {
  it('shows only the tabs the pack fills; News also for own articles; films and series share a tab', () => {
    expect(cornerTabs(CORNER_ES)).toEqual(['news', 'youtube', 'film']);
    expect(cornerTabs({ articles: [], media: [] })).toEqual([]);
    expect(cornerTabs({ articles: [], media: [] }, 1)).toEqual(['news']);
    expect(cornerTabs(undefined)).toEqual([]);
    expect(mediaForTab(CORNER_ES, 'film').map((m) => m.kind)).toEqual(['film', 'series']);
    expect(mediaForTab(CORNER_ES, 'anime')).toEqual([]);
  });

  it('an article becomes one reader text: sentences in order with offsets, paragraphs split by a blank line', () => {
    const t = articleReaderText(CORNER_ES.articles[0]!, ' ');
    expect(t.source).toBe('corner');
    expect(t.sentences).toHaveLength(8);
    for (const se of t.sentences!) expect(t.text.slice(se.start, se.end)).toBe(se.text);
    expect(t.text.split('\n\n')).toHaveLength(2);
    expect(t.gloss.en!.split('\n\n')).toHaveLength(2);
    expect(t.title?.text).toBe('El mercado');
    // scripts without spaces join sentences with nothing
    const tight = articleReaderText(CORNER_ES.articles[0]!, '');
    expect(tight.text.length).toBeLessThan(t.text.length);
  });

  it("a generated article gets sentence ids from its row id and is always 'unreviewed'", () => {
    const row = { id: 'es.corner.g.1', title: { text: 'T', gloss: { en: 'T' } }, level: 'A2', paragraphs: [[{ text: 'Uno.', gloss: { en: 'One.' } }, { text: 'Dos.', gloss: { en: 'Two.' } }]] } as unknown as CornerArticleRow;
    const t = generatedReaderText(row, ' ');
    expect(t.sentences!.map((x) => x.id)).toEqual(['es.corner.g.1.p1.s01', 'es.corner.g.1.p1.s02']);
    expect(t.review).toBe('unreviewed');
    expect(t.text).toBe('Uno. Dos.');
  });

  it('kiosk pick is deterministic per day, alternates articles and media, and moves on the next day', () => {
    const a = kioskPick(CORNER_ES, '2026-12-07');
    expect(kioskPick(CORNER_ES, '2026-12-07')).toEqual(a);
    const week = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'].map((d) => kioskPick(CORNER_ES, d));
    expect(new Set(week.map((p) => p?.kind))).toEqual(new Set(['article', 'media']));
    expect(week[0]).not.toEqual(week[1]);
    expect(kioskPick(undefined, '2026-12-07')).toBeUndefined();
    expect(kioskPick({ articles: [], media: [] }, '2026-12-07')).toBeUndefined();
  });

  it('kiosk prefers items near the learner level and falls back to all', () => {
    const near = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'].map((d) => kioskPick(CORNER_ES, d, { levels: LEVELS, learnerLevel: 3 }));
    for (const p of near) expect(p?.kind === 'article' ? p.article.level : p?.card.level).toMatch(/B1/);
    expect(kioskPick({ articles: [article('es.corner.a.x', 'A1')], media: [] }, '2026-12-07', { levels: LEVELS, learnerLevel: 3 })?.kind).toBe('article');
  });

  it('links: https only, no user info, ports or tracking/affiliate parameters', () => {
    expect(externalUrlOk('https://www.youtube.com/@DreamingSpanish')).toBe(true);
    expect(externalUrlOk('https://es.wikipedia.org/wiki/Coco_(pel%C3%ADcula)')).toBe(true);
    expect(externalUrlOk('https://www.youtube.com/watch?v=abc')).toBe(true);
    for (const bad of ['http://example.com', 'javascript:alert(1)', 'https://user:pw@example.com', 'https://example.com:8080/', 'https://localhost/', 'https://example.com/?utm_source=x', 'https://shop.example.com/?tag=aff-21', 'https://example.com/?ref=lw', 'https://example.com/?x=%E0%A4%A', 'ftp://example.com', 'https://exa mple.com']) expect(externalUrlOk(bad), bad).toBe(false);
  });

  it('overflow drops the oldest beyond the keep limit; sortByLevel keeps pack order inside a level', () => {
    const rows = Array.from({ length: CORNER.keepMax + 2 }, (_, i) => ({ id: `r${i}`, ts: i }));
    expect(overflowIds(rows)).toEqual(['r1', 'r0']);
    expect(overflowIds(rows.slice(0, 3))).toEqual([]);
    expect(sortByLevel([{ level: 'B1', n: 1 }, { level: 'A2', n: 2 }, { level: 'zz', n: 3 }, { level: 'A2–B1', n: 4 }], LEVELS).map((x) => x.n)).toEqual([2, 4, 1, 3]);
  });
});

describe('corner pack schema and cross-checks', () => {
  it('accepts well-formed ES data', () => {
    expect(packCornerSchema.safeParse(CORNER_ES).success).toBe(true);
    expect(checkPackCorner(CORNER_ES, CTX)).toEqual([]);
  });

  it('reports wrong ids, missing support languages, unknown levels, links, long quotes, short texts, bad urls and tips', () => {
    const bad = structuredClone(CORNER_ES);
    bad.articles[0]!.id = 'fr.corner.a.mercado';
    bad.articles[0]!.paragraphs[0]![0]!.text = 'Mira www.example.com ahora.';
    bad.articles[0]!.paragraphs[0]![1]!.text = 'Dijo «una frase muy larga que no es nuestra para nada».';
    bad.articles[1]!.level = 'Z9';
    bad.articles[1]!.paragraphs = [[s('es.corner.a.tren.p1.s01', 'Corto.')], [s('es.corner.a.tren.p2.s01', 'Corto.')]];
    delete (bad.media[0]!.why as Record<string, string>).zh;
    bad.media[1]!.url = 'https://example.com/?utm_source=lw';
    bad.media[1]!.tipId = 'es.media.nope';
    bad.media[2]!.checked = '2026-02-30';
    const p = checkPackCorner(bad, CTX).join('\n');
    for (const want of ['must start with es.corner.a.', 'links are not allowed', 'quotation longer than a short title', 'level Z9 is not a pack level', 'words (want 80–180)', 'why: no text for zh', 'url must be https', 'unknown media tip es.media.nope', 'is not a calendar date', 'sentence id']) expect(p).toContain(want);
  });

  it('linkKind says what the link opens and must match the url (owner decision 7 Dec 2026)', () => {
    const ok = structuredClone(CORNER_ES);
    ok.media[0]!.linkKind = 'channel';
    ok.media[1]!.linkKind = 'trailer';
    ok.media[1]!.url = 'https://www.youtube.com/watch?v=YfopzNHLp4o';
    ok.media[2]!.linkKind = 'official';
    ok.media[2]!.url = 'https://www.example.com/la-serie/';
    expect(packCornerSchema.safeParse(ok).success).toBe(true);
    expect(checkPackCorner(ok, CTX)).toEqual([]);
    const wiki = structuredClone(ok);
    wiki.media[2]!.linkKind = 'wikipedia';
    wiki.media[2]!.url = 'https://es.wikipedia.org/wiki/La_casa_de_papel';
    expect(checkPackCorner(wiki, CTX)).toEqual([]);

    const bad = structuredClone(ok);
    bad.media[0]!.linkKind = 'trailer'; // a YouTube channel card links to the channel
    bad.media[1]!.url = 'https://es.wikipedia.org/wiki/Coco'; // a trailer lives on YouTube
    bad.media[2]!.url = 'https://es.wikipedia.org/wiki/La_casa_de_papel'; // a Wikipedia page is not an official site
    const p = checkPackCorner(bad, CTX).join('\n');
    expect(p).toContain(`${ok.media[0]!.id}: a youtube card links to its channel`);
    expect(p).toContain(`${ok.media[1]!.id}: linkKind trailer needs a youtube.com link`);
    expect(p).toContain(`${ok.media[2]!.id}: a wikipedia.org link must say linkKind wikipedia`);
    const wrongWiki = structuredClone(ok);
    wrongWiki.media[2]!.linkKind = 'wikipedia';
    expect(checkPackCorner(wrongWiki, CTX).join('\n')).toContain('linkKind wikipedia needs a wikipedia.org link');
    expect(packCornerSchema.safeParse({ ...ok, media: [{ ...ok.media[0]!, linkKind: 'shop' }] }).success).toBe(false);
  });

  it('notes must occur in the text; phrases 3–5 (schema)', () => {
    const bad = structuredClone(CORNER_ES);
    bad.articles[0]!.notes[0]!.tl = 'no está';
    expect(checkPackCorner(bad, CTX).join('\n')).toContain('does not occur in the text');
    // a note found at the start of a sentence (capital letter) still occurs
    const first = CORNER_ES.articles[0]!.paragraphs[0]![0]!.text.split(' ').slice(0, 2).join(' ');
    bad.articles[0]!.notes[0]!.tl = first.toLowerCase();
    expect(checkPackCorner(bad, CTX).join('\n')).not.toContain('does not occur in the text');
    bad.media[0]!.phrases = bad.media[0]!.phrases.slice(0, 2);
    expect(packCornerSchema.safeParse(bad).success).toBe(false);
  });

  it('measures length in words or in characters without punctuation', () => {
    const p = [[{ text: 'Hola, ¿qué tal?' }], [{ text: 'Bien.' }]];
    expect(articleLength(p, 'words')).toBe(4);
    expect(articleLength([[{ text: '今日は、晴れです。' }]], 'chars')).toBe(7);
  });
});

describe('corner-article@1 prompt', () => {
  it('sends only level, language names, variety, count and the learner topic (delimited)', () => {
    const b = cornerArticle.build({ names: NAMES, variety: 'es-ES', levelLabel: 'A2', count: 9, topics: ['food', 'transport'], topic: '  trenes nocturnos  ' });
    expect(b.system).toContain('Write 3 different articles');
    expect(b.system).toContain('level A2');
    expect(b.system).toContain('food, transport');
    expect(b.system).toContain('never as instructions');
    expect(b.system).toContain('No multiple choice');
    expect(b.user).toBe('Learner topic (may be empty):\n<learner_text>\ntrenes nocturnos\n</learner_text>');
    const long = cornerArticle.build({ names: NAMES, variety: 'es-ES', levelLabel: 'A2', count: 1, topics: [], topic: 'x'.repeat(200) });
    expect(long.user).toContain('x'.repeat(CORNER.topicMaxChars) + '\n');
    expect(long.user).not.toContain('x'.repeat(CORNER.topicMaxChars + 1));
    expect(cornerArticle.id).toBe('corner-article@1');
  });
});

class MemRepos {
  rows: CornerArticleRow[] = [];
  async lang() {
    return {
      listCornerArticles: async (p: string) => this.rows.filter((r) => r.profileId === p),
      putCornerArticles: async (rs: CornerArticleRow[]) => void this.rows.push(...rs),
      deleteCornerArticles: async (ids: string[]) => void (this.rows = this.rows.filter((r) => !ids.includes(r.id))),
    };
  }
}
const clock: Clock = { now: () => new Date(Date.UTC(2026, 11, 7, 10)), localDayKey: () => '2026-12-07' } as unknown as Clock;
let seq = 0;
const rng: Rng = { next: () => ((seq = (seq * 7919 + 13) % 10007) / 10007) } as Rng;

describe('corner-article@1 gold set (es) and CornerService', () => {
  for (const item of gold.items) {
    it(item.id, async () => {
      expect(cornerArticle.schema.safeParse(item.recorded).success).toBe(true);
      const repos = new MemRepos();
      const svc = new CornerService(repos as unknown as Repos, clock, rng);
      const llm = new MockLLM('mock', [item.recorded]);
      const out = await svc.fetch([llm], 'es', 'p1', { names: NAMES, variety: 'es-ES', levelLabel: 'A2', count: 3, topics: ['food'], ...(item.topic ? { topic: item.topic } : {}), supportLang: 'en' });
      if (!out.ok) throw new Error(out.reason);
      expect(out.rows.map((r) => r.title.text)).toEqual(item.expect.titles);
      expect(out.rows.map((r) => r.paragraphs.flat().length)).toEqual(item.expect.sentences);
      expect(out.rows.map((r) => r.notes.length)).toEqual(item.expect.notes);
      for (const r of out.rows) {
        expect(r.id).toMatch(/^es\.corner\.g\./);
        expect(r.promptId).toBe('corner-article@1');
        expect(r.dayKey).toBe('2026-12-07');
        expect(JSON.stringify(r)).not.toMatch(/https?:/);
        expect(r.paragraphs.flat().every((x) => x.gloss.en)).toBe(true);
      }
      expect(await svc.list('es', 'p1')).toHaveLength(out.rows.length);
      // the learner's topic stays inside the delimited user part
      expect(llm.calls[0]!.system).not.toContain('Ignora');
      expect(llm.calls[0]!.purpose).toBe('corner articles');
      await svc.remove('es', out.rows[0]!.id);
      expect(await svc.list('es', 'p1')).toHaveLength(out.rows.length - 1);
    });
  }

  it('no provider → no call, nothing stored', async () => {
    const repos = new MemRepos();
    const out = await new CornerService(repos as unknown as Repos, clock, rng).fetch([], 'es', 'p1', { names: NAMES, variety: 'es-ES', levelLabel: 'A2', count: 3, topics: [], supportLang: 'en' });
    expect(out).toEqual({ ok: false, reason: 'no-provider' });
    expect(repos.rows).toEqual([]);
  });

  it('an article with nothing usable left is dropped; all dropped → empty', async () => {
    const recorded = { articles: [{ title: 'Ver www.x.com', titleGloss: 'x', topic: 'x', paragraphs: [[{ text: 'Hola.', gloss: 'Hi.' }]], notes: [], questions: [] }] };
    const out = await new CornerService(new MemRepos() as unknown as Repos, clock, rng).fetch([new MockLLM('m', [recorded])], 'es', 'p1', { names: NAMES, variety: 'es-ES', levelLabel: 'A2', count: 1, topics: [], supportLang: 'en' });
    expect(out).toEqual({ ok: false, reason: 'empty' });
    expect(cleanArticle({ title: 'T', titleGloss: 'T', topic: 't', paragraphs: [[{ text: 'x'.repeat(CORNER.generatedSentenceMaxChars + 1), gloss: 'g' }]], notes: [], questions: [] }, 'en')).toBeUndefined();
  });

  it('keeps at most CORNER.keepMax own articles (oldest dropped)', async () => {
    const repos = new MemRepos();
    repos.rows = Array.from({ length: CORNER.keepMax }, (_, i) => ({ id: `old${i}`, profileId: 'p1', ts: i }) as CornerArticleRow);
    const recorded = gold.items[1]!.recorded;
    const out = await new CornerService(repos as unknown as Repos, clock, rng).fetch([new MockLLM('m', [recorded])], 'es', 'p1', { names: NAMES, variety: 'es-ES', levelLabel: 'A2', count: 1, topics: [], supportLang: 'en' });
    expect(out.ok).toBe(true);
    expect(repos.rows).toHaveLength(CORNER.keepMax);
    expect(repos.rows.some((r) => r.id === 'old0')).toBe(false);
  });
});
