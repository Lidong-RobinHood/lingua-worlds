// A stand-in for a service whose methods are all async: the real object is built on the first call (its code is a
// separate chunk, UI_SPEC §10). Only for services whose public members are all async methods: every property read
// returns a function that resolves the service first (a synchronous method or a field would silently break).
export function lazyService<T extends object>(load: () => Promise<T>): T {
  let p: Promise<T> | undefined;
  // a failed chunk load (offline, new deploy) is not remembered: the next call tries again
  const get = () => (p ??= load().catch((e: unknown) => {
    p = undefined;
    throw e;
  }));
  return new Proxy({} as T, {
    get(_, key) {
      if (key === 'then') return undefined; // never treated as a promise itself
      return (...args: unknown[]) => get().then((s) => (s as Record<PropertyKey, (...a: unknown[]) => unknown>)[key]!(...args));
    },
  });
}
