// TEST_PLAN §3: bundle Zod round-trip; merge union/LWW/tombstones; checksum mismatch rejected.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BACKUP_FORMAT_VERSION, canonicalJson, createBundle, mergeTable, mergeTables, parseBundle, type BackupBundle } from '../../src';

const sha = async (s: string) => createHash('sha256').update(s).digest('hex');

const sample = (): Omit<BackupBundle, 'format' | 'formatVersion' | 'checksums'> => ({
  appVersion: '0.1.0',
  createdAt: 1000,
  deviceId: 'dev-1',
  scope: { profileIds: ['p1'], langs: ['xx'] },
  core: { schemaVersion: 1, tables: { profiles: [{ id: 'p1', displayName: 'Me', updatedAt: 5 }] } },
  langs: { xx: { schemaVersion: 1, packVersion: '0.1.0', tables: { reviewLog: [{ id: 'e1', profileId: 'p1', ts: 10 }] } } },
});

describe('canonicalJson', () => {
  it('sorts keys and drops undefined', () => {
    expect(canonicalJson({ b: 1, a: [1, { d: undefined, c: 'x' }] })).toBe('{"a":[1,{"c":"x"}],"b":1}');
  });
});

describe('bundle', () => {
  it('round-trips through JSON', async () => {
    const b = await createBundle(sample(), sha);
    const r = await parseBundle(JSON.stringify(b), sha);
    expect(r).toEqual({ ok: true, bundle: b });
  });
  it('writes formatVersion 3 (ADR-0056 journal tables, ADR-0058 corner articles)', async () => {
    expect(BACKUP_FORMAT_VERSION).toBe(3);
    expect((await createBundle(sample(), sha)).formatVersion).toBe(3);
  });
  it('still restores a formatVersion 2 backup, upgraded to the current shape', async () => {
    const b = await createBundle(sample(), sha);
    const r = await parseBundle(JSON.stringify({ ...b, formatVersion: 2 }), sha);
    expect(r).toEqual({ ok: true, bundle: { ...b, formatVersion: 3 } });
  });
  it('still restores a formatVersion 1 backup, upgraded to the current shape', async () => {
    const b = await createBundle(sample(), sha);
    const v1 = { ...b, formatVersion: 1 };
    const r = await parseBundle(JSON.stringify(v1), sha);
    expect(r).toEqual({ ok: true, bundle: { ...b, formatVersion: 3 } });
  });
  it('rejects a formatVersion that is not a positive integer', async () => {
    const b = await createBundle(sample(), sha);
    expect(await parseBundle(JSON.stringify({ ...b, formatVersion: 0 }), sha)).toMatchObject({ error: 'invalid' });
    expect(await parseBundle(JSON.stringify({ ...b, formatVersion: 1.5 }), sha)).toMatchObject({ error: 'invalid' });
  });
  it('rejects a checksum mismatch', async () => {
    const b = await createBundle(sample(), sha);
    b.langs.xx!.tables.reviewLog![0]!.ts = 11;
    const r = await parseBundle(JSON.stringify(b), sha);
    expect(r).toMatchObject({ ok: false, error: 'checksum', detail: 'xx.reviewLog' });
  });
  it('rejects non-JSON, unknown and newer formats, and unknown tables', async () => {
    expect(await parseBundle('{', sha)).toMatchObject({ error: 'not-json' });
    expect(await parseBundle('{"format":"other"}', sha)).toMatchObject({ error: 'unknown-format' });
    expect(await parseBundle('{"format":"lingua-worlds-backup","formatVersion":4}', sha)).toMatchObject({ error: 'newer-format' });
    const b = await createBundle(sample(), sha);
    (b.core.tables as Record<string, unknown>).secrets = [{ x: 1 }];
    expect(await parseBundle(JSON.stringify(b), sha)).toMatchObject({ error: 'invalid' });
    const h = await createBundle(sample(), sha);
    (h.langs.xx!.tables as Record<string, unknown>).hiddenItems = [];
    expect(await parseBundle(JSON.stringify(h), sha)).toMatchObject({ error: 'invalid' });
  });
});

describe('merge', () => {
  it('unions append-only tables by id, keeping the local copy', () => {
    const r = mergeTable('reviewLog', [{ id: 'a', v: 1 }], [{ id: 'a', v: 2 }, { id: 'b', v: 3 }]);
    expect(r.rows).toEqual([{ id: 'a', v: 1 }, { id: 'b', v: 3 }]);
    expect(r.stats).toEqual({ added: 1, replaced: 0, kept: 1 });
  });
  it('last writer wins on updatedAt; ties keep local', () => {
    expect(mergeTable('profiles', [{ id: 'p', n: 'old', updatedAt: 1 }], [{ id: 'p', n: 'new', updatedAt: 2 }]).rows[0]!.n).toBe('new');
    expect(mergeTable('profiles', [{ id: 'p', n: 'mine', updatedAt: 2 }], [{ id: 'p', n: 'theirs', updatedAt: 2 }]).rows[0]!.n).toBe('mine');
  });
  it('a newer tombstone wins over an older edit, an older tombstone loses', () => {
    const edit = { profileId: 'p', key: 'k', value: 1, updatedAt: 5 };
    expect(mergeTable('settings', [edit], [{ ...edit, updatedAt: 3, deletedAt: 9 }]).rows[0]!.deletedAt).toBe(9);
    expect(mergeTable('settings', [{ ...edit, updatedAt: 10 }], [{ ...edit, updatedAt: 3, deletedAt: 4 }]).rows[0]!.deletedAt).toBeUndefined();
  });
  it('compound keys distinguish rows', () => {
    const r = mergeTable('cards', [{ profileId: 'p', unitId: 'u', facet: 'R', updatedAt: 1 }], [{ profileId: 'p', unitId: 'u', facet: 'W', updatedAt: 1 }]);
    expect(r.rows).toHaveLength(2);
  });
  it('minutesLedger keeps the larger value, never the sum', () => {
    const k = { profileId: 'p', dayKey: 'd', lang: 'xx', strand: 'input', skill: 'R', mode: 'screen' };
    expect(mergeTable('minutesLedger', [{ ...k, minutes: 5 }], [{ ...k, minutes: 7 }]).rows[0]!.minutes).toBe(7);
    expect(mergeTable('minutesLedger', [{ ...k, minutes: 9 }], [{ ...k, minutes: 7 }]).rows[0]!.minutes).toBe(9);
  });
  it('uses the table time field where rows have no updatedAt', () => {
    const k = { profileId: 'p', unitId: 'u', contextId: 'c' };
    expect(mergeTable('contextsSeen', [{ ...k, lastShownAt: 1, count: 1 }], [{ ...k, lastShownAt: 2, count: 4 }]).rows[0]!.count).toBe(4);
  });
  it('rejects unknown tables and merges table sets', () => {
    expect(() => mergeTable('hiddenItems', [{ id: 'x' }], [])).toThrow();
    const m = mergeTables({ profiles: [{ id: 'a', updatedAt: 1 }] }, { sessions: [{ id: 's' }] });
    expect(Object.keys(m.tables).sort()).toEqual(['profiles', 'sessions']);
  });
});
