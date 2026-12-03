// Compile-time check that the generated Zod output types match the verbatim schema types.
import type { z } from 'zod';
import type { GrammarItem, LanguagePackManifest, LexiconEntry, TaskType } from '../src/schema';
import type { grammarItemSchema, languagePackManifestSchema, lexiconEntrySchema, taskTypeSchema } from '../src/zod';

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
export const checks: [
  Same<z.infer<typeof grammarItemSchema>, GrammarItem>,
  Same<z.infer<typeof lexiconEntrySchema>, LexiconEntry>,
  Same<z.infer<typeof taskTypeSchema>, TaskType>,
  Same<z.infer<typeof languagePackManifestSchema>, LanguagePackManifest>,
] = [true, true, true, true];
