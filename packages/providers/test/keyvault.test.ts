// PRIVACY §3.4/§4, ROADMAP M5: passphrase key vault (PBKDF2-SHA-256 600 000 iterations, 16-byte salt, AES-GCM;
// locks after 15 min idle). Acceptance: no plaintext key is ever written to IndexedDB, localStorage or the export.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BackupService, SchedulerService, VAULT_KDF } from '@lw/core';
import type { Clock } from '@lw/core';
import { DexieRepos } from '../src';
import { PassphraseRequiredError, VaultLockedError, WebCryptoKeyVault } from '../src/cloud';
import { freshIdb } from './helpers';

const KEY = 'sk-PLAINTEXT-provider-key-42';
const FAST = 1000; // PBKDF2 iterations for speed in most tests; one test checks the 600 000 default

function bytesContain(buf: ArrayBuffer | Uint8Array, needle: string): boolean {
  const hay = Buffer.from(buf instanceof ArrayBuffer ? new Uint8Array(buf) : buf);
  return hay.includes(Buffer.from(needle, 'utf8'));
}
/** Walks every value stored in every table and looks for the plaintext key in strings and binary data. */
async function dbContains(db: { tables: { toArray(): Promise<unknown[]> }[] }, needle: string): Promise<boolean> {
  const seen = (v: unknown): boolean => {
    if (typeof v === 'string') return v.includes(needle);
    if (v instanceof ArrayBuffer || v instanceof Uint8Array) return bytesContain(v, needle);
    if (Array.isArray(v)) return v.some(seen);
    if (v && typeof v === 'object') return Object.values(v).some(seen);
    return false;
  };
  for (const t of db.tables) if ((await t.toArray()).some(seen)) return true;
  return false;
}

async function setup(now = () => 1_000) {
  const repos = await DexieRepos.open(freshIdb());
  const vault = new WebCryptoKeyVault(repos.core.db, () => 'p1', { requirePassphrase: true, iterations: FAST, now });
  return { repos, vault };
}

describe('WebCryptoKeyVault passphrase mode', () => {
  it('blocks saving keys until a passphrase exists, then encrypts with the derived key', async () => {
    const { repos, vault } = await setup();
    expect(await vault.isPassphraseProtected()).toBe(false);
    expect(await vault.unlock()).toBe(false); // shared origin: device mode is not "unlocked"
    await expect(vault.set('mistral', KEY)).rejects.toBeInstanceOf(PassphraseRequiredError);
    await vault.setupPassphrase('correct horse battery');
    expect(await vault.isPassphraseProtected()).toBe(true);
    await vault.set('mistral', KEY);
    expect(await vault.get('mistral')).toBe(KEY);
    const row = await repos.core.db.table('secrets').get(['p1', 'mistral']);
    expect(row.keyRef).toBe('passphrase');
    expect(row.salt).toHaveLength(VAULT_KDF.saltBytes);
    expect(row.iv).toHaveLength(12);
    await expect(vault.setupPassphrase('again')).rejects.toThrow('passphrase-exists');
    await expect(vault.setupPassphrase('')).rejects.toThrow();
    repos.close();
  });

  it('lock → get/set throw VaultLockedError; wrong passphrase stays locked; right one unlocks', async () => {
    const { repos, vault } = await setup();
    await vault.setupPassphrase('pass-1');
    await vault.set('groq', KEY);
    await vault.lock();
    expect(vault.isUnlocked()).toBe(false);
    await expect(vault.get('groq')).rejects.toBeInstanceOf(VaultLockedError);
    await expect(vault.set('groq', 'x')).rejects.toBeInstanceOf(VaultLockedError);
    expect(await vault.unlock('wrong')).toBe(false);
    expect(await vault.unlock()).toBe(false);
    expect(await vault.unlock('pass-1')).toBe(true);
    expect(await vault.get('groq')).toBe(KEY);
    expect(await vault.get('missing')).toBeUndefined();
    repos.close();
  });

  it('locks itself after 15 minutes idle; use keeps it open', async () => {
    let t = 0;
    const { repos, vault } = await setup(() => t);
    await vault.setupPassphrase('p');
    await vault.set('mistral', KEY);
    t = 14 * 60_000;
    expect(await vault.get('mistral')).toBe(KEY); // touch
    t = 28 * 60_000;
    expect(await vault.get('mistral')).toBe(KEY); // 14 min since last use
    t = 43 * 60_000 + 1;
    await expect(vault.get('mistral')).rejects.toBeInstanceOf(VaultLockedError);
    repos.close();
  });

  it('a second vault instance (app restart) starts locked and unlocks with the passphrase', async () => {
    const deps = freshIdb();
    const repos = await DexieRepos.open(deps);
    await new WebCryptoKeyVault(repos.core.db, () => 'p1', { requirePassphrase: true, iterations: FAST }).setupPassphrase('pp');
    const v1 = new WebCryptoKeyVault(repos.core.db, () => 'p1', { requirePassphrase: true, iterations: FAST });
    expect(await v1.unlock('pp')).toBe(true);
    await v1.set('gemini', KEY);
    const v2 = new WebCryptoKeyVault(repos.core.db, () => 'p1', { requirePassphrase: true });
    await expect(v2.get('gemini')).rejects.toBeInstanceOf(VaultLockedError);
    expect(await v2.unlock('pp')).toBe(true);
    expect(await v2.get('gemini')).toBe(KEY);
    repos.close();
  });

  it('migrates existing device-key secrets on setup and re-encrypts on passphrase change', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const dev = new WebCryptoKeyVault(repos.core.db, () => 'p1', { requirePassphrase: false, iterations: FAST });
    await dev.set('mistral', KEY);
    expect((await repos.core.db.table('secrets').get(['p1', 'mistral'])).keyRef).toBe('device');
    await dev.setupPassphrase('first');
    const migrated = await repos.core.db.table('secrets').get(['p1', 'mistral']);
    expect(migrated.keyRef).toBe('passphrase');
    expect(await dev.get('mistral')).toBe(KEY);
    expect(await dev.changePassphrase('nope', 'second')).toBe(false);
    expect(await dev.changePassphrase('first', 'second')).toBe(true);
    await dev.lock();
    expect(await dev.unlock('first')).toBe(false);
    expect(await dev.unlock('second')).toBe(true);
    expect(await dev.get('mistral')).toBe(KEY);
    repos.close();
  });

  it('reset after a forgotten passphrase deletes the vault and every key', async () => {
    const { repos, vault } = await setup();
    await vault.setupPassphrase('p');
    await vault.set('mistral', KEY);
    await vault.resetVault();
    expect(await vault.isPassphraseProtected()).toBe(false);
    expect(await repos.core.db.table('secrets').count()).toBe(0);
    repos.close();
  });

  it('defaults to PBKDF2 with 600 000 iterations', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const v = new WebCryptoKeyVault(repos.core.db, () => 'p1');
    await v.setupPassphrase('slow but strong');
    const meta = await repos.core.db.table('deviceKeys').get('passphrase');
    expect(meta.iterations).toBe(600_000);
    expect(meta.salt).toHaveLength(16);
    repos.close();
  });

  it('no plaintext key or passphrase in IndexedDB, localStorage or the export file', async () => {
    const writes: string[] = [];
    const g = globalThis as { localStorage?: unknown };
    const before = g.localStorage;
    g.localStorage = { setItem: (k: string, v: string) => writes.push(k, v), getItem: () => null, removeItem: () => undefined, clear: () => undefined, key: () => null, length: 0 };
    try {
      const { repos, vault } = await setup();
      await repos.core.putProfile({ id: 'p1', displayName: 'Me', repertoire: { languages: [] }, supportLangs: [], uiLang: 'x', goals: [], contexts: [], defaultMinutes: 5, createdAt: 1, updatedAt: 1 });
      await vault.setupPassphrase('my-secret-passphrase');
      await vault.set('mistral', KEY);
      await vault.set('groq', KEY);
      expect(await dbContains(repos.core.db, KEY)).toBe(false);
      expect(await dbContains(repos.core.db, 'my-secret-passphrase')).toBe(false);
      expect(writes.join('|')).not.toContain(KEY);
      expect(writes).toHaveLength(0);
      const sha = async (s: string) => createHash('sha256').update(s).digest('hex');
      const clock: Clock = { now: () => new Date(9e12), localDayKey: () => '2255-01-01' };
      const bundle = await new BackupService(repos, new SchedulerService({ maxIntervalDays: 365, fuzz: true, shortTerm: true }), sha, clock, '0.1.0').export();
      const text = JSON.stringify(bundle);
      expect(text).not.toContain(KEY);
      expect(text).not.toContain('ciphertext');
      repos.close();
    } finally {
      g.localStorage = before;
    }
  });
});
