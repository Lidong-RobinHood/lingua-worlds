// Live input level for the microphone button (ADR-0055): an AnalyserNode on the recording stream, polled ten
// times a second. Loaded when a recording starts (not at start-up); best effort — recording never waits for it.
import { meterLevel } from './pcm';

export function browserMeter(stream: unknown, onLevel: (level: number) => void): () => void {
  const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const Ctx = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctx) return () => undefined;
  const ctx = new Ctx();
  // iPhone: a context made while the microphone is live may start; resume() covers the suspended case
  void ctx.resume().catch(() => undefined);
  const source = ctx.createMediaStreamSource(stream as MediaStream);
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
