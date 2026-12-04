// `@lw/providers/speech` (ADR-0055): the speech-recognition adapters (cloud, browser, on-device), the model
// store and the recording decoder. A
// separate entry so the app loads it on first use of the microphone or of Settings → AI & speech, not at
// start-up (UI_SPEC §10 budgets).
import { WhisperWorkerEngine } from './ai/whisper/WhisperEngine';

export * from './ai/GroqWhisperSTT';
export * from './ai/WebSpeechSTT';
export * from './ai/whisper/SpeechModelStore';
export * from './ai/whisper/WhisperEngine';
export * from './ai/whisper/WhisperLocalSTT';
export type { WhisperManifest } from './ai/whisper/decode';
export { decodeToPcm16k, toWav16k } from './platform/web/pcm';

let engine: WhisperWorkerEngine | undefined;
/** The one engine of this page (one worker, one model in memory). */
export function sharedWhisperEngine(): WhisperWorkerEngine {
  return (engine ??= new WhisperWorkerEngine());
}
