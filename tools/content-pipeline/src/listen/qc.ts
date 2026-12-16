// Listening exercises (ADR-0072): QC and assembly of the AI-drafted near-miss meanings and scene questions.
// Pure (no file access) so the rules are unit-tested. Authoring files: generated/<pack>/listen-mean-NN.json
// ({contextId, unitId, wrong: [{en,de,zh}×2]}) and generated/<pack>/listen-scenes.json ({sceneId, questions[3]}).
type Glosses = Record<string, string>;
export interface MeanSrc {
  contextId: string;
  unitId: string;
  wrong: Glosses[];
}
export type QuestionSrc =
  | { format: 'choice'; q: Glosses; options: Glosses[]; answer: number }
  | { format: 'typed'; q: Glosses; accept: Record<string, string[]>; tl?: string[] }
  | { format: 'tl-choice'; q: string; options: string[]; answer: number };
export interface SceneSrc {
  sceneId: string;
  questions: QuestionSrc[];
}
export interface Finding {
  code: string;
  at: string;
  detail?: string;
}
const fold = (s: string) => s.trim().toLowerCase();

export function qcListen(i: { meaning: MeanSrc[]; scenes: SceneSrc[]; langs: readonly string[]; contexts: ReadonlyMap<string, { unitIds: string[]; gloss: Glosses }>; sceneIds: ReadonlySet<string> }): Finding[] {
  const out: Finding[] = [];
  const seen = new Set<string>();
  for (const m of i.meaning) {
    if (seen.has(m.contextId)) out.push({ code: 'dup', at: m.contextId });
    seen.add(m.contextId);
    const c = i.contexts.get(m.contextId);
    if (!c) {
      out.push({ code: 'context', at: m.contextId, detail: 'no such context' });
      continue;
    }
    if (!c.unitIds.includes(m.unitId)) out.push({ code: 'unit', at: m.contextId, detail: m.unitId });
    if (m.wrong.length !== 2) out.push({ code: 'wrong-count', at: m.contextId });
    for (const l of i.langs) {
      const right = c.gloss[l];
      const opts = m.wrong.map((w) => w[l]);
      if (opts.some((o) => !o?.trim())) out.push({ code: 'lang', at: m.contextId, detail: l });
      else if (right && opts.some((o) => fold(o!) === fold(right))) out.push({ code: 'same-as-right', at: m.contextId, detail: l });
      else if (opts.length === 2 && fold(opts[0]!) === fold(opts[1]!)) out.push({ code: 'same-options', at: m.contextId, detail: l });
    }
  }
  for (const s of i.scenes) {
    if (!i.sceneIds.has(s.sceneId)) out.push({ code: 'scene', at: s.sceneId, detail: 'no such scene' });
    s.questions.forEach((q, k) => {
      const at = `${s.sceneId}.${k}`;
      if (q.format === 'tl-choice') {
        if (!q.q.trim() || q.options.length !== 3 || new Set(q.options.map(fold)).size !== 3) out.push({ code: 'question', at });
        if (!(q.answer >= 0 && q.answer < 3)) out.push({ code: 'answer', at });
        return;
      }
      for (const l of i.langs) if (!q.q[l]?.trim()) out.push({ code: 'lang', at, detail: l });
      if (q.format === 'typed') {
        for (const l of i.langs) if (!(q.accept[l]?.length && q.accept[l]!.every((a) => a.trim()))) out.push({ code: 'accept', at, detail: l });
        if (q.tl && !(q.tl.length && q.tl.every((a) => a.trim()))) out.push({ code: 'tl', at });
        return;
      }
      if (q.options.length !== 3 || !(q.answer >= 0 && q.answer < 3)) out.push({ code: 'answer', at });
      for (const l of i.langs) if (new Set(q.options.map((o) => fold(o[l] ?? ''))).size !== 3 || q.options.some((o) => !o[l]?.trim())) out.push({ code: 'options', at, detail: l });
    });
  }
  return out;
}

/** The pack file: meaning items keep only the support languages; scenes keep their questions as authored. */
export function assembleListen(meaning: MeanSrc[], scenes: SceneSrc[], langs: readonly string[]) {
  const pick = (g: Glosses) => Object.fromEntries(langs.filter((l) => g[l]).map((l) => [l, g[l]!]));
  return { meaning: meaning.map((m) => ({ contextId: m.contextId, unitId: m.unitId, wrong: m.wrong.map(pick) })), scenes };
}
