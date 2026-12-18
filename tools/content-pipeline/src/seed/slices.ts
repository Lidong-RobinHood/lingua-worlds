// The M1 slice definitions (LANGUAGE_PACK_SPEC §9.1) as data. Language data lives in tools/packs, not in core.
export interface SeedSliceDef {
  pack: string;
  lang: string;
  sliceId: string;
  grammar: { dFrom: number; dTo: number; count: number; preferClusters?: string[] };
  lexemes: { from: 'seedList' | 'fixture' | 'all'; count: number; excludeDomains?: string[] };
  floorStarter: { scenes: number; natural: number; culture: number };
  supportLanguages: string[];
}

// Level fill (owner, 9 Dec 2026): every grammar level, N5–N1 and A1–C1, gets exercises; the first slices stay first.
export const SEED_SLICES: Record<string, SeedSliceDef> = {
  ja: { pack: 'ja', lang: 'ja', sliceId: 'ja-seed', grammar: { dFrom: 0, dTo: 100, count: 1000 }, lexemes: { from: 'seedList', count: 40 }, floorStarter: { scenes: 20, natural: 30, culture: 30 }, supportLanguages: ['en', 'de', 'zh'] },
  // Pronouns, relatives and subjonctif triggers first (the slice's named topics), then the rest of d 45–62.
  fr: { pack: 'fr', lang: 'fr', sliceId: 'fr-seed', grammar: { dFrom: 0, dTo: 100, count: 1000, preferClusters: ['fr.cl.PR', 'fr.cl.RL', 'fr.cl.SJ'] }, lexemes: { from: 'seedList', count: 30 }, floorStarter: { scenes: 20, natural: 30, culture: 30 }, supportLanguages: ['en', 'de', 'zh'] },
  // M7 es-pilot (LANGUAGE_PACK_SPEC §9.1): every grammar item d ≤ 62; lexemes without S0 ranks (ADR-0045, Proposed):
  // the active (tracked) lexemes outside the function-word domains, lowest difficulty, domain round-robin — the
  // same rule as the M1 es-fixture, so the 30 fixture units keep their ids. Floor targets = pilot † minimums.
  // ADR-0078 words 1–4,000 (owner, 11 Dec 2026: all at once): every lexeme outside the function-word domains, tracked
  // and receptive alike, the earlier slice's ids first in their order.
  es: { pack: 'es', lang: 'es', sliceId: 'es-pilot', grammar: { dFrom: 0, dTo: 100, count: 1000 }, lexemes: { from: 'all', count: 100000, excludeDomains: ['function words and core verbs', 'pronouns, prepositions, determiners', 'function words'] }, floorStarter: { scenes: 12, natural: 20, culture: 15 }, supportLanguages: ['en', 'de', 'zh'] },
};
