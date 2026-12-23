// The shared safety data (support languages and the other learning languages): one lazy chunk, loaded with the chat, never at start-up.
import type { SharedSafety } from './chatTypes';

export const loadSharedSafety = (): Promise<SharedSafety> => import('@lw/language-data/safety').then((m) => m.loadSafety());
