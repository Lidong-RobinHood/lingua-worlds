// Library data trimmer (UI_SPEC §3.17a, ADR-0049 Proposed): keeps only the fields the Library shows from the
// project-authored curriculum JSON (docs/curriculum/<lang>/*.json; no third-party data). Pure functions; the CLI is
// build.ts. Output shapes = core `PackLibrary` parts.
type Rec = Record<string, unknown>;

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

/** "en, de, zh" → "English, German and Chinese" (names in the notes language, from Intl; no language list here). */
function groupName(codes: string[], notesLang: string): string {
  const names = new Intl.DisplayNames([notesLang], { type: 'language' });
  const n = codes.map((c) => names.of(c.toLowerCase()) ?? c);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0]!;
}

/**
 * Curriculum learner-group tags ("[all] …", "[EN/DE] …") are internal: "[all]" is dropped, a language tag becomes
 * "English and German speakers: …". Phonetic brackets ("[sis]", "[eː]") are not tags and stay.
 */
function untag(s: string, notesLang: string): string {
  const out = s
    .replace(/\[all\]\s*/g, '')
    .replace(/\[((?:[A-Z]{2})(?:\/[A-Z]{2})*)\]\s*/g, (_m, codes: string) => `${groupName(codes.split('/'), notesLang)} speakers: `)
    // abbreviated languages in "vs EN/DE: …", "in EN" and a trailing "(EN)" are spelled out too
    .replace(/\b(vs|in) ((?:[A-Z]{2})(?:\/[A-Z]{2})*)\b/g, (_m, w: string, codes: string) => `${w} ${groupName(codes.split('/'), notesLang)}`)
    .replace(/\s*\(((?:[A-Z]{2})(?:\/[A-Z]{2})*)\)$/, '');
  return /^\[all\]/.test(s) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}

/**
 * Research-file references ("(W17 §3.3)"), learner-group tags and the default-off cross-language contrast module are
 * not learner copy. `notesLang`: language of the curriculum notes (schema: English).
 */
export function cleanNote(v: unknown, notesLang = 'en'): string | undefined {
  const s = str(v);
  if (!s) return undefined;
  const out = untag(
    s
      .replace(/\s*(?:—\s*)?[A-Z]{2}<->[A-Z]{2} \(optional module, default off\):.*$/, '')
      .replace(/\s*\(W\d+[^)]*\)/g, '')
      .replace(/\s+in W\d+(?: [A-Z]-[A-Z])?$/, '')
      .trim(),
    notesLang,
  ).trim();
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
  const error = cleanNote(g.commonError, notesLang);
  const contrast = cleanNote(g.contrastNote, notesLang);
  const confusedWith = cleanNote(g.confusedWith, notesLang);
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
