// ADR-0095: optional open language models that run on the device. Pure decisions only (no browser API): which build a
// device can run, why a model is "not possible here", the list states, and which tasks a downloaded model may take.
// The download, the storage and the engine live in providers; the catalogue is data (`@lw/language-data/models`).
import { LOCAL_MODELS, LOCAL_MODEL_HOSTS, LOCAL_RUNTIME_BYTES, LOCAL_STORAGE_SLACK_MB, buildBytes, bytesToMb, modelUrl } from '@lw/language-data/models';
import type { LocalBackend, LocalModelBuild, LocalModelEntry } from '@lw/language-data/models';
import { LOCAL_MODEL_CORRECTION_TASKS, LOCAL_MODEL_TASKS } from '../config/defaults';
import type { AiTask } from './AiAccess';

export type { LocalBackend, LocalModelBuild, LocalModelEntry };

/** What the page can tell about the device (filled by providers, tested here with plain objects). */
export interface DeviceProfile {
  webgpu: { available: boolean; shaderF16: boolean; maxBufferMb: number };
  wasm: boolean;
  /** `navigator.deviceMemory` (GB, rounded down to a power of two, max 8); absent where the browser hides it. */
  deviceMemoryGb?: number;
  /** A phone or tablet OS, where the system closes apps that use much memory. */
  mobileOs?: 'ios' | 'android';
  /** `navigator.storage.estimate()` quota minus usage, in MB. */
  freeStorageMb?: number;
}

export type NotPossibleReason = 'no-engine' | 'no-f16' | 'gpu-buffer' | 'memory' | 'phone' | 'storage';
export type Assessment = { ok: true; build: LocalModelBuild; downloadBytes: number } | { ok: false; reason: NotPossibleReason; needMb?: number; haveMb?: number };

/** Space a download needs: the model files, the runtime the app serves itself, and some slack. */
export function storageNeededMb(downloadBytes: number): number {
  return Math.ceil((downloadBytes + LOCAL_RUNTIME_BYTES) / 1_000_000) + LOCAL_STORAGE_SLACK_MB;
}

/** The build this device runs, or the one plain reason it cannot. WebGPU first; WebAssembly only if the model has such a build. */
export function assessModel(entry: LocalModelEntry, d: DeviceProfile): Assessment {
  const cpu = entry.builds.find((b) => b.backend === 'wasm');
  // an iPhone or iPad closes pages that use this much memory; no catalogue entry fits
  if (d.mobileOs === 'ios' && entry.needs.memoryMb > 1000) return { ok: false, reason: 'phone', needMb: entry.needs.memoryMb };
  if (d.deviceMemoryGb !== undefined && d.deviceMemoryGb * 1024 < entry.needs.memoryMb * 2) return { ok: false, reason: 'memory', needMb: entry.needs.memoryMb * 2, haveMb: d.deviceMemoryGb * 1024 };
  let build: LocalModelBuild | undefined;
  let why: NotPossibleReason = 'no-engine';
  const gpuBuilds = entry.builds.filter((b) => b.backend === 'webgpu');
  if (d.webgpu.available && gpuBuilds.length) {
    // the 16-bit build is preferred; a model may carry a 32-bit one for chips without 16-bit shader maths
    const usable = gpuBuilds.filter((b) => d.webgpu.shaderF16 || b.dtype !== 'q4f16');
    if (!usable.length) why = 'no-f16';
    else if (d.webgpu.maxBufferMb < entry.needs.gpuBufferMb) why = 'gpu-buffer';
    else build = usable[0];
  }
  if (!build && cpu && d.wasm) build = cpu;
  if (!build) return { ok: false, reason: why };
  const downloadBytes = buildBytes(build);
  const need = storageNeededMb(downloadBytes);
  if (d.freeStorageMb !== undefined && d.freeStorageMb < need) return { ok: false, reason: 'storage', needMb: need, haveMb: Math.max(0, Math.floor(d.freeStorageMb)) };
  return { ok: true, build, downloadBytes };
}

export type ModelRowState = { kind: 'missing' } | { kind: 'downloading'; percent: number } | { kind: 'ready' } | { kind: 'in-use' } | { kind: 'not-possible'; reason: NotPossibleReason; needMb?: number; haveMb?: number };

/** A model that is on the device stays usable as it is; one that is not is offered only if the device can run it. */
export function rowState(a: Assessment, o: { downloaded: boolean; selected: boolean; percent?: number }): ModelRowState {
  if (o.percent !== undefined) return { kind: 'downloading', percent: Math.max(0, Math.min(100, Math.round(o.percent))) };
  if (o.downloaded) return o.selected ? { kind: 'in-use' } : { kind: 'ready' };
  return a.ok ? { kind: 'missing' } : { kind: 'not-possible', reason: a.reason, ...(a.needMb !== undefined ? { needMb: a.needMb } : {}), ...(a.haveMb !== undefined ? { haveMb: a.haveMb } : {}) };
}

/** Catalogue lookup (undefined for an id that was dropped from the list: such a model is treated as not downloaded). */
export const localModelById = (id: string | undefined): LocalModelEntry | undefined => LOCAL_MODELS.find((m) => m.id === id);
export { LOCAL_MODELS, LOCAL_MODEL_HOSTS, LOCAL_RUNTIME_BYTES, buildBytes, bytesToMb, modelUrl };

/**
 * Whether the selected downloaded model joins the chain for a task (ADR-0095, owner 22 Dec 2026): free conversation
 * only. Writing feedback only for a model whose catalogue entry says `corrections: true`, and only when no cloud
 * provider is set up. Library articles (cloud-only) never.
 */
export function localModelTakes(task: AiTask, entry: LocalModelEntry | undefined, hasCloud: boolean): boolean {
  if (!entry) return false;
  if (LOCAL_MODEL_TASKS.includes(task)) return true;
  return entry.corrections && !hasCloud && LOCAL_MODEL_CORRECTION_TASKS.includes(task);
}

/** The setting that holds the learner's chosen model (one at a time); absent = none. */
export const AI_LOCAL_MODEL_SETTINGS_KEY = 'ai.localModel';

export type LocalModelErrorCode = 'offline' | 'blocked' | 'http' | 'checksum' | 'no-space' | 'unsupported' | 'aborted' | 'unknown';
export class LocalModelError extends Error {
  constructor(
    public readonly code: LocalModelErrorCode,
    public readonly file?: string,
    /** The underlying error text, for the network log and bug reports (never shown as the learner's message). */
    public readonly detail?: string,
  ) {
    super(detail ? `${code}: ${detail}` : code);
  }
}

export interface LocalModelProgress {
  doneBytes: number;
  totalBytes: number;
}

/** What the facade needs from the providers side (the real one in providers, a fake in tests). */
export interface LocalModelHost {
  device(): Promise<DeviceProfile>;
  /** Reads the cache only; never the network. */
  isDownloaded(entry: LocalModelEntry, build: LocalModelBuild): Promise<boolean>;
  /** Only on the learner's tap. Resumes per file; every file must match its SHA-256. */
  download(entry: LocalModelEntry, build: LocalModelBuild, onProgress: (p: LocalModelProgress) => void, signal?: { aborted: boolean; addEventListener?(t: 'abort', f: () => void): void }): Promise<void>;
  /** Deletes everything stored for this model (every file, marker and partial file). */
  remove(entry: LocalModelEntry): Promise<void>;
  /** Deletes the shared runtime file; the facade calls it when no model is left on the device. */
  removeRuntime(): Promise<void>;
  /** Ends the model in memory (the files stay). */
  unload(): Promise<void>;
}
