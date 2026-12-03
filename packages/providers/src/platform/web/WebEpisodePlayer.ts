// EpisodePlayer, ADR-0016 `playlist` strategy: pack clips and generated silences played back to back on the one
// shared <audio> element; Media Session gives lock-screen / headset chapter actions (§12, ADR-0007).
// A clip the platform cannot decode is "played" as silence of its length, so an episode never stalls.
import type { EpisodeChapterAction, EpisodePlayer, RenderedEpisode } from '@lw/core';
import { sharedAudio, silenceWav } from './sharedAudio';

type AudioLike = Pick<HTMLAudioElement, 'src' | 'currentTime' | 'paused' | 'play' | 'pause' | 'addEventListener' | 'removeEventListener'>;
type SessionLike = { metadata: unknown; setActionHandler(a: string, h: (() => void) | null): void; playbackState?: string };
export interface EpisodePlayerDeps {
  audio: () => AudioLike;
  mediaSession?: SessionLike;
  metadata?: (m: { title: string; artist?: string; album?: string }) => unknown;
  objectUrl: (bytes: Uint8Array) => string;
  setTimeout: (f: () => void, ms: number) => unknown;
  clearTimeout: (h: unknown) => void;
}

export const SILENCE_PREFIX = 'silence:';

export class WebEpisodePlayer implements EpisodePlayer {
  readonly strategy = 'playlist' as const;
  private ep: RenderedEpisode | undefined;
  private starts: number[] = [];
  private idx = 0;
  private playing = false;
  private fallback: unknown;
  private chapter = -1;
  private readonly silences = new Map<number, string>();
  private actionCb: (a: EpisodeChapterAction) => void = () => {};
  private posCb: (s: number) => void = () => {};
  private endCb: () => void = () => {};
  private readonly el: AudioLike;

  constructor(private readonly d: EpisodePlayerDeps = webDeps()) {
    this.el = d.audio();
  }

  private readonly onEndedEl = () => this.advance();
  private readonly onErrorEl = () => {
    // undecodable or missing clip: wait its length, then continue
    const e = this.ep?.entries[this.idx];
    if (!e || !this.playing) return;
    this.d.clearTimeout(this.fallback);
    this.fallback = this.d.setTimeout(() => this.advance(), e.durSec * 1000);
  };
  private readonly onTimeEl = () => this.posCb(this.position());

  async load(ep: RenderedEpisode): Promise<void> {
    this.stop();
    this.ep = ep;
    let t = 0;
    this.starts = ep.entries.map((e) => {
      const s = t;
      t += e.durSec;
      return s;
    });
    this.idx = 0;
    this.chapter = -1;
    this.el.addEventListener('ended', this.onEndedEl);
    this.el.addEventListener('error', this.onErrorEl);
    this.el.addEventListener('timeupdate', this.onTimeEl);
    const ms = this.d.mediaSession;
    if (ms) {
      ms.setActionHandler('previoustrack', () => this.chapterAction('previous'));
      ms.setActionHandler('nexttrack', () => this.chapterAction('next'));
      ms.setActionHandler('play', () => void this.play());
      ms.setActionHandler('pause', () => this.pause());
    }
    this.setSrc();
  }

  /** Total length (s). */
  duration(): number {
    const last = this.ep?.entries.at(-1);
    return last ? this.starts.at(-1)! + last.durSec : 0;
  }
  position(): number {
    return (this.starts[this.idx] ?? 0) + (this.fallback ? 0 : this.el.currentTime || 0);
  }
  currentChapter(): number {
    return this.ep?.entries[this.idx]?.chapter ?? 0;
  }
  private chapterStart(ch: number): number {
    const i = this.ep?.entries.findIndex((e) => e.chapter === ch) ?? -1;
    return i < 0 ? 0 : this.starts[i]!;
  }
  /** On-screen buttons and the headset share one path. */
  chapterAction(action: 'previous' | 'next'): void {
    const ch = this.currentChapter();
    this.actionCb({ action, chapterIndex: ch, atSec: this.position() - this.chapterStart(ch) });
  }
  seekChapter(ch: number): void {
    this.seek(this.chapterStart(ch));
  }

  private url(i: number): string {
    const u = this.ep!.entries[i]!.url;
    if (!u.startsWith(SILENCE_PREFIX)) return u;
    const ms = Math.round(Number(u.slice(SILENCE_PREFIX.length)) / 100) * 100;
    let s = this.silences.get(ms);
    if (!s) {
      s = this.d.objectUrl(silenceWav(ms));
      this.silences.set(ms, s);
    }
    return s;
  }
  private setSrc(offset = 0): void {
    if (!this.ep || this.idx >= this.ep.entries.length) return;
    this.d.clearTimeout(this.fallback);
    this.fallback = undefined;
    this.el.src = this.url(this.idx);
    if (offset) this.el.currentTime = offset;
    const ch = this.currentChapter();
    if (ch !== this.chapter) {
      this.chapter = ch;
      const c = this.ep.chapters[ch];
      if (this.d.mediaSession && this.d.metadata && c) this.d.mediaSession.metadata = this.d.metadata({ title: c.title, ...(c.subtitle ? { artist: c.subtitle } : {}) });
    }
  }
  private advance(): void {
    if (!this.ep) return;
    this.fallback = undefined;
    if (this.idx + 1 >= this.ep.entries.length) {
      this.playing = false;
      this.endCb();
      return;
    }
    this.idx++;
    this.setSrc();
    this.posCb(this.position());
    if (this.playing) void this.el.play().catch(this.onErrorEl);
  }

  async play(): Promise<void> {
    if (!this.ep) return;
    this.playing = true;
    if (this.d.mediaSession) this.d.mediaSession.playbackState = 'playing';
    try {
      await this.el.play();
    } catch {
      this.onErrorEl();
    }
  }
  pause(): void {
    this.playing = false;
    this.d.clearTimeout(this.fallback);
    this.el.pause();
    if (this.d.mediaSession) this.d.mediaSession.playbackState = 'paused';
  }
  seek(sec: number): void {
    if (!this.ep) return;
    let i = this.starts.findIndex((s, k) => sec >= s && sec < s + this.ep!.entries[k]!.durSec);
    if (i < 0) i = sec <= 0 ? 0 : this.ep.entries.length - 1;
    this.idx = i;
    this.setSrc(sec - this.starts[i]!);
    this.posCb(this.position());
    if (this.playing) void this.el.play().catch(this.onErrorEl);
  }
  stop(): void {
    this.playing = false;
    this.d.clearTimeout(this.fallback);
    this.el.pause();
    this.el.removeEventListener('ended', this.onEndedEl);
    this.el.removeEventListener('error', this.onErrorEl);
    this.el.removeEventListener('timeupdate', this.onTimeEl);
    const ms = this.d.mediaSession;
    if (ms) for (const a of ['previoustrack', 'nexttrack', 'play', 'pause']) ms.setActionHandler(a, null);
  }
  onChapterAction(cb: (a: EpisodeChapterAction) => void): void {
    this.actionCb = cb;
  }
  onPosition(cb: (sec: number) => void): void {
    this.posCb = cb;
  }
  onEnded(cb: () => void): void {
    this.endCb = cb;
  }
}

function webDeps(): EpisodePlayerDeps {
  const ms = typeof navigator !== 'undefined' && 'mediaSession' in navigator ? (navigator.mediaSession as unknown as SessionLike) : undefined;
  return {
    audio: sharedAudio,
    ...(ms ? { mediaSession: ms } : {}),
    ...(typeof MediaMetadata !== 'undefined' ? { metadata: (m: { title: string; artist?: string }) => new MediaMetadata(m) } : {}),
    objectUrl: (b) => URL.createObjectURL(new Blob([b as BlobPart], { type: 'audio/wav' })),
    setTimeout: (f, ms2) => setTimeout(f, ms2),
    clearTimeout: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
  };
}
