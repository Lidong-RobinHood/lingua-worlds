// ADR-0083 surprise chest: one chest per ring-fill day and per goal week, opened with a tap to a collectible picked
// deterministically from the injected Rng (an unowned one first). Cosmetic only; nothing expires, nothing is "missed".
import { describe, expect, it } from 'vitest';
import { CHEST_SETTING, ChestService, chestAlbum, earnChests, normalizeChest, openChest, pickCollectible, seededRng, waitingChest } from '../../src';
import type { Clock, SettingRow } from '../../src';

const empty = normalizeChest(undefined);

describe('chest trigger (ADR-0083)', () => {
  it('a full ring earns one chest for that day, never a second one the same day', () => {
    const a = earnChests(empty, { ringFullDay: '2026-12-17' }, 1);
    expect(a.added.map((e) => e.id)).toEqual(['ring:2026-12-17']);
    const b = earnChests(a.state, { ringFullDay: '2026-12-17' }, 2);
    expect(b.added).toEqual([]);
    expect(b.state).toBe(a.state);
    expect(earnChests(b.state, { ringFullDay: '2026-12-18' }, 3).added.map((e) => e.id)).toEqual(['ring:2026-12-18']);
  });

  it('a reached weekly goal earns one chest for that week; ring and week can both earn one on the same day', () => {
    const a = earnChests(empty, { ringFullDay: '2026-12-17', weekReached: '2026-12-14' }, 1);
    expect(a.added.map((e) => e.id)).toEqual(['ring:2026-12-17', 'week:2026-12-14']);
    expect(earnChests(a.state, { weekReached: '2026-12-14' }, 2).added).toEqual([]);
  });

  it('nothing to earn without a signal; the waiting chest is the oldest unopened one', () => {
    expect(earnChests(empty, {}, 1).added).toEqual([]);
    const s = earnChests(empty, { ringFullDay: '2026-12-16', weekReached: '2026-12-14' }, 1).state;
    expect(waitingChest(s)?.id).toBe('ring:2026-12-16');
    expect(waitingChest(empty)).toBeUndefined();
  });

  it('normalises any stored value (old, broken or duplicated) without losing a valid chest', () => {
    expect(normalizeChest(null)).toEqual({ earns: [] });
    expect(normalizeChest({ earns: [{ id: 'ring:x', reason: 'ring', earnedAt: 1 }, { id: 'ring:x', reason: 'ring', earnedAt: 2 }, { id: 5 }, 'x'] })).toEqual({ earns: [{ id: 'ring:x', reason: 'ring', earnedAt: 1 }] });
  });
});

describe('collectible pick (ADR-0083)', () => {
  it('is deterministic for the same Rng seed and prefers what the learner does not own yet', () => {
    const cat = ['a', 'b', 'c', 'd'];
    expect(pickCollectible(cat, [], seededRng(7))).toBe(pickCollectible(cat, [], seededRng(7)));
    for (let seed = 0; seed < 20; seed++) expect(pickCollectible(cat, ['a', 'b', 'c'], seededRng(seed))).toBe('d');
    expect(cat).toContain(pickCollectible(cat, cat, seededRng(3)));
    expect(pickCollectible([], [], seededRng(1))).toBeUndefined();
  });

  it('opening keeps the find in the album; opening again changes nothing', () => {
    const s0 = earnChests(empty, { ringFullDay: '2026-12-17' }, 1).state;
    const o = openChest(s0, 'ring:2026-12-17', { lang: 'xx', catalog: ['p1', 'p2'], rng: seededRng(1), now: 5 });
    expect(o.earn).toMatchObject({ openedAt: 5, lang: 'xx' });
    expect(['p1', 'p2']).toContain(o.earn!.item);
    const again = openChest(o.state, 'ring:2026-12-17', { lang: 'xx', catalog: ['p1', 'p2'], rng: seededRng(99), now: 9 });
    expect(again.state).toBe(o.state);
    expect(again.earn).toEqual(o.earn);
    expect(chestAlbum(o.state, 'xx')).toEqual([{ item: o.earn!.item, lang: 'xx', count: 1, firstAt: 5 }]);
    expect(chestAlbum(o.state, 'yy')).toEqual([]);
    expect(waitingChest(o.state)).toBeUndefined();
  });

  it('an empty catalog leaves the chest closed (it waits for a pack that has something to give)', () => {
    const s0 = earnChests(empty, { ringFullDay: '2026-12-17' }, 1).state;
    expect(openChest(s0, 'ring:2026-12-17', { lang: 'xx', catalog: [], rng: seededRng(1), now: 5 }).state).toBe(s0);
  });
});

describe('ChestService (ADR-0083)', () => {
  const clock: Clock = { now: () => new Date(1000), localDayKey: () => '2026-12-17', tzOffsetMin: () => 0 } as unknown as Clock;
  it('touches only the one chest setting, and writes only when something changed', async () => {
    const rows = new Map<string, SettingRow>();
    const writes: string[] = [];
    const core = {
      getSetting: async <T,>(p: string, k: string) => rows.get(`${p}/${k}`)?.value as T | undefined,
      putSetting: async (r: SettingRow) => void (writes.push(r.key), rows.set(`${r.profileId}/${r.key}`, r)),
    };
    const svc = new ChestService(core, clock, seededRng(4));
    await svc.sync('p', {});
    expect(writes).toEqual([]);
    const { added } = await svc.sync('p', { ringFullDay: '2026-12-17' });
    await svc.sync('p', { ringFullDay: '2026-12-17' });
    expect(writes).toEqual([CHEST_SETTING]);
    const earn = await svc.open('p', added[0]!.id, 'xx', ['p1']);
    expect(earn?.item).toBe('p1');
    await svc.open('p', added[0]!.id, 'xx', ['p1']);
    expect(writes).toEqual([CHEST_SETTING, CHEST_SETTING]);
  });
});
