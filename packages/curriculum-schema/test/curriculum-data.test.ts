import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { grammarItemSchema, languagePackManifestSchema, lexiconEntrySchema, taskTypeSchema } from '../src';

const root = new URL('../../../docs/curriculum/', import.meta.url);
const read = (p: string): Record<string, unknown> => JSON.parse(readFileSync(new URL(p, root), 'utf8'));

// The ES pack runs in every test run (golden rule 2).
describe.each(['ja', 'fr', 'es'])('curriculum data for %s parses with the generated Zod schemas', (lang) => {
  it('manifest', () => {
    expect(languagePackManifestSchema.safeParse(read(`${lang}/manifest.json`)).error).toBeUndefined();
  });
  it('every grammar item (known deviation: ja priority "V", see docs/known-pitfalls.md)', () => {
    const items = read(`${lang}/grammar.json`).items as { priority: unknown }[];
    expect(items.length).toBeGreaterThan(0);
    let deviations = 0;
    for (const item of items) {
      const issues = grammarItemSchema.safeParse(item).error?.issues ?? [];
      const known = issues.filter((i) => i.path.join('.') === 'priority' && item.priority === 'V');
      deviations += known.length;
      expect(issues.filter((i) => !known.includes(i))).toEqual([]);
    }
    // Pinned so a curriculum rebuild that changes it is noticed (golden rule 12: schema is not edited here).
    expect(deviations).toBe(lang === 'ja' ? 206 : 0);
  });
  it('every lexicon entry, and seedList ids exist with seed: true', () => {
    const lex = read(`${lang}/lexicon_slice.json`);
    const entries = lex.entries as { id: string; seed: boolean }[];
    for (const e of entries) expect(lexiconEntrySchema.safeParse(e).error).toBeUndefined();
    const byId = new Map(entries.map((e) => [e.id, e]));
    for (const id of lex.seedList as string[]) expect(byId.get(id)?.seed).toBe(true);
  });
  it('every task type', () => {
    for (const t of read(`${lang}/task_types.json`).taskTypes as unknown[]) expect(taskTypeSchema.safeParse(t).error).toBeUndefined();
  });
});
