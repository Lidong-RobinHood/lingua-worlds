// ADR-0016 playlist player: clips and silences in order, chapter actions with in-chapter offsets, Media Session
// handlers, undecodable clips advance after their length, end callback.
import { describe, expect, it } from 'vitest';
import { WebEpisodePlayer, silenceWav, type EpisodePlayerDeps } from '../src';
import type { EpisodeChapterAction, RenderedEpisode } from '@lw/core';

class FakeAudio {
  src = '';
  currentTime = 0;
  paused = true;
  failSrc = new Set<string>();
  private l: Record<string, (() => void)[]> = {};
  addEventListener(t: string, f: () => void) {
    (this.l[t] ??= []).push(f);
  }
  removeEventListener(t: string, f: () => void) {
    this.l[t] = (this.l[t] ?? []).filter((x) => x !== f);
  }
  emit(t: string) {
    for (const f of this.l[t] ?? []) f();
  }
  async play() {
    if (this.failSrc.has(this.src)) throw new Error('decode');
    this.paused = false;
  }
  pause() {
    this.paused = true;
  }
}
function setup() {
  const audio = new FakeAudio();
  const handlers: Record<string, (() => void) | null> = {};
  const timers: (() => void)[] = [];
  const ms = { metadata: undefined as unknown, setActionHandler: (a: string, h: (() => void) | null) => (handlers[a] = h) };
  const deps: EpisodePlayerDeps = { audio: () => audio as unknown as HTMLAudioElement, mediaSession: ms, metadata: (m) => m, objectUrl: (b) => `blob:${b.length}`, setTimeout: (f) => timers.push(f), clearTimeout: () => {} };
  return { audio, handlers, timers, ms, p: new WebEpisodePlayer(deps) };
}
const ep: RenderedEpisode = {
  id: 'e',
  entries: [
    { url: 'a.m4a', durSec: 2, chapter: 0 },
    { url: 'silence:1000', durSec: 1, chapter: 0 },
    { url: 'b.m4a', durSec: 3, chapter: 1 },
    { url: 'silence:2500', durSec: 2.5, chapter: 1 },
  ],
  chapters: [{ title: 'Opener' }, { title: 'Drill', subtitle: 'x' }],
};

describe('WebEpisodePlayer (ADR-0016)', () => {
  it('silenceWav is a valid PCM header of the right length', () => {
    const w = silenceWav(1000);
    expect(String.fromCharCode(...w.slice(0, 4))).toBe('RIFF');
    expect(w.length).toBe(44 + 16000);
  });
  it('plays entries in order, resolves silences to WAV blobs, ends', async () => {
    const { audio, p, ms } = setup();
    let ended = false;
    p.onEnded(() => (ended = true));
    await p.load(ep);
    await p.play();
    expect(audio.src).toBe('a.m4a');
    expect(ms.metadata).toEqual({ title: 'Opener' });
    audio.emit('ended');
    expect(audio.src).toBe('blob:16044');
    audio.emit('ended');
    expect(audio.src).toBe('b.m4a');
    expect(ms.metadata).toEqual({ title: 'Drill', artist: 'x' });
    audio.emit('ended');
    audio.emit('ended');
    expect(ended).toBe(true);
    expect(p.duration()).toBe(8.5);
  });
  it('headset previous/next report the chapter and the offset inside it', async () => {
    const { audio, p, handlers } = setup();
    const got: EpisodeChapterAction[] = [];
    p.onChapterAction((a) => got.push(a));
    await p.load(ep);
    await p.play();
    audio.emit('ended');
    audio.emit('ended');
    audio.currentTime = 1.5;
    handlers.previoustrack!();
    handlers.nexttrack!();
    expect(got).toEqual([
      { action: 'previous', chapterIndex: 1, atSec: 1.5 },
      { action: 'next', chapterIndex: 1, atSec: 1.5 },
    ]);
    p.seekChapter(0);
    expect(audio.src).toBe('a.m4a');
  });
  it('an undecodable clip advances after its length', async () => {
    const { audio, p, timers } = setup();
    audio.failSrc.add('a.m4a');
    await p.load(ep);
    await p.play();
    expect(timers.length).toBe(1);
    timers[0]!();
    expect(audio.src).toBe('blob:16044');
  });
  it('stop removes the Media Session handlers', async () => {
    const { p, handlers } = setup();
    await p.load(ep);
    p.stop();
    expect(handlers.previoustrack).toBeNull();
  });
});
