// `pnpm check:packs <id> [--tier seed]` (ROADMAP M1 acceptance; LANGUAGE_PACK_SPEC §9.1): seed slice units with
// 6 contexts (≥ 1 held out) and audio, lexemes from seedList only, floor starter set in the stated sizes, and the
// owner's check recorded in content/floor/CHECKED.md. Prints a pass/fail list; exits 1 on any failure.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [id, ...rest] = process.argv.slice(2);
const tier = rest.includes('--tier') ? rest[rest.indexOf('--tier') + 1] : 'seed';
if (!id || tier !== 'seed') {
  console.error('usage: pnpm check:packs <id> --tier seed   (other tiers arrive with M3)');
  process.exit(2);
}
const dir = resolve('packages/packs', id, 'content');
const read = (p) => JSON.parse(readFileSync(resolve(dir, p), 'utf8'));
// ROADMAP M1: ≈ sizes per pack (units; floor scenes / natural lines + passages / culture). ±10 % tolerance.
const TARGET = {
  ja: { units: 100, scenes: 20, lines: 20, passages: 10, culture: 30 },
  fr: { units: 80, scenes: 20, lines: 20, passages: 10, culture: 30 },
  // es-fixture: alphabetical fixture lexemes (no seedList) and no audio requirement (ROADMAP M1 ES proof).
  es: { units: 30, scenes: 5, natural: 8, culture: 8, fixture: true },
}[id];
if (!TARGET) {
  console.error(`no seed targets for pack "${id}"`);
  process.exit(2);
}
const near = (n, t) => n >= Math.floor(t * 0.9) && n <= Math.ceil(t * 1.1);
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

const units = read('seed/units.json');
const contexts = read('seed/contexts.json');
const byUnit = new Map();
for (const c of contexts) for (const u of c.unitIds.slice(0, 1)) byUnit.set(u, [...(byUnit.get(u) ?? []), c]);
check('seed slice size', near(units.length, TARGET.units), `${units.length} units (≈ ${TARGET.units})`);
const tracked = units.filter((u) => u.json?.tier === 'tracked');
const short = tracked.filter((u) => (byUnit.get(u.id) ?? []).length < 6);
check('6 contexts per tracked unit', short.length === 0, short.length ? `${short.length} short, e.g. ${short[0].id}` : `${tracked.length} units`);
const noHeld = tracked.filter((u) => !(byUnit.get(u.id) ?? []).some((c) => c.heldOut));
check('≥ 1 held-out context per tracked unit', noHeld.length === 0, noHeld.length ? `${noHeld.length} without` : '');
const lex = units.filter((u) => u.kind === 'lexeme');
const notSeed = lex.filter((u) => u.json?.record?.seed !== true);
if (!TARGET.fixture) check('lexemes from seedList only', notSeed.length === 0, notSeed.length ? notSeed.map((u) => u.id).join(', ') : `${lex.length} seed lexemes`);
const noAudio = contexts.filter((c) => !c.audio?.clipHash);
if (!TARGET.fixture) check('audio for every context', noAudio.length === 0, noAudio.length ? `${noAudio.length} of ${contexts.length} without audio` : '');
const labelled = contexts.every((c) => c.review === 'unreviewed' || c.review === 'approved');
check('review label on every context', labelled);

const scenes = read('floor/scenes.json');
const natural = read('floor/natural.json');
const culture = read('floor/culture.json');
check('floor: scene openers', near(scenes.length, TARGET.scenes), `${scenes.length} (≈ ${TARGET.scenes})`);
if (TARGET.natural) check('floor: natural-speed items', near(natural.length, TARGET.natural), `${natural.length} (≈ ${TARGET.natural})`);
else {
  const lines = natural.filter((n) => n.kind === 'line').length;
  const passages = natural.filter((n) => n.kind === 'passage').length;
  check('floor: natural-speed lines', near(lines, TARGET.lines), `${lines} (≈ ${TARGET.lines})`);
  check('floor: natural-speed passages', near(passages, TARGET.passages), `${passages} (≈ ${TARGET.passages})`);
}
check('floor: coverageAt label on every natural item', natural.every((n) => typeof n.coverageAt === 'number'));
check('floor: culture lines', near(culture.length, TARGET.culture), `${culture.length} (≈ ${TARGET.culture})`);
const checked = resolve(dir, 'floor/CHECKED.md');
check('owner check recorded (content/floor/CHECKED.md)', existsSync(checked) && /checked/i.test(readFileSync(checked, 'utf8')));

for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} check(s) failed for ${id} (tier ${tier}).` : `\nall checks passed for ${id} (tier ${tier}).`);
process.exit(failed ? 1 : 0);
