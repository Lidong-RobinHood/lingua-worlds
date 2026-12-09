// `pnpm check:packs <id>`, both tiers: the grammar quiz (LANGUAGE_PACK_SPEC §3.17g capability `quiz`, ADR-0061).
// Optional until a pack ships content/quiz/quiz.json; then: ≥ 6 items of each of the five types with pack ids, every
// item on a known grammar unit, explanations (and choose notes / nuance situations) in every app language, distinct
// near-miss options with one note per option on `choose`, indices in range, a review label on everything.
// (The Zod schema and the checker golden fixtures run in the pack's quiz.golden.test.ts.)
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TYPES = ['choose', 'nuance', 'order', 'particle', 'mistake'];

export function quizChecks(dir, id, check) {
  const file = resolve(dir, 'quiz/quiz.json');
  if (!existsSync(file)) return;
  const q = JSON.parse(readFileSync(file, 'utf8'));
  const items = q.items ?? [];
  // the app languages come from the UI catalogs (apps/web/src/i18n/index.ts UI_LANGS)
  const ui = readFileSync(resolve(dir, '../../../../apps/web/src/i18n/index.ts'), 'utf8').match(/UI_LANGS\s*=\s*(\[[^\]]*\])/)?.[1];
  const langs = JSON.parse((ui ?? '[]').replace(/'/g, '"'));
  const units = JSON.parse(readFileSync(resolve(dir, 'seed/units.json'), 'utf8'));
  const grammar = new Set(units.filter((u) => u.kind === 'grammar').map((u) => u.id));
  const counts = TYPES.map((t) => `${items.filter((it) => it.type === t).length} ${t}`).join(', ');
  check('quiz: ≥ 6 items of each type (choose, nuance, order, particle, mistake)', typeof q.join === 'string' && TYPES.every((t) => items.filter((it) => it.type === t).length >= 6), counts);
  const ids = items.map((it) => it.id);
  check(`quiz: unique ids ${id}.quiz.*, every item on a grammar unit of the pack`, new Set(ids).size === ids.length && ids.every((x) => x?.startsWith(`${id}.quiz.`)) && items.every((it) => grammar.has(it.unitId)), items.filter((it) => !grammar.has(it.unitId)).map((it) => it.id).join(', '));
  const worded = (g) => !!g && langs.length > 0 && langs.every((l) => !!g[l]?.trim());
  const badText = items.filter((it) => !worded(it.explain) || (it.type === 'nuance' && !worded(it.situation)) || (it.notes ?? []).some((n) => !worded(n)));
  check(`quiz: explanations, notes and situations worded in ${langs.join(', ')}`, badText.length === 0, badText.map((it) => it.id).join(', '));
  const key = (s) => String(s).normalize('NFC').trim().toLowerCase();
  const badShape = items.filter((it) => {
    if (it.type === 'order') return it.pieces?.length !== 4 || !(it.star >= 0 && it.star < 4) || new Set(it.pieces.map(key)).size !== 4;
    if (it.type === 'mistake') return !(it.parts?.length >= 3) || !(it.wrong >= 0 && it.wrong < it.parts.length) || !it.fix || key(it.fix) === key(it.parts[it.wrong]);
    const n = it.options?.length ?? 0;
    const range = it.type === 'nuance' ? n >= 2 && n <= 3 : n >= 3 && n <= 4;
    return !range || !(it.answer >= 0 && it.answer < n) || new Set(it.options.map(key)).size !== n || (it.type === 'choose' && it.notes?.length !== n);
  });
  check('quiz: distinct near-miss options (one note per option on choose), 4 pieces with a ★, a mistake with its fix', badShape.length === 0, badShape.map((it) => it.id).join(', '));
  const drafts = items.filter((it) => it.review === 'ai-draft').length;
  check('quiz: review label on every item (ai-draft until a native check, then approved)', items.every((it) => ['ai-draft', 'approved'].includes(it.review)), `${drafts} of ${items.length} AI-drafted, awaiting a native check`);
}
