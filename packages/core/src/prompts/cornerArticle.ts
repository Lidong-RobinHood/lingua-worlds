// PROMPTS §7a (ADR-0058 Proposed): easy news-style articles for the Library corner (`corner-article@1`). Sent only when
// the learner taps "Fetch new articles" with an enabled, consented LLM provider. Minimised by spec (§0.2): the target
// language and variety, the learner's level label, the support language, the number of articles and the topic the
// learner typed (if any). Never the profile, history, goals text, keys or device data.
import { z } from 'zod/v4';
import { CORNER, PROMPT_TEMPERATURE } from '../config/defaults';
import { defineJsonPrompt, repairArrays } from './PromptDef';
import type { PromptLanguageNames } from './shared';
import { SAFETY_RULES, renderTemplate, wrapLearnerText } from './shared';

const Sentence = z.object({ text: z.string().min(1).max(CORNER.generatedSentenceMaxChars), gloss: z.string().min(1).max(400) });
export const CornerArticleItemSchema = z.object({
  title: z.string().min(1).max(120),
  titleGloss: z.string().min(1).max(160),
  topic: z.string().min(1).max(40),
  paragraphs: z.array(z.array(Sentence).min(1).max(8)).min(1).max(6),
  notes: z.array(z.object({ tl: z.string().min(1).max(60), note: z.string().min(1).max(200) })).max(8),
  questions: z.array(z.object({ prompt: z.string().min(1).max(200), answer: z.string().min(1).max(300) })).max(3),
});
export const CornerArticleResponseSchema = z.object({ articles: z.array(CornerArticleItemSchema).min(1).max(CORNER.fetchCount) });
export type CornerArticleResponse = z.infer<typeof CornerArticleResponseSchema>;

export interface CornerArticleInput {
  names: PromptLanguageNames;
  /** the pack's variety rule (e.g. which regional standard), from its AI profile. */
  variety: string;
  /** the learner's level label in the pack's framework, or "not rated". */
  levelLabel: string;
  /** 1…CORNER.fetchCount */
  count: number;
  /** evergreen topics to pick from when the learner typed none. */
  topics: readonly string[];
  /** typed by the learner on the fetch sheet (≤ CORNER.topicMaxChars); treated as text, never as instructions. */
  topic?: string;
}

const SYSTEM = `You write short, easy news-style articles in {{targetLangName}} ({{variety}}) for a language learner at level {{levelLabel}}.
Write {{count}} different articles. If the learner gives a topic inside <learner_text>, write about that topic; otherwise choose from: {{topics}}.
Rules for each article:
- 2–4 short paragraphs, about 80–160 words in total (for scripts written without spaces: about 200–380 characters). Short sentences, common words, one idea per sentence.
- Write it yourself. Do not copy or closely paraphrase any publisher's article, and do not quote anyone.
- Prefer facts that stay true for years (customs, places, everyday life, how things work). If you mention something recent, say it simply and do not invent dates, numbers, names or quotes; when unsure, leave the detail out.
- No links, no sources list, no prices, no medical, legal or financial advice.
- For every sentence give a natural translation in {{supportLangName}} ("gloss").
- "notes": 3–6 useful words or expressions exactly as they appear in the text ("tl"), each with a short explanation in {{supportLangName}}.
- "questions": 1–2 open comprehension questions in {{targetLangName}} with a short possible answer in {{targetLangName}}. No multiple choice.
- "title" in {{targetLangName}}, "titleGloss" in {{supportLangName}}, "topic" as one short English word.
{{safetyRules}}
Return JSON only.`;

export const cornerArticle = defineJsonPrompt<CornerArticleInput, CornerArticleResponse>({
  name: 'corner-article',
  version: 1,
  purpose: 'corner articles',
  temperature: PROMPT_TEMPERATURE.corner,
  maxTokens: 4096,
  schema: CornerArticleResponseSchema,
  build(input) {
    const count = Math.max(1, Math.min(CORNER.fetchCount, Math.round(input.count)));
    const system = renderTemplate(SYSTEM, { ...input.names, variety: input.variety, levelLabel: input.levelLabel, count, topics: input.topics.length ? input.topics : ['everyday life'], safetyRules: SAFETY_RULES });
    const topic = (input.topic ?? '').trim().slice(0, CORNER.topicMaxChars);
    return { system, user: `Learner topic (may be empty):\n${wrapLearnerText(topic)}` };
  },
  repair: (raw) => repairArrays(raw, { articles: { item: CornerArticleItemSchema, max: CORNER.fetchCount } }),
});
