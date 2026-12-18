/** Learner check S2-7: a callback ref that works like `autoFocus`, but the page does not scroll to the element. A button
 * docked at the bottom edge (`.j-dock`) sits inside a screen that enters with a transform animation; while it runs,
 * the "fixed" dock is placed at the end of the screen, and a plain focus scrolled the page there — the place screen
 * opened scrolled down. Module-level, so React calls it once when the element mounts. */
export function focusOnMount(el: HTMLElement | null): void {
  el?.focus({ preventScroll: true });
}
