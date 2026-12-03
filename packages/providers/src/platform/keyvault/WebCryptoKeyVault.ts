// KeyVault (PRIVACY §4): AES-GCM-256 ciphertext in `secrets`, key = non-extractable WebCrypto key in `deviceKeys`.
// Passphrase mode (PBKDF2-SHA-256, 600 000 iterations) is built in M5 before the first key can be saved; on the
// shared origin (ADR-0035) `requirePassphrase` blocks saving a key until then.
import type Dexie from 'dexie';
import type { KeyVault, SecretRow } from '@lw/core';

export class PassphraseRequiredError extends Error {
  constructor() {
    super('passphrase-required');
  }
}

export class WebCryptoKeyVault implements KeyVault {
  constructor(
    private readonly db: Dexie,
    private readonly profileId: () => string,
    private readonly opts: { requirePassphrase: boolean; now?: () => number; subtle?: SubtleCrypto; getRandomValues?: <T extends Uint8Array<ArrayBuffer>>(a: T) => T } = { requirePassphrase: true },
  ) {}

  private get subtle(): SubtleCrypto {
    return this.opts.subtle ?? crypto.subtle;
  }
  private random(n: number): Uint8Array<ArrayBuffer> {
    const a = new Uint8Array(new ArrayBuffer(n));
    return this.opts.getRandomValues ? this.opts.getRandomValues(a) : crypto.getRandomValues(a);
  }

  private async deviceKey(): Promise<CryptoKey> {
    const t = this.db.table<{ id: string; key: CryptoKey }>('deviceKeys');
    const row = await t.get('device');
    if (row) return row.key;
    const key = await this.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    await t.add({ id: 'device', key });
    return (await t.get('device'))!.key;
  }

  async get(providerId: string): Promise<string | undefined> {
    const row = await this.db.table<SecretRow>('secrets').get([this.profileId(), providerId]);
    if (!row) return undefined;
    if (row.keyRef !== 'device') return undefined; // passphrase mode: M5
    const plain = await this.subtle.decrypt({ name: 'AES-GCM', iv: row.iv as Uint8Array<ArrayBuffer> }, await this.deviceKey(), row.ciphertext);
    return new TextDecoder().decode(plain);
  }

  async set(providerId: string, key: string): Promise<void> {
    if (this.opts.requirePassphrase) throw new PassphraseRequiredError();
    const iv = this.random(12);
    const ciphertext = await this.subtle.encrypt({ name: 'AES-GCM', iv }, await this.deviceKey(), new TextEncoder().encode(key));
    const row: SecretRow = { profileId: this.profileId(), providerId, ciphertext, iv, keyRef: 'device', createdAt: (this.opts.now ?? Date.now)() };
    await this.db.table('secrets').put(row);
  }

  async remove(providerId: string): Promise<void> {
    await this.db.table('secrets').delete([this.profileId(), providerId]);
  }
  async lock(): Promise<void> {}
  async unlock(): Promise<boolean> {
    return true;
  }
  async isPassphraseProtected(): Promise<boolean> {
    return false;
  }
}
