// ADR-0102: the hosted conversation threads of this pack pass the validator in its fast form (schema, graph, length, register,
// facts, landing of every example). The full form (near duplicates) is `pnpm chat:check es`.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkThreads, type RawThreadFile } from '@lw/core/tutor';
import { threadFileSchema } from '@lw/core/tutor-schema';
import { pack } from '../src/index';

const dir = new URL('../content/threads/', import.meta.url);
const raw: Record<string, RawThreadFile> = Object.fromEntries(
  readdirSync(dir)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => [f, JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as RawThreadFile]),
);

describe('es threads', () => {
  const files = Object.entries(raw).map(([k, v]) => ({ file: k.split('/').pop()!, raw: v, bytes: JSON.stringify(v).length }));
  it('has thread files, each valid and at most 60 KB compact', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      expect(threadFileSchema.safeParse(f.raw).success, f.file).toBe(true);
      expect(f.bytes, f.file).toBeLessThanOrEqual(60_000);
    }
  });
  it('passes the validator (fast form) without errors', async () => {
    const r = await checkThreads({ lang: 'es', data: await pack.chat!.load(), pack: pack.text, support: pack.manifest.supportLanguages ?? ['en', 'de', 'zh'], files, fast: true });
    expect(r.errors, r.errors.join('\n')).toEqual([]);
    expect(r.confusions).toEqual([]);
  }, 240_000);
});
