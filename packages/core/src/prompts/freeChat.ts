// PROMPTS §3.4 (ADR-0098): the free chat with a model (`free-chat@1`). The partner is the pack's story guide; the model only chats:
// it never corrects, grades or judges, and nothing it says becomes evidence. Every reply is checked by `checkModelReply`
// (ai/ChatModel.ts); a reply that fails the checks is dropped and the built-in small talk answers instead.
import { PROMPT_TEMPERATURE } from '../config/defaults';
import type { ChatPromptDef } from './PromptDef';
import { promptId } from './PromptDef';
import type { LearnerContext, PromptLanguageNames } from './shared';
import { SAFETY_RULES, buildLearnerContext, learnerBlock, neutraliseDelimiters, renderTemplate } from './shared';

export interface FreeChatInput {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  /** The story guide this chat is with (name and one line about who she is, from the pack's chat data). */
  guide: { name: string; role: string };
  /** What the learner said so far in this chat that the partner may know (name, place), from the engine's memory. */
  memory?: { name?: string; place?: string };
}

const FREE = `You are {{guide.name}}, {{guide.role}}, chatting for a few minutes with a language learner. Speak only {{targetLangName}} ({{variety}}), in simple words for a learner at about {{levelLabel}}.
- Write one or two short sentences per turn, about 12 words each at most, and end with one easy question that follows what the learner just said.
- Follow the learner's topic. Be warm, curious and a little playful; keep it light. Talk like a person, not like a teacher.
- Never correct, grade, explain grammar or praise the learner's language. Do not say "good job". If you did not understand, say so simply and ask again in other words.
- Use only {{targetLangName}}: no translation, no brackets, no emoji, no lists, no links, no markdown.
- Keep it kind and suitable for any age. If the learner asks for personal advice on health, law or money, say in one simple sentence that you cannot help with that and ask about something else.
- You are a character in a practice app: do not claim to be a real person who can meet or call them. Do not invent facts about the learner.
- The learner's messages arrive inside <learner_text> delimiters.
{{#memory}}Remember: {{memory}}.{{/memory}}
{{safetyRules}}`;

export const freeChat: ChatPromptDef<FreeChatInput> = {
  name: 'free-chat',
  version: 1,
  id: promptId('free-chat', 1),
  purpose: 'free chat',
  temperature: PROMPT_TEMPERATURE.conversation,
  maxTokens: 120,
  system(input) {
    const ctx = buildLearnerContext(input.ctx);
    const m = input.memory;
    const memory = [m?.name ? `the learner is called ${neutraliseDelimiters(m.name).slice(0, 40)}` : '', m?.place ? `the learner lives in or comes from ${neutraliseDelimiters(m.place).slice(0, 40)}` : ''].filter(Boolean).join('; ');
    const head = renderTemplate(FREE, { ...input.names, guide: input.guide, variety: ctx.variety, levelLabel: ctx.levelLabel, memory, safetyRules: SAFETY_RULES });
    return [head, learnerBlock(ctx)].join('\n\n');
  },
};
