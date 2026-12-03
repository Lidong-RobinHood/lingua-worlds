// ADR-0048 addendum (owner decision, 3 Dec 2026): one coherent look, no appearance customisation except sound effects.
// Stored preferences from older versions (a pinned or plain world, forced light/dark, contrast, motion, mascot off) are
// ignored on read: the world follows the active language and the OS decides dark mode, contrast and reduced motion.
import { describe, expect, it } from 'vitest';
import { DEFAULT_APPEARANCE, normalizeAppearance } from '../../src';

describe('normalizeAppearance', () => {
  it('keeps only the sound effects choice; everything else is the system-following default', () => {
    expect(normalizeAppearance({ world: 'xx-world', mode: 'dark', contrast: 'high', motion: 'reduced', mascot: 'off', sfx: 'on' })).toEqual({ ...DEFAULT_APPEARANCE, sfx: 'on' });
    expect(normalizeAppearance({ world: 'neutral', mode: 'light', sfx: 'off' })).toEqual(DEFAULT_APPEARANCE);
  });
  it('is safe on missing, malformed or foreign data', () => {
    for (const raw of [null, undefined, 42, 'x', [], { sfx: 'loud' }, { sfx: true }]) expect(normalizeAppearance(raw)).toEqual(DEFAULT_APPEARANCE);
  });
  it('the default follows the system: auto world, mode, contrast and motion; mascot on; sounds off', () => {
    expect(DEFAULT_APPEARANCE).toEqual({ world: 'auto', mode: 'auto', contrast: 'auto', motion: 'auto', mascot: 'on', sfx: 'off' });
  });
});
