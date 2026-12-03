// Zod schemas of the typology registry (LANGUAGE_PACK_SPEC §8.1). Validated in tests and pack tooling, not at
// app start, so zod stays out of the initial bundle (UI_SPEC §10).
import { z } from 'zod';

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
export type TypologyRegistry = z.infer<typeof typologyRegistrySchema>;
