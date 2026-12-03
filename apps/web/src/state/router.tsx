// Hash route matching (UI_SPEC §2). The hash adapter lives in providers; this only parses paths.
import { createContext, useContext } from 'react';
import type { Nav } from './services';

export const NavContext = createContext<Nav | null>(null);
export function useNav(): Nav {
  const n = useContext(NavContext);
  if (!n) throw new Error('NavContext missing');
  return n;
}

export function parsePath(path: string): { segments: string[]; query: Record<string, string> } {
  const [p = '', q = ''] = path.split('?');
  const query: Record<string, string> = {};
  for (const part of q.split('&').filter(Boolean)) {
    const [k = '', v = ''] = part.split('=');
    query[decodeURIComponent(k)] = decodeURIComponent(v);
  }
  return { segments: p.split('/').filter(Boolean), query };
}
