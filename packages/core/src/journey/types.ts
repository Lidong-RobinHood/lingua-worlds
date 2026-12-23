// ADR-0056 (Journey shell "Night train") — pack-declared journey data (LANGUAGE_PACK_SPEC §3.17d) and the learner's
// own records (DATA_MODEL §3.2: stamps, journal, journalVoice). Shapes only: no language data, no DOM types.
// A pack supplies its rail line, colours, guide and places; core and the web shell stay language-agnostic.

/** Target-language text with a gloss per support language (same shape as the story texts). */
export interface JourneyText {
  text: string;
  gloss: Record<string, string>;
}

/** The shell's colour roles. A pack gives one set for the day train (light) and one for the night train (dark);
 * the first 18 are the UI_SPEC §4.2 colour tokens in order, so every existing screen can wear the palette. */
export const JOURNEY_UI_COLOURS = [
  'bg', 'surface', 'surface2', 'text', 'textMuted', 'primary', 'onPrimary', 'accent', 'onAccent', 'ok', 'okSoft', 'retry', 'retrySoft',
  'primarySoft', 'line', 'focus', 'ornament', 'ornament2',
  // journey-only roles: window frame, tab bar and its labels, stamp ink
  'frame', 'bar', 'onBar', 'onBarMuted', 'stamp',
] as const;
export type JourneyUiColour = (typeof JOURNEY_UI_COLOURS)[number];
export type JourneyUiPalette = Record<JourneyUiColour, string>;

/** Colours of the drawn scenes (decoration: they carry no information and are not contrast-rated). */
export const JOURNEY_SCENE_COLOURS = [
  'land', 'land2', 'road', 'paved', 'water', 'track', 'wall', 'wall2', 'roof', 'leaf', 'leaf2', 'accent', 'wood', 'stone', 'slab', 'goods',
  'glass', 'trunk', 'trainBody', 'trainStripe', 'skin', 'hair', 'coat', 'skyTop', 'skyMid', 'skyLow', 'far',
] as const;
export type JourneySceneColour = (typeof JOURNEY_SCENE_COLOURS)[number];
export type JourneyScenePalette = Record<JourneySceneColour, string>;

/** Colour roles a scene part may ask for by name. */
export type SceneTone = 'wall' | 'wall2' | 'roof' | 'accent' | 'wood' | 'stone';

/** The isometric kit (UI: ui/components/journey/iso.ts). Positions are tile units on the scene's ground grid;
 * heights are in drawing units. Every part is drawn by code — a pack ships numbers, never image files. */
export type ScenePart =
  | { kind: 'house'; x: number; y: number; w: number; d: number; h: number; roof: 'gable' | 'flat' | 'mansard'; rh?: number; rows?: number; cols?: number; door?: boolean; wall?: SceneTone; top?: number }
  | { kind: 'shop'; x: number; y: number; w: number; d: number; h: number; roof: 'gable' | 'flat' | 'mansard'; rh?: number; rows?: number; cols?: number; wall?: SceneTone; front: 'awning' | 'curtain' | 'boards' }
  | { kind: 'station'; x: number; y: number; w: number; d: number; h: number; clock?: boolean }
  | { kind: 'stall'; x: number; y: number; goods?: boolean }
  | { kind: 'tree'; x: number; y: number; tone?: 'leaf' | 'leaf2'; shape?: 'round' | 'tall' }
  | { kind: 'lantern'; x: number; y: number; style?: 'lamp' | 'paper' }
  | { kind: 'bridge'; x: number; y: number; len: number; axis: 'x' | 'y' }
  | { kind: 'train'; x: number; y: number; cars: number; axis: 'x' | 'y' }
  | { kind: 'gate'; x: number; y: number; span: number }
  | { kind: 'table'; x: number; y: number }
  | { kind: 'sign'; x: number; y: number }
  | { kind: 'person'; x: number; y: number; role: 'guide' | 'other'; scale?: number };
export type ScenePartKind = ScenePart['kind'];
export const SCENE_PART_KINDS: readonly ScenePartKind[] = ['house', 'shop', 'station', 'stall', 'tree', 'lantern', 'bridge', 'train', 'gate', 'table', 'sign', 'person'];

/** Ground tiles, one character per tile: g = green (two tones in a checker), r = road, p = paved, w = water, t = track. */
export const GROUND_TILES = ['g', 'r', 'p', 'w', 't'] as const;
export type GroundTile = (typeof GROUND_TILES)[number];

/**
 * A landmark is the one recognisable thing a place is known for, drawn in 3D as a generic shape (ADR-0100): dome hall, amphitheatre,
 * lighthouse, cathedral, arches, tower, cenote, stepped pyramid, lattice tower, castle, fountain, masts, gateway, wheel, pagoda.
 * `x`, `y` are the centre on the ground grid, `s` a scale (1 = about 2.6 tiles across); `over` is the index of a part it stands in place
 * of in 3D (the isometric drawing keeps that part). A place that has none draws as before.
 */
export const LANDMARK_SHAPES = [
  'dome', 'amphitheatre', 'lighthouse', 'cathedral', 'arches', 'tower', 'cenote', 'pyramid', 'fountain', 'gateway',
  'keepWhite', 'keepBlack', 'keepGreen', 'portTower', 'seaGate', 'glassTower', 'basilica', 'bandstand', 'palace', 'sailboats',
  'stripeChurch', 'ship', 'beach', 'hotelDome', 'spires', 'arcade',
] as const;
export type LandmarkShape = (typeof LANDMARK_SHAPES)[number];
export interface SceneLandmark {
  shape: LandmarkShape;
  x: number;
  y: number;
  s?: number;
  over?: number;
}

export interface PackScene {
  /** Rows of the ground grid (all the same length), far row first. */
  ground: string[];
  parts: ScenePart[];
  /** The one or two things the place is known for (optional; see SceneLandmark). */
  landmarks?: SceneLandmark[];
  /** The distant layer behind the scene in the window view (heights 0–1 across the window, left to right). */
  far: { kind: 'hills' | 'skyline' | 'coast'; profile: number[] };
}

/** The guide's portrait is drawn from parts (no photo, no real person). */
export interface GuidePortrait {
  hair: 'bob' | 'bun' | 'long' | 'short' | 'wavy';
  hairColour: string;
  skin: string;
  top: string;
  /** a scarf, collar or apron colour */
  detail: string;
  glasses?: boolean;
}

export interface PackGuide {
  /** `<lang>.guide.<slug>` */
  id: string;
  /** Name as written in the target language; gloss = how each support language writes it. */
  name: JourneyText;
  /** Who she or he is, per support language ("your neighbour in …"). */
  role: Record<string, string>;
  portrait: GuidePortrait;
  /** ADR-0106: the painted head (`pictures/<lang>/<file>`), shown over the drawn one when it has arrived. */
  picture?: string;
  /** Invitations in the target language with translations; `placeId` ties a line to one place. */
  greetings: (JourneyText & { id: string; placeId?: string })[];
}

export interface PackPlace {
  /** `<lang>.place.<slug>`; a stamp is keyed by it, so it is never renamed or removed. */
  id: string;
  /** ADR-0078: the regional variety spoken here (a manifest `varieties` id); its scene, food stop and chapter use it. */
  variety?: string;
  city: JourneyText;
  name: JourneyText;
  /** The station on the ticket. */
  station: JourneyText;
  /** Session themes (ALGORITHMS §9.7) that play here: the place is the session's scene, not a lesson of its own. */
  themeIds: string[];
  scene: PackScene;
  /** ADR-0106: a painted poster of the place, a file hosted next to the app (`pictures/<lang>/<file>`); without it, or offline, the scene is drawn. */
  picture?: string;
  review: 'unreviewed' | 'approved';
  /** Real-world facts (names, the line, what is where) drafted from general knowledge. */
  factCheck: 'not-rechecked' | 'checked';
  /** Optional "If you go there — or have been" card on the stamp moment (owner request, 7 Dec 2026): a few short
   *  target-language tips for visiting the real place, and the day they were checked (sources: the pack's PROVENANCE,
   *  never in the app — no links, no outbound calls). */
  realLife?: PlaceRealLife;
  /** Owner decision 9 Dec 2026 ("level + visits", ADR-0062 §5): the learner level (0–100, the curriculum difficulty
   *  scale) at which this stop opens; missing = 0. The first place is always open; its chapter closes by visits. */
  opensAt?: number;
  /** Owner decision 9 Dec 2026 (every city a real place): the place lies on the separate line `upcoming.lines[line]`
   *  (the second journal) instead of the main line. Missing = the main line. */
  line?: number;
}

export interface PlaceRealLife {
  /** One short sentence each, at the learner's level. */
  tips: JourneyText[];
  /** `YYYY-MM-DD`: when the facts behind the tips were last checked. */
  checked: string;
}

/** UI_SPEC §6: the reading typeface (an unquoted CSS font list), line height and reading size (rem). */
export interface JourneyReading {
  font: string;
  lineHeight: number;
  size: string;
}

export interface PackJourney {
  version: 1;
  /** The country's rail feel: line and service names, where the first ticket starts. Colours are in the palettes. */
  rail: { line: JourneyText; service: JourneyText; origin: { city: JourneyText; station: JourneyText } };
  palettes: { day: JourneyUiPalette; night: JourneyUiPalette };
  scenePalettes: { day: JourneyScenePalette; night: JourneyScenePalette };
  /** UI_SPEC §6 reading type for target-language text, in day and night (moved from the removed ADR-0048 world themes,
   *  9 Dec 2026). Without it the base type of the app is used. */
  reading?: JourneyReading;
  /** One local guide per language (owner decision, 7 Dec 2026). */
  guide: PackGuide;
  places: PackPlace[];
  /** Optional (owner decision 9 Dec 2026, ADR-0056 P11): cities further along the line, shown on the trip map as
   *  "Not written yet" — never a place to visit, never counted. Sources live in the pack's PROVENANCE, not here. */
  upcoming?: PackUpcoming;
}

/** A city that is announced but not written yet: names only (no scene, no themes, no stamp). */
export interface UpcomingStop {
  /** `<lang>.upcoming.<slug>`; when the city becomes a real place it gets a place id and leaves this list. */
  id: string;
  city: JourneyText;
  station?: JourneyText;
  /** The line or train that reaches it from the stop before. */
  line?: JourneyText;
}

export interface PackUpcoming {
  /** After the pack's main-line places, in order along the same line (may be empty once every city is a place). */
  stops: UpcomingStop[];
  /** Separate lines elsewhere (never drawn as connected to the main line): the line's name, then its cities that are
   *  still coming (an optional start and its stops) after the line's real places (places with `line` = its index). */
  lines?: { line: JourneyText; origin?: UpcomingStop; stops: UpcomingStop[] }[];
}

// ---------- the learner's records (lang DB v3) ----------

/** "I was there." Append-only, keyed by place; never revoked, never mastery (ADR-0056 §3). */
export interface StampRow {
  /** `stamp:<profileId>:<placeId>:<sessionId>` — one per finished session at a place. */
  id: string;
  profileId: string;
  placeId: string;
  sessionId: string;
  ts: number;
  dayKey: string;
}

/** One journal page: the session's verified output line in the learner's own words, with three honest facts. */
export interface JournalEntryRow {
  /** `journal:<profileId>:<sessionId>` */
  id: string;
  profileId: string;
  placeId: string;
  sessionId: string;
  ts: number;
  dayKey: string;
  /** The verified line; absent when the session had no checked-correct output (the page then shows none). */
  line?: string;
  /** How the line was produced: 'typed' = recalled; 'pieces' = the easier step (ADR-0047); 'echo' = copy-typed from
   *  the scene (owner decision 7 Dec 2026: labelled as copied). 'echo' was added to the union without a new Dexie
   *  version (the field is not indexed); the backup carries it as it is. */
  lineFormat?: 'typed' | 'pieces' | 'echo';
  minutes: number;
  recalled: number;
  fresh: number;
}

/** Optional voice note of a journal entry (learner opt-in per entry; on the device and in backups only). */
export interface JournalVoiceRow {
  entryId: string;
  profileId: string;
  mime: string;
  durMs: number;
  bytes: number;
  /** The recording; absent on a tombstone (`deletedAt`). */
  data?: ArrayBuffer;
  updatedAt: number;
  deletedAt?: number;
}

// ---------- the story red thread (ADR-0062, owner decision 9 Dec 2026: "the guide's letter") ----------

/**
 * Optional pack data `content/journey/plot.json` (LANGUAGE_PACK_SPEC §3.17d): the guide invites the learner to help
 * find the stops of an old travel journal her grandparent left. Each stop of the trip is a chapter: a real place is a
 * chapter you read and close by visiting; an upcoming city ("not written yet") is a chapter that is still coming.
 * A story frame only: it never locks a place, never gates a session and never touches cards, evidence or mastery.
 */
export interface PackJourneyPlot {
  version: 1;
  /** The story is own content, AI-drafted: shown with an AI-drafted note until a native speaker approved it. */
  review: 'unreviewed' | 'approved';
  /** The grandparent's travel journal (the story's title), in the target language with glosses. */
  title: JourneyText;
  /** In trip order: the pack's places first (in pack order), then the upcoming cities of the main line. */
  chapters: PlotChapter[];
  /** A second journal on a separate line (`upcoming.lines[line]`): its chapters follow that line's start and stops. */
  threads?: PlotThread[];
}

export interface PlotThread {
  /** `<lang>.thread.<slug>` */
  id: string;
  title: JourneyText;
  /** Index into the journey's `upcoming.lines`. */
  line: number;
  chapters: PlotChapter[];
}

export interface PlotChapter {
  /** `<lang>.chapter.<slug>` */
  id: string;
  /** A place id (a written chapter) or an upcoming city id (a chapter that is still coming). */
  stop: string;
  /** One line: what the learner does here, in the target language with glosses. */
  goal: JourneyText;
  /** The clue found here, pointing at the next stop (for a coming chapter: a short teaser). */
  clue: JourneyText;
  /** Written chapters only: finished visits (stamps) at the place that close the chapter. */
  visits?: number;
  /** Written chapters only: the guide's short scene (3–5 lines) at the start and at the end of the chapter. */
  start?: JourneyText[];
  end?: JourneyText[];
}

/** ADR-0076 food stop: one local dish per trip place, with short lines by level, four words and a culture card. */
export interface PlaceFoodText {
  text: string;
  /** Reading of the text where the pack's script needs one (e.g. kana). */
  reading?: string;
  gloss: Record<string, string>;
}
export type FoodBand = 'beginner' | 'intermediate' | 'advanced';
export interface PlaceFood {
  placeId: string;
  dish: PlaceFoodText;
  kind: 'dish' | 'sweet' | 'street-food';
  lines: (PlaceFoodText & { band: FoodBand })[];
  words: PlaceFoodText[];
  culture: PlaceFoodText & { note: string; noteGloss: Record<string, string> };
}
