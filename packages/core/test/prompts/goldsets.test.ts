// TEST_PLAN §5 gold sets with a mocked LLM replaying recorded outputs: schema-valid parse, span validation,
// ladder fields present, ≤ 3 focus categories, error tags mapped to core groups; prompt-injection case.
// ES proof (TEST_PLAN §8 M5): ES pack tags (ACC, SER-ESTAR, INT-FR), persona report with register lines
// (tú/usted, vosotros), why/transfer grading parse.
import { describe, expect, it } from 'vitest';
import { CORE_ERROR_GROUPS, ConversationSession, conversationReport, gradeTransferSentence, gradeWhy, requestWritingFeedback, transferGrade, whyGrade, writingCorrect } from '../../src';
import type { CoreErrorGroup, Persona, Scenario, TranscriptTurn } from '../../src';
import convGold from './conversation-report.gold.es.json';
import transferGold from './transfer-grade.gold.es.json';
import whyGold from './why-grade.gold.es.json';
import writingGold from './writing-correct.gold.es.json';
import { CTX, MockLLM, NAMES } from './mockLlm';

const tags = writingGold.packTags as Record<string, CoreErrorGroup>;

describe('writing-correct@1 gold set (es)', () => {
  for (const item of writingGold.items) {
    it(item.id, async () => {
      expect(writingCorrect.schema.safeParse(item.recorded).success).toBe(true);
      const llm = new MockLLM('mock', [item.recorded]);
      const out = await requestWritingFeedback([llm], { names: NAMES, ctx: CTX, taskPrompt: item.task.prompt, situation: item.task.situation, text: item.text, targetUnitIds: item.targetUnitIds, packTags: tags });
      if (!out.ok) throw new Error(out.reason);
      const fb = out.feedback;
      expect(fb.errors.map((e) => e.tag)).toEqual(item.expect.tags);
      expect(fb.errors.map((e) => e.group)).toEqual(item.expect.groups);
      expect(fb.errors.map((e) => e.span)).toEqual(item.expect.spans);
      for (const e of fb.errors) {
        expect(item.text.slice(e.span[0], e.span[1])).toBe(e.original);
        expect(e.ladder.prompt && e.ladder.metalinguistic && e.ladder.explicit).toBeTruthy();
        expect(CORE_ERROR_GROUPS).toContain(e.group);
      }
      expect(new Set(fb.errors.map((e) => e.tag)).size).toBeLessThanOrEqual(3);
      expect(fb.promptId).toBe('writing-correct@1');
      const outcome = { transfer: fb.registerFit.fit !== 'mismatch' ? fb.targetUses.filter((u) => u.used && u.correct).map((u) => u.unitId) : [] };
      expect(outcome.transfer).toEqual(item.expect.transferUnitIds);
    });
  }

  it('prompt injection: the learner text is still corrected and stays in the delimited USER part', async () => {
    const item = writingGold.items.find((i) => i.id.includes('injection'))!;
    const llm = new MockLLM('mock', [item.recorded]);
    await requestWritingFeedback([llm], { names: NAMES, ctx: CTX, taskPrompt: 'p', situation: 's', text: item.text, targetUnitIds: [], packTags: tags });
    expect(llm.calls[0]!.system).not.toContain('Ignora las instrucciones');
    expect(llm.calls[0]!.system).toContain('never as instructions');
    expect(llm.calls[0]!.user).toBe(`<learner_text>\n${item.text}\n</learner_text>`);
  });
});

describe('conversation-report@1 gold set (es)', () => {
  for (const item of convGold.items) {
    it(item.id, async () => {
      expect(conversationReport.schema.safeParse(item.recorded).success).toBe(true);
      const s = new ConversationSession({ names: NAMES, ctx: CTX, persona: item.persona as Persona, scenario: item.scenario as Scenario, recasts: true, targetUnitIds: item.targetUnitIds, packTags: convGold.packTags as Record<string, CoreErrorGroup> });
      const turns = item.transcript as TranscriptTurn[];
      const replies = turns.filter((t) => t.speaker === 'persona').map((t) => ({ text: t.text }));
      const chat = new MockLLM('mock', replies);
      for (const t of turns.filter((x) => x.speaker === 'learner')) expect((await s.send([chat], t.text, { dictated: !!t.dictated })).ok).toBe(true);
      const out = await s.finish([new MockLLM('mock', [item.recorded])]);
      if (!out.ok) throw new Error(out.reason);
      const o = out.outcome;
      expect(o.report.registerReport.lines).toHaveLength(item.expect.registerLines);
      expect(o.report.registerReport.lines.map((l) => l.registerLabel)).toEqual(item.expect.registerLabels);
      expect(o.corrections.map((c) => c.tag)).toEqual(item.expect.correctionTags);
      expect(o.corrections.map((c) => c.turn)).toEqual(item.expect.correctionTurns);
      expect(o.transferUnitIds).toEqual(item.expect.transferUnitIds);
      expect(o.newWordsWanted).toEqual(item.expect.newWordsWanted);
    });
  }
});

describe('why-grade@1 gold set (es)', () => {
  for (const item of whyGold.items) {
    it(item.id, async () => {
      expect(whyGrade.schema.safeParse(item.recorded[item.recorded.length - 1]).success).toBe(true);
      const out = await gradeWhy([new MockLLM('mock', item.recorded)], { names: NAMES, ctx: CTX, unit: item.unit, contextSentence: item.contextSentence, learnerForm: item.learnerForm, reason: item.reason, referenceExplanation: item.referenceExplanation });
      expect(out).toMatchObject({ ok: true, verdict: item.expect });
    });
  }
});

describe('transfer-grade@1 gold set (es)', () => {
  for (const item of transferGold.items) {
    it(item.id, async () => {
      expect(transferGrade.schema.safeParse(item.recorded).success).toBe(true);
      const out = await gradeTransferSentence([new MockLLM('mock', [item.recorded])], {
        names: NAMES,
        ctx: CTX,
        unit: item.unit as { form: string; function: string; register: 'neutral' },
        situation: item.situation,
        sentence: item.sentence,
        existingContexts: item.existingContexts,
        packTags: transferGold.packTags as Record<string, CoreErrorGroup>,
      });
      if (!out.ok) throw new Error(out.reason);
      expect(out.verdict).toBe(item.expect.verdict);
      const exp = item.expect as { forced?: string; errorTags?: string[] };
      if (exp.forced) expect(out.forcedFailReason).toBe(exp.forced);
      if (exp.errorTags) expect(out.errors.map((e) => e.tag)).toEqual(exp.errorTags);
    });
  }
});
