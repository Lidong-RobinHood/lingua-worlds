// `node tools/content-pipeline/src/library/build.ts <lang>` (pnpm content:library <lang>): writes the Library's trimmed
// reference data to packages/packs/<lang>/content/library/{grammar,words,meta}.json (UI_SPEC §3.17a, ADR-0049
// Proposed). Input: docs/curriculum/<lang>/{grammar,lexicon_slice,clusters,vocab_bands,cando}.json and
// shared/milestones.json — all project-authored (curriculum builder + research files); no third-party data.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadJson } from '../lib/curriculum.ts';
import { ROOT, curriculumFile, generatedDir, packDir } from '../lib/paths.ts';
import { cleanNote, levelBandsFor, trimCanDo, trimGrammar, trimWord } from './trim.ts';

/** docs/curriculum/schema.ts: meaning, exampleTranslation, notes, domains and cluster names are English. */
const NOTES_LANG = 'en';
type Rec = Record<string, unknown>;

const lang = process.argv[2] ?? '';
if (!/^[a-z]{2,3}$/.test(lang)) throw new Error('usage: build.ts <lang>');
const out = resolve(packDir(lang), 'content/library');
mkdirSync(out, { recursive: true });

const grammar = loadJson<{ items: Rec[] }>(curriculumFile(lang, 'grammar.json')).items;
const lexicon = loadJson<{ entries: Rec[] }>(curriculumFile(lang, 'lexicon_slice.json')).entries;
const clusters = loadJson<{ clusters: Rec[] }>(curriculumFile(lang, 'clusters.json')).clusters;
const bands = loadJson<{ bands: Rec[] }>(curriculumFile(lang, 'vocab_bands.json')).bands;
const canDos = loadJson<{ canDos: Rec[] }>(curriculumFile(lang, 'cando.json')).canDos;
const milestones = loadJson<Parameters<typeof levelBandsFor>[0]>(resolve(ROOT, 'docs/curriculum/shared/milestones.json'));

const byD = <T extends { d: number; id: string }>(a: T, b: T) => a.d - b.d || (a.id < b.id ? -1 : 1);
const write = (name: string, data: unknown) => writeFileSync(resolve(out, name), JSON.stringify(data) + '\n');
// learner check S2-3: section names in every app language (AI-drafted, generated/<lang>/library-clusters.json) and
// whether the grammar `form` is an English name (fr/es curriculum) rather than the target-language pattern (ja)
const namesFile = resolve(generatedDir(lang), 'library-clusters.json');
const names = existsSync(namesFile) ? (JSON.parse(readFileSync(namesFile, 'utf8')) as Record<string, unknown>) : {};
const nameGloss = (id: string, name: string) => {
  const n = names[id] as Record<string, string> | undefined;
  return n ? { nameGloss: { [NOTES_LANG]: name, ...n } } : {};
};
const meta = {
  notesLang: NOTES_LANG,
  levels: levelBandsFor(milestones, lang),
  clusters: clusters.map((c) => {
    const name = cleanNote(c.name) ?? String(c.id);
    return { id: String(c.id), name, ...nameGloss(String(c.id), name) };
  }),
  bands: bands.map((b) => ({ id: String(b.id), rankFrom: Number(b.rankFrom), rankTo: Number(b.rankTo) })),
  canDos: canDos.map(trimCanDo).sort(byD),
  ...(typeof names._formLang === 'string' ? { formLang: names._formLang } : {}),
};
// prerequisites outside the grammar list (e.g. a pronunciation target) have no Library page: links only to entries
const gramIds = new Set(grammar.map((x) => String(x.id)));
// learner check S2-3: a title in every app language for forms that carry English words (generated/<lang>/library-forms.json)
const formsFile = resolve(generatedDir(lang), 'library-forms.json');
const forms = existsSync(formsFile) ? (JSON.parse(readFileSync(formsFile, 'utf8')) as Record<string, Record<string, string>>) : {};
const g = grammar
  .map((x) => trimGrammar(x, NOTES_LANG))
  .map((x) => ({ ...x, prereqs: x.prereqs.filter((id) => gramIds.has(id)), ...(forms[x.id] ? { formGloss: { [NOTES_LANG]: x.form, ...forms[x.id] } } : {}) }))
  .sort(byD);
const w = lexicon.map(trimWord).sort(byD);
write('meta.json', meta);
write('grammar.json', g);
write('words.json', w);
console.log(`${lang}: ${g.length} grammar, ${w.length} words, ${meta.canDos.length} can-dos, levels ${meta.levels.map((l) => l.label).join(' ')}`);
