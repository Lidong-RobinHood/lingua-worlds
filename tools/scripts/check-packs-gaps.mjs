// check:packs gap shape (ADR-0062, CONTENT_PIPELINE §4 Q3): no cloze gap starts or ends with punctuation or quotes and
// none runs across a sentence end. Same rule as the pipeline's Q3 `gapShape` (blockers only; its warnings stay in the
// QC report).
import { gapShape } from '../content-pipeline/src/qc/checks.ts';

/** @returns {[string, boolean, string]} name, ok, detail */
export function gapShapeCheck(contexts) {
  const bad = contexts.filter((c) => c.json?.targetSpan && gapShape(c.text, c.json.targetSpan).blockers.length);
  const warned = contexts.filter((c) => c.json?.targetSpan && gapShape(c.text, c.json.targetSpan).warnings.length).length;
  const eg = bad[0] ? `, e.g. ${bad[0].id} "${bad[0].text.slice(...bad[0].json.targetSpan)}"` : '';
  return ['cloze gaps: no edge punctuation, no sentence end inside (Q3 gap shape)', bad.length === 0, bad.length ? `${bad.length} gaps${eg}` : `${contexts.length} gaps, ${warned} with a warning (digit, name or ≥ 3 words)`];
}
