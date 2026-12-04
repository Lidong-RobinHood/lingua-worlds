// World changes run one after another (UI_SPEC §4.5). Two rules keep the language switch from ever getting stuck
// (known-pitfalls "Safari: a world change that never finished"):
// 1. a step that fails never blocks the steps after it;
// 2. waiting for a world's files (theme CSS, art) is bounded — when a file's load never reports back (seen on WebKit
//    for a stylesheet added by a dynamic import), the change goes on and the file applies whenever it arrives.

/** How long a world change waits for its theme CSS / art before going on without it. */
export const WORLD_ASSET_WAIT_MS = 1500;

export type Bounded<T> = { ok: true; value: T } | { ok: false; reason: 'timeout' | 'error' };

/** Resolves with the promise's value, or with a reason after `ms` or on a rejection. Never rejects, never hangs. */
export function bounded<T>(p: Promise<T>, ms: number): Promise<Bounded<T>> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ ok: false, reason: 'timeout' }), ms);
    p.then(
      (value) => {
        clearTimeout(timer);
        resolve({ ok: true, value });
      },
      () => {
        clearTimeout(timer);
        resolve({ ok: false, reason: 'error' });
      },
    );
  });
}

/** A queue that runs steps in order; a step that throws or rejects is dropped and the next one still runs. */
export function serialQueue(): (step: () => Promise<void>) => Promise<void> {
  let tail: Promise<void> = Promise.resolve();
  return (step) => {
    tail = tail.then(step).catch(() => undefined);
    return tail;
  };
}
