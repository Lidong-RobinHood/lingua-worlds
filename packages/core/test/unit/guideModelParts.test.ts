import { describe, expect, it } from 'vitest';
import { guideRequests, validateGuideManifest, type GuideManifest } from '../../src/ai/GuideModelParts';

const h = (c: string) => c.repeat(64);
const m: GuideManifest = {
  id: 'guide-x',
  version: 1,
  totalBytes: 130,
  partBytes: 50,
  files: [
    { path: 'config.json', bytes: 30, sha256: h('a'), parts: [{ name: 'config.json', bytes: 30, sha256: h('a') }] },
    { path: 'onnx/w.bin', bytes: 100, sha256: h('b'), parts: [{ name: 'onnx/w.bin.part00', bytes: 50, sha256: h('c') }, { name: 'onnx/w.bin.part01', bytes: 50, sha256: h('d') }] },
  ],
};
describe('guide model parts (ADR-0099)', () => {
  it('lists one request per part, in order, under the base url', () => {
    const r = guideRequests(m, '/lingua-worlds/packs/llm/guide-x');
    expect(r.map((x) => x.url)).toEqual(['/lingua-worlds/packs/llm/guide-x/config.json', '/lingua-worlds/packs/llm/guide-x/onnx/w.bin.part00', '/lingua-worlds/packs/llm/guide-x/onnx/w.bin.part01']);
  });
  it('accepts a consistent manifest and names every problem otherwise', () => {
    expect(validateGuideManifest(m)).toEqual([]);
    const bad = { ...m, totalBytes: 1, files: [{ ...m.files[1]!, bytes: 99, sha256: 'xyz', parts: [{ name: 'p', bytes: 99, sha256: 'q' }] }] };
    expect(validateGuideManifest(bad).length).toBe(4);
  });
});
