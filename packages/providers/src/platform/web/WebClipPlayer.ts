// ClipPlayer over one reused HTMLAudioElement (iOS: media plays only from a tap, and a single element keeps
// the audio session; CLAUDE.md known traps). Clips are served at `<base><lang>/<clipHash>.m4a` with a per-pack
// `<lang>/index.json` list, loaded with the pack's content, so no clip table sits in the start-up bundle (UI_SPEC §10).
import { CALL } from '@lw/core';
import type { BlobLike, ClipPlayer, PlayOpts } from '@lw/core';
import { sharedAudio } from './sharedAudio';

/** Where clips live and which exist (injected so tests need no network). */
export interface ClipSource {
  url(lang: string, clipHash: string): string;
  list(lang: string): Promise<readonly string[]>;
}

/** Same-origin static clips under `base` (e.g. "./clips/"). A missing list (HTTP error) means "no clips for this
 * pack"; a network failure rejects, so the player can try again later (it is not remembered).
 * This same-origin read of the app's own static files is not a third-party call and stays out of the request log,
 * like the app's script chunks (ADR-0046). */
export function staticClipSource(base: string, fetchJson: (url: string) => Promise<unknown> = defaultFetchJson): ClipSource {
  return {
    url: (lang, h) => `${base}${lang}/${h}.m4a`,
    list: async (lang) => {
      const v = await fetchJson(`${base}${lang}/index.json`);
      return Array.isArray(v) ? (v as string[]) : [];
    },
  };
}
async function defaultFetchJson(url: string): Promise<unknown> {
  const r = await fetch(url);
  if (!r.ok) return undefined;
  return r.json();
}

/** A fixed lang → clipHash → url table (tests, tools). */
export function mapClipSource(urls: Record<string, Record<string, string>>): ClipSource {
  return { url: (lang, h) => urls[lang]?.[h] ?? '', list: async (lang) => Object.keys(urls[lang] ?? {}) };
}

/** Loudness per frame (RMS), scaled so the loudest frame is about 1.35 (the mouth opens fully on the strong syllables). Pure. */
export function envelopeOf(samples: ArrayLike<number>, sampleRate: number, fps: number): number[] {
  const n = Math.max(1, Math.floor(sampleRate / fps));
  const out: number[] = [];
  for (let i = 0; i < samples.length; i += n) {
    let sum = 0;
    const end = Math.min(samples.length, i + n);
    for (let k = i; k < end; k++) sum += samples[k]! * samples[k]!;
    out.push(Math.sqrt(sum / (end - i)));
  }
  const max = Math.max(1e-6, ...out);
  return out.map((v) => Math.min(1, (v / max) * 1.35));
}

export class WebClipPlayer implements ClipPlayer {
  private el: HTMLAudioElement | undefined;
  private ended: (() => void) | undefined;
  private readonly known = new Map<string, Set<string>>();
  private readonly loading = new Map<string, Promise<void>>();
  constructor(private readonly source: ClipSource) {}

  prepare(lang: string): Promise<void> {
    let p = this.loading.get(lang);
    if (!p) {
      p = this.source.list(lang).then(
        (hs) => void this.known.set(lang, new Set(hs)),
        () => void this.loading.delete(lang), // offline before the SW cached the list: try again next time
      );
      this.loading.set(lang, p);
    }
    return p;
  }
  url(lang: string, clipHash: string): string | undefined {
    return this.has(lang, clipHash) ? this.source.url(lang, clipHash) : undefined;
  }
  has(lang: string, clipHash: string): boolean {
    return !!this.known.get(lang)?.has(clipHash);
  }
  async play(lang: string, clipHash: string, opts: PlayOpts = {}): Promise<boolean> {
    const url = this.url(lang, clipHash);
    if (!url) return false;
    return this.start(url, opts);
  }
  /** Shadowing: plays the learner's own recording from memory; the object URL is revoked when it ends. */
  async playBlob(blob: BlobLike, opts: PlayOpts = {}): Promise<boolean> {
    const url = URL.createObjectURL(blob as Blob);
    return this.start(url, { ...opts, onEnded: () => (URL.revokeObjectURL(url), opts.onEnded?.()) });
  }
  /** ADR-0056: the journal's voice note, stored as bytes in the language database. */
  playBytes(data: ArrayBuffer, mime: string, opts: PlayOpts = {}): Promise<boolean> {
    return this.playBlob(new Blob([data], mime ? { type: mime } : {}), opts);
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
  /** ADR-0104: loudness of a clip over time for the call's moving mouth, read from the recording (a same-origin read of the app's own
   *  file, like the clips themselves: not a third-party call). The decoding runs in an OfflineAudioContext, which attaches nothing to the
   *  shared element. Cached for the last few clips; null when the file or its codec cannot be read. */
  private readonly envelopes = new Map<string, readonly number[] | null>();
  async envelope(lang: string, clipHash: string): Promise<readonly number[] | null> {
    const key = `${lang}/${clipHash}`;
    if (this.envelopes.has(key)) return this.envelopes.get(key)!;
    const url = this.url(lang, clipHash);
    let out: readonly number[] | null = null;
    try {
      const Ctx = (globalThis as { OfflineAudioContext?: typeof OfflineAudioContext; webkitOfflineAudioContext?: typeof OfflineAudioContext }).OfflineAudioContext ?? (globalThis as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
      if (url && Ctx) {
        const bytes = await (await fetch(url)).arrayBuffer();
        const buf = await new Ctx(1, 1, 22050).decodeAudioData(bytes);
        out = envelopeOf(buf.getChannelData(0), buf.sampleRate, CALL.envelopeFps);
      }
    } catch {
      out = null;
    }
    if (this.envelopes.size >= 24) this.envelopes.delete(this.envelopes.keys().next().value!);
    this.envelopes.set(key, out);
    return out;
  }
  position(): number | undefined {
    const el = this.el;
    return el && !el.paused && !el.ended ? el.currentTime : undefined;
  }
  stop(): void {
    if (!this.el) return;
    this.el.pause();
    // the element is shared with the episode player: a stopped clip must not call its `onEnded` later
    if (this.ended) this.el.removeEventListener('ended', this.ended);
    this.ended = undefined;
    // the element is shared with the episode player: leave it at normal speed
    this.el.playbackRate = this.el.defaultPlaybackRate = 1;
  }
}
