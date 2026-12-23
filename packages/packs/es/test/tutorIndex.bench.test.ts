// ADR-0093 PhraseFinder on the full Spanish pack: build time (sliced), memory and answers. Numbers print with BENCH=1.
import { performance } from 'node:perf_hooks';
import { describe, expect, it } from 'vitest';
import { SentenceIndex } from '@lw/core/tutor';
import type { SentenceRow } from '@lw/core/tutor';
import { pack } from '../src/index';
import contexts from '../content/seed/contexts.json';

const rows: SentenceRow[] = (contexts as unknown as (SentenceRow & { audio?: SentenceRow['audio'] })[])
  .map((c) => ({ id: c.id, text: c.text, gloss: c.gloss, unitIds: c.unitIds, register: c.register }))
  .sort((a, b) => (a.id < b.id ? -1 : 1));
const byId = new Map(rows.map((r) => [r.id, r]));
const source = {
  page: async (after: string | undefined, limit: number) => {
    const i = after === undefined ? 0 : rows.findIndex((r) => r.id === after) + 1;
    return rows.slice(i, i + limit);
  },
  byIds: async (ids: readonly string[]) => ids.map((i) => byId.get(i)!).filter(Boolean),
};
// the lookup above is linear per page: fine for a test, the app pages by key with Dexie
const fast = { ...source, page: (() => { let pos = 0; return async (after: string | undefined, limit: number) => { if (after === undefined) pos = 0; const out = rows.slice(pos, pos + limit); pos += out.length; return out; }; })() };

describe('es PhraseFinder on the full pack', () => {
  it('indexes ~25k sentences in small slices and answers "How do I say …?"', async () => {
    if (global.gc) global.gc();
    const m0 = process.memoryUsage().heapUsed;
    const idx = new SentenceIndex(pack.text, 'en', fast);
    let yields = 0;
    let longest = 0;
    let last = performance.now();
    const t0 = performance.now();
    await idx.build({
      now: () => performance.now(),
      yieldNow: async () => {
        longest = Math.max(longest, performance.now() - last);
        yields++;
        await new Promise((r) => setTimeout(r, 0));
        last = performance.now();
      },
    });
    const ms = performance.now() - t0;
    if (global.gc) global.gc();
    const mb = (process.memoryUsage().heapUsed - m0) / 1048576;
    const q0 = performance.now();
    const bill = await idx.find('the bill, please');
    const hotel = await idx.find('where is the station');
    const qms = performance.now() - q0;
    if (process.env.BENCH) console.log(`BENCH es: ${idx.size} rows, ${ms.toFixed(0)} ms total, ${yields} yields, longest slice ${longest.toFixed(1)} ms, heap +${mb.toFixed(1)} MB, 2 queries ${qms.toFixed(1)} ms`, '\n', bill.map((h) => `${h.row.text} | ${h.row.gloss.en}`), '\n', hotel.map((h) => `${h.row.text} | ${h.row.gloss.en}`));
    expect(idx.size).toBe(rows.length);
    expect(bill.length).toBeGreaterThan(0);
    expect(bill[0]!.row.gloss['en']!.toLowerCase()).toContain('bill');
  }, 60000);
});
