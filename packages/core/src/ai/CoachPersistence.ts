// PROMPTS §2 step 4 and §3.2: the writing coach and the conversation report propose error-bank entries; this folds
// them through ALGORITHMS §13 `addError` so repeats inside one piece count up, and collects the error-cloze user
// units to create (ids prefixed `u.`, DATA_MODEL §3.2). Pure; the caller writes the rows.
import { addError } from '../engine/ErrorBank';
import type { ErrorGroupMap } from '../engine/ErrorBank';
import type { ErrorBankRow, UserUnitRow } from '../model/rows';
import type { ErrorTaxonomy } from '../ports/pack';
import type { PackTagMap } from '../prompts/validate';
import type { ErrorBankProposal } from './WritingCoach';

/** Pack taxonomy (LANGUAGE_PACK_SPEC §3.12) → tag → core group, for prompts and the error bank. */
export function packTagMap(errors: ErrorTaxonomy | undefined): PackTagMap {
  return Object.fromEntries(Object.entries(errors?.tags ?? {}).map(([tag, v]) => [tag, v.group]));
}

export interface ErrorBankWrites {
  /** Changed or new rows (one per id). */
  rows: ErrorBankRow[];
  clozes: UserUnitRow[];
  /** Proposals stored ("N items added to your practice"). */
  added: number;
}

export function errorBankWrites(proposals: readonly ErrorBankProposal[], existing: readonly ErrorBankRow[], ctx: { now: number; profileId: string; newId: () => string; groupMap: ErrorGroupMap }): ErrorBankWrites {
  let current = [...existing];
  const changed = new Map<string, ErrorBankRow>();
  const clozes: UserUnitRow[] = [];
  for (const p of proposals) {
    const res = addError({ tag: p.tag, original: p.original, corrected: p.corrected, explanation: p.explanation, source: p.source }, current, { now: ctx.now, id: ctx.newId(), profileId: ctx.profileId, clozeUnitId: `u.${ctx.newId()}`, groupMap: ctx.groupMap, fallbackGroup: p.category });
    current = res.created ? [...current, res.row] : current.map((r) => (r.id === res.row.id ? res.row : r));
    changed.set(res.row.id, res.row);
    if (res.errorCloze) clozes.push({ id: res.errorCloze.unitId, profileId: ctx.profileId, kind: 'errorCloze', json: res.errorCloze, createdAt: ctx.now, updatedAt: ctx.now });
  }
  return { rows: [...changed.values()], clozes, added: proposals.length };
}
