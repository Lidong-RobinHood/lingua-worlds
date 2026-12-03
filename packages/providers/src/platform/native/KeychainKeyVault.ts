// KeyVault on the iOS Keychain / Android Keystore (ARCHITECTURE §9 rule 10; PRIVACY §4; ADR-0043 §6).
// The secure-storage plugin is the owner's choice (ADR-0043, Proposed), so the adapter depends only on this
// three-method shape and is not wired into the composition root yet. Natively the app has its own origin
// (capacitor://localhost or https://localhost inside the app sandbox), so the shared-origin passphrase rule
// (PRIVACY §3.4 (2)) does not apply; the OS keystore protects the key at rest.
import type { KeyVault } from '@lw/core';

export interface SecureStoreLike {
  get(key: string): Promise<string | null | undefined>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

/** Every entry carries the app prefix, like all other storage (PRIVACY §3.4 (1)). */
export const KEYCHAIN_PREFIX = 'lingua-worlds:key:';

export class KeychainKeyVault implements KeyVault {
  constructor(
    private readonly store: SecureStoreLike,
    private readonly profileId: () => string,
  ) {}

  private slot(providerId: string): string {
    return `${KEYCHAIN_PREFIX}${this.profileId()}:${providerId}`;
  }

  async get(providerId: string): Promise<string | undefined> {
    const v = await this.store.get(this.slot(providerId));
    return v ?? undefined;
  }
  async set(providerId: string, key: string): Promise<void> {
    await this.store.set(this.slot(providerId), key);
  }
  async remove(providerId: string): Promise<void> {
    await this.store.remove(this.slot(providerId));
  }
  async lock(): Promise<void> {}
  async unlock(): Promise<boolean> {
    return true;
  }
  async isPassphraseProtected(): Promise<boolean> {
    return false;
  }
}
