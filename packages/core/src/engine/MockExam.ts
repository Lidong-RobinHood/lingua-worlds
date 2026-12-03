// UI_SPEC §3.15 Mock-Exam room (M6; ADR-0005, ADR-0041): a small practice mock from the pack's seed content.
// Multiple choice exists ONLY here (golden rule 6): every answer is a 'mock' event (learner model weight 0.3, no rating,
// never mastery-eligible), so FSRS and mastery are untouched. Held-out contexts are never used (they stay unseen for
// mastery transfers and audits). Framework-shaped sets (LANGUAGE_PACK_SPEC §3.18 `mockExamSets`) wait for the owner's
// manual check of the official sample papers (F-34), so this mock does not imitate any exam format. Pure.
import { EVIDENCE_WEIGHT } from '../config/defaults';
import type { ReviewEvent } from '../model/events';
import type { ContentContextRow, ContentUnitRow } from '../model/rows';
import type { Rng } from '../ports/platform';

export const MOCK_ITEMS = 10;
export const MOCK_OPTIONS = 4;
/** blanks longer than this make poor options (seed clozes can blank half a sentence). */
export const MOCK_MAX_SPAN = 24;
/** optional time limit of a timed "practice raid" (seconds per item). */
export const MOCK_SEC_PER_ITEM = 45;

export type MockSection = 'words' | 'grammar';

export interface MockItem {
  id: string;
  unitId: string;
  contextId: string;
  section: MockSection;
  before: string;
  after: string;
  answer: string;
  options: string[];
}

function shuffled<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const spanOf = (c: ContentContextRow): [number, number] | undefined => {
  const s = (c.json as { targetSpan?: [number, number] } | undefined)?.targetSpan;
  return s && s[1] > s[0] && s[1] <= c.text.length ? s : undefined;
};
const key = (s: string) => s.normalize('NFC').trim().toLowerCase();
const sectionOf = (kind: string): MockSection => (kind === 'grammar' ? 'grammar' : 'words');

/**
 * Builds up to `n` items over the units the learner has met (cards exist). Each item blanks the target span of one
 * practice context; the options are the answer plus 3 target spans of other units of the same section, closest in
 * length first (ties by rng). Items without 3 distinct distractors are skipped.
 */
export function buildPracticeMock(i: { units: readonly ContentUnitRow[]; contexts: readonly ContentContextRow[]; metUnitIds: ReadonlySet<string>; rng: Rng; n?: number }): MockItem[] {
  const n = i.n ?? MOCK_ITEMS;
  const kindOf = new Map(i.units.map((u) => [u.id, u.kind]));
  const usable = i.contexts.filter((c) => !c.heldOut && c.unitIds.length > 0 && kindOf.has(c.unitIds[0]!) && spanOf(c) !== undefined);
  const pool = usable.map((c) => {
    const [a, b] = spanOf(c)!;
    return { c, unitId: c.unitIds[0]!, section: sectionOf(kindOf.get(c.unitIds[0]!)!), answer: c.text.slice(a, b), a, b };
  });
  const candidates = shuffled(
    pool.filter((p) => i.metUnitIds.has(p.unitId) && p.answer.trim().length > 0 && p.b - p.a <= MOCK_MAX_SPAN),
    i.rng,
  );
  const out: MockItem[] = [];
  const usedUnits = new Set<string>();
  for (const p of candidates) {
    if (out.length >= n) break;
    if (usedUnits.has(p.unitId)) continue;
    const seen = new Set([key(p.answer)]);
    const others = shuffled(
      pool.filter((o) => o.section === p.section && o.unitId !== p.unitId && o.b - o.a <= MOCK_MAX_SPAN),
      i.rng,
    ).sort((x, y) => Math.abs(x.answer.length - p.answer.length) - Math.abs(y.answer.length - p.answer.length));
    const distractors: string[] = [];
    for (const o of others) {
      if (distractors.length >= MOCK_OPTIONS - 1) break;
      const k = key(o.answer);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      distractors.push(o.answer.trim());
    }
    if (distractors.length < MOCK_OPTIONS - 1) continue;
    usedUnits.add(p.unitId);
    out.push({ id: `${p.c.id}`, unitId: p.unitId, contextId: p.c.id, section: p.section, before: p.c.text.slice(0, p.a), after: p.c.text.slice(p.b), answer: p.answer.trim(), options: shuffled([p.answer.trim(), ...distractors], i.rng) });
  }
  return out;
}

/** The append-only evidence of one mock answer: kind 'mock', weight 0.3, no rating, never mastery-eligible (ADR-0005). */
export function mockEvent(i: { id: string; profileId: string; lang: string; ts: number; dayKey: string; sessionId: string; deviceId: string; item: MockItem; choice: string; rtMs: number; schedulerVersion: string }): ReviewEvent {
  return {
    id: i.id,
    profileId: i.profileId,
    lang: i.lang,
    ts: i.ts,
    dayKey: i.dayKey,
    sessionId: i.sessionId,
    deviceId: i.deviceId,
    kind: 'mock',
    unitId: i.item.unitId,
    facet: 'R',
    taskType: 'core.assess.mock_section',
    contextId: i.item.contextId,
    mode: 'screen',
    taskFormat: 'choice',
    response: { choiceId: i.choice },
    correct: i.choice === i.item.answer,
    rtMs: i.rtMs,
    evidenceWeight: EVIDENCE_WEIGHT.mock,
    masteryEligible: false,
    schedulerVersion: i.schedulerVersion,
  };
}

/** Result as a small skill map: right / asked per section. */
export function mockResult(answers: readonly { item: MockItem; choice: string | null }[]): Record<MockSection, { right: number; asked: number }> {
  const out: Record<MockSection, { right: number; asked: number }> = { words: { right: 0, asked: 0 }, grammar: { right: 0, asked: 0 } };
  for (const a of answers) {
    out[a.item.section].asked++;
    if (a.choice === a.item.answer) out[a.item.section].right++;
  }
  return out;
}
