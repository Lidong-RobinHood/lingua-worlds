// LANGUAGE_PACK_SPEC §3.17d (ADR-0056): the Zod schema of a pack's journey data, plus the cross-checks a pack test
// runs (`checkPackJourney`). Imported by pack tests and tools only (`@lw/core/journey-schema`) — the app never loads
// Zod for it.
import { z } from 'zod';
import { GROUND_TILES, JOURNEY_SCENE_COLOURS, JOURNEY_UI_COLOURS, LANDMARK_SHAPES, SCENE_PART_KINDS, type JourneyText, type PackJourney, type PackJourneyPlot, type PlotChapter, type UpcomingStop } from './types';
import { lineStopIds, mainLineStopIds } from './Journey';

/** A real-life tip is one short sentence (characters; generous enough for any script). */
const REAL_LIFE_TIP_MAX = 120;

/** `YYYY-MM-DD` that names a real calendar day (no clock needed). */
export function isCalendarDate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const days = [31, y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= days[mo - 1]!;
}

const hex = z.string().regex(/^#[0-9a-f]{6}$/, 'a #rrggbb colour (lower case)');
const text = z.object({ text: z.string().min(1), gloss: z.record(z.string().min(1)) }).strict();
const pos = z.number().min(-1).max(16);
const size = z.number().positive().max(16);
const height = z.number().positive().max(80);
const tone = z.enum(['wall', 'wall2', 'roof', 'accent', 'wood', 'stone']);
const roof = z.enum(['gable', 'flat', 'mansard']);
const box = { x: pos, y: pos, w: size, d: size, h: height };
const facade = { rh: z.number().positive().max(30).optional(), rows: z.number().int().min(1).max(4).optional(), cols: z.number().int().min(1).max(5).optional(), wall: tone.optional() };

const part = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('house'), ...box, roof, ...facade, door: z.boolean().optional(), top: z.number().positive().max(30).optional() }).strict(),
  z.object({ kind: z.literal('shop'), ...box, roof, ...facade, front: z.enum(['awning', 'curtain', 'boards']) }).strict(),
  z.object({ kind: z.literal('station'), ...box, clock: z.boolean().optional() }).strict(),
  z.object({ kind: z.literal('stall'), x: pos, y: pos, goods: z.boolean().optional() }).strict(),
  z.object({ kind: z.literal('tree'), x: pos, y: pos, tone: z.enum(['leaf', 'leaf2']).optional(), shape: z.enum(['round', 'tall']).optional() }).strict(),
  z.object({ kind: z.literal('lantern'), x: pos, y: pos, style: z.enum(['lamp', 'paper']).optional() }).strict(),
  z.object({ kind: z.literal('bridge'), x: pos, y: pos, len: size, axis: z.enum(['x', 'y']) }).strict(),
  z.object({ kind: z.literal('train'), x: pos, y: pos, cars: z.number().int().min(1).max(4), axis: z.enum(['x', 'y']) }).strict(),
  z.object({ kind: z.literal('gate'), x: pos, y: pos, span: size }).strict(),
  z.object({ kind: z.literal('table'), x: pos, y: pos }).strict(),
  z.object({ kind: z.literal('sign'), x: pos, y: pos }).strict(),
  z.object({ kind: z.literal('person'), x: pos, y: pos, role: z.enum(['guide', 'other']), scale: z.number().min(0.6).max(1.6).optional() }).strict(),
]);

const palette = <T extends readonly string[]>(keys: T) => z.object(Object.fromEntries(keys.map((k) => [k, hex])) as Record<T[number], typeof hex>).strict();
const tiles = new RegExp(`^[${GROUND_TILES.join('')}]+$`);

const scene = z
  .object({
    ground: z.array(z.string().regex(tiles)).min(4).max(12),
    parts: z.array(part).min(4).max(40),
    landmarks: z.array(z.object({ shape: z.enum(LANDMARK_SHAPES), x: pos, y: pos, s: z.number().min(0.5).max(2).optional(), over: z.number().int().min(0).max(39).optional() }).strict()).max(2).optional(),
    far: z.object({ kind: z.enum(['hills', 'skyline', 'coast']), profile: z.array(z.number().min(0).max(1)).min(4).max(24) }).strict(),
  })
  .strict();

const upStop = z.object({ id: z.string().regex(/^[a-z-]+\.upcoming\.[a-z0-9-]+$/), city: text, station: text.optional(), line: text.optional() }).strict();

export const packJourneySchema = z
  .object({
    version: z.literal(1),
    rail: z.object({ line: text, service: text, origin: z.object({ city: text, station: text }).strict() }).strict(),
    palettes: z.object({ day: palette(JOURNEY_UI_COLOURS), night: palette(JOURNEY_UI_COLOURS) }).strict(),
    scenePalettes: z.object({ day: palette(JOURNEY_SCENE_COLOURS), night: palette(JOURNEY_SCENE_COLOURS) }).strict(),
    // UI_SPEC §6; unquoted family names only, so the value passes the appearance adapter's skin filter unchanged
    reading: z
      .object({ font: z.string().regex(/^[A-Za-z0-9 ,-]+$/, 'an unquoted CSS font list'), lineHeight: z.number().min(1.2).max(2.4), size: z.string().regex(/^\d(\.\d{1,3})?rem$/, 'a size in rem') })
      .strict()
      .optional(),
    guide: z
      .object({
        id: z.string().regex(/^[a-z-]+\.guide\.[a-z0-9-]+$/),
        name: text,
        role: z.record(z.string().min(1)),
        picture: z.string().regex(/^[a-z0-9]+-[0-9a-f]{10}\.webp$/).optional(),
        portrait: z.object({ hair: z.enum(['bob', 'bun', 'long', 'short', 'wavy']), hairColour: hex, skin: hex, top: hex, detail: hex, glasses: z.boolean().optional() }).strict(),
        greetings: z.array(text.extend({ id: z.string().min(1), placeId: z.string().optional() }).strict()).min(1),
      })
      .strict(),
    places: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-z-]+\.place\.[a-z0-9-]+$/),
            variety: z.string().min(1).optional(),
            city: text,
            name: text,
            station: text,
            themeIds: z.array(z.string().min(1)).min(1),
            scene,
            picture: z.string().regex(/^[a-z0-9]+-[0-9a-f]{10}\.webp$/).optional(),
            review: z.enum(['unreviewed', 'approved']),
            factCheck: z.enum(['not-rechecked', 'checked']),
            // owner decision 9 Dec 2026 (level + visits): the learner position d (0–100, the curriculum difficulty scale)
            // at which this stop opens; the first place opens at 0
            opensAt: z.number().int().min(0).max(100).optional(),
            // owner decision 9 Dec 2026 (every city a real place): the place lies on upcoming.lines[line], not the main line
            line: z.number().int().min(0).optional(),
            realLife: z
              .object({ tips: z.array(text.extend({ text: z.string().min(1).max(REAL_LIFE_TIP_MAX) })).min(1).max(4), checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })
              .strict()
              .optional(),
          })
          .strict(),
      )
      .min(1),
    // owner decision 9 Dec 2026 (ADR-0056 P11): cities further along the line, "not written yet"
    upcoming: z
      // owner decision 9 Dec 2026 (every city a real place): the lists may run empty as cities become places
      .object({ stops: z.array(upStop), lines: z.array(z.object({ line: text, origin: upStop.optional(), stops: z.array(upStop) }).strict()).optional() })
      .strict()
      .optional(),
  })
  .strict();

const LINK = /https?:|www\./i;

/** Every upcoming city of the pack: the main line's, then each separate line's start and stops. */
const upcomingStops = (j: PackJourney): UpcomingStop[] => [...(j.upcoming?.stops ?? []), ...(j.upcoming?.lines ?? []).flatMap((l) => [...(l.origin ? [l.origin] : []), ...l.stops])];

/** A place on a separate line points at a line the journey declares (owner decision 9 Dec 2026). */
export function checkPlaceLines(j: Pick<PackJourney, 'places' | 'upcoming'>): string[] {
  return j.places.flatMap((p) => (p.line !== undefined && !j.upcoming?.lines?.[p.line] ? [`${p.id}: no upcoming line ${p.line}`] : []));
}

/**
 * Cross-checks beyond the shape: ids carry the pack's language and are unique; every text has a gloss in every
 * support language and no links; places point at real session themes; greetings point at real places; a scene's
 * ground is a rectangle, an optional real-life card has a real checked date, its parts stand on it, it uses the guide once and shows at least four kinds of parts.
 * Returns readable problems (empty = fine).
 */
export function checkPackJourney(j: PackJourney, ctx: { lang: string; supportLanguages: readonly string[]; themeIds: ReadonlySet<string> }): string[] {
  const out: string[] = [];
  const texts: [string, { text: string; gloss: Record<string, string> }][] = [
    ['rail.line', j.rail.line], ['rail.service', j.rail.service], ['rail.origin.city', j.rail.origin.city], ['rail.origin.station', j.rail.origin.station], ['guide.name', j.guide.name],
    ...j.guide.greetings.map((g): [string, typeof g] => [`greeting ${g.id}`, g]),
    ...j.places.flatMap((p): [string, typeof p.city][] => [[`${p.id} city`, p.city], [`${p.id} name`, p.name], [`${p.id} station`, p.station]]),
    ...j.places.flatMap((p) => (p.realLife?.tips ?? []).map((t, i): [string, typeof t] => [`${p.id} real-life tip ${i + 1}`, t])),
    ...(j.upcoming?.lines ?? []).map((l, i): [string, JourneyText] => [`upcoming line ${i + 1}`, l.line]),
    ...upcomingStops(j).flatMap((u) => [u.city, u.station, u.line].flatMap((t, k): [string, JourneyText][] => (t ? [[`${u.id} ${['city', 'station', 'line'][k]}`, t]] : []))),
  ];
  for (const [where, t] of texts) {
    for (const l of ctx.supportLanguages) if (!t.gloss[l]) out.push(`${where}: no gloss for ${l}`);
    if (LINK.test(t.text) || Object.values(t.gloss).some((g) => LINK.test(g))) out.push(`${where}: links are not allowed`);
  }
  for (const l of ctx.supportLanguages) if (!j.guide.role[l]) out.push(`guide.role: no text for ${l}`);
  if (!j.guide.id.startsWith(`${ctx.lang}.guide.`)) out.push(`guide id ${j.guide.id} must start with ${ctx.lang}.guide.`);
  const placeIds = new Set<string>();
  for (const p of j.places) {
    if (!p.id.startsWith(`${ctx.lang}.place.`)) out.push(`place id ${p.id} must start with ${ctx.lang}.place.`);
    if (placeIds.has(p.id)) out.push(`duplicate place id ${p.id}`);
    placeIds.add(p.id);
    for (const t of p.themeIds) if (!ctx.themeIds.has(t)) out.push(`${p.id}: unknown theme ${t}`);
    if (p.realLife && !isCalendarDate(p.realLife.checked)) out.push(`${p.id}: real-life "checked" ${p.realLife.checked} is not a calendar date`);
    const rows = p.scene.ground;
    const cols = rows[0]!.length;
    if (rows.some((r) => r.length !== cols)) out.push(`${p.id}: ground rows differ in length`);
    for (const part of p.scene.parts) {
      const w = 'w' in part ? part.w : part.kind === 'bridge' && part.axis === 'x' ? part.len : 0;
      const d = 'd' in part ? part.d : part.kind === 'bridge' && part.axis === 'y' ? part.len : 0;
      if (part.x < -0.5 || part.y < -0.5 || part.x + w > cols + 0.5 || part.y + d > rows.length + 0.5) out.push(`${p.id}: a ${part.kind} at ${part.x},${part.y} stands off the ground`);
    }
    // ADR-0100: once a pack names landmarks, every place has one (it is what the 3D picture of the place is recognised by)
    const lms = p.scene.landmarks ?? [];
    if (j.places.some((q) => (q.scene.landmarks ?? []).length > 0) && lms.length === 0) out.push(`${p.id}: a place has a landmark when the pack names any`);
    for (const lm of lms) {
      if (lm.x < 0 || lm.y < 0 || lm.x > cols || lm.y > rows.length) out.push(`${p.id}: the ${lm.shape} landmark stands off the ground`);
      if (lm.over !== undefined && !p.scene.parts[lm.over]) out.push(`${p.id}: the landmark stands in place of part ${lm.over}, which does not exist`);
      if (lm.shape !== 'ship' && lm.shape !== 'sailboats' && rows[Math.min(rows.length - 1, Math.floor(lm.y))]?.[Math.min(cols - 1, Math.floor(lm.x))] === 'w') out.push(`${p.id}: the ${lm.shape} landmark stands in the water`);
    }
    const kinds = new Set(p.scene.parts.map((x) => x.kind));
    if (kinds.size < 4) out.push(`${p.id}: a scene shows at least four kinds of parts`);
    for (const k of kinds) if (!SCENE_PART_KINDS.includes(k)) out.push(`${p.id}: unknown part ${k}`);
    if (p.scene.parts.filter((x) => x.kind === 'person' && x.role === 'guide').length !== 1) out.push(`${p.id}: the guide stands in the scene exactly once`);
  }
  const seen = new Set(placeIds);
  for (const u of upcomingStops(j)) {
    if (!u.id.startsWith(`${ctx.lang}.upcoming.`)) out.push(`upcoming id ${u.id} must start with ${ctx.lang}.upcoming.`);
    if (seen.has(u.id)) out.push(`duplicate id ${u.id}`);
    seen.add(u.id);
  }
  const greetIds = new Set<string>();
  for (const g of j.guide.greetings) {
    if (greetIds.has(g.id)) out.push(`duplicate greeting id ${g.id}`);
    greetIds.add(g.id);
    if (g.placeId && !placeIds.has(g.placeId)) out.push(`greeting ${g.id}: unknown place ${g.placeId}`);
  }
  for (const p of j.places) if (!j.guide.greetings.some((g) => !g.placeId || g.placeId === p.id)) out.push(`${p.id}: no greeting can be said here`);
  out.push(...checkPlaceLines(j));
  if (j.places[0]?.line !== undefined) out.push(`${j.places[0].id}: the first place is on the main line`);
  return out;
}

// ---------- ADR-0062 the story red thread: content/journey/plot.json ----------

/** A scene line and a chapter goal stay short (characters; generous enough for any script). */
export const PLOT_LINE_MAX = 140;
export const PLOT_GOAL_MAX = 80;
const plotLine = text.extend({ text: z.string().min(1).max(PLOT_LINE_MAX) }).strict();
const scene3to5 = z.array(plotLine).min(3).max(5);
const chapter = z
  .object({
    id: z.string().regex(/^[a-z-]+\.chapter\.[a-z0-9-]+$/),
    stop: z.string().min(1),
    goal: text.extend({ text: z.string().min(1).max(PLOT_GOAL_MAX) }).strict(),
    clue: plotLine,
    visits: z.number().int().min(1).max(10).optional(),
    start: scene3to5.optional(),
    end: scene3to5.optional(),
  })
  .strict();

export const packPlotSchema = z
  .object({
    version: z.literal(1),
    review: z.enum(['unreviewed', 'approved']),
    title: text,
    chapters: z.array(chapter).min(1),
    threads: z.array(z.object({ id: z.string().regex(/^[a-z-]+\.thread\.[a-z0-9-]+$/), title: text, line: z.number().int().min(0), chapters: z.array(chapter).min(1) }).strict()).optional(),
  })
  .strict();

/**
 * Cross-checks of a pack's plot against its journey: ids carry the pack's language and are unique; the main journal
 * has one chapter per stop of the trip in trip order (the places, then the upcoming cities of the main line); a
 * second journal follows its separate line (start, then stops); a chapter at a real place has its number of visits
 * and both scenes, a chapter at an upcoming city has none of them (it is "coming"); every text is worded in every
 * support language, with no links. Returns readable problems (empty = fine).
 */
export function checkPackPlot(plot: PackJourneyPlot, j: PackJourney, ctx: { lang: string; supportLanguages: readonly string[] }): string[] {
  const out: string[] = [];
  const placeIds = new Set(j.places.map((p) => p.id));
  const ids = new Set<string>();
  const id = (x: string, kind: string) => {
    if (!x.startsWith(`${ctx.lang}.${kind}.`)) out.push(`${kind} id ${x} must start with ${ctx.lang}.${kind}.`);
    if (ids.has(x)) out.push(`duplicate id ${x}`);
    ids.add(x);
  };
  const texts: [string, JourneyText][] = [['title', plot.title]];
  const journal = (where: string, chapters: readonly PlotChapter[], stops: readonly string[]) => {
    const got = chapters.map((c) => c.stop);
    if (got.join('|') !== stops.join('|')) out.push(`${where}: chapters must follow the trip stops in order (${stops.join(', ')}), got ${got.join(', ')}`);
    for (const c of chapters) {
      id(c.id, 'chapter');
      texts.push([`${c.id} goal`, c.goal], [`${c.id} clue`, c.clue], ...[...(c.start ?? []), ...(c.end ?? [])].map((x, i): [string, JourneyText] => [`${c.id} scene line ${i + 1}`, x]));
      const written = placeIds.has(c.stop);
      if (written && (!c.visits || !c.start || !c.end)) out.push(`${c.id}: a chapter at a place needs visits, a start scene and an end scene`);
      if (!written && (c.visits !== undefined || c.start || c.end)) out.push(`${c.id}: a chapter at a city not written yet is "coming" — no visits and no scenes`);
    }
  };
  // owner decision 9 Dec 2026: the main journal follows the main line's places; a thread its own line's places
  journal('main journal', plot.chapters, mainLineStopIds(j));
  for (const th of plot.threads ?? []) {
    id(th.id, 'thread');
    texts.push([`${th.id} title`, th.title]);
    const line = j.upcoming?.lines?.[th.line];
    if (!line) out.push(`${th.id}: no upcoming line ${th.line}`);
    else journal(th.id, th.chapters, lineStopIds(j, th.line));
  }
  for (const [where, x] of texts) {
    for (const l of ctx.supportLanguages) if (!x.gloss[l]) out.push(`${where}: no gloss for ${l}`);
    if (LINK.test(x.text) || Object.values(x.gloss).some((g) => LINK.test(g))) out.push(`${where}: links are not allowed`);
  }
  return out;
}
