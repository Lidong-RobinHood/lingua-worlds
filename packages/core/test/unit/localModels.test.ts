// ADR-0095: the model catalogue is data checked here (licence, pinned revision, hashes, hosts); the decisions are pure.
import { describe, expect, it } from 'vitest';
import { LOCAL_MODELS, LOCAL_MODEL_HOSTS, assessModel, buildBytes, localModelById, localModelTakes, modelUrl, rowState, storageNeededMb } from '../../src';
import type { DeviceProfile, LocalModelEntry } from '../../src';

const GPU: DeviceProfile = { webgpu: { available: true, shaderF16: true, maxBufferMb: 4000 }, wasm: true, deviceMemoryGb: 8, freeStorageMb: 50_000 };
const biggest = LOCAL_MODELS[0]!;
const smallest = LOCAL_MODELS.find((m) => m.builds.some((b) => b.backend === 'wasm'))!;

describe('catalogue', () => {
  it('lists best first and has unique ids', () => {
    expect(LOCAL_MODELS.map((m) => m.id)).toEqual(['qwen3_5-2b', 'qwen3-1_7b', 'qwen3_5-0_8b']);
    expect(new Set(LOCAL_MODELS.map((m) => m.id)).size).toBe(LOCAL_MODELS.length);
  });
  it.each(LOCAL_MODELS.map((m) => [m.id, m] as const))('%s is open-licensed, pinned and fully hashed', (_id, m) => {
    expect(['Apache-2.0', 'MIT']).toContain(m.licence);
    expect(m.revision).toMatch(/^[0-9a-f]{40}$/);
    expect(m.repo).toMatch(/^[\w.-]+\/[\w.-]+$/);
    expect(m.corrections).toBe(false); // owner 22 Dec 2026: chat only
    expect(m.builds.length).toBeGreaterThan(0);
    for (const b of m.builds) {
      expect(b.backend === 'webgpu' ? b.dtype === 'q4f16' : b.dtype === 'q4').toBe(true);
      expect(new Set(b.files.map((f) => f.path)).size).toBe(b.files.length);
      for (const f of b.files) {
        expect(f.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(f.bytes).toBeGreaterThan(0);
        expect(modelUrl(m, f.path)).toBe(`https://huggingface.co/${m.repo}/resolve/${m.revision}/${f.path}`);
      }
      expect(b.files.some((f) => f.path === 'tokenizer.json')).toBe(true);
      expect(buildBytes(b)).toBeGreaterThan(100_000_000);
    }
  });
  it('contacts only Hugging Face hosts', () => {
    expect(LOCAL_MODEL_HOSTS.every((h) => /^https:\/\/[a-z.]*hf\.co$|^https:\/\/huggingface\.co$/.test(h))).toBe(true);
  });
  it('knows its own ids only', () => {
    expect(localModelById('qwen3_5-2b')?.name).toBe('Qwen3.5 2B');
    expect(localModelById('gone')).toBeUndefined();
  });
});

describe('assessModel', () => {
  it('uses WebGPU first', () => {
    const a = assessModel(smallest, GPU);
    expect(a.ok && a.build.backend).toBe('webgpu');
  });
  it('falls back to WebAssembly only for a model that has that build', () => {
    const noGpu = { ...GPU, webgpu: { available: false, shaderF16: false, maxBufferMb: 0 } };
    const a = assessModel(smallest, noGpu);
    expect(a.ok && a.build.backend).toBe('wasm');
    expect(assessModel(biggest, noGpu)).toEqual({ ok: false, reason: 'no-engine' });
  });
  it('names why a graphics chip is not enough', () => {
    expect(assessModel(biggest, { ...GPU, webgpu: { available: true, shaderF16: false, maxBufferMb: 4000 } })).toEqual({ ok: false, reason: 'no-f16' });
    expect(assessModel(biggest, { ...GPU, webgpu: { available: true, shaderF16: true, maxBufferMb: 128 } })).toEqual({ ok: false, reason: 'gpu-buffer' });
  });
  it('an iPhone or iPad cannot hold any of them', () => {
    for (const m of LOCAL_MODELS) expect(assessModel(m, { ...GPU, mobileOs: 'ios' })).toMatchObject({ ok: false, reason: 'phone' });
  });
  it('checks memory when the browser tells it', () => {
    expect(assessModel(biggest, { ...GPU, deviceMemoryGb: 4 })).toMatchObject({ ok: false, reason: 'memory' });
    expect(assessModel(smallest, { ...GPU, deviceMemoryGb: 4 }).ok).toBe(true);
    const { deviceMemoryGb: _d, ...unknown } = GPU;
    expect(assessModel(biggest, unknown).ok).toBe(true); // unknown is not a reason to refuse
  });
  it('checks free storage with the runtime and some slack included', () => {
    const b = biggest.builds[0]!;
    const need = storageNeededMb(buildBytes(b));
    expect(need).toBeGreaterThan(Math.ceil(buildBytes(b) / 1e6));
    expect(assessModel(biggest, { ...GPU, freeStorageMb: need - 1 })).toEqual({ ok: false, reason: 'storage', needMb: need, haveMb: need - 1 });
    expect(assessModel(biggest, { ...GPU, freeStorageMb: need }).ok).toBe(true);
  });
});

describe('rowState', () => {
  const ok = assessModel(smallest, GPU);
  const bad = assessModel(biggest, { ...GPU, mobileOs: 'ios' });
  it('maps every state', () => {
    expect(rowState(ok, { downloaded: false, selected: false })).toEqual({ kind: 'missing' });
    expect(rowState(ok, { downloaded: false, selected: false, percent: 43.4 })).toEqual({ kind: 'downloading', percent: 43 });
    expect(rowState(ok, { downloaded: true, selected: false })).toEqual({ kind: 'ready' });
    expect(rowState(ok, { downloaded: true, selected: true })).toEqual({ kind: 'in-use' });
    expect(rowState(bad, { downloaded: false, selected: false })).toMatchObject({ kind: 'not-possible', reason: 'phone' });
  });
  it('a model already on the device stays usable even if the device now says no', () => {
    expect(rowState(bad, { downloaded: true, selected: false })).toEqual({ kind: 'ready' });
  });
});

describe('which tasks a downloaded model takes', () => {
  const e: LocalModelEntry = { ...biggest };
  it('free conversation only', () => {
    expect(localModelTakes('conversation', e, true)).toBe(true);
    for (const t of ['writing', 'corner', 'transfer', 'contexts', 'why', 'hooks', 'default'] as const) expect(localModelTakes(t, e, false)).toBe(false);
  });
  it('writing only with the owner switch and no cloud key; articles never', () => {
    const on = { ...e, corrections: true };
    expect(localModelTakes('writing', on, false)).toBe(true);
    expect(localModelTakes('writing', on, true)).toBe(false);
    expect(localModelTakes('corner', on, false)).toBe(false);
  });
  it('nothing without a model', () => {
    expect(localModelTakes('conversation', undefined, false)).toBe(false);
  });
});
