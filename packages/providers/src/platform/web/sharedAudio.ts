// One HTMLAudioElement for every clip and episode (iOS: background audio continues only on a single element
// started by a tap; CLAUDE.md known traps, ADR-0016).
let el: HTMLAudioElement | undefined;
export function sharedAudio(): HTMLAudioElement {
  el ??= new Audio();
  return el;
}
/** The shared element if one was created (never creates it): the reward chime checks whether a voice is playing. */
export function peekSharedAudio(): HTMLAudioElement | undefined {
  return el;
}

/** A mono 16-bit PCM WAV of `ms` silence (8 kHz keeps a 9 s gap at 144 KB). Pure: testable without a DOM. */
export function silenceWav(ms: number, rate = 8000): Uint8Array {
  const n = Math.max(1, Math.round((ms / 1000) * rate));
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  return new Uint8Array(buf);
}
