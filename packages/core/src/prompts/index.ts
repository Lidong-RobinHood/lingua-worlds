// Runtime prompt layer (PROMPTS.md). Every prompt carries `<name>@<n>`.
import { conversationReport, conversationTurn, nativeSay } from './conversation';
import { hooksSuggest, moreExamples, transferGrade, whyGrade } from './grading';
import { writingCorrect } from './writingCorrect';
import { cornerArticle } from './cornerArticle';
import { freeChat } from './freeChat';

export * from './shared';
export * from './validate';
export * from './PromptDef';
export * from './runner';
export * from './writingCorrect';
export * from './conversation';
export * from './grading';
export * from './cornerArticle';
export * from './freeChat';

/** All runtime prompts of ROADMAP M5, by id. */
export const RUNTIME_PROMPT_IDS: readonly string[] = [writingCorrect.id, conversationTurn.id, conversationReport.id, nativeSay.id, whyGrade.id, transferGrade.id, moreExamples.id, hooksSuggest.id, cornerArticle.id, freeChat.id];
