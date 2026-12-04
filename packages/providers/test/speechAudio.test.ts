// ADR-0055: recording containers per platform, WAV re-packing, microphone errors, the model store and the
// adapters around them — all with scripted browser APIs (no microphone, no network, no model).
import { describe, expect, it } from 'vitest';
import type { BlobLike, Http, HttpRequest, HttpResponse, KeyVault, Recorder } from '@lw/core';
import { ProviderError, RecorderError } from '@lw/core';
import { WebRecorder, pickRecordingMime, recorderErrorCode } from '../src';
import { decodeToPcm16k, encodeWav, meterLevel, mixToMono, recordingFileName, resample, toWav16k } from '../src/platform/web/pcm';
import type { MediaRecorderLike, RecorderEnv, StreamLike } from '../src';
import { GroqWhisperSTT, SpeechModelError, SpeechModelStore, WebSpeechSTT, WhisperLocalSTT } from '../src/speech';
import type { SpeechRecognitionLike, StoreEnv, WhisperEngine } from '../src/speech';

describe('recording container per platform', () => {
  it('takes the first type the platform supports: Chromium WebM/Opus, iPhone MP4, Firefox Ogg', () => {
    expect(pickRecordingMime((t) => t.startsWith('audio/webm'))).toBe('audio/webm;codecs=opus');
    expect(pickRecordingMime((t) => t === 'audio/mp4')).toBe('audio/mp4');
    expect(pickRecordingMime((t) => t.startsWith('audio/ogg'))).toBe('audio/ogg;codecs=opus');
    expect(pickRecordingMime(() => false)).toBeUndefined();
    expect(
      pickRecordingMime(() => {
        throw new Error('old browser');
      }),
    ).toBeUndefined();
  });

  it('names an upload after its real container (iPhone audio/mp4 with codecs → .m4a)', () => {
    expect(recordingFileName('audio/mp4;codecs=mp4a.40.2')).toBe('utterance.m4a');
    expect(recordingFileName('audio/mp4')).toBe('utterance.m4a');
    expect(recordingFileName('audio/webm;codecs=opus')).toBe('utterance.webm');
    expect(recordingFileName('audio/ogg; codecs=opus')).toBe('utterance.ogg');
    expect(recordingFileName('audio/wav')).toBe('utterance.wav');
    expect(recordingFileName('')).toBe('utterance.webm');
  });
});

describe('samples', () => {
  it('mixes channels and resamples 48 kHz to 16 kHz', () => {
    expect(Array.from(mixToMono([Float32Array.of(1, 0), Float32Array.of(0, 1)]))).toEqual([0.5, 0.5]);
    const tone = Float32Array.from({ length: 48_000 }, (_, i) => Math.sin((2 * Math.PI * 200 * i) / 48_000));
    const down = resample(tone, 48_000, 16_000);
    expect(down.length).toBe(16_000);
    expect(Math.max(...down.subarray(0, 400))).toBeGreaterThan(0.95);
    expect(resample(tone, 16_000, 16_000)).toBe(tone);
    expect(resample(Float32Array.of(0, 1), 8_000, 16_000).length).toBe(4);
  });

  it('writes a 16-bit mono WAV header and clips out-of-range samples', () => {
    const wav = encodeWav(Float32Array.of(0, 1, -1, 2), 16_000);
    const v = new DataView(wav.buffer);
    expect(new TextDecoder().decode(wav.subarray(0, 4))).toBe('RIFF');
    expect(new TextDecoder().decode(wav.subarray(8, 16))).toBe('WAVEfmt ');
    expect(wav.length).toBe(44 + 8);
    expect(v.getUint32(4, true)).toBe(36 + 8);
    expect([v.getUint16(20, true), v.getUint16(22, true), v.getUint32(24, true), v.getUint16(34, true)]).toEqual([1, 1, 16_000, 16]);
    expect([v.getInt16(44, true), v.getInt16(46, true), v.getInt16(48, true), v.getInt16(50, true)]).toEqual([0, 32767, -32768, 32767]);
  });

  it('decodes a recording to 16 kHz mono through the platform decoder and re-packs it as WAV', async () => {
    const stereo48k = { sampleRate: 48_000, numberOfChannels: 2, getChannelData: () => new Float32Array(48_000).fill(0.25) };
    const ctx = () => ({ decodeAudioData: async () => stereo48k });
    const blob = new Blob([new Uint8Array(10)], { type: 'audio/mp4' });
    const pcm = await decodeToPcm16k(blob, ctx);
    expect(pcm.length).toBe(16_000);
    expect(pcm[100]).toBeCloseTo(0.25, 5);
    const wav = await toWav16k(blob, ctx);
    expect(wav.type).toBe('audio/wav');
    expect(wav.size).toBe(44 + 32_000);
  });

  it('meter level: silence 0, loud capped at 1', () => {
    expect(meterLevel(new Float32Array(100))).toBe(0);
    expect(meterLevel(new Float32Array(100).fill(0.1))).toBeCloseTo(0.5, 5);
    expect(meterLevel(new Float32Array(100).fill(0.9))).toBe(1);
  });
});

describe('WebRecorder', () => {
  class FakeRec implements MediaRecorderLike {
    static supported = ['audio/mp4'];
    static isTypeSupported = (t: string) => FakeRec.supported.includes(t);
    state = 'inactive';
    ondataavailable: MediaRecorderLike['ondataavailable'] = null;
    onstop: MediaRecorderLike['onstop'] = null;
    onerror: MediaRecorderLike['onerror'] = null;
    readonly mimeType: string;
    constructor(_s: StreamLike, opts?: { mimeType: string }) {
      this.mimeType = opts?.mimeType ? `${opts.mimeType};codecs=mp4a.40.2` : '';
    }
    start() {
      this.state = 'recording';
    }
    stop() {
      this.state = 'inactive';
      this.ondataavailable?.({ data: new Blob([new Uint8Array(5)]) });
      this.onstop?.();
    }
  }
  function env(over: Partial<RecorderEnv> = {}): { env: RecorderEnv; stopped: number; meterStopped: number } {
    const s = { stopped: 0, meterStopped: 0 };
    const stream: StreamLike = { getTracks: () => [{ stop: () => void s.stopped++ }] };
    return Object.assign(s, {
      env: {
        getUserMedia: async () => stream,
        Recorder: FakeRec,
        meter: (_st: StreamLike, on: (v: number) => void) => {
          on(0.4);
          return () => void s.meterStopped++;
        },
        ...over,
      },
    });
  }

  it('records in the container the platform offers, reports the level, and frees the microphone', async () => {
    const e = env();
    const rec = new WebRecorder(e.env);
    expect(await rec.isAvailable()).toBe(true);
    const levels: number[] = [];
    await rec.start({ onLevel: (v) => levels.push(v) });
    const blob = await rec.stop();
    expect(blob.type).toBe('audio/mp4;codecs=mp4a.40.2');
    expect(blob.size).toBe(5);
    expect(levels).toEqual([0.4]);
    expect([e.stopped, e.meterStopped]).toEqual([1, 1]);
    // a second stop (screen unmount) returns the same recording, never an error
    expect((await rec.stop()).size).toBe(5);
  });

  it('a refused, missing or busy microphone becomes a RecorderError the screen can explain', async () => {
    for (const [name, code] of [['NotAllowedError', 'denied'], ['NotFoundError', 'no-device'], ['NotReadableError', 'busy'], ['Whatever', 'unknown']] as const) {
      const rec = new WebRecorder(env({ getUserMedia: async () => Promise.reject(Object.assign(new Error('x'), { name })) }).env);
      await expect(rec.start()).rejects.toMatchObject({ code });
      await expect(rec.start()).rejects.toBeInstanceOf(RecorderError);
    }
    expect(recorderErrorCode('SecurityError')).toBe('denied');
    const none = new WebRecorder({});
    expect(await none.isAvailable()).toBe(false);
    await expect(none.start()).rejects.toMatchObject({ code: 'unsupported' });
  });

  it('a broken level meter never blocks the recording', async () => {
    const rec = new WebRecorder(
      env({
        meter: () => {
          throw new Error('no audio graph');
        },
      }).env,
    );
    await rec.start({ onLevel: () => undefined });
    expect((await rec.stop()).size).toBe(5);
  });
});

class FakeVault implements KeyVault {
  async get() {
    return 'gsk-test';
  }
  async set() {}
  async remove() {}
  async isPassphraseProtected() {
    return false;
  }
  async unlock() {
    return true;
  }
  async lock() {}
}
function fakeHttp(): { http: Http; reqs: HttpRequest[] } {
  const reqs: HttpRequest[] = [];
  const http: Http = {
    request: async (req) => {
      reqs.push(req);
      return { ok: true, status: 200, headers: {}, text: async () => '{"text":" hola "}', json: async <T,>() => ({ text: ' hola ' }) as T } as unknown as HttpResponse;
    },
  };
  return { http, reqs };
}
const iphoneRecording = () => new Blob([new Uint8Array(9)], { type: 'audio/mp4;codecs=mp4a.40.2' });

describe('GroqWhisperSTT upload (iPhone recordings)', () => {
  it('sends the recording as 16 kHz WAV when it can be converted', async () => {
    const { http, reqs } = fakeHttp();
    const stt = new GroqWhisperSTT({ http, vault: new FakeVault(), randomHex: () => 'x', toWav: async () => new Blob([encodeWav(new Float32Array(10)) as unknown as BlobPart], { type: 'audio/wav' }) });
    expect((await stt.transcribe(iphoneRecording(), { lang: 'es-ES' })).text).toBe('hola');
    const body = await (reqs[0]!.body as Blob).text();
    expect(body).toContain('filename="utterance.wav"');
    expect(body).toContain('Content-Type: audio/wav');
    expect(body).toContain('RIFF');
  });

  it('falls back to the original recording, named .m4a, when conversion fails', async () => {
    const { http, reqs } = fakeHttp();
    const stt = new GroqWhisperSTT({ http, vault: new FakeVault(), randomHex: () => 'x', toWav: async () => Promise.reject(new Error('decode')) });
    await stt.transcribe(iphoneRecording(), { lang: 'fr-FR' });
    const body = await (reqs[0]!.body as Blob).text();
    expect(body).toContain('filename="utterance.m4a"');
    expect(body).toContain('Content-Type: audio/mp4;codecs=mp4a.40.2');
  });

  it('an empty recording is never uploaded', async () => {
    const { http, reqs } = fakeHttp();
    const stt = new GroqWhisperSTT({ http, vault: new FakeVault() });
    await expect(stt.transcribe(new Blob([], { type: 'audio/mp4' }), { lang: 'es' })).rejects.toMatchObject({ message: 'no-audio' });
    expect(reqs).toEqual([]);
  });
});

describe('WebSpeechSTT availability and endings', () => {
  class Rec implements SpeechRecognitionLike {
    static last: Rec;
    static failStart = false;
    lang = '';
    interimResults = false;
    continuous = false;
    maxAlternatives = 1;
    onresult: SpeechRecognitionLike['onresult'] = null;
    onerror: SpeechRecognitionLike['onerror'] = null;
    onend: SpeechRecognitionLike['onend'] = null;
    constructor() {
      Rec.last = this;
    }
    start() {
      if (Rec.failStart) throw Object.assign(new Error('x'), { name: 'InvalidStateError' });
    }
    stop() {
      this.onend?.();
    }
    abort() {}
  }
  const deps = { log: async () => undefined, now: () => 1, ctor: () => Rec };

  it('is treated as absent in an iPhone Home Screen app even when the constructor exists', async () => {
    expect(await new WebSpeechSTT({ ...deps, standalone: () => true }).isAvailable('ja-JP')).toBe(false);
    expect(await new WebSpeechSTT({ ...deps, standalone: () => false }).isAvailable('ja-JP')).toBe(true);
  });

  it('ending without a result reports what was heard so far (or nothing) instead of waiting forever', async () => {
    const finals: string[] = [];
    const stt = new WebSpeechSTT({ ...deps, standalone: () => false });
    const s1 = await stt.start({ lang: 'es-ES' }, { final: (r) => finals.push(r.text), error: () => undefined });
    await s1.stop();
    await stt.start({ lang: 'es-ES', interim: true }, { final: (r) => finals.push(r.text), error: () => undefined });
    Rec.last.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: 'buenas tar', confidence: 0 }], { isFinal: false })] });
    Rec.last.onend?.();
    await stt.start({ lang: 'es-ES' }, { final: (r) => finals.push(r.text), error: () => finals.push('ERR') });
    Rec.last.onerror?.({ error: 'no-speech' });
    Rec.last.onend?.();
    expect(finals).toEqual(['', 'buenas tar', '']);
  });

  it('a start that throws is a ProviderError, not a silent hang', async () => {
    Rec.failStart = true;
    await expect(new WebSpeechSTT({ ...deps, standalone: () => false }).start({ lang: 'es' }, { final: () => undefined, error: () => undefined })).rejects.toBeInstanceOf(ProviderError);
    Rec.failStart = false;
  });
});

describe('SpeechModelStore (download on tap, same origin, checked)', () => {
  const BASE = 'https://app.example/packs/speech/m/';
  const WASM = 'https://app.example/assets/rt.wasm';
  const manifest = { id: 'm', files: [{ name: 'encoder.onnx', bytes: 4, sha256: 'h:AAAA' }, { name: 'tokens.json', bytes: 2, sha256: 'h:[]' }] };
  function setup(files: Record<string, string>) {
    const cache = new Map<string, string>();
    const fetched: string[] = [];
    const env: StoreEnv = {
      openCache: async () => ({
        match: async (url) => (cache.has(url) ? new Response(cache.get(url)) : undefined),
        put: async (url, res) => void cache.set(url, await res.text()),
        delete: async (url) => cache.delete(url),
      }),
      deleteCache: async () => {
        cache.clear();
        return true;
      },
      fetch: async (url) => {
        fetched.push(url);
        return url in files ? new Response(files[url]) : new Response('nope', { status: 404 });
      },
      sha256: async (data) => `h:${new TextDecoder().decode(data)}`,
    };
    return { store: new SpeechModelStore({ base: BASE, extra: [WASM], approxBytes: 100 }, env), cache, fetched };
  }
  const all = { [`${BASE}model.json`]: JSON.stringify(manifest), [`${BASE}encoder.onnx`]: 'AAAA', [`${BASE}tokens.json`]: '[]', [WASM]: 'wasm' };

  it('status never fetches; download stores every file, the manifest last, and reports progress', async () => {
    const s = setup(all);
    expect(await s.store.status()).toEqual({ state: 'missing', bytes: 100 });
    expect(s.fetched).toEqual([]);
    const progress: number[] = [];
    await s.store.download((done) => progress.push(done));
    expect(s.fetched).toEqual([`${BASE}model.json`, `${BASE}encoder.onnx`, `${BASE}tokens.json`, WASM]);
    expect([...s.cache.keys()].at(-1)).toBe(`${BASE}model.json`);
    expect(progress[0]).toBe(0);
    expect(progress.at(-1)).toBe(100);
    expect(await s.store.status()).toEqual({ state: 'ready', bytes: 6 });
    await s.store.remove();
    expect((await s.store.status()).state).toBe('missing');
  });

  it('resumes: files already on the device are not fetched again', async () => {
    const s = setup(all);
    s.cache.set(`${BASE}encoder.onnx`, 'AAAA');
    await s.store.download();
    expect(s.fetched).not.toContain(`${BASE}encoder.onnx`);
    expect((await s.store.status()).state).toBe('ready');
  });

  it('a wrong checksum, a missing file or an unpublished model leaves the model "missing"', async () => {
    const bad = setup({ ...all, [`${BASE}encoder.onnx`]: 'EVIL' });
    await expect(bad.store.download()).rejects.toMatchObject({ code: 'checksum' });
    expect(bad.cache.has(`${BASE}encoder.onnx`)).toBe(false);
    expect((await bad.store.status()).state).toBe('missing');
    await expect(setup({}).store.download()).rejects.toMatchObject({ code: 'not-published' });
    // a site that answers every path with its app shell must not look like a model
    await expect(setup({ [`${BASE}model.json`]: '<!doctype html>' }).store.download()).rejects.toBeInstanceOf(SpeechModelError);
    const offline = setup(all);
    const env = (offline.store as unknown as { env: StoreEnv }).env;
    env.fetch = async () => Promise.reject(new TypeError('network'));
    await expect(offline.store.download()).rejects.toMatchObject({ code: 'offline' });
    expect((await new SpeechModelStore({ base: BASE, extra: [], approxBytes: 1 }, undefined).status()).state).toBe('unsupported');
  });
});

describe('WhisperLocalSTT (on-device)', () => {
  function engine(over: Partial<WhisperEngine> = {}): WhisperEngine & { heard: { n: number; lang: string }[] } {
    const heard: { n: number; lang: string }[] = [];
    return {
      heard,
      status: async () => ({ state: 'ready', bytes: 1 }),
      download: async () => undefined,
      remove: async () => undefined,
      transcribe: async (pcm, lang) => {
        heard.push({ n: pcm.length, lang });
        return 'tengo una reserva';
      },
      ...over,
    };
  }
  const recorder = (blob: BlobLike): Recorder & { levels: boolean } => {
    const r = {
      levels: false,
      isAvailable: async () => true,
      start: async (o?: { onLevel?(v: number): void }) => {
        r.levels = !!o?.onLevel;
        o?.onLevel?.(0.5);
      },
      stop: async () => blob,
    };
    return r;
  };
  const decode = async () => new Float32Array(1600);

  it('is available only once the model is on the device', async () => {
    expect(await new WhisperLocalSTT({ engine: engine(), decode }).isAvailable('es-ES')).toBe(true);
    expect(await new WhisperLocalSTT({ engine: engine({ status: async () => ({ state: 'missing', bytes: 9 }) }), decode }).isAvailable('es-ES')).toBe(false);
  });

  it('push-to-talk: records, decodes to samples, transcribes on the device; level meter passed through', async () => {
    const e = engine();
    const rec = recorder(iphoneRecording());
    const stt = new WhisperLocalSTT({ engine: e, recorder: rec, decode });
    const finals: unknown[] = [];
    const levels: number[] = [];
    const session = await stt.start({ lang: 'es-ES', hints: ['reserva'] }, { final: (r) => finals.push(r), error: () => undefined, level: (v) => levels.push(v) });
    await session.stop();
    expect(finals).toEqual([{ text: 'tengo una reserva', autoCorrected: true }]);
    expect(e.heard).toEqual([{ n: 1600, lang: 'es-ES' }]);
    expect(levels).toEqual([0.5]);
    expect(stt.meta.privacy).toBe('local');
    expect(stt.meta.endpoints).toEqual([]);
  });

  it('an empty recording is "nothing heard"; decode and engine failures are ProviderErrors', async () => {
    const stt = new WhisperLocalSTT({ engine: engine(), decode });
    expect(await stt.transcribe(new Blob([]), { lang: 'es' })).toEqual({ text: '', autoCorrected: true });
    const undecodable = new WhisperLocalSTT({ engine: engine(), decode: async () => Promise.reject(new Error('x')) });
    await expect(undecodable.transcribe(iphoneRecording(), { lang: 'es' })).rejects.toMatchObject({ code: 'invalid_output' });
    const lang = new WhisperLocalSTT({ engine: engine({ transcribe: async () => Promise.reject(new Error('unsupported-language')) }), decode });
    await expect(lang.transcribe(iphoneRecording(), { lang: 'qq' })).rejects.toMatchObject({ code: 'unsupported_lang' });
    const errs: ProviderError[] = [];
    const s = await new WhisperLocalSTT({ engine: engine({ transcribe: async () => Promise.reject(new Error('model-missing')) }), recorder: recorder(iphoneRecording()), decode }).start({ lang: 'es' }, { final: () => undefined, error: (e) => errs.push(e) });
    await s.stop();
    expect(errs[0]).toMatchObject({ code: 'unknown', message: 'model-missing' });
    await expect(new WhisperLocalSTT({ engine: engine(), decode }).start({ lang: 'es' }, { final: () => undefined, error: () => undefined })).rejects.toMatchObject({ message: 'no-recorder' });
  });
});
