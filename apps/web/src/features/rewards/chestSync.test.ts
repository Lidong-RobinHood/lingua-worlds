// ADR-0083 surprise chest: earned right after a lesson is stored when the ring is full (not only when the Journal is
// opened), once per day and per goal week.
import { describe, expect, it } from 'vitest';
import { CHEST_SETTING, normalizeChest, seededRng } from '@lw/core';
import type { Clock, ProfileLangRow, SessionRow, SettingRow } from '@lw/core';
import type { Services } from '../../state/services';
import { chestSignalsOf, syncChests } from './chestSync';

const view = (reached: boolean) => ({ reached, weekKey: '2026-12-14' });

describe('chestSignalsOf', () => {
  it('the full ring earns today, a reached chosen weekly goal earns the week; unknown = undefined', () => {
    expect(chestSignalsOf(undefined, { view: view(true) }, 'd')).toBeUndefined();
    expect(chestSignalsOf({ done: 10, goal: 10 }, { view: view(false) }, 'd')).toEqual({ ringFullDay: 'd' });
    expect(chestSignalsOf({ done: 9, goal: 10 }, { view: view(true) }, 'd')).toEqual({});
    expect(chestSignalsOf({ done: 9, goal: 10 }, { chosen: 3, view: view(true) }, 'd')).toEqual({ weekReached: '2026-12-14' });
    expect(chestSignalsOf({ done: 0, goal: 0 }, { view: view(false) }, 'd')).toEqual({});
  });
});

describe('syncChests', () => {
  const clock = { now: () => new Date(1000), localDayKey: () => '2026-12-17' } as unknown as Clock;
  const langs = [{ lang: 'xx', enabled: true, role: 'study' } as ProfileLangRow];
  const setup = (minutes: number, dailyGoal = 5) => {
    const rows = new Map<string, SettingRow>([['p/dailyGoal', { profileId: 'p', key: 'dailyGoal', value: dailyGoal, updatedAt: 0 }]]);
    const sessions = [{ id: 's1', dayKey: '2026-12-17', actualMinutes: minutes, completed: true, langs: ['xx'] } as SessionRow];
    const core = {
      getSetting: async <T,>(p: string, k: string) => rows.get(`${p}/${k}`)?.value as T | undefined,
      putSetting: async (r: SettingRow) => void rows.set(`${r.profileId}/${r.key}`, r),
      listSessions: async () => sessions,
    };
    const s = { repos: { core }, clock, rng: seededRng(1) } as unknown as Pick<Services, 'repos' | 'clock' | 'rng'>;
    return { s, chest: () => normalizeChest(rows.get(`p/${CHEST_SETTING}`)?.value) };
  };

  it('a lesson that fills the ring earns the day’s chest at once, and only once', async () => {
    const { s, chest } = setup(6);
    await syncChests(s, 'p', langs);
    await syncChests(s, 'p', langs);
    expect(chest().earns.map((e) => e.id)).toEqual(['ring:2026-12-17']);
  });

  it('a ring not full yet earns nothing and writes nothing', async () => {
    const { s, chest } = setup(3);
    await syncChests(s, 'p', langs);
    expect(chest().earns).toEqual([]);
  });
});
