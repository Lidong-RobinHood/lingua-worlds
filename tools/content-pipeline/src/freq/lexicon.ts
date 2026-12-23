// ADR-0078 words 1–4,000: frequency ranks (src/freq/ranks.ts, CC BY-SA 4.0) meet the curriculum lexicon.
//   node tools/content-pipeline/src/freq/lexicon.ts candidates <pack> [batchSize]
//     → generated/<pack>/lex-in-NN.json: the ranked lemmas the lexicon does not have yet ([rank, lemma, pos, forms]),
//       input for prompts/lexicon-entries.md (agents write generated/<pack>/lex-entries-NN.json)
//   node tools/content-pipeline/src/freq/lexicon.ts merge <pack>
//     → docs/curriculum/<pack>/lexicon_slice.json: existing entries get their S0 rank as the band source, the drafted
//       entries are added after the final verifier's lex-review-*.json corrections (schema-checked with the unmodified curriculum Zod); variety notes of the drafts go to
//       generated/<pack>/lexeme-notes.json and replace the word notes in packages/packs/<pack>/content/variety/notes.json.
// The pure parts are tested in test/freqLexicon.test.ts.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lexiconEntrySchema } from '../../../../packages/curriculum-schema/src/zod.ts';
import { curriculumFile, generatedDir, packDir } from '../lib/paths.ts';
import { foldAccentless, lemmaRanks, type FormRow, type LemmaMap } from './ranks.ts';

export interface Band {
  id: string;
  rankFrom: number;
  rankTo: number;
  difficultyWindow: [number, number];
  exitLabel: string;
}
export interface Draft {
  rank: number;
  lemma: string;
  pos: string;
  en: string;
  de: string;
  zh?: string;
  domain: string;
  register: { value: string; flags: string[] };
  transfer: { en: string; de: string; zh: string };
  active: boolean;
  variety: null | { variety: string; text: string; en: string; de: string; zh: string };
  keep: boolean;
  why?: string;
}

export interface Review {
  fixes?: { rank: number; lemma: string; set: Partial<Draft>; why?: string }[];
  drops?: { rank: number; lemma: string; why: string }[];
}

/** The final verifier's corrections (generated/<pack>/lex-review-*.json): replace fields, drop rows; never re-key a row. */
export function applyReview(drafts: readonly Draft[], reviews: readonly Review[]): { drafts: Draft[]; errors: string[] } {
  const out = drafts.map((d) => ({ ...d }));
  const errors: string[] = [];
  const find = (rank: number, lemma: string) => out.find((d) => d.rank === rank && d.lemma === lemma);
  for (const r of reviews) {
    for (const f of r.fixes ?? []) {
      const d = find(f.rank, f.lemma);
      if (!d) errors.push(`review fix for unknown row ${f.rank} ${f.lemma}`);
      else Object.assign(d, f.set, { rank: d.rank, lemma: d.lemma });
    }
    for (const x of r.drops ?? []) {
      const d = find(x.rank, x.lemma);
      if (!d) errors.push(`review drop for unknown row ${x.rank} ${x.lemma}`);
      else Object.assign(d, { keep: false, why: x.why });
    }
  }
  return { drafts: out, errors };
}

const S0_BASIS = 'S0 rank: wordfreq 3.1.1 lemma rank (CC BY-SA 4.0; packages/packs/es/content/freq/ranks.json, ADR-0078)';

/** The band a rank falls in, a difficulty interpolated inside the band window, and the band's CEFR exit label. */
export function bandOf(rank: number, bands: Band[]): { bandId: string; difficulty: number; cefr: string } {
  const b = bands.find((x) => rank >= x.rankFrom && rank <= x.rankTo) ?? bands[bands.length - 1]!;
  const [d0, d1] = b.difficultyWindow;
  const t = Math.min(1, Math.max(0, (rank - b.rankFrom) / (b.rankTo - b.rankFrom + 1)));
  return { bandId: b.id, difficulty: Math.round(d0 + t * (d1 - d0)), cefr: b.exitLabel.replace(/\+$/, '') };
}

const nounish = (p: string) => /^n[mf]?(pl)?$/.test(p);
const samePos = (a: string, b: string) => a === b || (nounish(a) && nounish(b));
const baseLemma = (l: string, pos: string) => (pos === 'v' && /[aeií]rse$/.test(l) ? l.slice(0, -2) : l).toLowerCase();

/** Existing entries ↔ ranked lemmas: lemma equal (reflexive verbs without -se) and part of speech compatible (all noun
 * codes count as one). Each existing entry takes the best-ranked row; unmatched rows are new lemmas. */
export function matchRanks<R extends { rank: number; lemma: string; pos: string }>(rows: R[], entries: { id: string; lemma: string; pos: string }[]): { matched: Record<string, number>; fresh: R[] } {
  const by = new Map<string, { id: string; pos: string }[]>();
  for (const e of entries) {
    const k = baseLemma(e.lemma, e.pos);
    by.set(k, [...(by.get(k) ?? []), { id: e.id, pos: e.pos }]);
  }
  const matched: Record<string, number> = {};
  const fresh: R[] = [];
  for (const r of [...rows].sort((a, b) => a.rank - b.rank)) {
    const hit = (by.get(r.lemma.toLowerCase()) ?? []).find((e) => samePos(e.pos, r.pos) && !(e.id in matched));
    if (hit) matched[hit.id] = r.rank;
    else if (!(by.get(r.lemma.toLowerCase()) ?? []).some((e) => samePos(e.pos, r.pos))) fresh.push(r);
  }
  return { matched, fresh };
}

/** A drafted entry as a curriculum LexiconEntry (AI-drafted, unreviewed). */
export function entryFromDraft(lang: string, d: Draft, bands: Band[], taken: Set<string>) {
  const b = bandOf(d.rank, bands);
  const plain = `${lang}.lexeme.${d.lemma}`;
  const id = taken.has(plain) ? `${plain}~${d.pos}` : plain;
  const band = bands.find((x) => x.id === b.bandId)!;
  return {
    id,
    lang,
    lemma: d.lemma,
    reading: null,
    ipa: null,
    pitchAccent: null,
    pos: d.pos,
    glosses: { en: d.en, de: d.de, ...(d.zh ? { zh: d.zh } : {}) },
    domain: d.domain,
    frequencyBand: { bandId: band.id, rankRange: [d.rank, d.rank] as [number, number], basis: S0_BASIS },
    register: { value: d.register.value, flags: d.register.flags },
    l1Transfer: { en: d.transfer.en, de: d.transfer.de, zh: d.transfer.zh },
    active: d.active,
    seed: false,
    difficulty: b.difficulty,
    cefr: b.cefr,
    sources: [{ file: 'packages/packs/es/content/freq/ranks.json', row: String(d.rank) }],
    verification: { status: 'ai-drafted', basis: 'lemma from the wordfreq S0 ranks (AI-drafted lemma map); glosses, domain, register, transfer flags, active tier and variety note drafted by an AI agent (prompts/lexicon-entries.md, ADR-0078); not checked against a dictionary' },
  };
}

const RANKS_SOURCE = /\/freq\/ranks\.json$/;

/** A rerun of the merge: entries drafted from the S0 ranks follow their (reviewed) draft — glosses, domain, register,
 * transfer, active — and a dropped draft removes its entry. Entries from the earlier slice are never touched. */
export function refreshFromDrafts<E extends ReturnType<typeof entryFromDraft>>(entries: readonly E[], drafts: readonly Draft[]): E[] {
  const out: E[] = [];
  for (const e of entries) {
    const d = RANKS_SOURCE.test(e.sources[0]?.file ?? '') ? drafts.find((x) => x.lemma === e.lemma && x.pos === e.pos) : undefined;
    if (!d) out.push(e);
    else if (d.keep)
      out.push({ ...e, glosses: { en: d.en, de: d.de, ...(d.zh ? { zh: d.zh } : {}) }, domain: d.domain, register: { value: d.register.value, flags: d.register.flags }, l1Transfer: { en: d.transfer.en, de: d.transfer.de, zh: d.transfer.zh }, active: d.active });
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [cmd, pack = ''] = process.argv.slice(2);
  const dir = generatedDir(pack);
  const lexFile = curriculumFile(pack, 'lexicon_slice.json');
  const lex = JSON.parse(readFileSync(lexFile, 'utf8')) as { entries: (ReturnType<typeof entryFromDraft> & Record<string, unknown>)[]; bands: string[]; count: number; activeCount: number } & Record<string, unknown>;
  const bands = (JSON.parse(readFileSync(curriculumFile(pack, 'vocab_bands.json'), 'utf8')) as { bands: Band[] }).bands;
  const src = JSON.parse(readFileSync(resolve(dir, 'freq-forms.json'), 'utf8')) as { forms: FormRow[] };
  const map: LemmaMap = {};
  for (const f of readdirSync(dir).filter((x) => /^freq-lemmas-\d+\.json$/.test(x)).sort()) Object.assign(map, JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as LemmaMap);
  const ranked = lemmaRanks(src.forms, foldAccentless(map), 4000).ranks;
  const m = matchRanks(ranked, lex.entries);
  if (cmd === 'candidates') {
    const size = Number(process.argv[4] ?? 400);
    let n = 0;
    for (let s = 0; s < m.fresh.length; s += size) {
      n++;
      writeFileSync(resolve(dir, `lex-in-${String(n).padStart(2, '0')}.json`), JSON.stringify(m.fresh.slice(s, s + size).map((r) => [r.rank, r.lemma, r.pos, r.forms.slice(0, 8)])) + '\n');
    }
    console.log(`${pack}: ${Object.keys(m.matched).length} existing entries ranked, ${m.fresh.length} new lemmas in ${n} batches`);
  } else if (cmd === 'merge') {
    const errors: string[] = [];
    const taken = new Set(lex.entries.map((e) => e.id));
    const raw = readdirSync(dir)
      .filter((x) => /^lex-entries-\d+\.json$/.test(x))
      .sort()
      .flatMap((f) => JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as Draft[]);
    const reviews = readdirSync(dir)
      .filter((x) => /^lex-review-[A-Z]+\.json$/.test(x))
      .map((f) => JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as Review);
    const reviewed = applyReview(raw, reviews);
    errors.push(...reviewed.errors);
    const drafts = reviewed.drafts;
    lex.entries = refreshFromDrafts(lex.entries, drafts);
    const notes: { itemId: string; variety: string; text: string; gloss: Record<string, string> }[] = [];
    const added = [];
    for (const d of drafts) {
      if (!d.keep) continue;
      // a rerun finds the drafts already in the lexicon: keep them, still collect their notes
      let e: { id: string } | undefined = lex.entries.find((x) => x.lemma === d.lemma && samePos(x.pos, d.pos)) ?? added.find((x) => x.lemma === d.lemma && samePos(x.pos, d.pos));
      if (!e) {
        const n = entryFromDraft(pack, d, bands, taken);
        taken.add(n.id);
        added.push(n);
        e = n;
      }
      if (d.variety && !notes.some((n) => n.itemId === e.id)) notes.push({ itemId: e.id, variety: d.variety.variety, text: d.variety.text, gloss: { en: d.variety.en, de: d.variety.de, zh: d.variety.zh } });
    }
    for (const e of lex.entries) {
      const r = m.matched[e.id];
      if (r) e.frequencyBand = { bandId: bandOf(r, bands).bandId, rankRange: [r, r], basis: S0_BASIS };
    }
    const entries = [...lex.entries, ...added];
    for (const e of entries) {
      const p = lexiconEntrySchema.strict().safeParse(e);
      if (!p.success) errors.push(`${e.id}: ${p.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    }
    if (errors.length) {
      console.error(errors.slice(0, 40).join('\n'));
      process.exit(1);
    }
    const usedBands = [...new Set(entries.map((e) => e.frequencyBand.bandId))].sort();
    writeFileSync(lexFile, JSON.stringify({ ...lex, slice: 'lemma ranks 1–4,000 (wordfreq S0, ADR-0078) plus the earlier A1–A2 slice; about 40 % active', bands: usedBands, count: entries.length, activeCount: entries.filter((e) => e.active).length, entries }, null, 2) + '\n');
    writeFileSync(resolve(dir, 'lexeme-notes.json'), JSON.stringify({ notes }, null, 1) + '\n');
    // the pack's variety notes (keyed by unit id; grammar notes come from content:grammar-merge): replace word notes
    const notesFile = resolve(packDir(pack), 'content/variety/notes.json');
    const ids = new Set(entries.map((e) => e.id));
    const all = (existsSync(notesFile) ? JSON.parse(readFileSync(notesFile, 'utf8')) : {}) as Record<string, unknown[]>;
    for (const k of Object.keys(all)) if (ids.has(k)) delete all[k];
    for (const { itemId, ...n } of notes) (all[itemId] ??= []).push(n);
    writeFileSync(notesFile, JSON.stringify(all, null, 1) + '\n');
    console.log(`${pack}: +${added.length} entries (${added.filter((e) => e.active).length} active), ${Object.keys(m.matched).length} existing ranked, ${notes.length} variety notes; lexicon ${entries.length}`);
  } else throw new Error('usage: lexicon.ts candidates|merge <pack> [batchSize]');
}
