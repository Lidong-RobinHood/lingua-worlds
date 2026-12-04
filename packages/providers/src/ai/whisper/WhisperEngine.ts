// Main-thread side of the on-device recogniser (ADR-0055): the model store plus a lazily started worker. The
// worker (and with it the ~200 MB the model needs in memory) is created on the first transcription and let go
// after a few idle minutes. Nothing here runs at start-up; nothing here calls another origin.
import type { LocalSpeechModelStatus } from '@lw/core';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { SPEECH_CACHE, SpeechModelStore } from './SpeechModelStore';
import type { WorkerReply, WorkerRequest } from './worker';

/** What `WhisperLocalSTT` needs from an engine (the real one below, a scripted one in tests). */
export interface WhisperEngine {
  status(): Promise<LocalSpeechModelStatus>;
  download(onProgress?: (done: number, total: number) => void): Promise<void>;
  remove(): Promise<void>;
  /** 16 kHz mono samples → text ('' = nothing heard). Rejects with an Error whose message is a short code. */
  transcribe(pcm: Float32Array, lang: string): Promise<string>;
}

/** The published model: OpenAI Whisper "base", 8-bit ONNX export (77.5 MB) + the WebAssembly runtime (14.3 MB). */
export const WHISPER_LOCAL_MODEL = { id: 'whisper-base-q8', approxBytes: 92_000_000 } as const;
const IDLE_MS = 5 * 60_000;

function absolute(path: string): string {
  return new URL(path, document.baseURI).href;
}

function canRun(): boolean {
  return typeof Worker !== 'undefined' && typeof WebAssembly === 'object' && typeof caches !== 'undefined' && typeof document !== 'undefined';
}

export class WhisperWorkerEngine implements WhisperEngine {
  private readonly store: SpeechModelStore | undefined;
  private readonly base: string = '';
  private readonly wasm: string = '';
  private worker: Worker | undefined;
  private loaded: Promise<void> | undefined;
  private seq = 0;
  private readonly waiting = new Map<number, { resolve(r: WorkerReply & { ok: true }): void; reject(e: Error): void }>();
  private idle: ReturnType<typeof setTimeout> | undefined;

  constructor(modelId: string = WHISPER_LOCAL_MODEL.id) {
    if (!canRun()) return;
    // packs live next to the app on the same site (ADR-0035): <app>/packs/speech/<id>/
    this.base = absolute(`packs/speech/${modelId}/`);
    this.wasm = absolute(wasmUrl);
    this.store = new SpeechModelStore({ base: this.base, extra: [this.wasm], approxBytes: WHISPER_LOCAL_MODEL.approxBytes });
  }

  async status(): Promise<LocalSpeechModelStatus> {
    return this.store ? this.store.status() : { state: 'unsupported', bytes: 0 };
  }

  async download(onProgress?: (done: number, total: number) => void): Promise<void> {
    if (!this.store) throw new Error('unsupported');
    await this.store.download(onProgress);
  }

  async remove(): Promise<void> {
    this.unload();
    await this.store?.remove();
  }

  private unload(): void {
    clearTimeout(this.idle);
    this.worker?.terminate();
    this.worker = undefined;
    this.loaded = undefined;
    for (const w of this.waiting.values()) w.reject(new Error('aborted'));
    this.waiting.clear();
  }

  private call(req: WorkerRequest, transfer: Transferable[] = []): Promise<WorkerReply & { ok: true }> {
    return new Promise((resolve, reject) => {
      this.waiting.set(req.id, { resolve, reject });
      this.worker!.postMessage(req, transfer);
    });
  }

  private ensure(): Promise<void> {
    if (this.loaded) return this.loaded;
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    this.worker = worker;
    worker.onmessage = (ev: MessageEvent<WorkerReply>) => {
      const w = this.waiting.get(ev.data.id);
      if (!w) return;
      this.waiting.delete(ev.data.id);
      if (ev.data.ok) w.resolve(ev.data);
      else w.reject(new Error(ev.data.error));
    };
    worker.onerror = () => this.unload();
    this.loaded = this.call({ id: ++this.seq, type: 'load', cache: SPEECH_CACHE, base: this.base, wasmUrl: this.wasm }).then(
      () => undefined,
      (e: unknown) => {
        this.unload();
        throw e;
      },
    );
    return this.loaded;
  }

  async transcribe(pcm: Float32Array, lang: string): Promise<string> {
    if (!this.store) throw new Error('unsupported');
    clearTimeout(this.idle);
    await this.ensure();
    try {
      const reply = await this.call({ id: ++this.seq, type: 'transcribe', pcm, lang }, [pcm.buffer]);
      return reply.text ?? '';
    } finally {
      this.idle = setTimeout(() => this.unload(), IDLE_MS);
    }
  }
}
