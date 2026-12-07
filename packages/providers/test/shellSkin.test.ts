// ADR-0056: a shell skin on the root element — data-shell plus the pack's colours as custom properties; switching
// packs replaces the set; taking the shell off leaves nothing behind.
import { describe, expect, it } from 'vitest';
import { applyShellSkin, type SkinRoot } from '../src';

function fakeRoot() {
  const props = new Map<string, string>();
  const root: SkinRoot = { dataset: { world: 'xx' }, style: { setProperty: (k, v) => void props.set(k, v), removeProperty: (k) => void props.delete(k) } };
  return { root, props };
}

describe('applyShellSkin', () => {
  it('sets data-shell and the custom properties, and reports what it set', () => {
    const { root, props } = fakeRoot();
    const set = applyShellSkin(root, [], { id: 'journey', vars: { '--jd-bg': '#f6eedd', '--jn-bg': '#0e131f' } });
    expect(root.dataset.shell).toBe('journey');
    expect(Object.fromEntries(props)).toEqual({ '--jd-bg': '#f6eedd', '--jn-bg': '#0e131f' });
    expect(set.sort()).toEqual(['--jd-bg', '--jn-bg']);
  });

  it('replaces the previous set (another language) and removes properties that are gone', () => {
    const { root, props } = fakeRoot();
    const first = applyShellSkin(root, [], { id: 'journey', vars: { '--jd-bg': '#111111', '--jd-old': '#222222' } });
    applyShellSkin(root, first, { id: 'journey', vars: { '--jd-bg': '#333333' } });
    expect(Object.fromEntries(props)).toEqual({ '--jd-bg': '#333333' });
  });

  it('takes the shell off completely and leaves the world attributes alone', () => {
    const { root, props } = fakeRoot();
    const first = applyShellSkin(root, [], { id: 'journey', vars: { '--jd-bg': '#111111' } });
    expect(applyShellSkin(root, first, null)).toEqual([]);
    expect(props.size).toBe(0);
    expect('shell' in root.dataset).toBe(false);
    expect(root.dataset.world).toBe('xx');
  });

  it('writes custom properties with plain values only (pack data never becomes other CSS)', () => {
    const { root, props } = fakeRoot();
    applyShellSkin(root, [], { id: 'journey', vars: { color: '#111111', '--ok': '#abcdef', '--bad': 'url(https://example.org/x)', '--bad2': 'red; background: blue' } });
    expect(Object.fromEntries(props)).toEqual({ '--ok': '#abcdef' });
  });
});
