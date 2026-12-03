import raw from '../data/typology.json';
import type { Typology, TypologyRegistry } from './schema';

export type { ScriptReader, Typology, TypologyRegistry } from './schema';

// Shape checked by test/typology.test.ts against `typologyRegistrySchema` (no zod at runtime).
const registry = raw as TypologyRegistry;
const byLang = new Map(registry.languages.map((t) => [t.lang, t]));

/** Typology of any language in the registry, keyed by BCP-47 primary tag; undefined if unknown. */
export function typologyOf(lang: string): Typology | undefined {
  return byLang.get(lang.split('-')[0]!.toLowerCase());
}

/** Languages known to the registry (for onboarding pickers). */
export function knownLanguages(): string[] {
  return registry.languages.map((t) => t.lang);
}

/** True if a reader of `reader` can read text in script `script` (same script, or a configured reader relation). */
export function readsScript(reader: Typology, script: string): boolean {
  return reader.scripts.some(
    (s) => s.id === script || registry.scriptReaders.some((r) => r.script === s.id && r.reads.includes(script)),
  );
}

export const TYPOLOGY_VERSION = registry.version;
