// ADR-0053 (Proposed) memory hooks and session themes: pack content behind two optional pack capabilities
// (LANGUAGE_PACK_SPEC §3.17c). Pure helpers; no language knowledge here. Hooks are teaching notes, never evidence:
// they are shown with an introduction, after an answer and in the Library, and never while a recall is open
// (ALGORITHMS §8, §14: only the learner's own saved hook may sit beside a question, behind the hint rule).
import { MEMORY_HOOKS_SHOWN } from '../config/defaults';

/** Same shape as the pack port's `PoolHook` (kept structural: the port imports this module). */
type PoolHook = { unitId: string; type: 'keyword' | 'component' | 'chant' | 'image'; text: Record<string, string>; status: 'suggested' };

/** mnemonic: keyword / sound-alike / component story · media: where learners have met it · culture: a custom or
 * set phrase · contrast: a common confusion pair · scene: a tiny vivid picture. */
export type HookKind = 'mnemonic' | 'media' | 'culture' | 'contrast' | 'scene';

export interface PackHook {
  /** `<unitId>#h<n>` */
  id: string;
  unitId: string;
  kind: HookKind;
  /** the hook in each support language (own words; works are named and described, never quoted). */
  text: Record<string, string>;
  /** target-language anchor (a word or short phrase the hook hangs on), shown with `lang` set. */
  tl?: string;
  /** a named work (title only) for media anchors. */
  work?: { title: string; medium: string; year?: number };
  /** the hook states a fact from general knowledge that was not re-checked against a reference. */
  factCheck?: 'not-rechecked';
  /** provenance note when the hook quotes a public-domain text (PRIVACY_AND_LICENSES §5 triple test). */
  pd?: string;
  review: 'unreviewed' | 'approved';
}

export interface ShownHook {
  id: string;
  kind: HookKind;
  text: string;
  lang: string;
  tl?: string;
  work?: PackHook['work'];
  notRechecked: boolean;
  unreviewed: boolean;
}

/** The unit's hooks in pack order, each in the learner's first support language that has a text; at most `max`. */
export function hooksFor(hooks: readonly PackHook[] | undefined, unitId: string, supportLangs: readonly string[], max: number = MEMORY_HOOKS_SHOWN): ShownHook[] {
  const out: ShownHook[] = [];
  for (const h of hooks ?? []) {
    if (out.length >= max) break;
    if (h.unitId !== unitId) continue;
    const lang = supportLangs.find((l) => h.text[l]);
    if (!lang) continue;
    out.push({ id: h.id, kind: h.kind, text: h.text[lang]!, lang, ...(h.tl ? { tl: h.tl } : {}), ...(h.work ? { work: h.work } : {}), notRechecked: h.factCheck === 'not-rechecked', unreviewed: h.review !== 'approved' });
  }
  return out;
}

export type HookMoment =
  | { phase: 'intro' | 'library' }
  | { phase: 'feedback'; correct: boolean; partial: string | null }
  | { phase: 'ask' | 'pretest' | 'notice' | 'cleanrun' };

/** Where a pack hook may appear: the new-item card, after a miss or an "almost", the Library. Never beside an open recall. */
export function hookMoment(m: HookMoment): boolean {
  if (m.phase === 'intro' || m.phase === 'library') return true;
  if (m.phase === 'feedback') return !m.correct || m.partial !== null;
  return false;
}

/** §14 rescue-sheet suggestions from the pack hooks: mnemonics as keyword hooks, scenes as image hooks. */
export function poolFromHooks(hooks: readonly PackHook[] | undefined): PoolHook[] {
  const out: PoolHook[] = [];
  for (const h of hooks ?? []) {
    if (h.kind === 'mnemonic') out.push({ unitId: h.unitId, type: 'keyword', text: h.text, status: 'suggested' });
    else if (h.kind === 'scene') out.push({ unitId: h.unitId, type: 'image', text: h.text, status: 'suggested' });
  }
  return out;
}

/** ALGORITHMS §9.7 session theme ("scene of the day"): ties the floor scene, the culture touch and the output together. */
export interface SessionTheme {
  id: string;
  /** TL title with support glosses. */
  title: { text: string; gloss: Record<string, string> };
  /** the pack floor scene that opens the session (also the line of an echo output). */
  sceneId: string;
  /** the pack floor culture item of the theme. */
  cultureId: string;
  /** one-line through-line per support language. */
  thread: Record<string, string>;
  /** playful framing of the copy-typed output per support language (the check itself is unchanged). */
  output: Record<string, string>;
  /** media-corner tip shown with the culture touch. */
  mediaId?: string;
  /** a callback to one of the pack's own public-domain retellings or story chapters. */
  callback?: { kind: 'pd' | 'story'; ref: string };
  review: 'unreviewed' | 'approved';
}

/** "Media corner": a work to watch, read or listen to next — named and described in our own words, no link. */
export interface MediaTip {
  id: string;
  medium: string;
  /** the work's title as commonly known (target language). */
  title: string;
  /** level label of the pack's framework. */
  level: string;
  note: Record<string, string>;
  factCheck: 'not-rechecked' | 'checked';
  review: 'unreviewed' | 'approved';
}

export interface PackThemes {
  themes: SessionTheme[];
  media: MediaTip[];
}

/** The theme of a local day: stable within the day, the next theme on the next day (a cycle through the pack's list). */
export function themeOfDay(themes: readonly SessionTheme[] | undefined, dayKey: string): SessionTheme | undefined {
  if (!themes?.length) return undefined;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey);
  const n = m ? Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000) : [...dayKey].reduce((a, c) => a + c.codePointAt(0)!, 0);
  return themes[((n % themes.length) + themes.length) % themes.length];
}

/**
 * ADR-0088 (Fable walk-through 18 Dec 2026): the theme of one lesson. The theme of the day while its scene was not shown
 * today; otherwise the next theme in pack order (wrapping) whose scene was not shown today — the visited place's themes
 * (`preferIds`) first — with `ordered`, in the order of `preferIds` (ADR-0088 addendum: on the on-ramp the place's
 * shortest scene first). Undefined when every theme scene was shown today. Deterministic (no clock, no random source).
 */
export function lessonTheme(themes: readonly SessionTheme[] | undefined, dayKey: string, i: { seenScenes: readonly string[]; preferIds?: readonly string[]; ordered?: boolean }): SessionTheme | undefined {
  const day = themeOfDay(themes, dayKey);
  if (!themes?.length || !day) return undefined;
  const k = themes.indexOf(day);
  const ring = themes.map((_, n) => themes[(k + n) % themes.length]!).filter((t) => !i.seenScenes.includes(t.sceneId));
  if (i.ordered) for (const id of i.preferIds ?? []) {
    const t = ring.find((x) => x.id === id);
    if (t) return t;
  }
  return ring.find((t) => i.preferIds?.includes(t.id)) ?? ring[0];
}
