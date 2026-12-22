// ADR-0104: the loudness envelope of a clip (the moving mouth of the call screen) is read from the recording in an OfflineAudioContext,
// cached, and null when the file or its codec cannot be read; the shared element is never touched.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WebClipPlayer, envelopeOf, mapClipSource } from '../src';

afterEach(() => vi.unstubAllGlobals());

describe('envelopeOf', () => {
  it('is the loudness per frame, scaled so that the loudest is 1', () => {
    const rate = 300;
    const samples = new Float32Array(rate);
    for (let i = 0; i < rate; i++) samples[i] = i < rate / 2 ? 0 : Math.sin(i) * 0.2;
    const e = envelopeOf(samples, rate, 30);
    expect(e).toHaveLength(30);
    expect(Math.max(...e)).toBe(1);
    expect(e[0]).toBe(0);
    expect(e[29]).toBeGreaterThan(0.5);
  });
});

describe('WebClipPlayer.envelope', () => {
  const player = () => new WebClipPlayer(mapClipSource({ xx: { ab: '/c/ab.m4a' } }));
  it('decodes once and caches; false without the clip', async () => {
    const decode = vi.fn(async () => ({ sampleRate: 300, getChannelData: () => Float32Array.from({ length: 300 }, (_, i) => (i % 20 < 10 ? 0.5 : 0)) }));
    vi.stubGlobal('OfflineAudioContext', class { decodeAudioData = decode; });
    const fetched = vi.fn(async () => ({ arrayBuffer: async () => new ArrayBuffer(8) }));
    vi.stubGlobal('fetch', fetched);
    const p = player();
    await p.prepare('xx');
    const a = await p.envelope('xx', 'ab');
    expect(a).toHaveLength(30);
    expect(await p.envelope('xx', 'ab')).toBe(a);
    expect(fetched).toHaveBeenCalledTimes(1);
    expect(await p.envelope('xx', 'missing')).toBeNull();
  });
  it('null when the codec cannot be decoded, and nothing is playing at first', async () => {
    vi.stubGlobal('OfflineAudioContext', class { decodeAudioData = async () => { throw new Error('codec'); }; });
    vi.stubGlobal('fetch', async () => ({ arrayBuffer: async () => new ArrayBuffer(8) }));
    const p = player();
    await p.prepare('xx');
    expect(await p.envelope('xx', 'ab')).toBeNull();
    expect(p.position()).toBeUndefined();
  });
});
