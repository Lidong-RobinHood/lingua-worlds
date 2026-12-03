// Repository paths used by the seed script (run with `node src/…ts`; Node 22 strips types).
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PIPELINE = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const ROOT = resolve(PIPELINE, '../..');
export const curriculumFile = (lang: string, file: string) => resolve(ROOT, 'docs/curriculum', lang, file);
export const packDir = (pack: string) => resolve(ROOT, 'packages/packs', pack);
export const generatedDir = (pack: string) => resolve(PIPELINE, 'generated', pack);
