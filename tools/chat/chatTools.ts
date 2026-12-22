// `pnpm chat:check <lang>` and `pnpm chat:try <lang> <file>` (ADR-0102): run by tools/scripts/chat.mjs through Vite's SSR loader so the
// real engine (TypeScript, workspace packages) runs exactly as in the app. Reads `packages/packs/<lang>/content/threads/*.json`.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { LanguagePack } from '../../packages/core/src/ports/pack';
import { ChatEngine, ThreadLibrary, buildThreadIndex, checkThreads, type RawThreadFile, type ThreadLevel } from '../../packages/core/src/tutor/index';
import { seededRng } from '../../packages/core/src/util/rng';
import { threadFileSchema } from '../../packages/core/src/tutor/threadSchema';

const packs = import.meta.glob('../../packages/packs/*/src/index.ts') as Record<string, () => Promise<{ pack: LanguagePack }>>;

export async function loadLang(lang: string) {
  const mod = packs[`../../packages/packs/${lang}/src/index.ts`];
  if (!mod) throw new Error(`no pack "${lang}"`);
  const { pack } = await mod();
  const dir = resolve(import.meta.dirname, `../../packages/packs/${lang}/content/threads`);
  const files = existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
        .sort()
        .map((f) => {
          const raw = JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as RawThreadFile;
          return { file: f, raw, bytes: Buffer.byteLength(JSON.stringify(raw)) };
        })
    : [];
  const support: string[] = pack.manifest.supportLanguages ?? ['en', 'de', 'zh'];
  const data = await pack.chat!.load();
  return { pack, data, files, support };
}

export async function check(lang: string, fast = false): Promise<number> {
  const t0 = Date.now();
  const { pack, data, files, support } = await loadLang(lang);
  if (!files.length) {
    console.log(`${lang}: no thread files in content/threads`);
    return 0;
  }
  const schema: string[] = [];
  for (const f of files) {
    const r = threadFileSchema.safeParse(f.raw);
    if (!r.success) for (const i of r.error.issues.slice(0, 12)) schema.push(`${f.file}: ${i.path.join('.')}: ${i.message}`);
  }
  if (schema.length) {
    console.log(`${lang}: SCHEMA ERRORS (${schema.length})\n` + schema.map((s) => '  ' + s).join('\n'));
    return 1;
  }
  const rep = await checkThreads({ lang, data, pack: pack.text, support, files, fast });
  const s = rep.stats;
  console.log(`${lang}: ${s.files} files, ${s.threads} threads, ${s.steps} steps, ${s.lines} partner lines, ${s.examples} step examples, ${s.openerExamples} opener examples`);
  console.log('  sizes: ' + Object.entries(s.bytes).map(([f, b]) => `${f} ${(b / 1000).toFixed(1)} KB`).join(', '));
  const others = rep.errors.filter((e) => !e.startsWith('CONFUSION'));
  if (rep.confusions.length) {
    console.log(`\nCONFUSIONS (${rep.confusions.length}): a line that does not land on its own meaning`);
    for (const c of rep.confusions) console.log(`  ${c.where}\n    "${c.line}"\n    wanted ${c.wanted}  got ${c.got}${c.confidence !== undefined ? `  (${c.confidence})` : ''}`);
  } else console.log('\nconfusions: none (every example lands on its own meaning)');
  if (others.length) console.log(`\nERRORS (${others.length})\n` + others.map((e) => '  ' + e).join('\n'));
  if (rep.warnings.length) console.log(`\nwarnings (${rep.warnings.length})\n` + rep.warnings.slice(0, 40).map((e) => '  ' + e).join('\n') + (rep.warnings.length > 40 ? `\n  … ${rep.warnings.length - 40} more` : ''));
  console.log(`\n${rep.errors.length ? 'FAILED' : 'OK'}: ${rep.errors.length} errors, ${rep.warnings.length} warnings, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  return rep.errors.length ? 1 : 0;
}

/** A session file: learner lines, one per line; an empty line starts a new conversation; `# …` is a comment; `@level B1`, `@seed 4`, `@model` (as with a model chat). */
export async function trySession(lang: string, file: string): Promise<number> {
  const { pack, data, files, support } = await loadLang(lang);
  const lib = new ThreadLibrary(buildThreadIndex(lang, support, files), async (f) => files.find((x) => x.file === f)?.raw, 99);
  await lib.loadMany(files.map((f) => f.file));
  const text = readFileSync(resolve(file), 'utf8');
  const convs: { opts: string[]; lines: string[] }[] = [{ opts: [], lines: [] }];
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l) {
      if (convs[convs.length - 1]!.lines.length) convs.push({ opts: [], lines: [] });
    } else if (l.startsWith('#')) continue;
    else if (l.startsWith('@')) convs[convs.length - 1]!.opts.push(l.slice(1));
    else convs[convs.length - 1]!.lines.push(l);
  }
  let n = 0;
  for (const c of convs.filter((x) => x.lines.length)) {
    const seed = Number(c.opts.find((o) => o.startsWith('seed '))?.slice(5) ?? 3);
    const level = (c.opts.find((o) => o.startsWith('level '))?.slice(6) ?? 'A2') as ThreadLevel;
    const e = new ChatEngine(data, pack.text, seededRng(seed));
    e.attachThreads(lib);
    e.setLevel(level);
    console.log(`\n=== conversation ${++n} (seed ${seed}, level ${level}) ===`);
    for (const l of e.say()) console.log(`  P: ${l.text}`);
    for (const line of c.lines) {
      await e.prepare(line);
      console.log(`  L: ${line}`);
      const r = e.hear(line, c.opts.includes('model'));
      if (r.kind !== 'said') {
        console.log(`     (${r.kind})`);
        continue;
      }
      const t = r.turn;
      for (const l of t.lines) console.log(`  P: ${l.text}`);
      console.log(`     [${t.kind}${t.thread ? ` ${t.thread.id}/${t.thread.step}` : ''}${t.topic ? ` · ${t.topic}` : ''}]${t.ended ? ' (ended)' : ''}`);
      await Promise.all(e.nearFiles().map((f) => lib.load(f)));
      if (t.ended) break;
    }
  }
  return 0;
}
