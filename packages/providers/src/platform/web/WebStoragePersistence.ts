// StoragePersistence over navigator.storage (UI_SPEC §3.1 step 1). Missing APIs answer "not persisted".
import type { StoragePersistence } from '@lw/core';

export class WebStoragePersistence implements StoragePersistence {
  async persist(): Promise<boolean> {
    try {
      return (await navigator.storage?.persist?.()) ?? false;
    } catch {
      return false;
    }
  }
  async persisted(): Promise<boolean> {
    try {
      return (await navigator.storage?.persisted?.()) ?? false;
    } catch {
      return false;
    }
  }
  async estimate(): Promise<{ usage: number; quota: number }> {
    try {
      const e = await navigator.storage?.estimate?.();
      return { usage: e?.usage ?? 0, quota: e?.quota ?? 0 };
    } catch {
      return { usage: 0, quota: 0 };
    }
  }
}
