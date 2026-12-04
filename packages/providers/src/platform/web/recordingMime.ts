// Which container a recording is made in (ADR-0055). Its own small file: the recorder needs it at start-up,
// the decoding helpers in pcm.ts load with the speech adapters.
/** MediaRecorder types in order of preference; the first one the platform supports is used. */
export const RECORDING_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'] as const;

export function pickRecordingMime(isSupported: (type: string) => boolean): string | undefined {
  return RECORDING_TYPES.find((t) => {
    try {
      return isSupported(t);
    } catch {
      return false;
    }
  });
}
