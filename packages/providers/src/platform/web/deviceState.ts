// Device state for the app shell (ADR-0048 addendum 2): "is the device offline?" for the offline badge, and the
// on-screen keyboard's height so a lesson's answer field and buttons stay above it. Browser APIs live here only
// (golden rule 3). Nothing is sent anywhere: both are local reads.

export interface OnlineState {
  get(): boolean;
  subscribe(cb: (online: boolean) => void): () => void;
}

interface OnlineTarget {
  addEventListener(type: 'online' | 'offline', cb: () => void): void;
  removeEventListener(type: 'online' | 'offline', cb: () => void): void;
}

/** `navigator.onLine` with its two events. A browser that cannot tell counts as online (no badge). */
export function webOnline(nav: { onLine?: boolean } = navigator, target: OnlineTarget = window): OnlineState {
  const get = () => nav.onLine !== false;
  return {
    get,
    subscribe(cb) {
      const h = () => cb(get());
      target.addEventListener('online', h);
      target.addEventListener('offline', h);
      return () => {
        target.removeEventListener('online', h);
        target.removeEventListener('offline', h);
      };
    },
  };
}

interface ViewportLike {
  height: number;
  offsetTop: number;
  addEventListener(type: 'resize' | 'scroll', cb: () => void): void;
}

/** Height in px that the on-screen keyboard (or another overlay) takes from the bottom of the layout viewport. */
export function keyboardInset(layoutHeight: number, vv: Pick<ViewportLike, 'height' | 'offsetTop'>): number {
  const inset = Math.round(layoutHeight - vv.height - vv.offsetTop);
  // small differences are browser chrome and rounding, not a keyboard
  return inset > 60 ? inset : 0;
}

/**
 * Keeps the CSS variable `--kb` on the root element equal to the keyboard inset (0px without a keyboard), using the
 * VisualViewport API. iOS does not resize the layout viewport for the keyboard, so sticky and fixed bars would sit
 * under it; base.css lifts them by `var(--kb)`. Does nothing where the API is missing.
 */
export function trackKeyboardInset(win: { visualViewport?: ViewportLike | null; innerHeight: number; document: { documentElement: { style: { setProperty(k: string, v: string): void } } } } = window): void {
  const vv = win.visualViewport;
  if (!vv) return;
  let last = -1;
  const apply = () => {
    const inset = keyboardInset(win.innerHeight, vv);
    if (inset === last) return;
    last = inset;
    win.document.documentElement.style.setProperty('--kb', `${inset}px`);
    // a unit-less flag for layout rules that only apply with the keyboard open (pinned, compact question)
    win.document.documentElement.style.setProperty('--kb-open', inset > 0 ? '1' : '0');
  };
  vv.addEventListener('resize', apply);
  vv.addEventListener('scroll', apply);
  apply();
}

interface MediaQueryLike {
  matches: boolean;
  addEventListener?(type: 'change', cb: () => void): void;
}

/** Touch-only = no hover and only a coarse pointer anywhere (a phone or tablet without a keyboard or mouse). */
export const TOUCH_ONLY_QUERY = '(hover: none) and (pointer: coarse)';

/**
 * Learner check S3: keeps `data-input` on the root element equal to "touch" on a touch-only device and "fine" when a
 * keyboard/mouse-class pointer is present, so keyboard hints ("Enter = Check") are hidden where no keyboard is likely.
 * Follows changes (a tablet keyboard attached). Does nothing where `matchMedia` is missing (the hint then shows).
 */
export function trackInputKind(win: { matchMedia?: (q: string) => MediaQueryLike; document: { documentElement: { setAttribute(k: string, v: string): void } } } = window): void {
  if (!win.matchMedia) return;
  const mq = win.matchMedia(TOUCH_ONLY_QUERY);
  const apply = () => win.document.documentElement.setAttribute('data-input', mq.matches ? 'touch' : 'fine');
  mq.addEventListener?.('change', apply);
  apply();
}
