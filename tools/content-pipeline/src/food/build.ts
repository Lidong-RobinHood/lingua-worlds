// `node tools/content-pipeline/src/food/build.ts <pack>` (pnpm content:food <pack>; ADR-0076): the AI-drafted food stops
// in generated/<pack>/food.json → QC (places of the pack's journey, bands, four words, every support language,
// readings where the pack writes them) → packages/packs/<pack>/content/journey/food.json. Reviewed translation fixes
// (gloss-fixes.json) are applied. Own content, AI-drafted, unreviewed. Exit 1 on any blocker.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir, packDir } from '../lib/paths.ts';
import { SEED_SLICES } from '../seed/slices.ts';
import { applyGlossFixes, type GlossFix } from '../fixes/glossFixes.ts';
import { assembleFood, qcFood, type FoodSrc } from './qc.ts';

const pack = process.argv[2] ?? '';
const def = SEED_SLICES[pack];
if (!def) throw new Error('usage: build.ts <pack>');
const src = resolve(generatedDir(pack), 'food.json');
if (!existsSync(src)) {
  console.log(`${pack}: no food data`);
  process.exit(0);
}
const items = JSON.parse(readFileSync(src, 'utf8')) as FoodSrc[];
const journey = JSON.parse(readFileSync(resolve(packDir(pack), 'content/journey/journey.json'), 'utf8')) as { places: { id: string }[] };
const placeIds = journey.places.map((p) => p.id);
const readings = items.some((f) => f.dish.reading !== undefined);
const findings = qcFood({ items, placeIds, langs: def.supportLanguages, readings });
if (findings.length) {
  for (const f of findings.slice(0, 40)) console.log(`BLOCKER ${f.code} ${f.at}${f.detail ? ` — ${f.detail}` : ''}`);
  process.exit(1);
}
const out = assembleFood(items, placeIds);
const fixFile = resolve(generatedDir(pack), 'gloss-fixes.json');
if (existsSync(fixFile)) applyGlossFixes(out, JSON.parse(readFileSync(fixFile, 'utf8')) as GlossFix[]);
writeFileSync(resolve(packDir(pack), 'content/journey/food.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`${pack}: ${out.length} food stops`);
