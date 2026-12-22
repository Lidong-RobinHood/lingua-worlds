// ADR-0097 "Light on the phone": the numbers behind what the phone keeps and what stays on the web. No imports (the build
// config reads this file too). These are not engine parameters (no effect on scheduling or mastery).
export const LIGHT = {
  /** Recordings cache: enough to finish a started lesson and replay recent sentences. */
  clipMaxEntries: 150,
  clipMaxAgeDays: 14,
  /** Pack code chunks (word lists, glossary, tokens, floor scenes…) cached after first use instead of precached. */
  packCodeMaxEntries: 60,
  packCodeMaxAgeDays: 60,
  /** Sentences kept on the device: units whose review falls due within this many days, or that were practised within this many days. */
  keepDueDays: 2,
  keepRecentDays: 2,
  /** The next lesson is prepared quietly: the planner's frontier asked for this many units (plus the reviews due soon). */
  prefetchFrontier: 30,
  /** Mock exam: at most this many met units fetch their sentences on top of what the device already holds. */
  mockFetchUnits: 24,
  /** Build time: a hosted sentence piece holds whole units up to about this many bytes of JSON. */
  shardTargetBytes: 150_000,
} as const;

/** Cache names (Workbox `cacheId` + name). */
export const LIGHT_CACHES = {
  clips: 'lingua-worlds-clips',
  packCode: 'lingua-worlds-pack-code',
  clipLists: 'lingua-worlds-clip-lists',
  /** Retired by ADR-0097: whole sentence files cached next to their copy in IndexedDB. */
  legacySentences: 'lingua-worlds-pack-content',
} as const;
