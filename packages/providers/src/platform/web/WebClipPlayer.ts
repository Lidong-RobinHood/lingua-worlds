// ClipPlayer over one reused HTMLAudioElement (iOS: media plays only from a tap, and a single element keeps
// the audio session; CLAUDE.md known traps). Clip URLs are build-time asset URLs (lang → clipHash → url).
import type { ClipPlayer } from '@lw/core';
import { sharedAudio } from './sharedAudio';

export class WebClipPlayer implements ClipPlayer {
  private el: HTMLAudioElement | undefined;
  constructor(private readonly urls: Record<string, Record<string, string>>) {}

  url(lang: string, clipHash: string): string | undefined {
    return this.urls[lang]?.[clipHash];
  }
  has(lang: string, clipHash: string): boolean {
    return !!this.urls[lang]?.[clipHash];
  }
  async play(lang: string, clipHash: string): Promise<boolean> {
    const url = this.urls[lang]?.[clipHash];
    if (!url) return false;
    this.el ??= sharedAudio();
    this.el.pause();
    this.el.src = url;
    try {
      await this.el.play();
      return true;
    } catch {
      return false;
    }
  }
  stop(): void {
    this.el?.pause();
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
