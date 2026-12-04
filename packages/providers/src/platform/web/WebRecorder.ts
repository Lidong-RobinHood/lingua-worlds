// Recorder port for browsers (ARCHITECTURE §7, ADR-0055): one utterance with getUserMedia + MediaRecorder,
// started by a tap. The blob stays in memory; it leaves the device only when the learner sends it to a speech
// provider they switched on. The microphone is released after every utterance.
//
// Platform notes (docs/known-pitfalls.md "Microphone and speech recognition"):
// - iPhone writes audio/mp4 (AAC), Chromium audio/webm (Opus), Firefox audio/ogg: the type is read back from the
//   recorder, never assumed;
// - a refused or missing microphone is reported as RecorderError (the UI explains where to allow it);
// - the level meter is best effort: if the audio graph cannot start, recording still works.
import type { BlobLike, Recorder, RecorderErrorCode } from '@lw/core';
import { RecorderError } from '@lw/core';
import { meterLevel, pickRecordingMime } from './pcm';

/** The longest single recording (the on-device recogniser hears 30 s at most). */
export const MAX_RECORDING_MS = 30_000;

/** The DOM error names getUserMedia rejects with → why the microphone did not start. */
export function recorderErrorCode(name: string | undefined): RecorderErrorCode {
  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return 'denied';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'OverconstrainedError':
      return 'no-device';
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'busy';
    case 'NotSupportedError':
    case 'TypeError':
      return 'unsupported';
    default:
      return 'unknown';
  }
}

interface TrackLike {
  stop(): void;
}
export interface StreamLike {
  getTracks(): TrackLike[];
}
export interface MediaRecorderLike {
  readonly mimeType: string;
  readonly state: string;
  ondataavailable: ((e: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
  onerror: ((e: unknown) => void) | null;
  start(timeslice?: number): void;
  stop(): void;
}
/** Everything the recorder takes from the browser (replaced in tests). */
export interface RecorderEnv {
  getUserMedia?: (constraints: { audio: unknown }) => Promise<StreamLike>;
  Recorder?: { new (stream: StreamLike, opts?: { mimeType: string }): MediaRecorderLike; isTypeSupported?(type: string): boolean };
  /** Starts a level meter on the stream; returns its stop function. */
  meter?: (stream: StreamLike, onLevel: (level: number) => void) => () => void;
}

function browserEnv(): RecorderEnv {
  const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
  return {
    ...(md?.getUserMedia ? { getUserMedia: (c: { audio: unknown }) => md.getUserMedia(c as MediaStreamConstraints) as unknown as Promise<StreamLike> } : {}),
    ...(typeof MediaRecorder !== 'undefined' ? { Recorder: MediaRecorder as unknown as NonNullable<RecorderEnv['Recorder']> } : {}),
    meter: browserMeter,
  };
}

function browserMeter(stream: StreamLike, onLevel: (level: number) => void): () => void {
  const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const Ctx = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctx) return () => undefined;
  const ctx = new Ctx();
  // iPhone: a context made while the microphone is live may start; resume() covers the suspended case
  void ctx.resume().catch(() => undefined);
  const source = ctx.createMediaStreamSource(stream as unknown as MediaStream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  source.connect(analyser); // not connected to the speakers: no echo
  const buf = new Float32Array(analyser.fftSize);
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(buf);
    onLevel(meterLevel(buf));
  }, 100);
  return () => {
    clearInterval(timer);
    source.disconnect();
    void ctx.close().catch(() => undefined);
  };
}

export class WebRecorder implements Recorder {
  private rec: MediaRecorderLike | null = null;
  private stream: StreamLike | null = null;
  private chunks: Blob[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;
  private stopMeter: (() => void) | undefined;
  private finished: Promise<BlobLike> | null = null;
  private starting = false;

  constructor(private readonly env: RecorderEnv = browserEnv()) {}

  async isAvailable(): Promise<boolean> {
    return !!this.env.Recorder && !!this.env.getUserMedia;
  }

  async start(opts: { maxMs?: number; onLevel?(level: number): void } = {}): Promise<void> {
    if (this.rec || this.starting) return;
    const { getUserMedia, Recorder: Rec } = this.env;
    if (!getUserMedia || !Rec) throw new RecorderError('unsupported');
    this.starting = true;
    this.finished = null;
    try {
      let stream: StreamLike;
      try {
        // called first thing in the tap handler: iPhone shows its permission sheet only for a user action
        stream = await getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
      } catch (e) {
        throw new RecorderError(recorderErrorCode((e as { name?: string } | undefined)?.name), (e as { name?: string } | undefined)?.name);
      }
      this.stream = stream;
      const mimeType = pickRecordingMime((t) => Rec.isTypeSupported?.(t) ?? false);
      this.chunks = [];
      let rec: MediaRecorderLike;
      try {
        rec = new Rec(stream, mimeType ? { mimeType } : undefined);
      } catch {
        rec = new Rec(stream); // a platform that lists a type it then refuses: take its default
      }
      rec.ondataavailable = (e) => {
        if (e.data.size) this.chunks.push(e.data);
      };
      try {
        rec.start();
      } catch (e) {
        this.release();
        throw new RecorderError('unknown', (e as { name?: string } | undefined)?.name);
      }
      this.rec = rec;
      if (opts.onLevel && this.env.meter) {
        try {
          this.stopMeter = this.env.meter(stream, opts.onLevel);
        } catch {
          this.stopMeter = undefined;
        }
      }
      this.timer = setTimeout(() => void this.stop(), Math.min(opts.maxMs ?? MAX_RECORDING_MS, MAX_RECORDING_MS));
    } finally {
      this.starting = false;
    }
  }

  private release(): void {
    this.stopMeter?.();
    this.stopMeter = undefined;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.rec = null;
    this.chunks = [];
  }

  /** Ends the recording. After the time limit ended it already, this returns that same recording. */
  stop(): Promise<BlobLike> {
    const rec = this.rec;
    clearTimeout(this.timer);
    if (!rec) return this.finished ?? Promise.resolve(new Blob([], { type: 'audio/webm' }));
    if (this.finished) return this.finished;
    this.finished = new Promise<BlobLike>((resolve) => {
      const done = () => {
        const blob = new Blob(this.chunks, { type: rec.mimeType || this.chunks[0]?.type || 'audio/webm' });
        this.release();
        resolve(blob);
      };
      rec.onstop = done;
      rec.onerror = done;
      if (rec.state !== 'inactive') rec.stop();
      else done();
    });
    return this.finished;
  }
}
