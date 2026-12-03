// PROMPTS §4 (`why-grade@1`), §5 (`transfer-grade@1`), §5.1 (`more-examples@1`), §6 (`hooks-suggest@1`).
import { z } from 'zod/v4';
import { PROMPT_TEMPERATURE, WHY_REASON_MAX_CHARS } from '../config/defaults';
import { defineJsonPrompt, repairArrays } from './PromptDef';
import type { LearnerContext, PromptLanguageNames, RegisterLevel } from './shared';
import { ErrorItemSchema, RegisterFitSchema, RegisterLevelSchema, SAFETY_RULES, buildLearnerContext, knownLanguagesText, learnerBlock, renderTemplate, wrapLearnerText } from './shared';

// ---------------------------------------------------------------- §4 why-grade@1
export const WhyGradeSchema = z.object({
  verdict: z.enum(['ok', 'partial', 'wrong']),
  missing: z.array(z.string().max(120)).max(3).optional(),
  feedback: z.string().max(300),
});
export type WhyGrade = z.infer<typeof WhyGradeSchema>;
export interface WhyGradeInput {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  unit: { form: string; function: string; contrastWith: string[] };
  contextSentence: string;
  learnerForm: string;
  /** Any language, ≤ WHY_REASON_MAX_CHARS (longer input is cut). */
  reason: string;
  referenceExplanation: string;
}
const WHY = `Decide whether the learner's reason shows they understand WHY the form fits this context. Judge the idea, not the wording or the language used.
- ok: the key condition is stated (e.g. completed action at a specific time; speaker's emotion; politeness toward a superior).
- partial: related but misses the key condition, or only restates the rule name.
- wrong: incorrect reason, or the reason would choose a different form.
Give at most 2 sentences of feedback in {{supportLangName}}. {{safetyRules}}
Return JSON only.`;
export const whyGrade = defineJsonPrompt<WhyGradeInput, WhyGrade>({
  name: 'why-grade',
  version: 1,
  purpose: 'check my reason',
  temperature: PROMPT_TEMPERATURE.grading,
  maxTokens: 400,
  schema: WhyGradeSchema,
  build(input) {
    const ctx = buildLearnerContext(input.ctx);
    const task = [
      'Item:',
      `- language: ${input.names.targetLangName} (${ctx.variety})`,
      `- form: ${input.unit.form}`,
      `- function: ${input.unit.function}`,
      `- contrasts with: ${input.unit.contrastWith.join(', ') || 'none'}`,
      `- context sentence: ${input.contextSentence}`,
      `- learner's form: ${input.learnerForm}`,
      `- reference explanation: ${input.referenceExplanation}`,
    ].join('\n');
    return {
      system: [renderTemplate(WHY, { ...input.names, safetyRules: SAFETY_RULES }), learnerBlock(ctx), task].join('\n\n'),
      user: wrapLearnerText(Array.from(input.reason).slice(0, WHY_REASON_MAX_CHARS).join('')),
    };
  },
  repair: (raw) => repairArrays(raw, { missing: { item: z.string().max(120), max: 3 } }),
});

// ---------------------------------------------------------------- §5 transfer-grade@1
export const TransferGradeSchema = z.object({
  usesTarget: z.boolean(),
  correct: z.boolean(),
  registerFit: RegisterFitSchema,
  naturalness: z.int().min(1).max(5),
  copied: z.boolean(),
  errors: z.array(ErrorItemSchema).max(5).optional(),
  correctedSentence: z.string().max(400).optional(),
  verdict: z.enum(['pass', 'fail']),
});
export type TransferGrade = z.infer<typeof TransferGradeSchema>;
export interface TransferGradeInput {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  unit: { form: string; function: string; register: RegisterLevel };
  situation: string;
  sentence: string;
  existingContexts: string[];
  packTags: string[];
}
const TRANSFER = `Grade the learner's sentence in {{targetLangName}} ({{variety}}). Task: use "{{unit.form}}" ({{unit.function}}, register {{unit.register}}) in an own sentence about: {{situation}}.
- usesTarget: the target unit is used with its intended function (not just the same letters).
- correct: no grammar/spelling errors that a native would notice in this register. Minor typos do not count if the meaning is clear; list them.
- registerFit for the situation.
- naturalness 1–5.
- copied: true if the sentence is essentially one of the provided example sentences.
verdict = pass only if usesTarget && correct && registerFit != mismatch && !copied. Explanations in {{supportLangName}}. Error "tag" must be one of: {{packTags}}. {{safetyRules}}
Return JSON only.`;
export const transferGrade = defineJsonPrompt<TransferGradeInput, TransferGrade>({
  name: 'transfer-grade',
  version: 1,
  purpose: 'check my sentence',
  temperature: PROMPT_TEMPERATURE.grading,
  maxTokens: 1200,
  schema: TransferGradeSchema,
  build(input) {
    const ctx = buildLearnerContext(input.ctx);
    const head = renderTemplate(TRANSFER, { ...input.names, variety: ctx.variety, unit: input.unit, situation: input.situation, packTags: input.packTags, safetyRules: SAFETY_RULES });
    const examples = ['Provided example sentences:', ...input.existingContexts.map((c) => `- ${c}`)].join('\n');
    return { system: [head, learnerBlock(ctx), examples].join('\n\n'), user: wrapLearnerText(input.sentence) };
  },
  repair: (raw) => repairArrays(raw, { errors: { item: ErrorItemSchema, max: 5 } }),
});

// ---------------------------------------------------------------- §5.1 more-examples@1
export const MoreExamplesSchema = z.object({
  sentences: z.array(z.object({ text: z.string().max(300), register: RegisterLevelSchema, situation: z.string().max(160) })).length(2),
  notes: z.string().max(300).optional(),
});
export type MoreExamples = z.infer<typeof MoreExamplesSchema>;
/** Minimised by spec: only the form, its first sentence, the level label and the register default. */
export interface MoreExamplesInput {
  names: PromptLanguageNames;
  variety: string;
  unitForm: string;
  firstSentence: string;
  levelLabel: string;
  registerDefault: string;
}
const MORE = `Write exactly 2 new, natural example sentences in {{targetLangName}} ({{variety}}) that use "{{unitForm}}" with the same meaning as in the learner's sentence. Level about {{levelLabel}}; register defaults: {{registerDefault}}. Each sentence must be clearly different from the learner's sentence and from each other, in a different everyday situation. Give the register and a short situation label in {{supportLangName}}. {{safetyRules}}
Return JSON only.`;
export const moreExamples = defineJsonPrompt<MoreExamplesInput, MoreExamples>({
  name: 'more-examples',
  version: 1,
  purpose: 'more examples',
  temperature: PROMPT_TEMPERATURE.grading,
  maxTokens: 600,
  schema: MoreExamplesSchema,
  build(input) {
    return { system: renderTemplate(MORE, { ...input, safetyRules: SAFETY_RULES }), user: wrapLearnerText(input.firstSentence) };
  },
});

// ---------------------------------------------------------------- §6 hooks-suggest@1
export const HookSchema = z.object({
  type: z.enum(['keyword', 'component', 'scene']),
  text: z.string().max(220),
  keyword: z.string().optional(),
  keywordLang: z.string().optional(),
  keywordPronunciation: z.string().optional(),
});
export const HooksSuggestSchema = z.object({ hooks: z.array(HookSchema).min(1).max(3) });
export type HooksSuggest = z.infer<typeof HooksSuggestSchema>;
export interface HooksSuggestInput {
  names: Pick<PromptLanguageNames, 'supportLangName'>;
  unit: { form: string; pronunciation: string; meaning: string };
  hardClass: string;
  knownLanguages: { lang: string; level: string }[];
  existingHooks: string[];
  /** Typed by the learner in the rescue sheet (not the profile goals). */
  interestKeywords?: string[];
}
const HOOKS = `Suggest 3 different memory hooks for a learner who keeps forgetting {{unit.form}} ({{unit.pronunciation}}) = "{{unit.meaning}}".
Types: keyword (a sound-alike word from one of the learner's languages: {{knownLanguages}}), component/structure (only if the form really has those parts), or a short scene.
Rules: each hook ≤ 2 lines; describe an interaction, not isolated objects; label it as a memory hook, never as etymology; no real people, brands or franchise characters; no violent, sexual or demeaning images; do not contain the answer in a way that makes the review trivial.
For keyword hooks, give the keyword and its pronunciation so the app can check the sound similarity. Write in {{supportLangName}}. {{safetyRules}}
Return JSON only.`;
export const hooksSuggest = defineJsonPrompt<HooksSuggestInput, HooksSuggest>({
  name: 'hooks-suggest',
  version: 1,
  purpose: 'suggest hooks',
  temperature: PROMPT_TEMPERATURE.hooks,
  maxTokens: 800,
  schema: HooksSuggestSchema,
  build(input) {
    const known = knownLanguagesText({ knownLanguages: input.knownLanguages } as LearnerContext);
    const head = renderTemplate(HOOKS, { ...input.names, unit: input.unit, knownLanguages: known, safetyRules: SAFETY_RULES });
    const extra = [`Hard class: ${input.hardClass}`, `Existing hooks (do not repeat): ${input.existingHooks.join(' | ') || 'none'}`].join('\n');
    const interests = input.interestKeywords?.length ? wrapLearnerText(input.interestKeywords.join(', ')) : wrapLearnerText('');
    return { system: [head, extra].join('\n\n'), user: `Learner interest keywords:\n${interests}` };
  },
  repair: (raw) => repairArrays(raw, { hooks: { item: HookSchema, max: 3 } }),
});
