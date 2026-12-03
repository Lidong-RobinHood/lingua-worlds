// Hash routing adapter (ARCHITECTURE §9: hash routing for GitHub Pages and Capacitor).
export interface HashNav {
  /** Path after "#", e.g. "/settings/backup?x=1"; "/" when empty. */
  current(): string;
  go(path: string, opts?: { replace?: boolean }): void;
  subscribe(cb: (path: string) => void): () => void;
}

export function webHashNav(): HashNav {
  const read = () => {
    const h = window.location.hash.replace(/^#/, '');
    return h.startsWith('/') ? h : '/' + h;
  };
  return {
    current: read,
    go(path, opts) {
      const target = '#' + (path.startsWith('/') ? path : '/' + path);
      if (opts?.replace) window.history.replaceState(null, '', target);
      else window.location.hash = target;
      if (opts?.replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
    },
    subscribe(cb) {
      const h = () => cb(read());
      window.addEventListener('hashchange', h);
      return () => window.removeEventListener('hashchange', h);
    },
  };
}
