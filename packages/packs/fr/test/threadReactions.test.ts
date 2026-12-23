// ADR-0105 round 2 (coordinator rule, 22 Dec 2026): the calm gate must not flatten a reaction that was written for exactly this answer.
// Property over all hosted threads of the pack: for every step and (a deterministic sample of) every example of it, the first line of the reply is one of that
// group's own authored reaction lines (never a plain acknowledgement, never a care or check line); for every opener example, one of the thread's opener lines.
// Exceptions are counted and must stay under 1 %; the fixed list of those that are tolerated is printed on failure.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ChatEngine, ThreadLibrary, buildThreadIndex, type RawThreadFile } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const LANG = 'fr';
const PER_GROUP = 5;
const MAX_EXCEPTIONS = 0.01;
const dir = new URL('../content/threads/', import.meta.url);
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => ({ file: f, raw: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as RawThreadFile, bytes: 1 }));
type Line = string[];
interface Group { opener?: boolean; where: string; thread: string; step?: string; examples: string[]; react: Line[]; next: string }
const strip = (t: string) => t.split('{')[0]!.trim();
const groups: Group[] = [];
const says = new Map<string, string[]>();
const posOpener = new Map<string, string[]>();
for (const f of files) {
  const raw = f.raw as unknown as { threads: { id: string; opener: { examples: string[]; react: Line[]; reactNeg?: Line[]; next: string }; steps: { id: string; say: Line[]; again: Line[]; expects: { id: string; examples: string[]; react: Line[]; next: string }[] }[] }[] };
  for (const t of raw.threads) {
    groups.push({ where: `${t.id}/opener`, thread: t.id, examples: t.opener.examples, react: [...t.opener.react, ...(t.opener.reactNeg ?? [])], next: t.opener.next, opener: true });
    posOpener.set(t.id, t.opener.react.map((l) => strip(l[0]!)));
    says.set(t.id, t.steps.flatMap((s) => s.say.map((l) => strip(l[0]!))));
    for (const s of t.steps) for (const e of s.expects) if (e.examples.length && e.react.length) groups.push({ where: `${t.id}/${s.id}/${e.id}`, thread: t.id, step: s.id, examples: e.examples, react: e.react, next: e.next });
  }
}
const sample = (xs: string[]) => xs.filter((_, i) => i % Math.max(1, Math.ceil(xs.length / PER_GROUP)) === 0).slice(0, PER_GROUP);

describe(`${LANG} threads: reactions written for an answer are said as written`, () => {
  it('every sampled example gets a reaction of its own group (or of the same thread), exceptions under 1 %', async () => {
    const data = await pack.chat!.load();
    const lib = new ThreadLibrary(buildThreadIndex(LANG, pack.manifest.supportLanguages ?? ['en', 'de', 'zh'], files), async (f) => files.find((x) => x.file === f)?.raw, 99);
    await lib.loadMany(files.map((f) => f.file));
    let n = 0;
    const ex: string[] = [];
    const byThread = new Map<string, Group[]>();
    for (const g of groups) byThread.set(g.thread, [...(byThread.get(g.thread) ?? []), g]);
    for (const [thread, gs] of byThread) {
      const own = new Set(gs.flatMap((g) => g.react.map((l) => strip(l[0]!))));
      for (const g of gs) {
        for (const line of sample(g.examples)) {
          const e = new ChatEngine(data, pack.text, seededRng(5));
          e.attachThreads(lib);
          e.say();
          if (g.step && !(await e.enterStep(thread, g.step))) continue;
          const r = e.hear(line);
          n++;
          if (r.kind !== 'said') {
            ex.push(`${g.where}: "${line}" -> no reply`);
            continue;
          }
          const first = r.turn.lines[0]?.text ?? '';
          const mine = g.react.some((l) => first.startsWith(strip(l[0]!)));
          const sameThread = [...own].some((o) => first.startsWith(o));
          // the step's own question after a match is never dropped by the calm gate: the second line is a question of this thread (or the opener of the next one)
          // (a negated opener has its own lines and a new subject after them: no question of the thread follows)
          const positive = !g.opener || (posOpener.get(thread) ?? []).some((q) => first.startsWith(q));
          if (mine && positive && g.next !== '@end' && !g.next.startsWith('@thread:')) {
            const second = r.turn.lines[1]?.text ?? '';
            if (!(says.get(thread) ?? []).some((q) => second.startsWith(q))) ex.push(`${g.where}: "${line}" -> second line is not a question of the thread: ${second}`);
          }
          if (!mine && !sameThread) ex.push(`${g.where}: "${line}" -> ${r.turn.kind}/${r.turn.careId ?? ''}: ${first}`);
        }
      }
    }
    expect(n).toBeGreaterThan(200);
    expect(ex.length / n, `${ex.length} of ${n}\n${ex.slice(0, 60).join('\n')}`).toBeLessThan(MAX_EXCEPTIONS);
  }, 900000);
});
