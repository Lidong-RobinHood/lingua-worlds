// KeyVault (PRIVACY §4): AES-GCM-256 ciphertext in `secrets`.
// - Device mode: key = non-extractable WebCrypto key in `deviceKeys` (id 'device'). Not allowed on the shared
//   origin (ADR-0035, PRIVACY §3.4): with `requirePassphrase` no key can be saved before a passphrase exists.
// - Passphrase mode (M5): key derived with PBKDF2-SHA-256 (600 000 iterations, 16-byte salt) and kept in memory
//   only (non-extractable); the vault locks after 15 min idle and on `lock()` (the app calls it on close/pagehide).
//   The salt, iteration count and an encrypted check value live in `deviceKeys` (id 'passphrase'); the passphrase
//   itself and plaintext keys are never stored.
import type Dexie from 'dexie';
import type { KeyVault, SecretRow } from '@lw/core';
import { VAULT_KDF } from '@lw/core';

export class PassphraseRequiredError extends Error {
  constructor() {
    super('passphrase-required');
  }
}
export class VaultLockedError extends Error {
  constructor() {
    super('vault-locked');
  }
}

interface PassphraseMeta {
  id: 'passphrase';
  salt: Uint8Array;
  iterations: number;
  iv: Uint8Array;
  check: ArrayBuffer;
}

const CHECK_TEXT = 'lingua-worlds:vault-check';

export interface WebCryptoKeyVaultOpts {
  requirePassphrase: boolean;
  now?: () => number;
  subtle?: SubtleCrypto;
  getRandomValues?: <T extends Uint8Array<ArrayBuffer>>(a: T) => T;
  /** PBKDF2 iterations for a new vault (default VAULT_KDF.iterations = 600 000; tests may lower it). */
  iterations?: number;
  idleLockMs?: number;
}

export class WebCryptoKeyVault implements KeyVault {
  private passKey: CryptoKey | null = null;
  private lastUse = 0;

  constructor(
    private readonly db: Dexie,
    private readonly profileId: () => string,
    private readonly opts: WebCryptoKeyVaultOpts = { requirePassphrase: true },
  ) {}

  private get subtle(): SubtleCrypto {
    return this.opts.subtle ?? crypto.subtle;
  }
  private now(): number {
    return (this.opts.now ?? Date.now)();
  }
  private random(n: number): Uint8Array<ArrayBuffer> {
    const a = new Uint8Array(new ArrayBuffer(n));
    return this.opts.getRandomValues ? this.opts.getRandomValues(a) : crypto.getRandomValues(a);
  }
  private get idleLockMs(): number {
    return this.opts.idleLockMs ?? VAULT_KDF.idleLockMin * 60_000;
  }

  private async deviceKey(): Promise<CryptoKey> {
    const t = this.db.table<{ id: string; key: CryptoKey }>('deviceKeys');
    const row = await t.get('device');
    if (row) return row.key;
    const key = await this.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    await t.add({ id: 'device', key });
    return (await t.get('device'))!.key;
  }

  private meta(): Promise<PassphraseMeta | undefined> {
    return this.db.table<PassphraseMeta>('deviceKeys').get('passphrase');
  }

  private async derive(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
    const base = await this.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return this.subtle.deriveKey({ name: 'PBKDF2', salt: salt as Uint8Array<ArrayBuffer>, iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  private async encrypt(key: CryptoKey, plain: string): Promise<{ iv: Uint8Array<ArrayBuffer>; ciphertext: ArrayBuffer }> {
    const iv = this.random(12);
    const ciphertext = await this.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain));
    return { iv, ciphertext };
  }
  private async decrypt(key: CryptoKey, iv: Uint8Array, ciphertext: ArrayBuffer): Promise<string> {
    return new TextDecoder().decode(await this.subtle.decrypt({ name: 'AES-GCM', iv: iv as Uint8Array<ArrayBuffer> }, key, ciphertext));
  }

  /** The in-memory passphrase key, or null when locked (idle timeout applied here). */
  private activeKey(): CryptoKey | null {
    if (this.passKey && this.now() - this.lastUse > this.idleLockMs) this.forget();
    if (this.passKey) this.lastUse = this.now();
    return this.passKey;
  }
  private forget(): void {
    this.passKey = null;
  }

  async get(providerId: string): Promise<string | undefined> {
    const row = await this.db.table<SecretRow>('secrets').get([this.profileId(), providerId]);
    if (!row) return undefined;
    if (row.keyRef === 'device') return this.decrypt(await this.deviceKey(), row.iv, row.ciphertext);
    const key = this.activeKey();
    if (!key) throw new VaultLockedError();
    return this.decrypt(key, row.iv, row.ciphertext);
  }

  /** True when a key is saved for this provider (no decryption: works while the vault is locked). */
  async has(providerId: string): Promise<boolean> {
    return (await this.db.table<SecretRow>('secrets').get([this.profileId(), providerId])) !== undefined;
  }

  async set(providerId: string, key: string): Promise<void> {
    const meta = await this.meta();
    let row: SecretRow;
    if (meta) {
      const k = this.activeKey();
      if (!k) throw new VaultLockedError();
      row = { profileId: this.profileId(), providerId, ...(await this.encrypt(k, key)), keyRef: 'passphrase', salt: meta.salt, createdAt: this.now() };
    } else {
      if (this.opts.requirePassphrase) throw new PassphraseRequiredError();
      row = { profileId: this.profileId(), providerId, ...(await this.encrypt(await this.deviceKey(), key)), keyRef: 'device', createdAt: this.now() };
    }
    await this.db.table('secrets').put(row);
  }

  async remove(providerId: string): Promise<void> {
    await this.db.table('secrets').delete([this.profileId(), providerId]);
  }

  async lock(): Promise<void> {
    this.forget();
  }

  /** Without a passphrase vault: true unless one is required. With one: true iff the passphrase is right. */
  async unlock(passphrase?: string): Promise<boolean> {
    const meta = await this.meta();
    if (!meta) return !this.opts.requirePassphrase;
    if (!passphrase) return this.activeKey() !== null;
    const key = await this.derive(passphrase, meta.salt, meta.iterations);
    try {
      if ((await this.decrypt(key, meta.iv, meta.check)) !== CHECK_TEXT) return false;
    } catch {
      return false;
    }
    this.passKey = key;
    this.lastUse = this.now();
    return true;
  }

  async isPassphraseProtected(): Promise<boolean> {
    return (await this.meta()) !== undefined;
  }

  /** True while the passphrase key is in memory (false in device mode). */
  isUnlocked(): boolean {
    return this.activeKey() !== null;
  }

  /**
   * Creates the passphrase vault (Settings → AI, before the first key). Existing device-key secrets of every
   * profile are re-encrypted with the passphrase key. Leaves the vault unlocked.
   */
  async setupPassphrase(passphrase: string): Promise<void> {
    if (!passphrase) throw new Error('passphrase-empty');
    if (await this.meta()) throw new Error('passphrase-exists');
    const plain = await this.readAll();
    await this.writeVault(passphrase, plain);
  }

  /** Re-encrypts every secret with a new passphrase; false if the old one is wrong. */
  async changePassphrase(oldPassphrase: string, newPassphrase: string): Promise<boolean> {
    if (!newPassphrase) throw new Error('passphrase-empty');
    if (!(await this.unlock(oldPassphrase))) return false;
    const plain = await this.readAll();
    await this.writeVault(newPassphrase, plain);
    return true;
  }

  /** Forgotten passphrase: deletes the vault and every saved key (the learner re-enters keys). */
  async resetVault(): Promise<void> {
    this.forget();
    await this.db.transaction('rw', ['secrets', 'deviceKeys'], async () => {
      await this.db.table('secrets').clear();
      await this.db.table('deviceKeys').delete('passphrase');
    });
  }

  private async readAll(): Promise<{ row: SecretRow; plain: string }[]> {
    const rows = await this.db.table<SecretRow>('secrets').toArray();
    const out: { row: SecretRow; plain: string }[] = [];
    for (const row of rows) {
      if (row.keyRef === 'device') out.push({ row, plain: await this.decrypt(await this.deviceKey(), row.iv, row.ciphertext) });
      else {
        const k = this.activeKey();
        if (!k) throw new VaultLockedError();
        out.push({ row, plain: await this.decrypt(k, row.iv, row.ciphertext) });
      }
    }
    return out;
  }

  private async writeVault(passphrase: string, plain: { row: SecretRow; plain: string }[]): Promise<void> {
    const salt = this.random(VAULT_KDF.saltBytes);
    const iterations = this.opts.iterations ?? VAULT_KDF.iterations;
    const key = await this.derive(passphrase, salt, iterations);
    const check = await this.encrypt(key, CHECK_TEXT);
    const rows: SecretRow[] = [];
    for (const { row, plain: p } of plain) rows.push({ ...row, ...(await this.encrypt(key, p)), keyRef: 'passphrase', salt });
    const meta: PassphraseMeta = { id: 'passphrase', salt, iterations, iv: check.iv, check: check.ciphertext };
    await this.db.transaction('rw', ['secrets', 'deviceKeys'], async () => {
      await this.db.table('deviceKeys').put(meta);
      if (rows.length) await this.db.table('secrets').bulkPut(rows);
    });
    this.passKey = key;
    this.lastUse = this.now();
  }
}
