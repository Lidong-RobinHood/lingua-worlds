// ALGORITHMS §3.1 / ADR-0034: STT auto-grades only items on the pack's transcript-sensitive list; correct = the
// exact normalised target is present in the transcript. STT NEVER grades pronunciation (recognisers autocorrect
// learner errors). STT-graded recalls count toward mastery only after the per-pack accuracy check (STT_CHECK).
import { STT_CHECK } from '../config/defaults';
import type { Rng } from '../ports/platform';

export interface SpeechData {
  /** Unit ids or task ids (LANGUAGE_PACK_SPEC §3.4); empty until the M5 list is built. */
  transcriptSensitive: readonly string[];
}

export type SttGrade =
  | { route: 'stt'; correct: boolean; transcript: string }
  /** Not on the list: use typedConfirm or selfCompare; the transcript is only shown, never graded. */
  | { route: 'not-transcript-sensitive' };

export function isTranscriptSensitive(speech: SpeechData, ids: readonly string[]): boolean {
  return ids.some((id) => speech.transcriptSensitive.includes(id));
}

/**
 * Grades a spoken answer from its transcript. `ids` = the unit id and/or task id; `targets` = accepted answers;
 * `normalise` = the pack's normaliser. There is deliberately no pronunciation output.
 */
export function gradeByTranscript(input: { speech: SpeechData; ids: readonly string[]; targets: readonly string[]; transcript: string; normalise: (s: string) => string }): SttGrade {
  if (!isTranscriptSensitive(input.speech, input.ids)) return { route: 'not-transcript-sensitive' };
  const t = input.normalise(input.transcript);
  const correct = input.targets.some((target) => {
    const n = input.normalise(target);
    return n.length > 0 && t.includes(n);
  });
  return { route: 'stt', correct, transcript: input.transcript };
}

// ---------------------------------------------------------------- accuracy check (STT_CHECK)
/** DATA_MODEL settings `speech.sttCheck`: Record<packId, Record<providerId, {date, passed}>>. */
export const STT_CHECK_SETTINGS_KEY = 'speech.sttCheck';
export type SttCheckSetting = Record<string, Record<string, { date: string; passed: boolean }>>;

export function sttCheckPassed(setting: SttCheckSetting | undefined, packId: string, providerId: string): boolean {
  return setting?.[packId]?.[providerId]?.passed === true;
}

export interface SttCheckPrompt {
  itemId: string;
  /** true: say it correctly; false: say it with a deliberate error that changes the words (e.g. another verb). */
  sayCorrectly: boolean;
}

/** 40 prompts (20 correct, 20 deliberate errors) from the transcript-sensitive list, shuffled with the Rng. */
export function planSttCheck(speech: SpeechData, rng: Rng, cfg: { correctUtterances: number; wrongUtterances: number } = STT_CHECK): SttCheckPrompt[] {
  const ids = [...speech.transcriptSensitive];
  if (ids.length === 0) return [];
  const pick = (n: number, offset: number): string[] => Array.from({ length: n }, (_, i) => ids[(i + offset) % ids.length]!);
  const plan: SttCheckPrompt[] = [...pick(cfg.correctUtterances, 0).map((itemId) => ({ itemId, sayCorrectly: true })), ...pick(cfg.wrongUtterances, cfg.correctUtterances).map((itemId) => ({ itemId, sayCorrectly: false }))];
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [plan[i], plan[j]] = [plan[j]!, plan[i]!];
  }
  return plan;
}

export interface SttCheckResult {
  acceptCorrect: number;
  rejectWrong: number;
  passed: boolean;
  correctN: number;
  wrongN: number;
}

/** `accepted` = gradeByTranscript said correct. Passes only with the full sample and both thresholds. */
export function evaluateSttCheck(results: readonly { sayCorrectly: boolean; accepted: boolean }[], cfg: typeof STT_CHECK = STT_CHECK): SttCheckResult {
  const good = results.filter((r) => r.sayCorrectly);
  const bad = results.filter((r) => !r.sayCorrectly);
  const acceptCorrect = good.length ? good.filter((r) => r.accepted).length / good.length : 0;
  const rejectWrong = bad.length ? bad.filter((r) => !r.accepted).length / bad.length : 0;
  const passed = good.length >= cfg.correctUtterances && bad.length >= cfg.wrongUtterances && acceptCorrect >= cfg.acceptCorrect && rejectWrong >= cfg.rejectWrong;
  return { acceptCorrect, rejectWrong, passed, correctN: good.length, wrongN: bad.length };
}

export function recordSttCheck(setting: SttCheckSetting | undefined, packId: string, providerId: string, dayKey: string, passed: boolean): SttCheckSetting {
  const s = setting ?? {};
  return { ...s, [packId]: { ...(s[packId] ?? {}), [providerId]: { date: dayKey, passed } } };
}
