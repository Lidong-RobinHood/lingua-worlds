// Guard (10 Dec 2026): a @keyframes name defined twice silently replaces the earlier one for every user of it
// (play.css once overrode the daily ring's fill animation). Every name must be unique across the app's stylesheets.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const cssFiles = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? cssFiles(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : []));

describe('stylesheets', () => {
  it('every @keyframes name is defined once', () => {
    const seen = new Map<string, string>();
    const dup: string[] = [];
    for (const f of cssFiles(root))
      for (const m of readFileSync(f, 'utf8').matchAll(/@keyframes\s+([\w-]+)/g)) {
        if (seen.has(m[1]!)) dup.push(`${m[1]} in ${seen.get(m[1]!)} and ${f}`);
        seen.set(m[1]!, f);
      }
    expect(dup).toEqual([]);
  });
});
