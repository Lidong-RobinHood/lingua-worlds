// ClipPlayer over one reused HTMLAudioElement (iOS: media plays only from a tap, and a single element keeps
// the audio session; CLAUDE.md known traps). Clip URLs are build-time asset URLs (lang → clipHash → url).
import type { BlobLike, ClipPlayer, PlayOpts } from '@lw/core';
import { sharedAudio } from './sharedAudio';

export class WebClipPlayer implements ClipPlayer {
  private el: HTMLAudioElement | undefined;
  private ended: (() => void) | undefined;
  constructor(private readonly urls: Record<string, Record<string, string>>) {}

  url(lang: string, clipHash: string): string | undefined {
    return this.urls[lang]?.[clipHash];
  }
  has(lang: string, clipHash: string): boolean {
    return !!this.urls[lang]?.[clipHash];
  }
  async play(lang: string, clipHash: string, opts: PlayOpts = {}): Promise<boolean> {
    const url = this.urls[lang]?.[clipHash];
    if (!url) return false;
    return this.start(url, opts);
  }
  /** Shadowing: plays the learner's own recording from memory; the object URL is revoked when it ends. */
  async playBlob(blob: BlobLike, opts: PlayOpts = {}): Promise<boolean> {
    const url = URL.createObjectURL(blob as Blob);
    return this.start(url, { ...opts, onEnded: () => (URL.revokeObjectURL(url), opts.onEnded?.()) });
  }
  private async start(url: string, opts: PlayOpts): Promise<boolean> {
    this.el ??= sharedAudio();
    const el = this.el;
    el.pause();
    if (this.ended) el.removeEventListener('ended', this.ended);
    this.ended = undefined;
    el.src = url;
    // UI_SPEC §3.6 speed 0.75–1.25×; pitch kept (preservesPitch is on by default where supported)
    el.playbackRate = el.defaultPlaybackRate = opts.rate ?? 1;
    if (opts.onEnded) {
      const cb = opts.onEnded;
      this.ended = () => {
        el.removeEventListener('ended', this.ended!);
        this.ended = undefined;
        cb();
      };
      el.addEventListener('ended', this.ended);
    }
    // a source the platform cannot decode fires 'error'; play() may then stay pending, so race the two
    let onError: (() => void) | undefined;
    const failed = new Promise<never>((_, reject) => {
      onError = () => reject(new Error('media error'));
      el.addEventListener('error', onError, { once: true });
    });
    try {
      await Promise.race([el.play(), failed]);
      return true;
    } catch {
      return false;
    } finally {
      if (onError) el.removeEventListener('error', onError);
      failed.catch(() => undefined);
    }
  }
  stop(): void {
    if (!this.el) return;
    this.el.pause();
    // the element is shared with the episode player: leave it at normal speed
    this.el.playbackRate = this.el.defaultPlaybackRate = 1;
  }
}

/** Groups Vite glob results ("…/packs/<lang>/audio/<hash>.m4a" → url) by pack folder and clip hash. */
export function groupClipUrls(glob: Record<string, string>): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const [path, url] of Object.entries(glob)) {
    const m = /\/packs\/([^/]+)\/audio\/([0-9a-f]+)\.m4a$/.exec(path);
    if (m) (out[m[1]!] ??= {})[m[2]!] = url;
  }
  return out;
}
