// LANGUAGE_PACK_SPEC §3.16 world definition (M3 subset) and the appearance port (UI_SPEC §4.1, §4.5, §8).
// A world is pack data: tokens (theme CSS), mascot rig, progress metaphor, transition style and mascot copy.
// Core holds only the shapes; no DOM types, no language data.
import type { CollectibleCategory } from '../fun/Collectibles';

/** UI_SPEC §4.4: the six mandatory mascot expressions. */
export const MASCOT_EXPRESSIONS = ['neutral', 'happy', 'wow', 'oops-kind', 'thinking', 'sleepy'] as const;
export type MascotExpression = (typeof MASCOT_EXPRESSIONS)[number];
/** UI_SPEC §4.4 rig slots (ids in the SVG source). */
export const MASCOT_SLOTS = ['body', 'head', 'eyes', 'mouth', 'brows', 'cheeks', 'prop-left', 'prop-right', 'accessory', 'fx', 'speech-anchor'] as const;
/** Events with mascot copy (UI_SPEC §4.4: Home, feedback, session end, empty states, world change). No guilt events exist. */
export const MASCOT_EVENTS = ['greet', 'correct', 'almost', 'sessionEnd', 'empty', 'welcomeBack', 'worldLoaded'] as const;
export type MascotEvent = (typeof MASCOT_EVENTS)[number];
/** UI_SPEC §4.4 CSS reaction classes (+ `wave` for the world change, §4.5). */
export type MascotReaction = 'idle' | 'react-correct' | 'react-retry' | 'celebrate' | 'wave';
/** The expression each event shows. */
export const EVENT_EXPRESSION: Record<MascotEvent, MascotExpression> = {
  greet: 'happy',
  correct: 'happy',
  almost: 'oops-kind',
  sessionEnd: 'wow',
  empty: 'thinking',
  welcomeBack: 'happy',
  worldLoaded: 'happy',
};

export interface WorldTheme {
  id: string;
  modes: ('light' | 'dark')[];
  /** Repo path of the AA contrast report for this theme. */
  aaTable: string;
  /** `<meta name="theme-color">` and the pre-paint page background per mode (copies of --c-bg). */
  chrome: { light: { themeColor: string; bg: string }; dark: { themeColor: string; bg: string } };
}

export interface WorldMascot {
  id: string;
  /** Proper name shown in Settings (same in every UI language). */
  name: string;
  expressions: readonly MascotExpression[];
}

export interface WorldCollectible {
  id: string;
  category: CollectibleCategory;
  /** Micro-lesson on the back (UI_SPEC §4.4): a phrase in the target language … */
  phrase: string;
  /** … and its gloss per support language. */
  backText: Record<string, string>;
}

/** The world's art, loaded only when needed (UI_SPEC §4.3: only the active world's files). */
export interface WorldArt {
  /** mascot id → SVG markup (rig slots as ids, expressions as `data-x` lists). */
  mascots: Record<string, string>;
  /** collectible id → SVG markup. */
  collectibles: Record<string, string>;
  /** SVG sprite with `<symbol>`s: divider, corner, bullet, badge-frame, bubble-tail, pattern-a, pattern-b. */
  ornaments: string;
}

export interface WorldDefinition {
  /** = pack id; the `data-world` value. */
  id: string;
  /** World name per UI language (Settings). */
  name: Record<string, string>;
  defaultTheme: string;
  themes: WorldTheme[];
  mascots: WorldMascot[];
  defaultMascot: string;
  progressMetaphor: { id: string; name: Record<string, string>; collectibles: WorldCollectible[] };
  transition: 'wipe' | 'flip' | 'fade';
  /** Mascot lines: event → UI language → lines (calm, no guilt; UI_SPEC §11). */
  copy: Record<MascotEvent, Record<string, string[]>>;
  /** Loads the theme's token CSS (side effect: the stylesheet is attached). */
  loadTheme(themeId: string): Promise<unknown>;
  loadArt(): Promise<WorldArt>;
  /** Repo path of the cultural-review note. */
  culturalReviewNote: string;
}

/** UI_SPEC §4.1 root attributes. */
export interface RootAttrs {
  world: string;
  theme: string;
  mode: 'light' | 'dark';
  motion: 'full' | 'reduced';
  contrast: 'normal' | 'high';
  themeColor: string;
  bg: string;
}

/** Device appearance preferences (UI_SPEC §3.16 Appearance); read before first paint, so they live in local prefs. */
export interface AppearancePrefs {
  /** 'auto' follows the language being studied (each pack's default world); a pack id pins that world; 'neutral' = plain. */
  world: string;
  mode: 'auto' | 'light' | 'dark';
  contrast: 'auto' | 'normal' | 'high';
  motion: 'auto' | 'full' | 'reduced';
  mascot: 'on' | 'off';
  /** UI_SPEC §3.16 sfx (ADR-0048): short reward sounds; off unless the learner turns them on. */
  sfx: 'on' | 'off';
}

export const DEFAULT_APPEARANCE: AppearancePrefs = { world: 'auto', mode: 'auto', contrast: 'auto', motion: 'auto', mascot: 'on', sfx: 'off' };

/** ADR-0048 addendum (owner decision, 3 Dec 2026): one coherent look; the only appearance choice left is sound effects.
 * Older stored choices (pinned / plain world, forced light or dark, contrast, motion, mascot off) are ignored on read:
 * the world follows the active language, the OS decides dark mode, contrast and reduced motion. */
export function normalizeAppearance(raw: unknown): AppearancePrefs {
  const sfx = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as { sfx?: unknown }).sfx : undefined;
  return { ...DEFAULT_APPEARANCE, sfx: sfx === 'on' ? 'on' : 'off' };
}

/** The record the pre-paint script reads (UI_SPEC §4.1). */
export interface AppliedWorld {
  world: string;
  theme: string;
  /** The last pack world shown (the start world after a restart when following the language). */
  packWorld?: string;
  chrome?: WorldTheme['chrome'];
}

/** Applies root attributes and runs world transitions (implemented in providers: the only DOM writer for theming). */
export interface AppearancePort {
  readPrefs(): AppearancePrefs;
  savePrefs(p: AppearancePrefs): void;
  /** Mode, motion and contrast after resolving 'auto' against the OS settings. */
  resolve(p: AppearancePrefs): Pick<RootAttrs, 'mode' | 'motion' | 'contrast'>;
  /** Calls back when an OS setting behind an 'auto' preference changes. */
  subscribe(cb: () => void): () => void;
  lastApplied(): AppliedWorld | null;
  /** Sets the attributes at once and records them for the next start. */
  apply(a: RootAttrs, record: AppliedWorld): void;
  /** UI_SPEC §4.5 world change: View Transition cross-fade (or overlay fade) in the pack's style; ≤ 80 ms when reduced. */
  transition(a: RootAttrs, record: AppliedWorld, style: WorldDefinition['transition']): Promise<void>;
  /** ADR-0056: puts an app shell's skin on the root — `data-shell` plus the pack's colours as custom properties —
   * or takes it off again (`null`). Optional: without it the shell keeps the world's colours. */
  setShell?(shell: ShellSkin | null): void;
}

/** A shell skin: its id (the `data-shell` value) and the custom properties (`--name` → value) it sets on the root. */
export interface ShellSkin {
  id: string;
  vars: Record<string, string>;
}
