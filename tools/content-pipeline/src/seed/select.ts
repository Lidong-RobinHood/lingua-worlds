// `node tools/content-pipeline/src/seed/select.ts <pack>` → packages/packs/<pack>/content/seed/slice.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { grammarOf, lexiconOf } from '../lib/curriculum.ts';
import { packDir } from '../lib/paths.ts';
import { pickAllLexemes, pickFixtureLexemes, pickGrammar, pickSeedLexemes } from './selectSlice.ts';
import { SEED_SLICES } from './slices.ts';

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (!def) throw new Error(`no seed slice for pack "${pack}"`);
const grammar = grammarOf(def.lang);
const lex = lexiconOf(def.lang);
const prefer = def.grammar.preferClusters;
const g = pickGrammar(grammar, { ...def.grammar, ...(prefer ? { preferIds: (it) => prefer.includes(it.clusterId ?? '') } : {}) });
const byId = new Map(lex.entries.map((e) => [e.id, e]));
const out = resolve(packDir(pack), 'content/seed');
const earlier = existsSync(resolve(out, 'slice.json')) ? (JSON.parse(readFileSync(resolve(out, 'slice.json'), 'utf8')) as { lexemes: string[] }).lexemes : [];
const l =
  def.lexemes.from === 'seedList'
    ? pickSeedLexemes(lex.seedList, byId, def.lexemes.count)
    : def.lexemes.from === 'all'
      ? pickAllLexemes(lex.entries, earlier, def.lexemes.excludeDomains)
      : pickFixtureLexemes(lex.entries, def.lexemes.count, def.lexemes.excludeDomains);
mkdirSync(out, { recursive: true });
writeFileSync(resolve(out, 'slice.json'), JSON.stringify({ sliceId: def.sliceId, grammar: g, lexemes: l }, null, 1) + '\n');
console.log(`${def.sliceId}: ${g.length} grammar + ${l.length} lexemes`);
