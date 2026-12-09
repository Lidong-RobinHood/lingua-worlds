// `pnpm check:packs <id>`, both tiers: the Journey shell's pack data (LANGUAGE_PACK_SPEC §3.17d capability `journey`,
// ADR-0056). Optional until a pack ships content/journey/journey.json; then: one guide, places with stable ids that
// point at real session themes, every text worded in every support language, no links, review labels, day and night
// palettes complete, and a provenance file. (The full shape and scene checks run in the pack's journey.test.ts.)
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function journeyChecks(dir, id, check) {
  const file = resolve(dir, 'journey/journey.json');
  if (!existsSync(file)) return;
  const j = JSON.parse(readFileSync(file, 'utf8'));
  const support = JSON.parse(readFileSync(resolve(dir, '../src/manifest.ts'), 'utf8').match(/supportLanguages:\s*(\[[^\]]*\])/)?.[1]?.replace(/'/g, '"') ?? '["en","de","zh"]');
  const link = /https?:|www\./i;
  const places = j.places ?? [];
  const texts = [j.rail?.line, j.rail?.service, j.rail?.origin?.city, j.rail?.origin?.station, j.guide?.name, ...(j.guide?.greetings ?? []), ...places.flatMap((p) => [p.city, p.name, p.station, ...(p.realLife?.tips ?? [])])];
  const badText = texts.filter((t) => !t?.text || support.some((l) => !t.gloss?.[l] || link.test(t.gloss[l])) || link.test(t.text));
  check(`journey: rail, guide and place texts worded in ${support.join(', ')}, no links`, badText.length === 0 && support.every((l) => j.guide?.role?.[l]), `${texts.length} texts`);
  check('journey: one guide with a greeting for every place', !!j.guide?.id?.startsWith(`${id}.guide.`) && places.every((p) => j.guide.greetings.some((g) => g.placeId === p.id)), j.guide?.id);
  const themesFile = resolve(dir, 'hooks/themes.json');
  const themes = new Set(existsSync(themesFile) ? JSON.parse(readFileSync(themesFile, 'utf8')).themes.map((t) => t.id) : []);
  const badPlace = places.filter((p) => !p.id?.startsWith(`${id}.place.`) || !p.themeIds?.length || p.themeIds.some((t) => !themes.has(t)) || !p.scene?.ground?.length || !p.scene?.parts?.length);
  check('journey: ≥ 1 place; unique ids; every place plays real session themes and has a drawn scene', places.length >= 1 && new Set(places.map((p) => p.id)).size === places.length && badPlace.length === 0, badPlace.length ? badPlace.map((p) => p.id).join(', ') : `${places.length} place(s)`);
  check("journey: review label on every place; facts marked not re-checked until someone did", places.every((p) => ['unreviewed', 'approved'].includes(p.review) && ['not-rechecked', 'checked'].includes(p.factCheck)));
  const withTips = places.filter((p) => p.realLife);
  if (withTips.length) check('journey: real-life tip cards (optional) have 1–4 tips and a checked date', withTips.every((p) => p.realLife.tips?.length >= 1 && p.realLife.tips.length <= 4 && /^\d{4}-\d{2}-\d{2}$/.test(p.realLife.checked ?? '')), `${withTips.length} place(s)`);
  if (j.upcoming) {
    const ups = [...(j.upcoming.stops ?? []), ...(j.upcoming.lines ?? []).flatMap((l) => [...(l.origin ? [l.origin] : []), ...(l.stops ?? [])])];
    const upTexts = [...(j.upcoming.lines ?? []).map((l) => l.line), ...ups.flatMap((u) => [u?.city, u?.station, u?.line].filter(Boolean))];
    const badUp = upTexts.filter((t) => !t?.text || support.some((l) => !t.gloss?.[l] || link.test(t.gloss[l])) || link.test(t.text));
    const ids = [...places.map((p) => p.id), ...ups.map((u) => u?.id)];
    // owner decision 9 Dec 2026 (every city a real place): the upcoming lists may run empty
    check('journey: upcoming cities ("not written yet") have their own ids and are worded in every support language, no links', ups.every((u) => u?.id?.startsWith(`${id}.upcoming.`) && u.city) && new Set(ids).size === ids.length && badUp.length === 0, `${ups.length} upcoming`);
  }
  const hex = (p) => p && Object.values(p).length > 0 && Object.values(p).every((v) => /^#[0-9a-f]{6}$/.test(v));
  check('journey: day and night palettes for the UI and the scenes', ['day', 'night'].every((m) => hex(j.palettes?.[m]) && hex(j.scenePalettes?.[m])));
  check('journey: provenance recorded (content/journey/PROVENANCE.md)', existsSync(resolve(dir, 'journey/PROVENANCE.md')));
  // ADR-0062 the story red thread (optional): one chapter per stop of the trip, in trip order; scenes only on written chapters
  const plotFile = resolve(dir, 'journey/plot.json');
  if (!existsSync(plotFile)) return;
  const plot = JSON.parse(readFileSync(plotFile, 'utf8'));
  // owner decision 9 Dec 2026: a place with `line` lies on that separate line (the second journal), else on the main line
  check('journey: a place on a separate line names a line the journey declares', places.every((p) => p.line === undefined || !!j.upcoming?.lines?.[p.line]));
  const stops = [...places.filter((p) => p.line === undefined).map((p) => p.id), ...(j.upcoming?.stops ?? []).map((u) => u.id)];
  const chapters = plot.chapters ?? [];
  const threads = plot.threads ?? [];
  const lineStops = (k) => {
    const l = j.upcoming?.lines?.[k];
    return l ? [...places.filter((p) => p.line === k).map((p) => p.id), ...(l.origin ? [l.origin.id] : []), ...l.stops.map((u) => u.id)] : [];
  };
  const placeIds = new Set(places.map((p) => p.id));
  const shapeOk = (c) => (placeIds.has(c.stop) ? c.visits >= 1 && c.start?.length >= 3 && c.start.length <= 5 && c.end?.length >= 3 && c.end.length <= 5 : c.visits === undefined && !c.start && !c.end);
  check(
    'journey: story red thread — a chapter per trip stop in order (main-line places, then upcoming cities "coming"); second journals follow their line (its places, then its cities coming)',
    chapters.map((c) => c.stop).join('|') === stops.join('|') && threads.every((t) => t.chapters.map((c) => c.stop).join('|') === lineStops(t.line).join('|')) && [...chapters, ...threads.flatMap((t) => t.chapters)].every((c) => c.id?.startsWith(`${id}.chapter.`) && shapeOk(c)),
    `${chapters.length} chapter(s), ${threads.length} second journal(s)`,
  );
  const plotTexts = [plot.title, ...threads.map((t) => t.title), ...[...chapters, ...threads.flatMap((t) => t.chapters)].flatMap((c) => [c.goal, c.clue, ...(c.start ?? []), ...(c.end ?? [])])];
  const badPlot = plotTexts.filter((t) => !t?.text || support.some((l) => !t.gloss?.[l] || link.test(t.gloss[l])) || link.test(t.text));
  check(`journey: story texts worded in ${support.join(', ')}, no links; labelled AI-drafted until reviewed`, badPlot.length === 0 && ['unreviewed', 'approved'].includes(plot.review), `${plotTexts.length} texts`);
}
