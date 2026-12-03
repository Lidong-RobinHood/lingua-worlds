// PRIVACY P7 (request log), §4 (KeyVault), PackStore, sha256, clock.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BundledPackStore, DexieRepos, FetchHttp, PassphraseRequiredError, WebCryptoKeyVault, sha256Hex, systemClock } from '../src';
import { freshIdb } from './helpers';

describe('FetchHttp', () => {
  it('logs every request with purpose, provider, origin, size and status', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const fake = (async () => new Response('{"a":1}', { status: 201 })) as typeof fetch;
    const http = new FetchHttp(repos.core, fake, () => 42);
    const res = await http.request({ url: 'https://api.example.test/v1/x?q=1', method: 'POST', body: 'héllo', purpose: 'grade writing', providerId: 'llm-x' });
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ a: 1 });
    expect(await repos.core.listRequestLog()).toEqual([{ seq: 1, ts: 42, providerId: 'llm-x', purpose: 'grade writing', origin: 'https://api.example.test', method: 'POST', bytesOut: 6, status: 201 }]);
    repos.close();
  });
  it('logs network failures as error and rethrows; respects the log setting', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const boom = (async () => {
      throw new TypeError('offline');
    }) as typeof fetch;
    await expect(new FetchHttp(repos.core, boom, () => 1).request({ url: 'https://x.test/', method: 'GET', purpose: 'p' })).rejects.toThrow('offline');
    expect((await repos.core.listRequestLog())[0]!.status).toBe('error');
    const ok = (async () => new Response('')) as typeof fetch;
    await new FetchHttp(repos.core, ok, () => 2, async () => false).request({ url: 'https://x.test/', method: 'GET', purpose: 'p' });
    expect(await repos.core.listRequestLog()).toHaveLength(1);
    repos.close();
  });
});

describe('WebCryptoKeyVault', () => {
  it('stores keys only as AES-GCM ciphertext and reads them back', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const v = new WebCryptoKeyVault(repos.core.db, () => 'p1', { requirePassphrase: false });
    await v.set('llm-x', 'sk-test-123');
    const row = await repos.core.db.table('secrets').get(['p1', 'llm-x']);
    expect(new TextDecoder().decode(row.ciphertext)).not.toContain('sk-test-123');
    expect(row.iv).toHaveLength(12);
    expect(await v.get('llm-x')).toBe('sk-test-123');
    const dk = await repos.core.db.table('deviceKeys').get('device');
    expect(dk.key.extractable).toBe(false);
    await v.remove('llm-x');
    expect(await v.get('llm-x')).toBeUndefined();
    repos.close();
  });
  it('refuses to save a key without passphrase mode on the shared origin (ADR-0035)', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const v = new WebCryptoKeyVault(repos.core.db, () => 'p1');
    await expect(v.set('llm-x', 'k')).rejects.toBeInstanceOf(PassphraseRequiredError);
    repos.close();
  });
});

describe('BundledPackStore', () => {
  it('serves manifest and JSON files of bundled packs', async () => {
    const ps = new BundledPackStore({ xx: { index: { id: 'xx', lang: 'xx', version: '0.1.0', contentHash: 'h', shards: [{ id: 'seed', path: 'seed.json', bytes: 1 }] }, files: { 'seed.json': async () => ({ default: { units: [1] } }) } } });
    expect((await ps.manifest('xx'))!.version).toBe('0.1.0');
    expect(await ps.manifest('yy')).toBeNull();
    expect(await ps.getJson('xx', 'seed.json')).toEqual({ units: [1] });
    await expect(ps.getJson('xx', 'nope.json')).rejects.toThrow();
    expect(await ps.isInstalled('xx', 'seed')).toBe(true);
    await expect(ps.installShard('xx', 'other')).rejects.toThrow();
    expect(await ps.getAudio()).toBeNull();
  });
});

describe('small adapters', () => {
  it('sha256Hex matches node crypto', async () => {
    expect(await sha256Hex('abc')).toBe(createHash('sha256').update('abc').digest('hex'));
  });
  it('systemClock day key has YYYY-MM-DD shape', () => {
    expect(systemClock.localDayKey(new Date())).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
