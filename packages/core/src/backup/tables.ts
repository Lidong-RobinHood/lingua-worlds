// DATA_MODEL §2, §3, §6: which user tables a backup carries, their primary keys and merge rules.
// The Dexie schemas in providers use the same keys; a providers test checks they agree.

/** Core tables in a backup. Excluded: meta and packsInstalled (device-specific), secrets and deviceKeys
 *  (keys are never exported in v1), requestLog, appErrors and backupsMeta (local diagnostics). */
export const CORE_BACKUP_TABLES = {
  profiles: ['id'],
  profileLangs: ['profileId', 'lang'],
  settings: ['profileId', 'key'],
  providerConfigs: ['profileId', 'kind', 'task'],
  sessions: ['id'],
  minutesLedger: ['profileId', 'dayKey', 'lang', 'strand', 'skill', 'mode'],
  collectibles: ['id'],
  quests: ['id'],
  storyProgress: ['profileId', 'seasonId'],
  calendarSeen: ['profileId', 'eventId', 'year'],
} as const satisfies Record<string, readonly string[]>;

/** Language-DB user tables in a backup (c_* content is never exported).
 *  `hiddenItems` is excluded: it is never exported or transmitted (DATA_MODEL §3.2, PRIVACY P6). */
export const LANG_BACKUP_TABLES = {
  cards: ['profileId', 'unitId', 'facet'],
  reviewLog: ['id'],
  learnerCells: ['profileId', 'cellKey'],
  knowledge: ['profileId', 'unitId', 'skill'],
  mastery: ['profileId', 'unitId', 'facet'],
  audits: ['id'],
  errorBank: ['id'],
  contextsSeen: ['profileId', 'unitId', 'contextId'],
  mnemonics: ['id'],
  userUnits: ['id'],
  captures: ['id'],
  watchItems: ['id'],
  inputLog: ['id'],
  conversations: ['id'],
  writings: ['id'],
  recordings: ['id'],
  probeState: ['profileId', 'cellKey'],
  plateauState: ['profileId', 'skill'],
  seen: ['profileId', 'contentId'],
  challenges: ['id'],
  vocabTests: ['id'],
  // ADR-0056 Journey shell: passport stamps, journal pages, and the optional voice note (bytes as base64 text)
  stamps: ['id'],
  journal: ['id'],
  journalVoice: ['entryId'],
  // ADR-0058 Library corner: articles the learner's own AI wrote (a deleted one stays deleted on this device; restoring
  // an older backup can bring it back)
  cornerArticles: ['id'],
} as const satisfies Record<string, readonly string[]>;

export type CoreBackupTable = keyof typeof CORE_BACKUP_TABLES;
export type LangBackupTable = keyof typeof LANG_BACKUP_TABLES;

/** §6.2: union by id (immutable or append-only rows). */
export const UNION_TABLES: ReadonlySet<string> = new Set(['reviewLog', 'audits', 'inputLog', 'recordings', 'collectibles', 'challenges', 'vocabTests', 'stamps', 'journal']);

/** Timestamp used for last-writer-wins on tables whose rows have no `updatedAt`. */
export const LWW_TIME_FIELD: Partial<Record<string, string>> = {
  calendarSeen: 'seenAt',
  contextsSeen: 'lastShownAt',
  seen: 'firstSeenAt',
  captures: 'ts',
  cornerArticles: 'ts',
  conversations: 'ts',
  writings: 'ts',
  probeState: 'step',
  sessions: 'endedAt',
};

export function keyOf(table: string, row: Record<string, unknown>, keys: Record<string, readonly string[]>): string {
  const fields = keys[table];
  if (!fields) throw new Error(`unknown backup table: ${table}`);
  return fields.map((f) => JSON.stringify(row[f] ?? null)).join('|');
}
