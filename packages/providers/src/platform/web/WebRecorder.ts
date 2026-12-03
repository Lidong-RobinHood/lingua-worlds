// Recorder port for browsers (ARCHITECTURE §7): one utterance with getUserMedia + MediaRecorder, started by a tap
// (push-to-talk). The blob stays in memory; it leaves the device only when the learner sends it to an enabled STT
// provider. The microphone is released after every utterance.
import type { BlobLike, Recorder } from '@lw/core';

const TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];

export class WebRecorder implements Recorder {
  private rec: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: Blob[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;

  async isAvailable(): Promise<boolean> {
    return typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  }

  async start(opts: { maxMs?: number } = {}): Promise<void> {
    if (this.rec) return;
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported?.(t));
    this.chunks = [];
    this.rec = new MediaRecorder(this.stream, mimeType ? { mimeType } : undefined);
    this.rec.ondataavailable = (e) => {
      if (e.data.size) this.chunks.push(e.data);
    };
    this.rec.start();
    if (opts.maxMs) this.timer = setTimeout(() => void this.stop(), opts.maxMs);
  }

  stop(): Promise<BlobLike> {
    const rec = this.rec;
    clearTimeout(this.timer);
    if (!rec) return Promise.resolve(new Blob([], { type: 'audio/webm' }));
    return new Promise((resolve) => {
      rec.onstop = () => {
        const blob = new Blob(this.chunks, { type: rec.mimeType || 'audio/webm' });
        this.stream?.getTracks().forEach((t) => t.stop());
        this.rec = null;
        this.stream = null;
        this.chunks = [];
        resolve(blob);
      };
      if (rec.state !== 'inactive') rec.stop();
      else rec.onstop?.(new Event('stop'));
    });
  }
}
