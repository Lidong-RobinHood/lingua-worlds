// Appearance adapter (UI_SPEC §4.1, §4.5, §7, §8): the only code that writes the root theming attributes after start.
// public/boot-world.js does the same before first paint from the same `lingua-worlds:` keys (keep both in step).
import { normalizeAppearance, trainMode } from '@lw/core';
import type { AppearancePort, AppearancePrefs, AppliedWorld, RootAttrs, ShellSkin, WorldDefinition } from '@lw/core';

const KEY_PREFS = 'lingua-worlds:appearance';
const KEY_WORLD = 'lingua-worlds:world';
/** ADR-0056: the shell skin last set (boot-world.js puts it back before the first paint). */
const KEY_SHELL = 'lingua-worlds:shell-skin';
/** §4.5: the pack transition stays under 450 ms (after the 120 ms mascot wave). */
const TRANSITION_MS = 320;

function readJson<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}
function writeJson(key: string, v: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage blocked: the preference lasts for this visit only */
  }
}
function matches(q: string): boolean {
  try {
    return window.matchMedia(q).matches;
  } catch {
    return false;
  }
}
const QUERIES = ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)', '(prefers-contrast: more)'];

/** The part of the root element a shell skin writes (structural, so the rule is testable without a DOM). */
export interface SkinRoot {
  dataset: Record<string, string | undefined>;
  style: { setProperty(name: string, value: string): void; removeProperty(name: string): void };
}

/** The entries of a skin that may be written: custom properties (`--…`) with plain colour-like values. Also the rule
 * for what is stored for the pre-paint script, which checks the same two patterns again. */
export function cleanSkinVars(vars: Readonly<Record<string, unknown>>): [string, string][] {
  return Object.entries(vars).filter((e): e is [string, string] => /^--[a-z0-9-]+$/.test(e[0]) && typeof e[1] === 'string' && /^[#a-z0-9 (),.%-]+$/i.test(e[1]));
}

/** ADR-0056: sets or removes a shell skin on the root. Returns the property names now set (to remove next time).
 * Only custom properties (`--…`) with plain colour-like values are written. */
export function applyShellSkin(root: SkinRoot, previous: readonly string[], shell: ShellSkin | null): string[] {
  const next = shell ? cleanSkinVars(shell.vars) : [];
  const keep = new Set(next.map(([k]) => k));
  for (const k of previous) if (!keep.has(k)) root.style.removeProperty(k);
  for (const [k, v] of next) root.style.setProperty(k, v);
  if (shell) root.dataset.shell = shell.id;
  else delete root.dataset.shell;
  return [...keep];
}

export class WebAppearance implements AppearancePort {
  /** undefined until the first call: the pre-paint script may have put the stored skin on the root already */
  private skinVars: string[] | undefined;
  setShell(shell: ShellSkin | null): void {
    const previous = this.skinVars ?? cleanSkinVars(readJson<{ vars?: Record<string, unknown> }>(KEY_SHELL)?.vars ?? {}).map(([k]) => k);
    this.skinVars = applyShellSkin(document.documentElement, previous, shell);
    if (shell) writeJson(KEY_SHELL, { id: shell.id, vars: Object.fromEntries(cleanSkinVars(shell.vars)) });
    else {
      try {
        localStorage.removeItem(KEY_SHELL);
      } catch {
        /* storage blocked */
      }
    }
    this.syncChrome();
  }
  /** With a shell skin the browser chrome (status bar) takes the page colour of the skin, in the mode in use. */
  private syncChrome(): boolean {
    const root = document.documentElement;
    if (!root.dataset.shell) return false;
    const bg = getComputedStyle(root).getPropertyValue('--c-bg').trim();
    if (!/^#[0-9a-f]{3,8}$/i.test(bg)) return false;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
    return true;
  }
  readPrefs(): AppearancePrefs {
    return normalizeAppearance(readJson<unknown>(KEY_PREFS));
  }
  savePrefs(p: AppearancePrefs): void {
    writeJson(KEY_PREFS, normalizeAppearance(p));
  }
  resolve(p: AppearancePrefs): Pick<RootAttrs, 'mode' | 'motion' | 'contrast'> {
    return {
      // ADR-0085: the learner's day/night choice, else the phone (an old stored `mode` is normalised away)
      mode: trainMode(p.train, matches(QUERIES[0]!)),
      motion: p.motion !== 'auto' ? p.motion : matches(QUERIES[1]!) ? 'reduced' : 'full',
      contrast: p.contrast !== 'auto' ? p.contrast : matches(QUERIES[2]!) ? 'high' : 'normal',
    };
  }
  subscribe(cb: () => void): () => void {
    const lists = QUERIES.flatMap((q) => {
      try {
        return [window.matchMedia(q)];
      } catch {
        return [];
      }
    });
    lists.forEach((l) => l.addEventListener('change', cb));
    return () => lists.forEach((l) => l.removeEventListener('change', cb));
  }
  lastApplied(): AppliedWorld | null {
    return readJson<AppliedWorld>(KEY_WORLD);
  }
  apply(a: RootAttrs, record: AppliedWorld): void {
    const root = document.documentElement;
    root.dataset.world = a.world;
    root.dataset.mode = a.mode;
    root.dataset.motion = a.motion;
    root.dataset.contrast = a.contrast;
    root.dataset.focus ??= 'off';
    root.dataset.calm ??= 'off';
    // the pre-paint background is only a bridge until the stylesheet is attached
    root.style.backgroundColor = '';
    writeJson(KEY_WORLD, record);
    // ADR-0056: the browser chrome takes the page colour of the journey palette (falls back to the neutral colour)
    if (!this.syncChrome()) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', a.themeColor);
  }
  async transition(a: RootAttrs, record: AppliedWorld, style: WorldDefinition['transition']): Promise<void> {
    // UI_SPEC §4.5 overlay fade in the new --c-bg, shaped by the pack's style. Not the View Transitions API: while a
    // view transition runs the browser routes every tap to the document, so quick taps after a language switch were lost.
    const root = document.documentElement;
    const reduced = a.motion === 'reduced';
    root.dataset.transition = reduced ? 'reduced' : style;
    this.apply(a, record);
    const overlay = document.createElement('div');
    overlay.className = 'world-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
    const ms = reduced ? 80 : TRANSITION_MS;
    try {
      const frames: Keyframe[] =
        reduced || style === 'fade'
          ? [{ opacity: 1 }, { opacity: 0 }]
          : style === 'wipe'
            ? [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }]
            : [{ transform: 'perspective(900px) rotateY(0deg)', opacity: 1 }, { transform: 'perspective(900px) rotateY(90deg)', opacity: 0.2 }];
      const anim = overlay.animate?.(frames, { duration: ms, easing: 'ease-out', fill: 'forwards' });
      await Promise.race([anim?.finished.catch(() => undefined), new Promise((r) => setTimeout(r, ms + 100))]);
    } finally {
      overlay.remove();
      delete root.dataset.transition;
    }
  }
}
