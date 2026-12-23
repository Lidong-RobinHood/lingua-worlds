// Pilot tier of `pnpm check:packs` (LANGUAGE_PACK_SPEC §4 with the † values, §9.1 slice, §9.4 ceiling; ROADMAP M7).
// Reads only committed files: pack content, the audio manifest, the curriculum, the QC report and the manifest source.
import { pdChecks } from './check-packs-pd.mjs';
import { cuesChecks, hooksChecks } from './check-packs-hooks.mjs';
import { cornerChecks } from './check-packs-corner.mjs';
import { dialogueChecks } from './check-packs-dialogues.mjs';
import { quizChecks } from './check-packs-quiz.mjs';
import { journeyChecks } from './check-packs-journey.mjs';
import { gapShapeCheck } from './check-packs-gaps.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// LANGUAGE_PACK_SPEC §4 † values for a pilot pack
const PILOT = { trackedUnits: 300, scenes: 12, natural: 20, culture: 15, calendar: 10, drills: 80, storyChapters: 8, loudness: [-17, -15] };

/** NATURAL_MOMENT_MIN (ALGORITHMS §9.1) read from core defaults so the two never drift; the 2-minute minimum applies. */
function naturalMin() {
  const src = readFileSync(resolve('packages/core/src/config/defaults.ts'), 'utf8');
  const m = /NATURAL_MOMENT_MIN = \{ audioSec: \{ 2: (\d+),[^}]*\}, textTokens: \{ 2: (\d+),/.exec(src);
  if (!m) throw new Error('NATURAL_MOMENT_MIN not found in core defaults');
  return { sec: Number(m[1]), tokens: Number(m[2]) };
}
// same rule as core countTokens (SessionBuilder): whitespace words, else 2 characters per token
const countTokens = (t) => (/\s/.test(t.trim()) ? t.trim().split(/\s+/).length : Math.ceil([...t.trim()].length / 2));

export function pilotChecks(id, dir, read) {
  const results = [];
  const check = (name, ok, detail = '') => results.push({ name, ok, detail });
  const slice = read('seed/slice.json');
  const units = read('seed/units.json');
  const contexts = read('seed/contexts.json');
  const audio = existsSync(resolve(dir, 'audio/manifest.json')) ? read('audio/manifest.json') : {};
  const manifestSrc = readFileSync(resolve('packages/packs', id, 'src/manifest.ts'), 'utf8');
  const support = JSON.parse((/supportLanguages: (\[[^\]]*\])/.exec(manifestSrc)?.[1] ?? '[]').replace(/'/g, '"'));
  const ceiling = /contentCeiling: \{ label: '[^']+', d: (\d+), note: '[^']+' \}/.exec(manifestSrc);
  const ceilingD = ceiling ? Number(ceiling[1]) : undefined;
  const grammar = JSON.parse(readFileSync(resolve('docs/curriculum', id, 'grammar.json'), 'utf8')).items;
  const gById = new Map(grammar.map((g) => [g.id, g]));
  const byUnit = new Map();
  for (const c of contexts) byUnit.set(c.unitIds[0], [...(byUnit.get(c.unitIds[0]) ?? []), c]);

  // ---- slice and units
  const tracked = units.filter((u) => u.json?.tier === 'tracked');
  check(`slice ${slice.sliceId}: ≥ ${PILOT.trackedUnits} tracked units`, tracked.length >= PILOT.trackedUnits, `${tracked.length} tracked (${units.filter((u) => u.kind !== 'lexeme').length} grammar, ${units.filter((u) => u.kind === 'lexeme').length} lexemes)`);
  const unitIds = new Set(units.map((u) => u.id));
  // recognition-only points are never practised items (selectSlice skips them): they are not owed a unit
  const wantGrammar = grammar.filter((g) => ceilingD !== undefined && g.difficulty <= ceilingD && !g.register?.recognitionOnly);
  const missingG = wantGrammar.filter((g) => !unitIds.has(g.id));
  check(`every grammar item with d ≤ ${ceilingD ?? '?'} is in the slice (§9.1)`, ceilingD !== undefined && missingG.length === 0, missingG.length ? `${missingG.length} missing, e.g. ${missingG[0].id}` : `${wantGrammar.length} items`);
  const grammarUnits = units.filter((u) => u.kind !== 'lexeme');
  const noTeach = grammarUnits.filter((u) => !['meaning', 'examplePattern', 'commonError'].every((k) => String(u.json?.record?.[k] ?? '').trim()));
  check('teaching fields (meaning, examplePattern, commonError) on every grammar unit (Q21)', noTeach.length === 0, noTeach.map((u) => u.id).slice(0, 5).join(', '));
  const badPre = [];
  for (const u of units) for (const p of u.json?.record?.prereqs ?? []) {
    const pid = typeof p === 'string' ? p : p.id;
    const pg = gById.get(pid);
    if (!pg) badPre.push(`${u.id}→${pid} (unknown)`);
    else if (pg.difficulty > u.difficulty) badPre.push(`${u.id}→${pid} (d ${pg.difficulty} > ${u.difficulty})`);
  }
  check('prereqs resolve and none has a higher difficulty', badPre.length === 0, badPre.slice(0, 3).join(', '));

  // ---- contexts
  const badCount = tracked.filter((u) => {
    const cs = byUnit.get(u.id) ?? [];
    const held = cs.filter((c) => c.heldOut).length;
    return cs.length < 6 || cs.length > 10 || held < (cs.length >= 9 ? 2 : 1);
  });
  check('6–10 own contexts per tracked unit, ≥ 1 held out (≥ 2 when ≥ 9)', badCount.length === 0, badCount.length ? `${badCount.length} units, e.g. ${badCount[0].id}` : `${contexts.length} contexts`);
  const noAudio = contexts.filter((c) => !c.audio?.clipHash || !audio[c.audio.clipHash]);
  check('TL audio clip on every context', noAudio.length === 0, noAudio.length ? `${noAudio.length} of ${contexts.length} without a rendered clip` : '');
  const noGloss = contexts.filter((c) => support.some((l) => !String(c.gloss?.[l] ?? '').trim()));
  check(`glosses in every support language (${support.join(', ')})`, support.length > 0 && noGloss.length === 0, noGloss.length ? `${noGloss.length} without` : '');
  const unlabelled = contexts.filter((c) => !['unreviewed', 'approved'].includes(c.review));
  check('review label on every context ("AI-drafted, unreviewed" until approved)', unlabelled.length === 0);
  check(...gapShapeCheck(contexts));

  // ---- manifest and QC report
  const sliceDeclared = new RegExp(`releaseSlices: \\[[^\\]]*'${slice.sliceId}'`).test(manifestSrc);
  check(`manifest: releaseSlices declares ${slice.sliceId} and contentCeiling is stated (§9.1, §9.4)`, sliceDeclared && ceilingD !== undefined, ceiling ? `ceiling d ${ceilingD}` : 'contentCeiling missing');
  const reportFile = resolve('tools/content-pipeline/reports', `${slice.sliceId}.json`);
  const report = existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, 'utf8')) : undefined;
  check(`QC report reports/${slice.sliceId}.json with zero blockers`, !!report && report.blockers === 0 && report.sliceId === slice.sliceId && report.units === units.length, report ? `${report.blockers} blockers, ${report.warnings} warnings, ${report.units} units` : 'missing');

  // ---- immersion floor († sizes) and natural-speed minimum
  const scenes = read('floor/scenes.json');
  const natural = read('floor/natural.json');
  const culture = read('floor/culture.json');
  check(`floor: ≥ ${PILOT.scenes} world scenes`, scenes.length >= PILOT.scenes, `${scenes.length}`);
  check(`floor: ≥ ${PILOT.natural} natural items`, natural.length >= PILOT.natural, `${natural.length}`);
  check(`floor: ≥ ${PILOT.culture} culture touches`, culture.length >= PILOT.culture, `${culture.length}`);
  const nm = naturalMin();
  const shortNat = natural.filter((n) => !(n.audio?.durMs >= nm.sec * 1000) || countTokens(n.text) < nm.tokens);
  check(`floor: every natural item meets NATURAL_MOMENT_MIN on its own (audio ≥ ${nm.sec} s and ≥ ${nm.tokens} tokens)`, shortNat.length === 0, shortNat.map((n) => n.id).join(', '));
  const overNat = natural.filter((n) => typeof n.coverageAt !== 'number' || ceilingD === undefined || n.coverageAt > ceilingD);
  check(`floor: coverageAt label ≤ the ceiling (d ${ceilingD ?? '?'}) on every natural item`, overNat.length === 0, overNat.map((n) => n.id).join(', '));
  const floorNoAudio = [...scenes, ...natural, ...culture].filter((x) => !x.audio?.clipHash || !audio[x.audio.clipHash]);
  check('floor: audio clip on every scene, natural item and culture line', floorNoAudio.length === 0, floorNoAudio.map((x) => x.id).slice(0, 5).join(', '));

  // ---- calendar († ≥ 10)
  const cal = existsSync(resolve(dir, 'culture/calendar.json')) ? read('culture/calendar.json') : { events: [] };
  const ev = cal.events ?? [];
  const okRule = (r) => (r?.kind === 'fixed' && r.month >= 1 && r.month <= 12 && r.day >= 1 && r.day <= 31) || (r?.kind === 'weekday' && r.weekday >= 0 && r.weekday <= 6 && (r.nth === -1 || (r.nth >= 1 && r.nth <= 5))) || (r?.kind === 'computed' && (r.base === 'easter' || (r.base === 'table' && cal.tables?.[r.tableId])));
  const badEv = ev.filter((e) => !okRule(e.rule) || !e.regionScope?.length || !e.name || !Object.keys(e.note ?? {}).length || !['unreviewed', 'approved'].includes(e.review));
  check(`calendar: ≥ ${PILOT.calendar} events, each with a date rule, region scope, TL name, notes and review state`, ev.length >= PILOT.calendar && badEv.length === 0, `${ev.length} events${badEv.length ? `; bad: ${badEv.map((e) => e.id).join(', ')}` : ''}`);
  // ADR-0057: the pack names its own region(s), the calendar's default; each one must have events
  const home = Array.isArray(cal.homeRegions) ? cal.homeRegions : [];
  check("calendar: homeRegions names the language's own region(s), each with events", home.length > 0 && home.every((h) => ev.some((e) => (e.regionScope ?? []).includes(h))), home.join(', ') || 'missing');

  // ---- commute († ≥ 80 drills): the commute builds drills at runtime from practice contexts with a rendered,
  // loudness-normalised clip (CommuteService; ADR-0045), so a drill = such a context
  const [lo, hi] = PILOT.loudness;
  const drills = contexts.filter((c) => !c.heldOut && c.audio?.clipHash && audio[c.audio.clipHash] && audio[c.audio.clipHash].loudness >= lo && audio[c.audio.clipHash].loudness <= hi);
  const loud = Object.entries(audio).filter(([, r]) => !(r.loudness >= lo && r.loudness <= hi));
  check(`audio: every rendered clip is loudness-normalised (${(lo + hi) / 2} ± 1 LUFS)`, loud.length === 0, loud.length ? `${loud.length} of ${Object.keys(audio).length} outside, e.g. ${loud[0][0]} at ${loud[0][1].loudness}` : `${Object.keys(audio).length} clips`);
  check(`commute: ≥ ${PILOT.drills} drill sources (practice contexts with a clip at ${(lo + hi) / 2} ± 1 LUFS)`, drills.length >= PILOT.drills, `${drills.length}`);

  // ---- story season (§7 matrix: 8 chapters, chapter 1 playable incl. audio episode)
  const storyDir = resolve(dir, 'story');
  const seasons = existsSync(storyDir) ? readdirSync(storyDir).filter((f) => f.endsWith('.json')).map((f) => read(`story/${f}`)) : [];
  const s1 = seasons[0];
  check(`story: a season with ≥ ${PILOT.storyChapters} chapters`, !!s1 && s1.chapters.length >= PILOT.storyChapters, s1 ? `${s1.id}: ${s1.chapters.length} chapters` : 'none');
  const ch1 = s1?.chapters[0];
  const ch1Lines = ch1 ? [...ch1.episode, ...ch1.reading, ch1.culturalBeat, ch1.hook] : [];
  check('story: chapter 1 playable with audio (every episode, reading, beat and hook line has a clip)', ch1Lines.length > 0 && ch1Lines.every((x) => x.audio?.clipHash && audio[x.audio.clipHash]), ch1 ? `${ch1Lines.filter((x) => x.audio).length}/${ch1Lines.length} lines` : '');
  const badTargets = (s1?.chapters ?? []).flatMap((c) => c.targetUnitIds.filter((u) => !unitIds.has(u)));
  check('story: chapter target units are in the slice', !!s1 && badTargets.length === 0, badTargets.join(', '));

  pdChecks(dir, check); // ADR-0050 (Proposed): PD retellings, when the pack ships them
  hooksChecks(dir, check); // ADR-0053 (Proposed): memory hooks, session themes and media corner, when shipped
  cornerChecks(dir, id, check); // ADR-0058 (Proposed): the Library corner, when shipped (both tiers)
  dialogueChecks(dir, id, check); // ADR-0093: the built-in partner's dialogues, when shipped (both tiers)
  quizChecks(dir, id, check); // ADR-0061: the grammar quiz, when shipped (both tiers)
  cuesChecks(dir, check); // ADR-0059 task cues, when shipped
  journeyChecks(dir, id, check); // ADR-0056 journey data and ADR-0062 story red thread, when shipped (both tiers)
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
  // human review state (verification S9): automatic checks never stand in for the native-speaker review
  const ck = resolve(dir, 'floor/CHECKED.md');
  const ckText = existsSync(ck) ? readFileSync(ck, 'utf8') : '';
  console.log(/not checked yet/i.test(ckText) ? '\nOWNER pilot content is not yet reviewed by the owner or a native speaker (content/floor/CHECKED.md; docs/review/M7-es-pilot-sample.md)' : '\nOWNER review state: see content/floor/CHECKED.md');
  console.log('\nnot automated here (LANGUAGE_PACK_SPEC §4; checked by their own tests or by the owner):');
  for (const l of [
    'receptive-only lexemes (2–3 own contexts + borrowed pool) — the pilot slice ships tracked units only (ADR-0045)',
    'reachability: frontier.thetaMax vs skill offsets — packages/packs/<id>/test/manifest.golden.test.ts + curriculum validator V21',
    '≥ 3 registers or situations per production unit — QC report (Q22) and the owner sample',
    'speech: transcriptSensitive present, vocabTest.pseudowords ≥ 100',
    'transfer and typology: TransferMaps, computeTransferProfile fixtures',
    'code capabilities: tokeniser, answerCheck, typography, inflection, task catalogue — pack golden/property tests',
    'world: theme tokens + contrast report, fonts, mascot, collectibles, sound cues, cultural-review note',
    'budgets: pnpm check:bundle',
  ]) console.log(`  -     ${l}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(failed ? `\n${failed} check(s) failed for ${id} (tier pilot).` : `\nall automated checks passed for ${id} (tier pilot).`);
  return failed ? 1 : 0;
}
