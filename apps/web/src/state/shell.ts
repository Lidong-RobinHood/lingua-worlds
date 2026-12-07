// ADR-0056: which app shell is shown. 'classic' is the ADR-0048 shell and the default; 'journey' is the Night-train
// shell, switched on for review with `#/?shell=journey` (and off again with `#/?shell=classic`). The choice is a
// device preference; nothing else in the app depends on it.
import { createContext, useContext } from 'react';

export type ShellId = 'classic' | 'journey';
export const SHELL_PREF = 'shell';

export function parseShell(v: string | null | undefined): ShellId | undefined {
  return v === 'journey' || v === 'classic' ? v : undefined;
}

export const ShellContext = createContext<ShellId>('classic');
export const useShell = (): ShellId => useContext(ShellContext);
