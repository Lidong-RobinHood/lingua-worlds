// ADR-0058 (Proposed) Library corner: "Fetch new articles" (PROMPTS §7a) and the learner's own articles in the language
// database (DATA_MODEL §3.2 `cornerArticles`). The chain passed in is already gated (enabled + consented provider,
// ai/AiAccess.ts) and the call happens only on the learner's tap; the provider adapter logs it in the request log.
// The result is reading practice: nothing here writes evidence, cards or mastery.
import { CORNER } from '../config/defaults';
import type { LLM } from '../ports/providers';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import { cornerArticle, type CornerArticleInput, type CornerArticleResponse } from '../prompts/cornerArticle';
import { runJsonPrompt, type RunOpts } from '../prompts/runner';
import { uuidv7 } from '../util/ids';
import { overflowIds } from './Corner';
import type { CornerArticleRow } from './types';

const LINK = /https?:|www\.|\]\(|<a\s/i;

type Item = CornerArticleResponse['articles'][number];

export type FetchResult = { ok: true; rows: CornerArticleRow[]; providerId: string; promptId: string } | { ok: false; reason: 'no-provider' | 'unavailable' | 'aborted' | 'empty' };

export class CornerService {
  constructor(
    private readonly repos: Repos,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  /** The learner's own articles, newest first. */
  async list(lang: string, profileId: string): Promise<CornerArticleRow[]> {
    const rows = await (await this.repos.lang(lang)).listCornerArticles(profileId);
    return [...rows].sort((a, b) => b.ts - a.ts || a.id.localeCompare(b.id));
  }

  async remove(lang: string, id: string): Promise<void> {
    await (await this.repos.lang(lang)).deleteCornerArticles([id]);
  }

  /**
   * One provider call (with the runner's single retry / fallback) for up to CORNER.fetchCount articles; cleaned,
   * stored on the device, and the oldest articles beyond CORNER.keepMax dropped.
   */
  async fetch(chain: readonly LLM[], lang: string, profileId: string, input: CornerArticleInput & { supportLang: string }, opts: RunOpts = {}): Promise<FetchResult> {
    const { supportLang, ...promptInput } = input;
    const out = await runJsonPrompt(chain, cornerArticle, promptInput, opts);
    if (!out.ok) return { ok: false, reason: out.reason };
    const now = this.clock.now();
    const ts = now.getTime();
    const dayKey = this.clock.localDayKey(now);
    const topic = input.topic?.trim().slice(0, CORNER.topicMaxChars);
    const rows: CornerArticleRow[] = [];
    for (const item of out.value.articles) {
      const c = cleanArticle(item, supportLang);
      if (!c) continue;
      rows.push({ id: `${lang}.corner.g.${uuidv7(this.clock, this.rng)}`, profileId, ts: ts + rows.length, dayKey, level: input.levelLabel, ...(topic ? { topic } : {}), ...c, supportLang, providerId: out.providerId, promptId: out.promptId });
    }
    if (!rows.length) return { ok: false, reason: 'empty' };
    const repo = await this.repos.lang(lang);
    await repo.putCornerArticles(rows);
    const extra = overflowIds(await repo.listCornerArticles(profileId));
    if (extra.length) await repo.deleteCornerArticles(extra);
    return { ok: true, rows, providerId: out.providerId, promptId: out.promptId };
  }
}

/** Deterministic clean-up of one generated article into row fields; undefined when nothing usable is left. Drops
 * sentences with links or over the length cap, caps the sentence count, keeps notes whose word occurs in the text. */
export function cleanArticle(a: Item, supportLang: string): Pick<CornerArticleRow, 'title' | 'paragraphs' | 'notes' | 'questions'> | undefined {
  if (LINK.test(a.title) || LINK.test(a.titleGloss)) return undefined;
  let left = CORNER.generatedMaxSentences;
  const paragraphs = a.paragraphs
    .map((p) =>
      p
        .map((s) => ({ text: s.text.trim(), gloss: s.gloss.trim() }))
        .filter((s) => s.text && s.text.length <= CORNER.generatedSentenceMaxChars && !LINK.test(s.text) && !LINK.test(s.gloss))
        .filter(() => left-- > 0)
        .map((s) => ({ text: s.text, gloss: { [supportLang]: s.gloss } })),
    )
    .filter((p) => p.length > 0);
  if (!paragraphs.length) return undefined;
  const body = paragraphs.flat().map((s) => s.text).join(' ');
  return {
    title: { text: a.title.trim(), gloss: { [supportLang]: a.titleGloss.trim() } },
    paragraphs,
    notes: a.notes.filter((n) => n.tl.trim() && body.toLowerCase().includes(n.tl.trim().toLowerCase()) && !LINK.test(n.note)).map((n) => ({ tl: n.tl.trim(), note: { [supportLang]: n.note.trim() } })),
    questions: a.questions.filter((q) => !LINK.test(q.prompt) && !LINK.test(q.answer)).map((q) => ({ prompt: q.prompt.trim(), answer: q.answer.trim() })),
  };
}
