// PROMPTS §3 conversation with personas: pure orchestration over the LLM port. Turn limit 30 learner turns;
// only the last 12 turns + the scenario are sent (minimisation). Push-to-talk text comes from the UI after the
// learner has seen and edited the transcript; STT text is never used to judge pronunciation (ADR-0034), so
// speech-group corrections on dictated lines are dropped.
import { CONVERSATION_HISTORY_TURNS, CONVERSATION_MAX_LEARNER_TURNS } from '../config/defaults';
import type { ChatMsg, LLM } from '../ports/providers';
import type { ConversationReport, NativeSay, TranscriptTurn } from '../prompts/conversation';
import { conversationReport, conversationTurn, nativeSay } from '../prompts/conversation';
import type { RunOpts } from '../prompts/runner';
import { runChat, runJsonPrompt } from '../prompts/runner';
import type { CoreErrorGroup, ErrorItem, LearnerContext, Persona, PromptLanguageNames, Scenario } from '../prompts/shared';
import { wrapLearnerText } from '../prompts/shared';
import type { PackTagMap } from '../prompts/validate';
import { mapTag, validateSpan } from '../prompts/validate';
import type { ErrorBankProposal } from './WritingCoach';

export interface ConversationSetup {
  names: PromptLanguageNames;
  ctx: LearnerContext;
  persona: Persona;
  scenario: Scenario;
  recasts: boolean;
  targetUnitIds: string[];
  packTags: PackTagMap;
}

export type ConversationLine = TranscriptTurn;

export type TurnResult = { ok: true; reply: string; providerId: string } | { ok: false; reason: 'turn-limit' | 'no-provider' | 'unavailable' | 'aborted' | 'empty' };

export interface ReportCorrection extends ErrorItem {
  group: CoreErrorGroup;
  turn: number;
}
export interface ConversationOutcome {
  report: ConversationReport;
  corrections: ReportCorrection[];
  errorBank: ErrorBankProposal[];
  transferUnitIds: string[];
  transferSource: 'conversation';
  /** Capture-inbox proposals; the learner confirms each (PROMPTS §3.2). */
  newWordsWanted: string[];
  providerId: string;
  promptId: string;
}
export type ReportResult = { ok: true; outcome: ConversationOutcome } | { ok: false; reason: 'no-provider' | 'unavailable' | 'aborted' | 'empty' };

export class ConversationSession {
  private readonly lines: ConversationLine[] = [];
  private readonly providerIds: string[] = [];

  constructor(private readonly setup: ConversationSetup) {}

  get transcript(): readonly ConversationLine[] {
    return this.lines;
  }
  get learnerTurns(): number {
    return this.lines.filter((l) => l.speaker === 'learner').length;
  }
  get turnsLeft(): number {
    return Math.max(0, CONVERSATION_MAX_LEARNER_TURNS - this.learnerTurns);
  }

  /**
   * The messages sent for the next turn: the last 12 turns (a turn = one learner line and the persona's reply,
   * so the history always starts with a learner message), learner text inside delimiters.
   */
  historyMessages(): ChatMsg[] {
    const current = this.lines[this.lines.length - 1]?.turn ?? 0;
    return this.lines.filter((l) => l.turn > current - CONVERSATION_HISTORY_TURNS).map((l) => ({ role: l.speaker === 'learner' ? 'user' : 'assistant', content: l.speaker === 'learner' ? wrapLearnerText(l.text) : l.text }));
  }

  /** "Send": one learner line → one persona reply. A failed turn is rolled back so the learner can resend. */
  async send(chain: readonly LLM[], text: string, opts: RunOpts & { dictated?: boolean; onDelta?: (d: string) => void } = {}): Promise<TurnResult> {
    if (!text.trim()) return { ok: false, reason: 'empty' };
    if (this.turnsLeft === 0) return { ok: false, reason: 'turn-limit' };
    const turn = this.learnerTurns + 1;
    this.lines.push({ turn, speaker: 'learner', text, ...(opts.dictated ? { dictated: true } : {}) });
    const out = await runChat(
      chain,
      { purpose: conversationTurn.purpose, system: conversationTurn.system(this.setup), messages: this.historyMessages(), maxTokens: conversationTurn.maxTokens, temperature: conversationTurn.temperature },
      opts,
    );
    if (!out.ok) {
      this.lines.pop();
      return { ok: false, reason: out.reason };
    }
    this.lines.push({ turn, speaker: 'persona', text: out.text });
    if (!this.providerIds.includes(out.providerId)) this.providerIds.push(out.providerId);
    return { ok: true, reply: out.text, providerId: out.providerId };
  }

  /** "Finish & get feedback". */
  async finish(chain: readonly LLM[], opts: RunOpts = {}): Promise<ReportResult> {
    if (this.learnerTurns === 0) return { ok: false, reason: 'empty' };
    const out = await runJsonPrompt(
      chain,
      conversationReport,
      { names: this.setup.names, ctx: this.setup.ctx, persona: this.setup.persona, scenario: this.setup.scenario, transcript: this.lines, targetUnitIds: this.setup.targetUnitIds, packTags: Object.keys(this.setup.packTags) },
      opts,
    );
    if (!out.ok) return { ok: false, reason: out.reason };
    return { ok: true, outcome: conversationOutcome(out.value, this.lines, this.setup.packTags, out.providerId) };
  }

  /** "How would a native say that?" for one learner line. */
  async nativeSay(chain: readonly LLM[], learnerLine: string, opts: RunOpts = {}): Promise<{ ok: true; value: NativeSay } | { ok: false; reason: string }> {
    const out = await runJsonPrompt(chain, nativeSay, { names: this.setup.names, ctx: this.setup.ctx, persona: this.setup.persona, scenario: this.setup.scenario, learnerLine }, opts);
    return out.ok ? { ok: true, value: out.value } : { ok: false, reason: out.reason };
  }
}

/** Validates report corrections against the learner's own lines and maps tags (PROMPTS §0.4, §0.6, §3.2). */
export function conversationOutcome(report: ConversationReport, lines: readonly ConversationLine[], packTags: PackTagMap, providerId: string): ConversationOutcome {
  const learner = lines.filter((l) => l.speaker === 'learner');
  const corrections: ReportCorrection[] = [];
  for (const c of report.corrections) {
    const host = learner.find((l) => validateSpan(l.text, c) !== null);
    if (!host) continue;
    const valid = validateSpan(host.text, c)!;
    const m = mapTag(valid.tag, packTags);
    if (!m) continue;
    if (host.dictated && m.group === 'SP') continue; // never judge pronunciation from a transcript
    corrections.push({ ...valid, tag: m.tag, group: m.group, turn: host.turn });
  }
  const fitOk = report.registerReport.overall.fit !== 'mismatch';
  return {
    report,
    corrections,
    errorBank: corrections.map((e) => ({ tag: e.tag, category: e.group, original: e.original, corrected: e.correction, explanation: e.ladder.explicit, source: 'conversation' })),
    transferUnitIds: fitOk ? (report.targetUses ?? []).filter((u) => u.used && u.correct).map((u) => u.unitId) : [],
    transferSource: 'conversation',
    newWordsWanted: report.newWordsWanted ?? [],
    providerId,
    promptId: conversationReport.id,
  };
}
