// PROMPTS §2: writing correction with the feedback ladder (`writing-correct@1`).
import { z } from 'zod/v4';
import { FEEDBACK_MAX_CATEGORIES, PROMPT_TEMPERATURE } from '../config/defaults';
import { defineJsonPrompt, repairArrays } from './PromptDef';
import type { FewShot, LearnerContext, PromptLanguageNames } from './shared';
import { ErrorItemSchema, RegisterFitSchema, SAFETY_RULES, TargetUseSchema, buildLearnerContext, fewShotBlock, knownLanguagesText, learnerBlock, renderTemplate, wrapLearnerText } from './shared';

export const WritingCorrectResponseSchema = z.object({
  errors: z.array(ErrorItemSchema).max(12),
  focusCategories: z.array(z.string()).max(FEEDBACK_MAX_CATEGORIES).optional(),
  registerFit: RegisterFitSchema,
  naturalRewrite: z.string().max(2000),
  targetUses: z.array(TargetUseSchema),
  otherNotes: z.array(z.string().max(160)).max(5),
  encouragement: z.string().max(160).optional(),
});
export type WritingCorrectResponse = z.infer<typeof WritingCorrectResponseSchema>;

export interface WritingCorrectInput {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  taskPrompt: string;
  situation: string;
  /** ≤ WRITING_MAX_CHARS; the WritingCoach splits longer texts by paragraph. */
  text: string;
  targetUnitIds: string[];
  /** The pack's `errors.tags`; the model must return one of them per error. */
  packTags: string[];
  examples?: readonly FewShot[];
}

const PREFIX = `You are a precise, kind writing coach for {{targetLangName}} ({{variety}}). The learner's level is {{levelLabel}}; explain in {{supportLangName}}.
Rubric:
- Find real errors (grammar, spelling, word choice, register for the situation "{{situation}}"). Separate "error" from "unnatural".
- Report at most 3 categories, prioritising: {{focusTags}}, then errors that block meaning, then the rest. Put everything else in "otherNotes" (max 5, short).
- For each error give a 3-step ladder: (1) a hint that points at the problem without giving the answer, (2) the rule in plain words, (3) the correction with a one-line reason.
- Keep the learner's meaning. Do not rewrite style that is correct. Mark interference from {{knownLanguages}} in "transferFrom" when clear.
- Judge register for the situation using these defaults: {{registerDefault}}.
- Then write one natural rewrite at the learner's level +1 and list which target units were used correctly.
- "span" is [start, end) in characters of the learner text; "original" must equal that substring exactly.
- "tag" must be one of: {{packTags}}.
{{safetyRules}}
Return JSON only.`;

export const writingCorrect = defineJsonPrompt<WritingCorrectInput, WritingCorrectResponse>({
  name: 'writing-correct',
  version: 1,
  purpose: 'writing feedback',
  temperature: PROMPT_TEMPERATURE.grading,
  maxTokens: 2048,
  schema: WritingCorrectResponseSchema,
  build(input) {
    const ctx = buildLearnerContext(input.ctx);
    const prefix = renderTemplate(PREFIX, {
      ...input.names,
      variety: ctx.variety,
      levelLabel: ctx.levelLabel,
      situation: input.situation,
      focusTags: ctx.focusTags.length ? ctx.focusTags : ['none'],
      knownLanguages: knownLanguagesText(ctx),
      registerDefault: ctx.registerDefault,
      packTags: input.packTags,
      safetyRules: SAFETY_RULES,
    });
    const task = ['Task:', `- prompt: ${input.taskPrompt}`, `- situation: ${input.situation}`, `- target units: ${input.targetUnitIds.join(', ') || 'none'}`].join('\n');
    return { system: [prefix, fewShotBlock(input.examples), learnerBlock(ctx), task].filter(Boolean).join('\n\n'), user: wrapLearnerText(input.text) };
  },
  repair: (raw) => repairArrays(raw, { errors: { item: ErrorItemSchema, max: 12 }, otherNotes: { item: z.string().max(160), max: 5 }, focusCategories: { item: z.string(), max: FEEDBACK_MAX_CATEGORIES }, targetUses: { item: TargetUseSchema, max: 50 } }),
});
