import { describe, expect, it } from 'vitest';
import { keyboardInset, trackInputKind, trackKeyboardInset, webOnline } from '../src/platform/web/deviceState';

describe('webOnline (offline badge)', () => {
  it('reads navigator.onLine and reports both events; unknown counts as online', () => {
    const nav: { onLine?: boolean } = { onLine: true };
    const handlers: Record<string, (() => void)[]> = { online: [], offline: [] };
    const target = {
      addEventListener: (t: 'online' | 'offline', cb: () => void) => void handlers[t]!.push(cb),
      removeEventListener: (t: 'online' | 'offline', cb: () => void) => void (handlers[t] = handlers[t]!.filter((x) => x !== cb)),
    };
    const o = webOnline(nav, target);
    expect(o.get()).toBe(true);
    const seen: boolean[] = [];
    const off = o.subscribe((v) => seen.push(v));
    nav.onLine = false;
    handlers.offline!.forEach((h) => h());
    nav.onLine = true;
    handlers.online!.forEach((h) => h());
    expect(seen).toEqual([false, true]);
    off();
    expect(handlers.online).toEqual([]);
    expect(handlers.offline).toEqual([]);
    expect(webOnline({}, target).get()).toBe(true);
  });
});

describe('keyboard inset (answer field stays above the on-screen keyboard)', () => {
  it('is the part of the layout viewport the visual viewport does not show', () => {
    expect(keyboardInset(800, { height: 800, offsetTop: 0 })).toBe(0);
    expect(keyboardInset(800, { height: 480, offsetTop: 0 })).toBe(320);
    // the page scrolled inside the visual viewport: the offset is not keyboard
    expect(keyboardInset(800, { height: 480, offsetTop: 100 })).toBe(220);
    // browser chrome and rounding are ignored
    expect(keyboardInset(800, { height: 760, offsetTop: 0 })).toBe(0);
  });
  it('writes --kb on the root and follows resize; no API → nothing happens', () => {
    const set: string[] = [];
    const listeners: (() => void)[] = [];
    const vv = { height: 800, offsetTop: 0, addEventListener: (_t: 'resize' | 'scroll', cb: () => void) => void listeners.push(cb) };
    const win = { visualViewport: vv, innerHeight: 800, document: { documentElement: { style: { setProperty: (k: string, v: string) => void set.push(`${k}=${v}`) } } } };
    trackKeyboardInset(win);
    vv.height = 500;
    listeners.forEach((l) => l());
    listeners.forEach((l) => l()); // unchanged: not written again
    vv.height = 800;
    listeners.forEach((l) => l());
    expect(set).toEqual(['--kb=0px', '--kb-open=0', '--kb=300px', '--kb-open=1', '--kb=0px', '--kb-open=0']);
    expect(() => trackKeyboardInset({ ...win, visualViewport: null })).not.toThrow();
  });
});

describe('input kind (learner check S3: no keyboard hint on touch-only devices)', () => {
  const fakeWin = (touchOnly: boolean) => {
    const attrs: Record<string, string> = {};
    const listeners: (() => void)[] = [];
    const mq = { matches: touchOnly, addEventListener: (_: 'change', cb: () => void) => void listeners.push(cb) };
    return {
      attrs,
      mq,
      fire: () => listeners.forEach((l) => l()),
      win: { matchMedia: () => mq, document: { documentElement: { setAttribute: (k: string, v: string) => void (attrs[k] = v) } } },
    };
  };
  it('marks a touch-only device and a device with a keyboard/mouse, and follows changes', () => {
    const f = fakeWin(true);
    trackInputKind(f.win);
    expect(f.attrs['data-input']).toBe('touch');
    f.mq.matches = false;
    f.fire();
    expect(f.attrs['data-input']).toBe('fine');
  });
  it('does nothing without matchMedia', () => {
    expect(() => trackInputKind({ document: { documentElement: { setAttribute: () => undefined } } })).not.toThrow();
  });
});
