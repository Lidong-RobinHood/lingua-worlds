import { describe, expect, it } from 'vitest';
import { knownLanguages, readsScript, typologyOf } from '../src';

describe('typology registry', () => {
  it('has the six M1 languages', () => {
    expect(knownLanguages().sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'zh']);
  });
  it('resolves region tags to the primary tag', () => {
    expect(typologyOf('es-ES')?.branch).toBe('Romance');
    expect(typologyOf('xx')).toBeUndefined();
  });
  it('a Chinese reader reads Han script, an English reader does not (ES proof: es reads Latin)', () => {
    expect(readsScript(typologyOf('zh')!, 'Hani')).toBe(true);
    expect(readsScript(typologyOf('en')!, 'Hani')).toBe(false);
    expect(readsScript(typologyOf('de')!, typologyOf('es')!.scripts[0]!.id)).toBe(true);
  });
});

describe('typology registry data', () => {
  it('matches the schema (the app reads it without validating)', async () => {
    const { typologyRegistrySchema } = await import('../src/schema');
    const raw = (await import('../data/typology.json')).default;
    expect(typologyRegistrySchema.safeParse(raw).success).toBe(true);
  });
});
