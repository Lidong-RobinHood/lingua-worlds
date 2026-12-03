// Read-only access to the curriculum JSON (shapes owned by docs/curriculum/schema.ts; only fields used here are typed).
import { readFileSync } from 'node:fs';
import { curriculumFile } from './paths.ts';

export interface GrammarItem {
  id: string;
  kind: string;
  clusterId: string | null;
  form: string;
  meaning: string | null;
  glosses?: Record<string, string>;
  examplePattern: string | null;
  exampleTranslation?: string | null;
  commonError: string | null;
  contrastNote?: string | null;
  difficulty: number;
  prereqs: string[];
  spiralOf?: string | null;
  register?: { value: string; recognitionOnly?: boolean } | null;
}
export interface LexemeItem {
  id: string;
  lemma: string;
  reading: string | null;
  pos: string;
  glosses: Record<string, string>;
  domain: string;
  register?: { value: string; flags?: string[] } | null;
  active: boolean;
  seed: boolean;
  difficulty: number;
}

export const loadJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
export const grammarOf = (lang: string) => loadJson<{ items: GrammarItem[] }>(curriculumFile(lang, 'grammar.json')).items;
export const lexiconOf = (lang: string) => loadJson<{ entries: LexemeItem[]; seedList: string[] }>(curriculumFile(lang, 'lexicon_slice.json'));
