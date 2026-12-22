// PRIVACY P7 (request log), §4 (KeyVault), PackStore, sha256, clock.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { PassphraseRequiredError, WebCryptoKeyVault } from '../src/cloud';
import { BundledPackStore, DexieRepos, FetchHttp, WebClipPlayer, mapClipSource, staticClipSource, sha256Hex, systemClock } from '../src';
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

describe('WebClipPlayer', () => {
  it('answers has/url only after prepare(lang)', async () => {
    const g = { xx: { ab12: '/assets/ab12-1.m4a' }, yy: { cd34: '/assets/cd34-2.m4a' } };
    const p = new WebClipPlayer(mapClipSource(g));
    expect(p.has('xx', 'ab12')).toBe(false); // not prepared yet
    await p.prepare('xx');
    expect(p.has('xx', 'ab12')).toBe(true);
    expect(p.has('xx', 'cd34')).toBe(false);
    expect(p.url('xx', 'ab12')).toBe('/assets/ab12-1.m4a');
  });
});

describe('staticClipSource', () => {
  it('builds <base><lang>/<hash>.m4a and reads <lang>/index.json; a missing list (404) means no clips', async () => {
    const seen: string[] = [];
    const src = staticClipSource('./clips/', async (u) => {
      seen.push(u);
      if (u.includes('/yy/')) return undefined;
      return ['ab12'];
    });
    expect(src.url('xx', 'ab12')).toBe('./clips/xx/ab12.m4a');
    expect(await src.list('xx')).toEqual(['ab12']);
    expect(await src.list('yy')).toEqual([]);
    expect(seen).toEqual(['./clips/xx/index.json', './clips/yy/index.json']);
    const p = new WebClipPlayer(src);
    await Promise.all([p.prepare('xx'), p.prepare('xx')]);
    expect(seen.filter((u) => u.includes('/xx/'))).toHaveLength(2); // one list call per pack (the earlier one was list())
    expect(p.has('xx', 'ab12')).toBe(true);
  });
});

describe('WebClipPlayer failures and stop (verification S2, S7)', () => {
  it('a failed list load is not remembered: the next prepare() tries again', async () => {
    let fail = true;
    const src = staticClipSource('./clips/', async () => {
      if (fail) throw new TypeError('offline');
      return ['ab12'];
    });
    await expect(src.list('xx')).rejects.toThrow('offline');
    const p = new WebClipPlayer(src);
    await p.prepare('xx'); // resolves; the pack just has no known clips yet
    expect(p.has('xx', 'ab12')).toBe(false);
    fail = false;
    await p.prepare('xx');
    expect(p.has('xx', 'ab12')).toBe(true);
  });
});

