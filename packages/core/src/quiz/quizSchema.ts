// LANGUAGE_PACK_SPEC §3.17g (ADR-0061): the Zod schema of a pack's grammar quiz and the cross-checks a pack test and
// `check:packs` run (`checkPackQuiz`). Imported by pack tests and tools only (`@lw/core/quiz-schema`) — the app never
// loads Zod for it. Generic: unit ids, app languages and the minimum per type come from the caller.
import { z } from 'zod';
import { QUIZ_TYPES, type PackQuiz, type PackQuizItem } from './Quiz';

const gloss = z.record(z.string().min(1));
const text = z.string().min(1);
const base = { id: z.string().regex(/^[a-z-]+\.quiz\.[a-z0-9.-]+$/), unitId: text, explain: gloss, review: z.enum(['ai-draft', 'approved']) };
const gap = { before: z.string(), after: z.string(), options: z.array(text).min(2).max(4), answer: z.number().int().min(0), notes: z.array(gloss).optional() };
const inRange = (x: { options: string[]; answer: number }) => x.answer < x.options.length;

export const packQuizItemSchema = z.union([
  z.object({ ...base, ...gap, type: z.literal('choose'), options: z.array(text).min(3).max(4), notes: z.array(gloss) }).strict().refine(inRange, 'answer out of range'),
  z.object({ ...base, ...gap, type: z.literal('nuance'), options: z.array(text).min(2).max(3), situation: gloss }).strict().refine(inRange, 'answer out of range'),
  z.object({ ...base, ...gap, type: z.literal('particle'), options: z.array(text).min(3).max(4) }).strict().refine(inRange, 'answer out of range'),
  z.object({ ...base, type: z.literal('order'), before: z.string(), after: z.string(), pieces: z.array(text).length(4), star: z.number().int().min(0).max(3) }).strict(),
  z
    .object({ ...base, type: z.literal('mistake'), parts: z.array(text).min(3), wrong: z.number().int().min(0), fix: text })
    .strict()
    .refine((x) => x.wrong < x.parts.length, 'wrong out of range'),
]);
export const packQuizSchema = z.object({ join: z.string(), items: z.array(packQuizItemSchema) }).strict();

const key = (s: string) => s.normalize('NFC').trim().toLowerCase();

/** Cross-checks beyond the shape; returns one message per problem (empty = fine). */
export function checkPackQuiz(q: PackQuiz, o: { packId: string; unitIds: ReadonlySet<string>; langs: readonly string[]; minPerType: number }): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const glossOk = (g: Record<string, string> | undefined) => !!g && o.langs.every((l) => !!g[l]?.trim());
  for (const it of q.items as PackQuizItem[]) {
    const at = `${it.id}:`;
    if (ids.has(it.id)) out.push(`${at} duplicate id`);
    ids.add(it.id);
    if (!it.id.startsWith(`${o.packId}.quiz.`)) out.push(`${at} id must start with ${o.packId}.quiz.`);
    if (!o.unitIds.has(it.unitId)) out.push(`${at} unknown unit ${it.unitId}`);
    if (!glossOk(it.explain)) out.push(`${at} explanation needs ${o.langs.join(', ')}`);
    if (it.type === 'order' || it.type === 'mistake') {
      const list = it.type === 'order' ? it.pieces : it.parts;
      if (new Set(list.map(key)).size !== list.length && it.type === 'order') out.push(`${at} duplicate pieces`);
      if (it.type === 'mistake' && key(it.fix) === key(it.parts[it.wrong] ?? '')) out.push(`${at} the fix equals the wrong part`);
      continue;
    }
    if (new Set(it.options.map(key)).size !== it.options.length) out.push(`${at} duplicate options`);
    if (it.type === 'choose' && it.notes.length !== it.options.length) out.push(`${at} needs one note per option`);
    if (it.notes?.some((n) => !glossOk(n))) out.push(`${at} notes need ${o.langs.join(', ')}`);
    if (it.type === 'nuance' && !glossOk(it.situation)) out.push(`${at} situation needs ${o.langs.join(', ')}`);
  }
  for (const t of QUIZ_TYPES) {
    const n = q.items.filter((it) => it.type === t).length;
    if (n < o.minPerType) out.push(`${t}: ${n} < ${o.minPerType} items`);
  }
  return out;
}
