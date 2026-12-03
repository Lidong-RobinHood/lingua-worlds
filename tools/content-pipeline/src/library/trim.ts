// Library data trimmer (UI_SPEC §3.17a, ADR-0049 Proposed): keeps only the fields the Library shows from the
// project-authored curriculum JSON (docs/curriculum/<lang>/*.json; no third-party data). Pure functions; the CLI is
// build.ts. Output shapes = core `PackLibrary` parts.
type Rec = Record<string, unknown>;

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

/** Research-file references ("(W17 §3.3)") and the default-off cross-language contrast module are not learner copy. */
export function cleanNote(v: unknown): string | undefined {
  const s = str(v);
  if (!s) return undefined;
  const out = s
    .replace(/\s*(?:—\s*)?[A-Z]{2}<->[A-Z]{2} \(optional module, default off\):.*$/, '')
    .replace(/\s*\(W\d+[^)]*\)/g, '')
    .trim();
  return out || undefined;
}

/** Level bands: the most specific framework (fewest languages) listing this language, labels by attainment point. */
export function levelBandsFor(milestones: { frameworks: { id: string; langs: string[]; labels: { code: string; point: number }[] }[] }, lang: string): { label: string; upTo: number }[] {
  const fw = milestones.frameworks.filter((f) => f.langs.includes(lang)).sort((a, b) => a.langs.length - b.langs.length)[0];
  if (!fw) throw new Error(`no framework lists ${lang}`);
  return [...fw.labels].sort((a, b) => a.point - b.point).map((l) => ({ label: l.code, upTo: l.point }));
}

const reg = (r: unknown): { register?: string } => {
  const v = (r as { value?: string } | null | undefined)?.value;
  return v && v !== 'neutral' ? { register: v } : {};
};
const review = (r: Rec): { review?: string } => {
  const s = (r.verification as { status?: string } | undefined)?.status;
  return s ? { review: s } : {};
};

/** `notesLang`: the language of the curriculum's meaning, translation and notes (schema: English). */
export function trimGrammar(g: Rec, notesLang: string) {
  const gloss = { ...((g.glosses as Record<string, string> | undefined) ?? {}) };
  const meaning = str(g.meaning);
  if (meaning && !gloss[notesLang]) gloss[notesLang] = meaning;
  const example = str(g.examplePattern);
  const tr = str(g.exampleTranslation);
  const error = cleanNote(g.commonError);
  const contrast = cleanNote(g.contrastNote);
  const confusedWith = str(g.confusedWith);
  return {
    id: String(g.id),
    clusterId: String(g.clusterId ?? ''),
    form: String(g.form),
    gloss,
    d: Number(g.difficulty),
    ...(example ? { example } : {}),
    ...(example && tr ? { exampleGloss: { [notesLang]: tr } } : {}),
    ...(error ? { error } : {}),
    ...(contrast ? { contrast } : {}),
    ...(confusedWith ? { confusedWith } : {}),
    prereqs: ((g.prereqs as string[] | undefined) ?? []).filter((x) => typeof x === 'string'),
    ...reg(g.register),
    ...review(g),
  };
}

export function trimWord(w: Rec) {
  const reading = str(w.reading);
  const ff = Object.entries((w.l1Transfer as Record<string, string> | undefined) ?? {})
    .filter(([, v]) => v === 'false-friend')
    .map(([k]) => k);
  return {
    id: String(w.id),
    lemma: String(w.lemma),
    ...(reading && reading !== w.lemma ? { reading } : {}),
    pos: String(w.pos ?? ''),
    gloss: { ...((w.glosses as Record<string, string> | undefined) ?? {}) },
    domain: cleanNote(w.domain) ?? '',
    band: String((w.frequencyBand as { bandId?: string } | undefined)?.bandId ?? ''),
    d: Number(w.difficulty),
    ...reg(w.register),
    active: w.active === true,
    ...(ff.length ? { falseFriendFor: ff } : {}),
    ...review(w),
  };
}

export function trimCanDo(c: Rec) {
  const req = (c.requires as { grammar?: string[] } | undefined) ?? {};
  return { id: String(c.id), level: String(c.level), skill: String(c.skill), text: { ...((c.text as Record<string, string> | undefined) ?? {}) }, d: Number(c.difficulty), grammar: req.grammar ?? [] };
}
