// The M1 slice definitions (LANGUAGE_PACK_SPEC §9.1) as data. Language data lives in tools/packs, not in core.
export interface SeedSliceDef {
  pack: string;
  lang: string;
  sliceId: string;
  grammar: { dFrom: number; dTo: number; count: number; preferClusters?: string[] };
  lexemes: { from: 'seedList' | 'fixture'; count: number; excludeDomains?: string[] };
  floorStarter: { scenes: number; natural: number; culture: number };
  supportLanguages: string[];
}

export const SEED_SLICES: Record<string, SeedSliceDef> = {
  ja: { pack: 'ja', lang: 'ja', sliceId: 'ja-seed', grammar: { dFrom: 63, dTo: 80, count: 60 }, lexemes: { from: 'seedList', count: 40 }, floorStarter: { scenes: 20, natural: 30, culture: 30 }, supportLanguages: ['en', 'de', 'zh'] },
  // Pronouns, relatives and subjonctif triggers first (the slice's named topics), then the rest of d 45–62.
  fr: { pack: 'fr', lang: 'fr', sliceId: 'fr-seed', grammar: { dFrom: 45, dTo: 62, count: 50, preferClusters: ['fr.cl.PR', 'fr.cl.RL', 'fr.cl.SJ'] }, lexemes: { from: 'seedList', count: 30 }, floorStarter: { scenes: 20, natural: 30, culture: 30 }, supportLanguages: ['en', 'de', 'zh'] },
  es: { pack: 'es', lang: 'es', sliceId: 'es-fixture', grammar: { dFrom: 0, dTo: 30, count: 22 }, lexemes: { from: 'fixture', count: 8, excludeDomains: ['function words and core verbs', 'pronouns, prepositions, determiners'] }, floorStarter: { scenes: 5, natural: 8, culture: 8 }, supportLanguages: ['en', 'de', 'zh'] },
};
