// PROMPTS §4–§6 client sides: why-probe grading (offline fallback = self-compare), transfer-sentence grading
// (n-gram copy check forces fail), more examples (target present, not a copy) and hook suggestions (phonetic
// check). All are pure orchestration over the LLM port; nothing here grants mastery on its own.
import { COPY_SIMILARITY, HOOK_PHONETIC_MIN } from '../config/defaults';
import type { LLM } from '../ports/providers';
import type { HooksSuggest, HooksSuggestInput, MoreExamples, MoreExamplesInput, TransferGrade, TransferGradeInput, WhyGrade, WhyGradeInput } from '../prompts/grading';
import { hooksSuggest, moreExamples, transferGrade, whyGrade } from '../prompts/grading';
import type { RunOpts } from '../prompts/runner';
import { runJsonPrompt } from '../prompts/runner';
import type { CoreErrorGroup, ErrorItem } from '../prompts/shared';
import type { PackTagMap } from '../prompts/validate';
import { cleanErrors, maxSimilarity, ngramSimilarity } from '../prompts/validate';

type Fail = { ok: false; reason: 'no-provider' | 'unavailable' | 'aborted' };

// ---------------------------------------------------------------- why-grade
export type WhyResult = { ok: true; verdict: WhyGrade['verdict']; grade: WhyGrade; providerId: string; promptId: string } | { ok: true; verdict: 'self'; referenceExplanation: string };

/** Offline / no provider / not available: show the reference explanation; the learner self-compares. */
export async function gradeWhy(chain: readonly LLM[], input: WhyGradeInput, opts: RunOpts = {}): Promise<WhyResult | Fail> {
  const out = await runJsonPrompt(chain, whyGrade, input, opts);
  if (out.ok) return { ok: true, verdict: out.value.verdict, grade: out.value, providerId: out.providerId, promptId: out.promptId };
  if (out.reason === 'aborted') return { ok: false, reason: 'aborted' };
  return { ok: true, verdict: 'self', referenceExplanation: input.referenceExplanation };
}

// ---------------------------------------------------------------- transfer-grade
export interface TransferResult {
  ok: true;
  grade: TransferGrade;
  /** Final verdict after client checks. */
  verdict: 'pass' | 'fail';
  similarity: number;
  forcedFailReason?: 'copied' | 'inconsistent';
  errors: (ErrorItem & { group: CoreErrorGroup })[];
  providerId: string;
  promptId: string;
}
export async function gradeTransferSentence(chain: readonly LLM[], input: Omit<TransferGradeInput, 'packTags'> & { packTags: PackTagMap }, opts: RunOpts = {}): Promise<TransferResult | Fail> {
  const out = await runJsonPrompt(chain, transferGrade, { ...input, packTags: Object.keys(input.packTags) }, opts);
  if (!out.ok) return { ok: false, reason: out.reason };
  const g = out.value;
  const similarity = maxSimilarity(input.sentence, input.existingContexts);
  // verdict = pass only if usesTarget && correct && registerFit != mismatch && !copied (PROMPTS §5).
  const consistent = g.usesTarget && g.correct && g.registerFit.fit !== 'mismatch' && !g.copied;
  let verdict: 'pass' | 'fail' = g.verdict === 'pass' && consistent ? 'pass' : 'fail';
  let forcedFailReason: TransferResult['forcedFailReason'];
  if (g.verdict === 'pass' && !consistent) forcedFailReason = 'inconsistent';
  if (similarity >= COPY_SIMILARITY) {
    if (verdict === 'pass') forcedFailReason = 'copied';
    verdict = 'fail';
  }
  return { ok: true, grade: g, verdict, similarity, ...(forcedFailReason ? { forcedFailReason } : {}), errors: cleanErrors(input.sentence, g.errors ?? [], input.packTags), providerId: out.providerId, promptId: out.promptId };
}

// ---------------------------------------------------------------- more-examples
export interface CheckedExample {
  text: string;
  register: MoreExamples['sentences'][number]['register'];
  situation: string;
  /** Always labelled in the UI. */
  label: 'ai-drafted';
}
export async function suggestMoreExamples(
  chain: readonly LLM[],
  input: MoreExamplesInput,
  /** `targetPresent` = the pack's check (normaliser + inflection engine) that the unit occurs in a sentence. */
  check: { targetPresent: (sentence: string) => boolean; maxChars: number },
  opts: RunOpts = {},
): Promise<{ ok: true; sentences: CheckedExample[]; heldOut: CheckedExample | null; providerId: string; promptId: string } | Fail> {
  const out = await runJsonPrompt(chain, moreExamples, input, opts);
  if (!out.ok) return { ok: false, reason: out.reason };
  const ok = out.value.sentences.filter((s) => {
    if (s.text.length === 0 || s.text.length > check.maxChars) return false;
    if (!check.targetPresent(s.text)) return false;
    return ngramSimilarity(s.text, input.firstSentence) < COPY_SIMILARITY;
  });
  const sentences = ok.map((s) => ({ ...s, label: 'ai-drafted' as const }));
  // The second sentence becomes the unit's held-out context (PROMPTS §5.1).
  return { ok: true, sentences, heldOut: sentences.length === 2 ? sentences[1]! : null, providerId: out.providerId, promptId: out.promptId };
}

// ---------------------------------------------------------------- hooks-suggest
export interface SuggestedHook {
  type: HooksSuggest['hooks'][number]['type'];
  text: string;
  keyword?: string;
  status: 'suggested';
}
export async function suggestHooks(
  chain: readonly LLM[],
  input: HooksSuggestInput,
  check: { blocklist: readonly string[]; maxLines: number; phoneticKey: (pronunciation: string) => string },
  opts: RunOpts = {},
): Promise<{ ok: true; hooks: SuggestedHook[]; providerId: string; promptId: string } | Fail> {
  const out = await runJsonPrompt(chain, hooksSuggest, input, opts);
  if (!out.ok) return { ok: false, reason: out.reason };
  const unitKey = check.phoneticKey(input.unit.pronunciation);
  const hooks = out.value.hooks.filter((h) => {
    if (h.text.split('\n').length > check.maxLines) return false;
    const low = h.text.toLowerCase();
    if (check.blocklist.some((b) => b && low.includes(b.toLowerCase()))) return false;
    if (h.type === 'keyword') {
      if (!h.keywordPronunciation) return false;
      return ngramSimilarity(check.phoneticKey(h.keywordPronunciation), unitKey, 2) >= HOOK_PHONETIC_MIN;
    }
    return true;
  });
  return { ok: true, hooks: hooks.map((h) => ({ type: h.type, text: h.text, ...(h.keyword ? { keyword: h.keyword } : {}), status: 'suggested' as const })), providerId: out.providerId, promptId: out.promptId };
}
