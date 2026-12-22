// ADR-0102: the thread source reads only the app's own static files and never throws: a missing or broken file is "no threads".
import { describe, expect, it } from 'vitest';
import { staticThreadSource } from '../src/platform/web/StaticThreadSource';

describe('staticThreadSource', () => {
  it('reads <base><lang>/index.json and <base><lang>/<file> from the same origin only', async () => {
    const urls: string[] = [];
    const src = staticThreadSource('./chat/', async (u) => {
      urls.push(u);
      return u.endsWith('index.json') ? { version: 1, lang: 'es', support: ['en'], files: [], threads: [{ id: 'x' }] } : { version: 1, topic: 'food', review: 'unreviewed', threads: [] };
    });
    expect((await src.index('es'))?.threads).toHaveLength(1);
    expect((await src.file('es', 'food.1.abc.json'))?.topic).toBe('food');
    expect(urls).toEqual(['./chat/es/index.json', './chat/es/food.1.abc.json']);
    expect(urls.every((u) => u.startsWith('./'))).toBe(true);
  });
  it('a failed or odd answer is undefined, never an error', async () => {
    const down = staticThreadSource('./chat/', async () => {
      throw new Error('offline');
    });
    expect(await down.index('es')).toBeUndefined();
    expect(await down.file('es', 'a')).toBeUndefined();
    const odd = staticThreadSource('./chat/', async () => ({ nope: true }));
    expect(await odd.index('es')).toBeUndefined();
    expect(await odd.file('es', 'a')).toBeUndefined();
    const missing = staticThreadSource('./chat/', async () => undefined);
    expect(await missing.index('es')).toBeUndefined();
  });
});
