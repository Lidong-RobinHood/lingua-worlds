// ADR-0083 surprise chest invariants: whatever the order of ring fills, reached weeks and taps, a day earns at most one
// ring chest and a week at most one goal chest, an opened chest never changes again, and the service touches nothing
// but its one `chest` setting — never review events, cards, ratings or mastery (golden rule 6).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { CHEST_SETTING, ChestService, earnChests, normalizeChest, openChest, seededRng } from '../../src';
import type { Clock, SettingRow } from '../../src';

const op = fc.oneof(
  fc.record({ k: fc.constant('ring' as const), day: fc.integer({ min: 1, max: 9 }) }),
  fc.record({ k: fc.constant('week' as const), week: fc.integer({ min: 1, max: 3 }) }),
  fc.record({ k: fc.constant('open' as const), pick: fc.nat(20), seed: fc.nat() }),
);

describe('chest (property)', () => {
  it('never twice per day or week; an opened chest never changes; the album only grows', () => {
    fc.assert(
      fc.property(fc.array(op, { maxLength: 60 }), (ops) => {
        let s = normalizeChest(undefined);
        let opened = new Map<string, string>();
        ops.forEach((o, t) => {
          if (o.k === 'ring') s = earnChests(s, { ringFullDay: `d${o.day}` }, t).state;
          else if (o.k === 'week') s = earnChests(s, { weekReached: `w${o.week}` }, t).state;
          else if (s.earns.length) s = openChest(s, s.earns[o.pick % s.earns.length]!.id, { lang: 'xx', catalog: ['a', 'b', 'c'], rng: seededRng(o.seed), now: t }).state;
          const ids = s.earns.map((e) => e.id);
          expect(new Set(ids).size).toBe(ids.length);
          const now = new Map(s.earns.filter((e) => e.openedAt !== undefined).map((e) => [e.id, `${e.item}@${e.openedAt}`]));
          for (const [id, v] of opened) expect(now.get(id)).toBe(v);
          opened = now;
        });
        const text = JSON.stringify(s).toLowerCase();
        for (const word of ['miss', 'lost', 'expire', 'rating', 'mastery']) expect(text).not.toContain(word);
      }),
    );
  });

  it('the service only ever reads and writes the chest setting (no events, cards, ratings or mastery)', async () => {
    const clock = { now: () => new Date(5), localDayKey: () => 'd' } as unknown as Clock;
    await fc.assert(
      fc.asyncProperty(fc.array(op, { maxLength: 25 }), fc.nat(), async (ops, seed) => {
        const rows = new Map<string, SettingRow>();
        const calls: string[] = [];
        const core = new Proxy(
          {
            getSetting: async <T,>(p: string, k: string) => (calls.push(`get:${k}`), rows.get(`${p}/${k}`)?.value as T | undefined),
            putSetting: async (r: SettingRow) => void (calls.push(`put:${r.key}`), rows.set(`${r.profileId}/${r.key}`, r)),
          },
          { get: (o, k) => (k in o ? (o as Record<string | symbol, unknown>)[k] : (calls.push(`other:${String(k)}`), undefined)) },
        );
        const svc = new ChestService(core, clock, seededRng(seed));
        for (const o of ops) {
          if (o.k === 'ring') await svc.sync('p', { ringFullDay: `d${o.day}` });
          else if (o.k === 'week') await svc.sync('p', { weekReached: `w${o.week}` });
          else {
            const st = await svc.state('p');
            if (st.earns.length) await svc.open('p', st.earns[o.pick % st.earns.length]!.id, 'xx', ['a', 'b']);
          }
        }
        expect(calls.every((c) => c === `get:${CHEST_SETTING}` || c === `put:${CHEST_SETTING}`)).toBe(true);
      }),
      { numRuns: 60 },
    );
  });
});
