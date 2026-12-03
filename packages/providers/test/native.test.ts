// Native (Capacitor) adapters behind existing ports (ROADMAP M8; ARCHITECTURE §9; ADR-0043), tested with fakes.
import { Buffer } from 'node:buffer';
import { describe, expect, it } from 'vitest';
import type { FileLike } from '@lw/core';
import { nativePlatform } from '../src';
import { CACHE_DIRECTORY, KEYCHAIN_PREFIX, KeychainKeyVault, NativeFilePort, bytesToBase64 } from '../src/native';
import type { FilesystemLike, SecureStoreLike, ShareLike } from '../src/native';

describe('nativePlatform', () => {
  it('reports the shell only when the Capacitor bridge says it is native', () => {
    expect(nativePlatform({})).toBeNull();
    expect(nativePlatform({ Capacitor: { isNativePlatform: () => false, getPlatform: () => 'web' } })).toBeNull();
    expect(nativePlatform({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' } })).toBe('ios');
    expect(nativePlatform({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android' } })).toBe('android');
    expect(nativePlatform({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'electron' } })).toBeNull();
    expect(
      nativePlatform({
        Capacitor: {
          isNativePlatform: () => {
            throw new Error('bridge broken');
          },
        },
      }),
    ).toBeNull();
  });
  it('is not native in the test runtime (no Capacitor global)', () => {
    expect(nativePlatform()).toBeNull();
  });
});

describe('bytesToBase64', () => {
  it('matches the standard encoding for every padding case', () => {
    for (const s of ['', 'a', 'ab', 'abc', 'abcd', 'héllo wörld ✓', '{"v":1}']) {
      const bytes = new TextEncoder().encode(s);
      expect(bytesToBase64(bytes)).toBe(Buffer.from(bytes).toString('base64'));
    }
    const all = new Uint8Array(256).map((_, i) => i);
    expect(bytesToBase64(all)).toBe(Buffer.from(all).toString('base64'));
  });
});

function fakes(shareResult: () => Promise<unknown> = async () => ({})) {
  const writes: Parameters<FilesystemLike['writeFile']>[0][] = [];
  const shares: Parameters<ShareLike['share']>[0][] = [];
  const fs: FilesystemLike = {
    async writeFile(o) {
      writes.push(o);
      return { uri: `file:///cache/${o.path}` };
    },
  };
  const sharer: ShareLike = {
    async share(o) {
      shares.push(o);
      return shareResult();
    },
  };
  const picked = { name: 'b.json' } as FileLike;
  const picker = { pickFile: async (accept: string[]) => (accept.includes('.json') ? picked : null) };
  return { writes, shares, port: new NativeFilePort(fs, sharer, picker), picked };
}

describe('NativeFilePort', () => {
  it('writes the backup to the cache folder and opens the share sheet with it', async () => {
    const f = fakes();
    const text = '{"format":"lingua-worlds-backup","ü":1}';
    expect(await f.port.saveFile('lingua-worlds-2026-12-03.json', new Blob([text], { type: 'application/json' }))).toBe('shared');
    expect(f.writes).toHaveLength(1);
    expect(f.writes[0]!.directory).toBe(CACHE_DIRECTORY);
    expect(f.writes[0]!.path).toBe('lingua-worlds-export/lingua-worlds-2026-12-03.json');
    expect(Buffer.from(f.writes[0]!.data, 'base64').toString('utf8')).toBe(text);
    expect(f.shares[0]!.files).toEqual(['file:///cache/lingua-worlds-export/lingua-worlds-2026-12-03.json']);
  });
  it('keeps the file inside the export folder whatever the name contains', async () => {
    const f = fakes();
    await f.port.saveFile('../a/b:c.json', new Blob(['x']));
    expect(f.writes[0]!.path).toBe('lingua-worlds-export/.._a_b_c.json');
  });
  it('answers "cancelled" when the learner closes the share sheet and rethrows real errors', async () => {
    const cancelled = fakes(async () => {
      throw new Error('Share canceled');
    });
    expect(await cancelled.port.saveFile('x.json', new Blob(['x']))).toBe('cancelled');
    const broken = fakes(async () => {
      throw new Error('No activity found');
    });
    await expect(broken.port.saveFile('x.json', new Blob(['x']))).rejects.toThrow('No activity found');
  });
  it('picks files with the web picker', async () => {
    const f = fakes();
    expect(await f.port.pickFile(['.json'])).toBe(f.picked);
    expect(await f.port.pickFile(['.txt'])).toBeNull();
  });
});

describe('KeychainKeyVault', () => {
  function memoryStore() {
    const m = new Map<string, string>();
    const store: SecureStoreLike = {
      get: async (k) => m.get(k) ?? null,
      set: async (k, v) => void m.set(k, v),
      remove: async (k) => void m.delete(k),
    };
    return { m, store };
  }
  it('stores one prefixed entry per profile and provider', async () => {
    const { m, store } = memoryStore();
    let profile = 'p1';
    const v = new KeychainKeyVault(store, () => profile);
    await v.set('llm-x', 'sk-test-1');
    expect([...m.keys()]).toEqual([`${KEYCHAIN_PREFIX}p1:llm-x`]);
    expect(await v.get('llm-x')).toBe('sk-test-1');
    profile = 'p2';
    expect(await v.get('llm-x')).toBeUndefined();
    profile = 'p1';
    await v.remove('llm-x');
    expect(await v.get('llm-x')).toBeUndefined();
    expect(m.size).toBe(0);
  });
  it('needs no passphrase: the OS keystore protects the key and the origin is not shared', async () => {
    const v = new KeychainKeyVault(memoryStore().store, () => 'p1');
    expect(await v.isPassphraseProtected()).toBe(false);
    expect(await v.unlock()).toBe(true);
    await expect(v.lock()).resolves.toBeUndefined();
  });
});
