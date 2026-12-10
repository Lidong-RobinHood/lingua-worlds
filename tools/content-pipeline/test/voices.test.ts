import { describe, expect, it } from 'vitest';
import { VOICES, clipHash, voiceFor } from '../src/audio/voices.ts';

describe('variety voices (ADR-0078)', () => {
  it('uses the pack voice for untagged text and for varieties without a voice of their own', () => {
    expect(voiceFor('es')).toBe(VOICES.es);
    expect(voiceFor('es', 'es-ES')).toBe(VOICES.es);
    expect(voiceFor('es', 'both')).toBe(VOICES.es);
    expect(voiceFor('fr', 'es-419')).toBe(VOICES.fr);
  });
  it('uses the approved Latin American voice for es-419 items, with its own clip hash', () => {
    const v = voiceFor('es', 'es-419')!;
    expect(v.lang).toBe('es-419');
    expect(v.voiceId).not.toBe(VOICES.es!.voiceId);
    expect(clipHash(v, 'Ahorita vengo.')).not.toBe(clipHash(VOICES.es!, 'Ahorita vengo.'));
  });
  it('keeps existing Spain clip hashes unchanged', () => {
    expect(clipHash(voiceFor('es', 'es-ES')!, 'Hola.')).toBe(clipHash(VOICES.es!, 'Hola.'));
  });
});
