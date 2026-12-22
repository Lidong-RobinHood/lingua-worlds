// "Where the learner came from": a screen that opens a round or a test passes its own path as `?from=`; the round's
// close, "End session" and "Stop here" return there. Only local paths are taken (never `//host` or a full URL).
export const fromParam = (path: string): string => `from=${encodeURIComponent(path)}`;
export const safeFrom = (from: string | undefined, fallback: string): string => (from && from.startsWith('/') && !from.startsWith('//') ? from : fallback);
