// PROMPTS §3: conversation personas (`conversation-turn@1`), end-of-session report (`conversation-report@1`)
// and "how would a native say that?" (`native-say@1`).
import { z } from 'zod/v4';
import { PROMPT_TEMPERATURE } from '../config/defaults';
import type { ChatPromptDef } from './PromptDef';
import { defineJsonPrompt, promptId, repairArrays } from './PromptDef';
import type { LearnerContext, Persona, PromptLanguageNames, Scenario } from './shared';
import { ErrorItemSchema, RegisterFitSchema, RegisterLevelSchema, SAFETY_RULES, TargetUseSchema, buildLearnerContext, learnerBlock, neutraliseDelimiters, renderTemplate, wrapLearnerText } from './shared';

// ---------------------------------------------------------------- §3.1 turn (plain text)
export interface ConversationTurnInput {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  persona: Persona;
  scenario: Scenario;
  /** Recasts on (the persona may repeat a correct form once, without comment). */
  recasts: boolean;
}

const TURN = `You are {{persona.name}}, {{persona.role}}, in this situation: {{scenario.situation}}. Speak {{targetLangName}} ({{variety}}) in the register "{{persona.register}}", slang level {{persona.slangLevel}}.
- Reply in 1–3 short sentences at about {{levelLabel}} +1. Use natural spoken forms of this register.
- Keep the conversation moving toward the scenario goal: {{scenario.goal}}. Ask one question at a time.
- Do not correct the learner during the conversation. {{#recasts}}If the learner makes an error, you may naturally repeat the correct form once in your reply (a recast), without comment.{{/recasts}}
- If the learner writes in another language, answer in {{targetLangName}} with simpler words; if asked for help, give one short hint in {{supportLangName}} in brackets.
- The learner's messages arrive inside <learner_text> delimiters.
- Never break character except for safety rules. {{safetyRules}}`;

export const conversationTurn: ChatPromptDef<ConversationTurnInput> = {
  name: 'conversation-turn',
  version: 1,
  id: promptId('conversation-turn', 1),
  purpose: 'conversation turn',
  temperature: PROMPT_TEMPERATURE.conversation,
  maxTokens: 300,
  system(input) {
    const ctx = buildLearnerContext(input.ctx);
    const head = renderTemplate(TURN, { ...input.names, persona: input.persona, scenario: input.scenario, variety: ctx.variety, levelLabel: ctx.levelLabel, recasts: input.recasts, safetyRules: SAFETY_RULES });
    const boundaries = input.persona.boundaries ? `Persona boundaries: ${input.persona.boundaries}` : '';
    return [head, boundaries, learnerBlock(ctx)].filter(Boolean).join('\n\n');
  },
};

// ---------------------------------------------------------------- §3.2 report (JSON)
export const ReportLineSchema = z.object({
  turn: z.int(),
  learnerText: z.string(),
  issue: z.string().max(160),
  nativeAlternative: z.string().max(200),
  registerLabel: RegisterLevelSchema.optional(),
});
export const ConversationReportSchema = z.object({
  goalReached: z.enum(['yes', 'partly', 'no']),
  registerReport: z.object({ overall: RegisterFitSchema, lines: z.array(ReportLineSchema).max(8) }),
  corrections: z.array(ErrorItemSchema).max(10),
  targetUses: z.array(TargetUseSchema).optional(),
  newWordsWanted: z.array(z.string()).max(8).optional(),
  summary: z.string().max(400),
});
export type ConversationReport = z.infer<typeof ConversationReportSchema>;

export interface TranscriptTurn {
  /** 1-based learner/persona turn number. */
  turn: number;
  speaker: 'learner' | 'persona';
  text: string;
  /** Dictated through speech recognition (the learner confirmed the text). */
  dictated?: boolean;
}
export interface ConversationReportInput {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  persona: Persona;
  scenario: Scenario;
  transcript: TranscriptTurn[];
  targetUnitIds: string[];
  packTags: string[];
}

const REPORT = `You review a practice conversation in {{targetLangName}} ({{variety}}) between a learner (level {{levelLabel}}) and {{persona.name}} ({{persona.role}}, register "{{persona.register}}"). Situation: {{scenario.situation}}. Goal: {{scenario.goal}}. Explain in {{supportLangName}}.
- goalReached: did the learner reach the scenario goal?
- registerReport: judge the learner's register against the persona and situation (defaults: {{registerDefault}}); list up to 8 learner lines with the issue and a native alternative in the right register.
- corrections: up to 10 real errors in the learner's lines. "original" is the exact wrong part as the learner wrote it; "span" is [start, end) in characters of the learner line that contains it. Each error gets the 3-step ladder (hint, rule, correction with a one-line reason). "tag" must be one of: {{packTags}}.
- targetUses: which target units ({{targetUnits}}) the learner used, and whether correctly.
- newWordsWanted: words the learner seemed to need but did not know (max 8).
- summary: at most 3 kind, specific sentences.
Only the learner's lines are judged; persona lines are context.
{{#dictated}}Lines marked (dictated) came from speech recognition, which may autocorrect: judge only the words, never pronunciation.{{/dictated}}
{{safetyRules}}
Return JSON only.`;

export function transcriptText(turns: readonly TranscriptTurn[]): string {
  return turns.map((t) => `T${t.turn} ${t.speaker}${t.dictated ? ' (dictated)' : ''}: ${neutraliseDelimiters(t.text)}`).join('\n');
}

export const conversationReport = defineJsonPrompt<ConversationReportInput, ConversationReport>({
  name: 'conversation-report',
  version: 1,
  purpose: 'conversation feedback',
  temperature: PROMPT_TEMPERATURE.grading,
  maxTokens: 2048,
  schema: ConversationReportSchema,
  build(input) {
    const ctx = buildLearnerContext(input.ctx);
    const head = renderTemplate(REPORT, {
      ...input.names,
      persona: input.persona,
      scenario: input.scenario,
      variety: ctx.variety,
      levelLabel: ctx.levelLabel,
      registerDefault: ctx.registerDefault,
      packTags: input.packTags,
      targetUnits: input.targetUnitIds.length ? input.targetUnitIds : ['none'],
      dictated: input.transcript.some((t) => t.dictated),
      safetyRules: SAFETY_RULES,
    });
    return { system: [head, learnerBlock(ctx)].join('\n\n'), user: `<learner_text>\n${transcriptText(input.transcript)}\n</learner_text>` };
  },
  repair: (raw) =>
    repairArrays(raw, {
      corrections: { item: ErrorItemSchema, max: 10 },
      'registerReport.lines': { item: ReportLineSchema, max: 8 },
      targetUses: { item: TargetUseSchema, max: 50 },
      newWordsWanted: { item: z.string(), max: 8 },
    }),
});

// ---------------------------------------------------------------- native-say@1
export const NativeSaySchema = z.object({ natural: z.string().max(400), registerLabel: RegisterLevelSchema, note: z.string().max(200).optional() });
export type NativeSay = z.infer<typeof NativeSaySchema>;
export interface NativeSayInput {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  persona: Persona;
  scenario: Scenario;
  learnerLine: string;
}
const NATIVE = `The learner practises {{targetLangName}} ({{variety}}) at level {{levelLabel}} with {{persona.role}} in this situation: {{scenario.situation}}. Show how a native speaker would say the learner's line naturally in the register "{{persona.register}}". Keep the meaning. Give a short note in {{supportLangName}} on what changed.
{{safetyRules}}
Return JSON only.`;
export const nativeSay = defineJsonPrompt<NativeSayInput, NativeSay>({
  name: 'native-say',
  version: 1,
  purpose: 'how would a native say that',
  temperature: PROMPT_TEMPERATURE.grading,
  maxTokens: 400,
  schema: NativeSaySchema,
  build(input) {
    const ctx = buildLearnerContext(input.ctx);
    const head = renderTemplate(NATIVE, { ...input.names, persona: input.persona, scenario: input.scenario, variety: ctx.variety, levelLabel: ctx.levelLabel, safetyRules: SAFETY_RULES });
    return { system: [head, learnerBlock(ctx)].join('\n\n'), user: wrapLearnerText(input.learnerLine) };
  },
});
