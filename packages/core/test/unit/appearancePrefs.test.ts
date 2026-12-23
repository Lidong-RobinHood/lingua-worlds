// ADR-0048 addendum (owner decision, 3 Dec 2026): one coherent look, no appearance customisation except sound effects.
// Stored preferences from older versions (a pinned or plain world, forced light/dark, contrast, motion, mascot off) are
// ignored on read: the world follows the active language and the OS decides dark mode, contrast and reduced motion.
import { describe, expect, it } from 'vitest';
import { DEFAULT_APPEARANCE, TRAIN_CHOICES, normalizeAppearance, trainMode } from '../../src';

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
    expect(DEFAULT_APPEARANCE).toEqual({ world: 'auto', mode: 'auto', contrast: 'auto', motion: 'auto', mascot: 'on', sfx: 'on', train: 'auto' });
  });
  it('ADR-0085: keeps the day/night choice; anything else is auto', () => {
    expect(normalizeAppearance({ train: 'day' }).train).toBe('day');
    expect(normalizeAppearance({ train: 'night', sfx: 'off', sfxChosen: true })).toEqual({ ...DEFAULT_APPEARANCE, sfx: 'off', sfxChosen: true, train: 'night' });
    for (const train of [undefined, 'auto', 'dark', 'light', 1, null]) expect(normalizeAppearance({ train }).train).toBe('auto');
    // an older forced `mode` is still ignored: only the new field is a choice
    expect(normalizeAppearance({ mode: 'dark' }).train).toBe('auto');
  });
});

describe('trainMode (ADR-0085)', () => {
  it('day and night win over the phone; auto follows the phone', () => {
    for (const phoneDark of [true, false]) {
      expect(trainMode('day', phoneDark)).toBe('light');
      expect(trainMode('night', phoneDark)).toBe('dark');
    }
    expect(trainMode('auto', true)).toBe('dark');
    expect(trainMode('auto', false)).toBe('light');
  });
  it('offers the three choices, day first, auto last', () => {
    expect(TRAIN_CHOICES).toEqual(['day', 'night', 'auto']);
  });
});
