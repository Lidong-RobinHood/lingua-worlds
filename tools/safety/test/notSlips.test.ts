// ADR-0105 round 2: the typo exceptions in safety.json are exactly what the tool builds from the pack files (reproducible).
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '../../../packages/core/src/tutor/ChatEngine';
import { seededRng } from '../../../packages/core/src/index';
import { pack as es } from '../../../packages/packs/es/src/index';
import { pack as fr } from '../../../packages/packs/fr/src/index';
import { pack as ja } from '../../../packages/packs/ja/src/index';
import { notSlipsFor } from '../notSlips';

const root = new URL('../../../', import.meta.url).pathname;
describe('notSlips list', () => {
  it.each([
    ['es', es],
    ['fr', fr],
    ['ja', ja],
  ] as const)('%s: the list in safety.json equals the tool output', async (id, pack) => {
    const data = await pack.chat!.load();
    const e = new ChatEngine(data, pack.text, seededRng(5));
    const ns = notSlipsFor(id, data, (t) => pack.text.normalise(e.normalise(t)).folded, root);
    expect(data.safetyModel?.notSlips ?? []).toEqual(ns);
  }, 120000);
});
