// Appearance adapter (UI_SPEC §4.1, §4.5, §7, §8): the only code that writes the root theming attributes after start.
// public/boot-world.js does the same before first paint from the same `lingua-worlds:` keys (keep both in step).
import { DEFAULT_APPEARANCE } from '@lw/core';
import type { AppearancePort, AppearancePrefs, AppliedWorld, RootAttrs, WorldDefinition } from '@lw/core';

const KEY_PREFS = 'lingua-worlds:appearance';
const KEY_WORLD = 'lingua-worlds:world';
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

export class WebAppearance implements AppearancePort {
  readPrefs(): AppearancePrefs {
    return { ...DEFAULT_APPEARANCE, ...(readJson<Partial<AppearancePrefs>>(KEY_PREFS) ?? {}) };
  }
  savePrefs(p: AppearancePrefs): void {
    writeJson(KEY_PREFS, p);
  }
  resolve(p: AppearancePrefs): Pick<RootAttrs, 'mode' | 'motion' | 'contrast'> {
    return {
      mode: p.mode !== 'auto' ? p.mode : matches(QUERIES[0]!) ? 'dark' : 'light',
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
    root.dataset.theme = a.theme;
    root.dataset.mode = a.mode;
    root.dataset.motion = a.motion;
    root.dataset.contrast = a.contrast;
    root.dataset.focus ??= 'off';
    root.dataset.calm ??= 'off';
    // the pre-paint background is only a bridge until the world CSS is attached
    root.style.backgroundColor = '';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', a.themeColor);
    writeJson(KEY_WORLD, record);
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
