// `pnpm check:packs <id> [--tier seed|pilot]` (LANGUAGE_PACK_SPEC §4, §9.1). The tier defaults to the shipped slice
// (content/seed/slice.json: `<id>-pilot` → pilot, anything else → seed).
// seed (ROADMAP M1 acceptance): seed slice units with 6 contexts (≥ 1 held out) and audio, lexemes from seedList only,
// floor starter set in the stated sizes, and the owner's check recorded in content/floor/CHECKED.md.
// pilot (ROADMAP M7, ES pilot): the §4 content lines with the † values a pilot pack may use; lines that are not content
// (transfer, world, budgets, code capabilities) are listed as "not automated here" and do not pass or fail.
// Prints a pass/fail list; exits 1 on any failure.
import { existsSync, readFileSync } from 'node:fs';
import { gapShapeCheck } from './check-packs-gaps.mjs';
import { resolve } from 'node:path';

const [id, ...rest] = process.argv.slice(2);
const dir = resolve('packages/packs', id ?? '', 'content');
const read = (p) => JSON.parse(readFileSync(resolve(dir, p), 'utf8'));
const sliceId = id && existsSync(resolve(dir, 'seed/slice.json')) ? read('seed/slice.json').sliceId : undefined;
const tier = rest.includes('--tier') ? rest[rest.indexOf('--tier') + 1] : sliceId === `${id}-pilot` ? 'pilot' : 'seed';
if (!id || !['seed', 'pilot'].includes(tier)) {
  console.error('usage: pnpm check:packs <id> [--tier seed|pilot]   (full tier arrives with the first full release)');
  process.exit(2);
}
if (tier === 'pilot') {
  const { pilotChecks } = await import('./check-packs-pilot.mjs');
  process.exit(pilotChecks(id, dir, read));
}
// ROADMAP M1: sizes per pack (units; floor scenes / natural lines + passages / culture). ±10 % tolerance.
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
// level fill (owner, 9 Dec 2026): every level gets exercises and every trip stop its scenes and culture lines, so the
// M1 sizes are now floors for units, scene openers and culture lines
const atLeast = (n, t) => n >= Math.floor(t * 0.9);
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

const units = read('seed/units.json');
const contexts = read('seed/contexts.json');
const byUnit = new Map();
for (const c of contexts) for (const u of c.unitIds.slice(0, 1)) byUnit.set(u, [...(byUnit.get(u) ?? []), c]);
check('seed slice size', atLeast(units.length, TARGET.units), `${units.length} units (≥ ${TARGET.units})`);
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
check(...gapShapeCheck(contexts));

const scenes = read('floor/scenes.json');
const natural = read('floor/natural.json');
const culture = read('floor/culture.json');
check('floor: scene openers', atLeast(scenes.length, TARGET.scenes), `${scenes.length} (≥ ${TARGET.scenes})`);
if (TARGET.natural) check('floor: natural-speed items', near(natural.length, TARGET.natural), `${natural.length} (≈ ${TARGET.natural})`);
else {
  const lines = natural.filter((n) => n.kind === 'line').length;
  const passages = natural.filter((n) => n.kind === 'passage').length;
  check('floor: natural-speed lines', near(lines, TARGET.lines), `${lines} (≈ ${TARGET.lines})`);
  check('floor: natural-speed passages', near(passages, TARGET.passages), `${passages} (≈ ${TARGET.passages})`);
}
check('floor: coverageAt label on every natural item', natural.every((n) => typeof n.coverageAt === 'number'));
check('floor: culture lines', atLeast(culture.length, TARGET.culture), `${culture.length} (≥ ${TARGET.culture})`);
const checked = resolve(dir, 'floor/CHECKED.md');
const checkedText = existsSync(checked) ? readFileSync(checked, 'utf8') : '';
check('owner check recorded (content/floor/CHECKED.md)', /checked/i.test(checkedText));
// a recorded check may cover only part of the pack (e.g. the M1 seed); later additions waiting for review are named
if (/not checked yet/i.test(checkedText)) console.log('NOTE content added after the recorded check is still waiting for review (see CHECKED.md)');

// M6 (LANGUAGE_PACK_SPEC §4 "Seasonal calendar", † pilot/seed: ≥ 10 events): date rule + region scope + TL name +
// support notes on every event, visibly unreviewed until the owner approves; no table-based rule without its table.
if (existsSync(resolve(dir, 'culture/calendar.json'))) {
  const cal = read('culture/calendar.json');
  const ev = cal.events ?? [];
  const okRule = (r) => (r?.kind === 'fixed' && r.month >= 1 && r.month <= 12 && r.day >= 1 && r.day <= 31) || (r?.kind === 'weekday' && r.weekday >= 0 && r.weekday <= 6 && (r.nth === -1 || (r.nth >= 1 && r.nth <= 5))) || (r?.kind === 'computed' && (r.base === 'easter' || (r.base === 'table' && cal.tables?.[r.tableId])));
  check('calendar: ≥ 10 events', ev.length >= 10, `${ev.length} events`);
  const bad = ev.filter((e) => !okRule(e.rule) || !Array.isArray(e.regionScope) || e.regionScope.length === 0 || !e.name || !e.note || Object.keys(e.note).length === 0 || !['unreviewed', 'approved'].includes(e.review));
  check('calendar: every event has a date rule, region scope, TL name, notes and a review state', bad.length === 0, bad.map((e) => e.id).join(', '));
  check('calendar: unique ids', new Set(ev.map((e) => e.id)).size === ev.length);
  // ADR-0057: the pack names its own region(s), the calendar's default; each one must have events
  const home = Array.isArray(cal.homeRegions) ? cal.homeRegions : [];
  check("calendar: homeRegions names the language's own region(s), each with events", home.length > 0 && home.every((h) => ev.some((e) => (e.regionScope ?? []).includes(h))), home.join(', ') || 'missing');
} else check('calendar: content/culture/calendar.json present', false);

// ADR-0050 (Proposed): PD retellings, when the pack ships them
const { pdChecks } = await import('./check-packs-pd.mjs');
pdChecks(dir, check);
// ADR-0053 (Proposed): memory hooks, session themes and media corner, when the pack ships them
const { hooksChecks } = await import('./check-packs-hooks.mjs');
hooksChecks(dir, check);
const { cuesChecks } = await import('./check-packs-hooks.mjs');
cuesChecks(dir, check);
// ADR-0056: Journey shell data (rail, guide, places), when the pack ships it
const { journeyChecks } = await import('./check-packs-journey.mjs');
journeyChecks(dir, id, check);
// ADR-0058 (Proposed): Library corner (articles and media cards), when the pack ships it
const { cornerChecks } = await import('./check-packs-corner.mjs');
cornerChecks(dir, id, check);
const { dialogueChecks } = await import('./check-packs-dialogues.mjs');
dialogueChecks(dir, id, check);
// ADR-0098: free chat data, when the pack ships it
const { chatChecks } = await import('./check-packs-chat.mjs');
chatChecks(dir, id, check);
// ADR-0061: grammar quiz, when the pack ships it
const { quizChecks } = await import('./check-packs-quiz.mjs');
quizChecks(dir, id, check);

for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} check(s) failed for ${id} (tier ${tier}).` : `\nall checks passed for ${id} (tier ${tier}).`);
process.exit(failed ? 1 : 0);
