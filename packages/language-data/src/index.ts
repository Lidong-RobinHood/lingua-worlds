import { z } from 'zod';
import raw from '../data/typology.json';

/** LANGUAGE_PACK_SPEC §8.1. */
export const typologySchema = z.object({
  lang: z.string().min(2),
  family: z.string(),
  branch: z.string().optional(),
  scripts: z.array(z.object({ id: z.string(), name: z.string() })).min(1),
  borrowedScripts: z.array(
    z.object({
      targetScript: z.string(),
      sourceScript: z.string(),
      transfers: z.array(z.enum(['meaning', 'form', 'reading'])),
      note: z.string(),
    }),
  ),
  wordOrder: z.enum(['SVO', 'SOV', 'VSO', 'V2', 'free']),
  morphology: z.enum(['isolating', 'agglutinative', 'fusional', 'polysynthetic']),
  prosody: z.array(z.enum(['tone', 'pitch-accent', 'stress', 'syllable-timed', 'stress-timed', 'mora-timed'])).min(1),
  gender: z.enum(['none', 'm-f', 'm-f-n', 'noun-classes']),
  honorifics: z.enum(['none', 'T-V', 'grammaticalised']),
  articles: z.enum(['none', 'definite', 'def+indef']),
  caseMarking: z.enum(['none', 'particles', 'inflectional']),
  proDrop: z.boolean(),
  cognateFamilies: z.array(z.string()),
});
export type Typology = z.infer<typeof typologySchema>;

export const scriptReaderSchema = z.object({
  script: z.string(),
  reads: z.array(z.string()),
  transfers: z.array(z.enum(['meaning', 'form', 'reading'])),
  note: z.string(),
});
export type ScriptReader = z.infer<typeof scriptReaderSchema>;

export const typologyRegistrySchema = z.object({
  version: z.string(),
  note: z.string(),
  scriptReaders: z.array(scriptReaderSchema),
  languages: z.array(typologySchema),
});

const registry = typologyRegistrySchema.parse(raw);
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
