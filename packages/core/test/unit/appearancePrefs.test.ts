// ADR-0048 addendum (owner decision, 3 Dec 2026): one coherent look, no appearance customisation except sound effects.
// Stored preferences from older versions (a pinned or plain world, forced light/dark, contrast, motion, mascot off) are
// ignored on read: the world follows the active language and the OS decides dark mode, contrast and reduced motion.
import { describe, expect, it } from 'vitest';
import { DEFAULT_APPEARANCE, normalizeAppearance } from '../../src';

describe('normalizeAppearance', () => {
  it('keeps only the sound effects choice; everything else is the system-following default', () => {
    expect(normalizeAppearance({ world: 'xx-world', mode: 'dark', contrast: 'high', motion: 'reduced', mascot: 'off', sfx: 'off', sfxChosen: true })).toEqual({ ...DEFAULT_APPEARANCE, sfx: 'off', sfxChosen: true });
    expect(normalizeAppearance({ world: 'neutral', mode: 'light', sfx: 'on' })).toEqual(DEFAULT_APPEARANCE);
  });
  it('is safe on missing, malformed or foreign data', () => {
    for (const raw of [null, undefined, 42, 'x', [], { sfx: 'loud' }, { sfx: true }, { sfx: 'loud', sfxChosen: true }]) expect(normalizeAppearance(raw)).toEqual(DEFAULT_APPEARANCE);
  });
  it('ADR-0080: an "off" stored before 16 Dec 2026 was the old default, so sounds come on; a chosen "off" stays off', () => {
    expect(normalizeAppearance({ world: 'auto', sfx: 'off' }).sfx).toBe('on');
    expect(normalizeAppearance({ sfx: 'off', sfxChosen: true }).sfx).toBe('off');
  });
  it('the default follows the system: auto world, mode, contrast and motion; mascot on; sounds on (ADR-0080)', () => {
    expect(DEFAULT_APPEARANCE).toEqual({ world: 'auto', mode: 'auto', contrast: 'auto', motion: 'auto', mascot: 'on', sfx: 'on' });
  });
});
