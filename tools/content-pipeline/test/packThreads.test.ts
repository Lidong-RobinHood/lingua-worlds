// ADR-0102: the build step that hosts the threads: compact files named by content hash, one small index per language.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildPackThreads } from '../../../apps/web/build/packThreads';

const file = (topic: string, id: string) => ({
  version: 1,
  topic,
  review: 'unreviewed',
  threads: [{ id, level: 'A2', title: ['t', 'a', 'b', 'c'], opener: { examples: ['uno dos tres'], react: [['x', 'a', 'b', 'c']], next: 's' }, first: 's', steps: [] }],
});

describe('buildPackThreads', () => {
  it('names files by content hash, lists openers in the index, skips files starting with _ and packs without threads', () => {
    const root = mkdtempSync(join(tmpdir(), 'lwthreads-'));
    mkdirSync(join(root, 'xx/content/threads'), { recursive: true });
    mkdirSync(join(root, 'yy/content'), { recursive: true });
    writeFileSync(join(root, 'xx/content/threads/food.json'), JSON.stringify(file('food', 'a'), null, 1));
    writeFileSync(join(root, 'xx/content/threads/_notes.json'), '{}');
    const built = buildPackThreads(root);
    expect([...built.keys()]).toEqual(['xx']);
    const b = built.get('xx')!;
    expect(b.index.threads.map((t) => t.id)).toEqual(['a']);
    expect(b.index.threads[0]!.examples).toEqual(['uno dos tres']);
    const [name] = [...b.files.keys()];
    expect(name).toMatch(/^food\.[0-9a-f]{10}\.json$/);
    expect(b.index.files[0]!.file).toBe(name);
    expect(b.files.get(name!)).not.toMatch(/\n/);
    // same content, same name
    expect([...buildPackThreads(root).get('xx')!.files.keys()]).toEqual([name]);
  });
});
