// ADR-0083 surprise chest (owner decision 17 Dec 2026, design A). A chest is earned when the daily-minutes ring fills
// (at most once per local day) and when the chosen weekly goal is reached (at most once per goal week). It waits on
// the rail until the learner taps it, then opens to a collectible of the current pack's world (a postcard of a place,
// or a piece of the progress metaphor), picked deterministically from the injected Rng — an unowned one first.
// Cosmetic only: stored as ONE value in the core settings table (key `chest`, no new table); nothing here reads or
// writes review events, cards, ratings, FSRS or mastery (golden rule 6). No guilt (golden rule 11): nothing expires,
// no chest is ever "missed", and nothing counts the chests not earned.
import type { Clock, Rng } from '../ports/platform';
import type { CoreRepo } from '../ports/repositories';

/** Core setting (per profile): the chests earned and what each held. */
export const CHEST_SETTING = 'chest';

export type ChestReason = 'ring' | 'week';

export interface ChestEarn {
  /** `ring:<dayKey>` or `week:<weekKey>`: one chest per ring-fill day and per goal week. */
  id: string;
  reason: ChestReason;
  earnedAt: number;
  /** Set when opened, with the collectible it held and the pack it came from. */
  openedAt?: number;
  item?: string;
  lang?: string;
}

export interface ChestState {
  earns: ChestEarn[];
}

/** What can earn a chest now: today's key when the daily ring is full, this week's key when the weekly goal is reached. */
export interface ChestSignals {
  ringFullDay?: string;
  weekReached?: string;
}

export const chestId = (reason: ChestReason, key: string): string => `${reason}:${key}`;

const isEarn = (x: unknown): x is ChestEarn => {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return typeof o['id'] === 'string' && (o['reason'] === 'ring' || o['reason'] === 'week') && typeof o['earnedAt'] === 'number';
};

/** A stored value of any shape → a clean state (unknown entries dropped, one entry per id, the first kept). */
export function normalizeChest(v: unknown): ChestState {
  const raw = v && typeof v === 'object' && Array.isArray((v as { earns?: unknown }).earns) ? (v as { earns: unknown[] }).earns : [];
  const seen = new Set<string>();
  const earns: ChestEarn[] = [];
  for (const e of raw) {
    if (!isEarn(e) || seen.has(e.id)) continue;
    seen.add(e.id);
    earns.push({ id: e.id, reason: e.reason, earnedAt: e.earnedAt, ...(typeof e.openedAt === 'number' ? { openedAt: e.openedAt } : {}), ...(typeof e.item === 'string' ? { item: e.item } : {}), ...(typeof e.lang === 'string' ? { lang: e.lang } : {}) });
  }
  return { earns };
}

/** Adds the chests the signals earn and the state does not hold yet (idempotent: the same day or week never twice). */
export function earnChests(state: ChestState, signals: ChestSignals, now: number): { state: ChestState; added: ChestEarn[] } {
  const have = new Set(state.earns.map((e) => e.id));
  const added: ChestEarn[] = [];
  const add = (reason: ChestReason, key: string | undefined) => {
    if (!key) return;
    const id = chestId(reason, key);
    if (have.has(id)) return;
    have.add(id);
    added.push({ id, reason, earnedAt: now });
  };
  add('ring', signals.ringFullDay);
  add('week', signals.weekReached);
  return { state: added.length ? { earns: [...state.earns, ...added] } : state, added };
}

/** The chest waiting on the rail: the oldest one not opened yet. */
export function waitingChest(state: ChestState): ChestEarn | undefined {
  return state.earns.find((e) => e.openedAt === undefined);
}

/** A collectible from the catalog: one the learner does not own yet when there is one, else any. Deterministic for a
 * given Rng; undefined for an empty catalog. */
export function pickCollectible(catalog: readonly string[], owned: readonly string[], rng: Rng): string | undefined {
  const items = [...new Set(catalog)];
  if (!items.length) return undefined;
  const have = new Set(owned);
  const fresh = items.filter((x) => !have.has(x));
  const pool = fresh.length ? fresh : items;
  return pool[Math.min(pool.length - 1, Math.floor(rng.next() * pool.length))];
}

/** Opens chest `id` with a collectible of pack `lang`. Opening an opened chest changes nothing and returns what it held. */
export function openChest(state: ChestState, id: string, i: { lang: string; catalog: readonly string[]; rng: Rng; now: number }): { state: ChestState; earn?: ChestEarn } {
  const at = state.earns.findIndex((e) => e.id === id);
  if (at < 0) return { state };
  const e = state.earns[at]!;
  if (e.openedAt !== undefined) return { state, earn: e };
  const item = pickCollectible(i.catalog, chestAlbum(state, i.lang).map((x) => x.item), i.rng);
  if (item === undefined) return { state };
  const opened: ChestEarn = { ...e, openedAt: i.now, item, lang: i.lang };
  const earns = [...state.earns];
  earns[at] = opened;
  return { state: { earns }, earn: opened };
}

export interface AlbumEntry {
  item: string;
  lang: string;
  /** How many chests held it (a second one is a duplicate, still kept). */
  count: number;
  firstAt: number;
}

/** The finds of one pack (or of all packs), the first found first. */
export function chestAlbum(state: ChestState, lang?: string): AlbumEntry[] {
  const by = new Map<string, AlbumEntry>();
  for (const e of state.earns) {
    if (e.openedAt === undefined || !e.item || !e.lang || (lang !== undefined && e.lang !== lang)) continue;
    const k = `${e.lang}\u0000${e.item}`;
    const x = by.get(k);
    if (x) {
      x.count++;
      x.firstAt = Math.min(x.firstAt, e.openedAt);
    } else by.set(k, { item: e.item, lang: e.lang, count: 1, firstAt: e.openedAt });
  }
  return [...by.values()].sort((a, b) => a.firstAt - b.firstAt || (a.item < b.item ? -1 : 1));
}

/** Reads and writes the one `chest` setting of a profile; touches nothing else. */
export class ChestService {
  constructor(
    private readonly core: Pick<CoreRepo, 'getSetting' | 'putSetting'>,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  async state(profileId: string): Promise<ChestState> {
    return normalizeChest(await this.core.getSetting<unknown>(profileId, CHEST_SETTING));
  }

  /** Records the chests the signals earn (written only when something was added). */
  async sync(profileId: string, signals: ChestSignals): Promise<{ state: ChestState; added: ChestEarn[] }> {
    const now = this.clock.now().getTime();
    const out = earnChests(await this.state(profileId), signals, now);
    if (out.added.length) await this.core.putSetting({ profileId, key: CHEST_SETTING, value: out.state, updatedAt: now });
    return out;
  }

  async open(profileId: string, id: string, lang: string, catalog: readonly string[]): Promise<ChestEarn | undefined> {
    const now = this.clock.now().getTime();
    const before = await this.state(profileId);
    const out = openChest(before, id, { lang, catalog, rng: this.rng, now });
    if (out.state !== before) await this.core.putSetting({ profileId, key: CHEST_SETTING, value: out.state, updatedAt: now });
    return out.earn;
  }
}
