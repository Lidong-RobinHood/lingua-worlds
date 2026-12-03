// Which shell runs the app (ARCHITECTURE §9; ADR-0043). Inside a Capacitor shell the native bridge injects a
// `Capacitor` global before any page script runs; in a browser or installed PWA it is absent. This file must stay
// free of Capacitor imports: the web bundle uses it to decide whether to load the native adapters at all.
export type NativePlatform = 'ios' | 'android';

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
}

export function nativePlatform(g: { Capacitor?: CapacitorGlobal } = globalThis as { Capacitor?: CapacitorGlobal }): NativePlatform | null {
  try {
    const cap = g.Capacitor;
    if (!cap?.isNativePlatform?.()) return null;
    const p = cap.getPlatform?.();
    return p === 'ios' || p === 'android' ? p : null;
  } catch {
    return null;
  }
}
